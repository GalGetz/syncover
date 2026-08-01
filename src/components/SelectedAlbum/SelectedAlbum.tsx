import { FC, useContext, useEffect } from 'react';
import {
	OverlayBackground,
	OverlayWrapper,
	AlbumContent,
} from './SelectedAlbum.styles';
import { ISelectedAlbumProps } from './SelectedAlbum.types';
import { SimilarAlbums } from './SimilarAlbums/SimilarAlbums';
import { AlbumDetails } from './AlbumDetails/AlbumDetails';
import { AlbumImage } from './AlbumImage/AlbumImage';
import { AlbumHeader } from './AlbumHeader/AlbumHeader';
import { YoutubePlayerContext } from '../YoutubePlayer/YoutubePlayerContext';

export const SelectedAlbum: FC<ISelectedAlbumProps> = ({
	selectedAlbum,
	albumPosition,
	onDismiss,
	allAlbums,
	onSelect,
	onShuffle,
}) => {
	const { setVideoId, toggleVideoPlay, videoId } =
		useContext(YoutubePlayerContext);

	useEffect(() => {
		if (
			selectedAlbum &&
			setVideoId &&
			selectedAlbum.youtubeId !== videoId
		) {
			setVideoId(selectedAlbum.youtubeId);
		}
	}, [selectedAlbum, setVideoId, toggleVideoPlay, videoId]);

	/**
	 * The overlay covers the window, but the page behind it is a mosaic several
	 * screens wide and tall, so its scrollbars stayed live underneath and the
	 * grid could be scrolled around behind a fixed overlay.
	 */
	useEffect(() => {
		if (!selectedAlbum) return undefined;

		const previous = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		return () => {
			document.body.style.overflow = previous;
		};
	}, [selectedAlbum]);

	useEffect(() => {
		const handleKeyboard = (event: any) => {
			// Escape button click
			if (event.key === 'Escape') {
				onDismiss();
			}

			// Spacebar button click
			if (event.keyCode === 32) {
				toggleVideoPlay();
				event.preventDefault();
			}
		};

		document.addEventListener('keydown', handleKeyboard, false);
		return () => {
			document.removeEventListener('keydown', handleKeyboard);
		};
	}, [onDismiss, toggleVideoPlay]);

	if (!selectedAlbum || !albumPosition) return null;

	// get similar albums
	const similarAlbums = selectedAlbum?.similarAlbums.map(
		(id) => allAlbums[id],
	);

	return (
		<OverlayWrapper>
			<AlbumHeader onCloseClick={onDismiss} onShuffleClick={onShuffle} />
			<AlbumContent>
				{/* details first: AlbumContent is a flex row, so the cover's
				    slot sits to its right (and above it on mobile) */}
				<AlbumDetails album={selectedAlbum} />
				<AlbumImage album={selectedAlbum} position={albumPosition} />
			</AlbumContent>
			<SimilarAlbums
				selectedAlbum={selectedAlbum}
				albums={similarAlbums}
				onClick={onSelect}
			/>
			<OverlayBackground />
		</OverlayWrapper>
	);
};
