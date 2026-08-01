import { FC, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { shuffle } from 'lodash';
import { MemoizedAlbumItem } from './AlbumItem/AlbumItem';
import { AlbumData, AlbumId } from '../../common/dataTypes';
import { IAlbumsGridProps } from './AlbumsGrid.types';
import { bestAlbumsNeighbors } from '../../common/consts';
import { TILE_SIZE } from '../../common/breakpoints';
import { resolveFocusDetails } from '../../utils/ui/albumFocusHandler';
import {
	GridCloseZoombutton,
	GridSimilarAlbumsTitle,
	GridWrapper,
} from './AlbumsGrid.styles';
import { GridItemPosition } from '../../common/uiTypes';
import { SelectedAlbum } from '../SelectedAlbum/SelectedAlbum';
import { useFocusAlbum } from '../../hooks/useFocusAlbum';
import { useBreakpoint, useIsTouch } from '../../hooks/useBreakpoint';
import { YoutubePlayerContext } from '../YoutubePlayer/YoutubePlayerContext';
import { IntroductionPage } from '../OpenPage/OpenPage';
import { GridButton } from '../GridButton/GridButton';
import { ActionButton } from '../SelectedAlbum/ActionButton/ActionButton';

export const AlbumsGrid: FC<IAlbumsGridProps> = ({
	albums,
	tileSize = TILE_SIZE.default,
}) => {
	const [showIntroPage, setShowIntroPage] = useState(true);
	const [isZoomedOut, setIsZoomedOut] = useState(false);
	const { focusedAlbum, handleFocusAlbum, forceFocusAlbum } =
		useFocusAlbum(isZoomedOut);
	const [selectedAlbum, setSelectedAlbum] = useState<AlbumData>();
	const [selectedPosition, setSelectedPosition] =
		useState<GridItemPosition>();
	const { setVideoId } = useContext(YoutubePlayerContext);
	const isTouch = useIsTouch();
	const { isMobile } = useBreakpoint();

	/**
	 * The tile the last tap landed on. Tracked separately from focusedAlbum
	 * because mobile browsers also fire a synthetic mouseenter on tap, which
	 * would otherwise make the first tap look like the second one.
	 */
	const lastTappedAlbumId = useRef<AlbumId>();

	const containerDivRef = useCallback(
		(node: any) => {
			if (node === null) return;

			// the grid is wider than the window on desktop, so open part-way in;
			// on mobile it is exactly one screen wide and scrolls vertically only
			window.scrollTo(isMobile ? 0 : 250, isMobile ? 200 : 500);
		},
		[isMobile],
	);

	const handleOpenIntroPage = useCallback((isOpened: boolean) => {
		setShowIntroPage(isOpened);
	}, []);

	const handleExitZoom = useCallback(() => {
		setIsZoomedOut(false);
		lastTappedAlbumId.current = undefined;
	}, []);

	const handleClickGridAlbum = useCallback(
		(album: AlbumData, position: GridItemPosition) => {
			// On touch the first tap does what hovering does on a desktop:
			// focus the album and pull its neighbours in. Tapping the same tile
			// again is what opens it.
			if (isTouch && lastTappedAlbumId.current !== album.id) {
				lastTappedAlbumId.current = album.id;
				forceFocusAlbum(album);
				setIsZoomedOut(true);
				return;
			}

			lastTappedAlbumId.current = undefined;
			handleFocusAlbum(undefined);
			setSelectedAlbum(album);
			setSelectedPosition(position);
			setIsZoomedOut(false);
		},
		[forceFocusAlbum, handleFocusAlbum, isTouch],
	);

	const handleSelectRelatedAlbum = useCallback(
		(album: AlbumData) => {
			setSelectedAlbum(album);
			setVideoId(album.youtubeId);
		},
		[setVideoId],
	);

	const handleShuffleAlbumSelect = useCallback(() => {
		const randomAlbumId = shuffle(bestAlbumsNeighbors)[0];
		const randomAlbum = albums[randomAlbumId];
		handleSelectRelatedAlbum(randomAlbum);
	}, [albums, handleSelectRelatedAlbum]);

	const handleShuffleAlbumFocus = useCallback(() => {
		const randomAlbumId = shuffle(bestAlbumsNeighbors)[0];
		const randomAlbum = albums[randomAlbumId];
		// forced, so shuffling again while already zoomed out still works
		forceFocusAlbum(randomAlbum);
		lastTappedAlbumId.current = randomAlbumId;
		setIsZoomedOut(true);
	}, [albums, forceFocusAlbum]);

	const handleDismiss = useCallback(() => {
		setSelectedAlbum(undefined);
		setSelectedPosition(undefined);
		setVideoId('');
		lastTappedAlbumId.current = undefined;
	}, [setVideoId]);

	const handleZoomOutClick = useCallback(() => {
		// the focused tile scrolls itself into view once the scale settles - see
		// AlbumItem - which works at any grid height, unlike a fixed offset
		setIsZoomedOut(true);
	}, []);

	useEffect(() => {
		const handleKeyboard = (event: any) => {
			// Escape button click
			if (event.key === 'Escape') {
				handleExitZoom();
				event.preventDefault();
			}
		};

		document.addEventListener('keydown', handleKeyboard, false);
		return () => {
			document.removeEventListener('keydown', handleKeyboard);
		};
	}, [handleExitZoom]);

	const GridMatrix = useMemo(() => {
		if (!albums) {
			return [];
		}

		const albumItemsSort = Object.values(albums).sort((a, b) =>
			a.releaseYear > b.releaseYear ? 1 : -1,
		);
		const albumItems = albumItemsSort.map((album, index) => {
			const focus = resolveFocusDetails(album, focusedAlbum);
			return (
				<MemoizedAlbumItem
					key={album.id}
					album={album}
					albumIndex={index}
					onHover={handleFocusAlbum}
					onClick={handleClickGridAlbum}
					onZoomOut={handleZoomOutClick}
					isFocused={focus.isFocused}
					isRelated={focus.isRelated}
					itemSize={tileSize}
					isGridZoomedOut={isZoomedOut}
				/>
			);
		});

		return albumItems;
	}, [
		albums,
		focusedAlbum,
		handleClickGridAlbum,
		handleFocusAlbum,
		handleZoomOutClick,
		isZoomedOut,
		tileSize,
	]);

	if (GridMatrix.length <= 0) {
		return null;
	}

	return (
		<>
			<IntroductionPage
				isOpened={showIntroPage}
				onClose={() => handleOpenIntroPage(false)}
			/>
			<GridButton
				onOpenIntroPage={() => handleOpenIntroPage(true)}
				onShuffleAlbum={handleShuffleAlbumFocus}
			/>
			{isZoomedOut && (
				<GridCloseZoombutton>
					<ActionButton
						icon="close"
						isSelected={false}
						isFlat={true}
						onClick={handleExitZoom}
					/>
				</GridCloseZoombutton>
			)}
			<GridWrapper
				ref={containerDivRef}
				size={tileSize}
				isZoomedOut={isZoomedOut}
			>
				<GridSimilarAlbumsTitle isZoomedOut={isZoomedOut}>
					<span> Similar albums to </span> {focusedAlbum?.albumName}{' '}
					<span>by</span> {focusedAlbum?.artistName}
				</GridSimilarAlbumsTitle>
				<SelectedAlbum
					selectedAlbum={selectedAlbum}
					albumPosition={selectedPosition}
					onDismiss={handleDismiss}
					onSelect={handleSelectRelatedAlbum}
					onShuffle={handleShuffleAlbumSelect}
					allAlbums={albums}
				/>
				{GridMatrix}
			</GridWrapper>
		</>
	);
};
