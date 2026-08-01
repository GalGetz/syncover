import {
	FC,
	memo,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import { IAlbumItemProps } from './AlbumItem.types';
import {
	AlbumItemContainer,
	AlbumItemImage,
	AlbumItemPlaceholder,
	MemoizedImage,
} from './AlbumItem.styles';
import { resolveGridItemClassName } from '../../../utils/ui/classNamesHandler';
import { useDelayedRender } from '../../../hooks/useDelayedRender';
import { GridItemPosition } from '../../../common/uiTypes';
import { useFocusClass } from './useFocusClass';
import { fetchImage } from '../../../utils/data/albumImageFetcher';
import { ZoomOutButton } from './ZoomOutButton';
import { useZoomButton } from './useZoomButton';
import { useIsVisible } from '../../../hooks/useIsVisible';
import { GRID_ZOOM_DURATION_MS } from '../../../common/breakpoints';

export const AlbumItem: FC<IAlbumItemProps> = ({
	album,
	albumIndex,
	onHover,
	onClick,
	onZoomOut,
	isFocused,
	isRelated,
	itemSize,
	isGridZoomedOut,
}) => {
	const ref = useRef<any>(null);
	const [albumImage, setAlbumImage] = useState(album.image);
	const { shouldRender } = useDelayedRender(100);
	const { className } = useFocusClass(isFocused, isRelated, isGridZoomedOut);
	const { shouldRenderButton } = useZoomButton(isFocused, isGridZoomedOut);
	const { isVisible } = useIsVisible(ref);

	useEffect(() => {
		const fetchImageForFocus = async () => {
			if (className === 'focus') {
				const highResImage = await fetchImage(album.thumbnails.large);
				setAlbumImage(highResImage);
				return;
			}

			setAlbumImage(album.image);
		};
		fetchImageForFocus();
	}, [album.image, album.thumbnails.large, className]);

	/**
	 * Entering the zoomed-out neighbours view scales the whole grid to 0.55
	 * about its left edge, which moves this tile a long way from wherever it
	 * was - proportionally to the grid's height, so on a tall mobile grid it
	 * lands thousands of pixels off screen and you get a blank page. Once the
	 * scale transition has settled, put the focused tile back in the middle.
	 *
	 * This also covers the shuffle button, which focuses a random album that
	 * was never on screen to begin with.
	 */
	useEffect(() => {
		if (!isFocused || !isGridZoomedOut) return undefined;

		const timer = setTimeout(() => {
			ref.current?.scrollIntoView({ block: 'center', inline: 'center' });
		}, GRID_ZOOM_DURATION_MS);

		return () => clearTimeout(timer);
	}, [isFocused, isGridZoomedOut]);

	const handleHover = useCallback(() => {
		onHover(album);
	}, [album, onHover]);

	const handleClick = useCallback(() => {
		const { top, bottom, left, right } =
			ref.current.getBoundingClientRect();

		const position: GridItemPosition = {
			top,
			bottom,
			left,
			right,
		};

		onClick(album, position);
	}, [album, onClick]);

	const isDisabledByZoom = useMemo(() => {
		if (!isGridZoomedOut) {
			return false;
		}

		return !isFocused && !isRelated;
	}, [isFocused, isGridZoomedOut, isRelated]);

	if (!isVisible || !shouldRender) {
		return <AlbumItemPlaceholder ref={ref} imageSize={itemSize} />;
	}

	return (
		<AlbumItemContainer
			ref={ref}
			key={album.id}
			imageSize={itemSize}
			isDisabled={isDisabledByZoom}
			isGridZoomedOut={isGridZoomedOut}
			onMouseEnter={handleHover}
			onClick={handleClick}
			className={className}
		>
			<ZoomOutButton
				onClick={onZoomOut}
				shouldRender={shouldRenderButton}
			/>
			{/* no onClick/onMouseEnter here: the image exactly fills the
			    container, whose handlers already receive the bubbled event.
			    Binding both fired every tap twice, which collapsed the
			    focus-then-open tap sequence on touch into a single tap. */}
			<MemoizedImage
				src={albumImage}
				imageSize={itemSize}
				alt={album.albumName}
				loading="lazy"
				decoding="async"
				className={className}
			/>
		</AlbumItemContainer>
	);
};

export const MemoizedAlbumItem = memo(AlbumItem);
