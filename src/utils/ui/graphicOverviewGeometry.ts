import { Album, AlbumColor } from '../../common/dataTypes';

export type TraitName =
	| 'drawing'
	| 'photography'
	| 'geometric'
	| 'urban'
	| 'fashion'
	| 'musical';

export interface Point {
	x: number;
	y: number;
}

/**
 * The canvas matches the Characteristics label container (609x444) rather than the cover
 * square, so the hexagon vertices land under the existing labels and the trait mark - which
 * is drawn outside the frame - is never clipped.
 */
export const CANVAS = { width: 609, height: 444 };

export const FRAME_SIZE = 321;
export const FRAME_X = (CANVAS.width - FRAME_SIZE) / 2;
export const FRAME_Y = (CANVAS.height - FRAME_SIZE) / 2;

// Hexagon proportions taken from the project's own hexagon diagram: the cover square is
// 0.808 of the hexagon's width, and the left/right vertices sit at 0.49 of its height.
const HEX_WIDTH = FRAME_SIZE / 0.808;
const HEX_HEIGHT = HEX_WIDTH * (565 / 575);
const HEX_X = (CANVAS.width - HEX_WIDTH) / 2;
const HEX_Y = (CANVAS.height - HEX_HEIGHT) / 2;

// Clockwise from the top-left vertex.
export const TRAIT_ORDER: TraitName[] = [
	'drawing',
	'photography',
	'geometric',
	'urban',
	'fashion',
	'musical',
];

export const HEXAGON_VERTICES: Record<TraitName, Point> = {
	drawing: { x: HEX_X + 0.252 * HEX_WIDTH, y: HEX_Y },
	photography: { x: HEX_X + 0.744 * HEX_WIDTH, y: HEX_Y },
	geometric: { x: HEX_X + HEX_WIDTH, y: HEX_Y + 0.49 * HEX_HEIGHT },
	urban: { x: HEX_X + 0.744 * HEX_WIDTH, y: HEX_Y + HEX_HEIGHT },
	fashion: { x: HEX_X + 0.252 * HEX_WIDTH, y: HEX_Y + HEX_HEIGHT },
	musical: { x: HEX_X, y: HEX_Y + 0.49 * HEX_HEIGHT },
};

const TRAIT_FLAGS: Record<TraitName, keyof Album> = {
	drawing: 'isDrawing',
	photography: 'isPhotography',
	geometric: 'isGeometric',
	urban: 'isUrban',
	fashion: 'isFashion',
	musical: 'isMusical',
};

/**
 * The album's detected styles, as hexagon vertices. One style collapses to a point, two to a
 * line, three or more to a closed polygon.
 */
export const activeTraitVertices = (album: Album): Point[] =>
	TRAIT_ORDER.filter((trait) => Boolean(album[TRAIT_FLAGS[trait]])).map(
		(trait) => HEXAGON_VERTICES[trait],
	);

/**
 * Detection quads are 8 floats - four corner points, normalised 0..1 against the cover.
 * They are corner points rather than x/y/w/h, which is what makes the shapes rotated, and
 * they are deliberately not clamped: text blocks range beyond 0..1 and bleed past the frame.
 */
export const quadToPoints = (quad: number[]): string => {
	const points: string[] = [];
	for (let i = 0; i < quad.length - 1; i += 2) {
		points.push(
			`${FRAME_X + quad[i] * FRAME_SIZE},${
				FRAME_Y + quad[i + 1] * FRAME_SIZE
			}`,
		);
	}
	return points.join(' ');
};

/** Most dominant colour first. Rank 0 fills typography, rank 1 fills people. */
export const sortColorsByWeight = (colors: AlbumColor[]): AlbumColor[] =>
	[...colors].sort((a, b) => b.weight - a.weight);
