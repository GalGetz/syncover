import { FC, memo, useMemo } from 'react';
import personWaves from '../../assets/personWaves.png';
import {
	activeTraitVertices,
	CANVAS,
	FRAME_SIZE,
	FRAME_X,
	FRAME_Y,
	quadToPoints,
	sortColorsByWeight,
} from '../../utils/ui/graphicOverviewGeometry';
import { IAlbumGraphicProps } from './AlbumGraphic.types';

const FRAME_COLOR = '#333333';
const MARK_COLOR = '#ffffff';
const WAVES_OPACITY = 0.55;

/**
 * The album's graphic vector: people and typography drawn as their detection quads inside the
 * cover square, with the album's dominant colours, and the detected design styles connected
 * across the surrounding hexagon.
 *
 * Replaces the PNGs that used to be fetched per album from an external host - everything here
 * comes from data already in memory, so it costs no requests.
 */
export const AlbumGraphic: FC<IAlbumGraphicProps> = ({
	album,
	fit = 'hexagon',
	className,
}) => {
	const { textFill, personFill } = useMemo(() => {
		const ranked = sortColorsByWeight(album.colors);
		return {
			textFill: ranked[0]?.color ?? FRAME_COLOR,
			personFill: ranked[1]?.color ?? ranked[0]?.color ?? FRAME_COLOR,
		};
	}, [album.colors]);

	const traitVertices = useMemo(() => activeTraitVertices(album), [album]);

	// ids must be unique per instance: the detail panel and ten similar albums render at once
	const clipId = `people-${album.id}`;
	const ticksId = `ticks-${album.id}`;

	const viewBox =
		fit === 'cover'
			? `${FRAME_X} ${FRAME_Y} ${FRAME_SIZE} ${FRAME_SIZE}`
			: `0 0 ${CANVAS.width} ${CANVAS.height}`;

	return (
		<svg
			className={className}
			viewBox={viewBox}
			xmlns="http://www.w3.org/2000/svg"
		>
			<defs>
				<pattern
					id={ticksId}
					width="9"
					height="14"
					patternUnits="userSpaceOnUse"
				>
					<rect
						x="4"
						y="3"
						width="1.3"
						height="7"
						fill={MARK_COLOR}
						fillOpacity="0.8"
					/>
				</pattern>
				<clipPath id={clipId}>
					{album.personQuads.map((quad, index) => (
						// eslint-disable-next-line react/no-array-index-key
						<polygon key={index} points={quadToPoints(quad)} />
					))}
				</clipPath>
			</defs>

			<rect
				x={FRAME_X}
				y={FRAME_Y}
				width={FRAME_SIZE}
				height={FRAME_SIZE}
				fill={FRAME_COLOR}
			/>

			{album.personQuads.map((quad, index) => (
				// eslint-disable-next-line react/no-array-index-key
				<polygon key={index} points={quadToPoints(quad)} fill={personFill} />
			))}

			{album.personQuads.length > 0 && (
				<g clipPath={`url(#${clipId})`}>
					<image
						href={personWaves}
						x={FRAME_X}
						y={FRAME_Y}
						width={FRAME_SIZE}
						height={FRAME_SIZE}
						opacity={WAVES_OPACITY}
						preserveAspectRatio="none"
					/>
				</g>
			)}

			{album.textQuads.map((quad, index) => (
				// eslint-disable-next-line react/no-array-index-key
				<polygon key={index} points={quadToPoints(quad)} fill={textFill} />
			))}
			{album.textQuads.map((quad, index) => (
				// eslint-disable-next-line react/no-array-index-key
				<polygon
					key={index}
					points={quadToPoints(quad)}
					fill={`url(#${ticksId})`}
				/>
			))}

			{traitVertices.length === 1 && (
				<circle
					cx={traitVertices[0].x}
					cy={traitVertices[0].y}
					r={3.5}
					fill={MARK_COLOR}
				/>
			)}
			{traitVertices.length > 1 && (
				<polyline
					points={traitVertices
						.concat(
							traitVertices.length > 2 ? [traitVertices[0]] : [],
						)
						.map((vertex) => `${vertex.x},${vertex.y}`)
						.join(' ')}
					fill="none"
					stroke={MARK_COLOR}
					strokeWidth={1.4}
				/>
			)}
		</svg>
	);
};

export const MemoizedAlbumGraphic = memo(AlbumGraphic);
