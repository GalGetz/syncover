import { FC, useEffect, useMemo, useRef, useState } from 'react';
import { useHighResImage } from '../../../hooks/useHighResImage';
import { useIsTouch } from '../../../hooks/useBreakpoint';
import {
	AlbumImg,
	AlbumImageColumn,
	AlbumImageSlot,
	AlbumImageStatic,
	AlbumImageWrapper,
} from './AlbumImage.styles';
import { IAlbumImageProps } from './AlbumImage.types';
import { Rect } from '../../../common/uiTypes';
import { MusicPlayer } from '../MusicPlayer/MusicPlayer';

export const AlbumImage: FC<IAlbumImageProps> = ({ position, album }) => {
	const { albumImage } = useHighResImage(album);
	const isTouch = useIsTouch();
	const slotRef = useRef<HTMLDivElement>(null);
	const [targetRect, setTargetRect] = useState<Rect>();

	// Where the cover starts: the grid tile the user clicked.
	const sourceRect: Rect = useMemo(
		() => ({
			top: position.top,
			left: position.left,
			width: position.right - position.left,
			height: position.bottom - position.top,
		}),
		[position],
	);

	// Where it lands: measured off the flow slot rather than derived from
	// hardcoded offsets, so it stays correct at every window size.
	useEffect(() => {
		const measure = () => {
			const slot = slotRef.current;
			if (!slot) return;

			const { top, left, width, height } = slot.getBoundingClientRect();
			setTargetRect({ top, left, width, height });
		};

		// next frame, so the cover paints at its grid position first and the
		// transition to the slot actually runs
		const frame = requestAnimationFrame(measure);
		window.addEventListener('resize', measure);

		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener('resize', measure);
		};
	}, []);

	if (isTouch) {
		return (
			<AlbumImageColumn>
				<AlbumImageStatic>
					<AlbumImg src={albumImage} />
				</AlbumImageStatic>
				<MusicPlayer album={album} />
			</AlbumImageColumn>
		);
	}

	return (
		<>
			<AlbumImageSlot ref={slotRef} />
			<AlbumImageWrapper rect={targetRect ?? sourceRect}>
				<AlbumImg src={albumImage} />
				<MusicPlayer album={album} />
			</AlbumImageWrapper>
		</>
	);
};
