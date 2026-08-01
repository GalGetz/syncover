import { Album } from '../../common/dataTypes';
import {
	activeTraitVertices,
	FRAME_SIZE,
	FRAME_X,
	FRAME_Y,
	HEXAGON_VERTICES,
	quadToPoints,
	sortColorsByWeight,
} from './graphicOverviewGeometry';

const album = (traits: Partial<Album>): Album =>
	({
		isDrawing: false,
		isPhotography: false,
		isMusical: false,
		isGeometric: false,
		isFashion: false,
		isUrban: false,
		...traits,
	} as Album);

describe('graphicOverviewGeometry', () => {
	it('maps a full-cover quad onto the frame corners', () => {
		expect(quadToPoints([0, 0, 1, 0, 1, 1, 0, 1])).toBe(
			[
				`${FRAME_X},${FRAME_Y}`,
				`${FRAME_X + FRAME_SIZE},${FRAME_Y}`,
				`${FRAME_X + FRAME_SIZE},${FRAME_Y + FRAME_SIZE}`,
				`${FRAME_X},${FRAME_Y + FRAME_SIZE}`,
			].join(' '),
		);
	});

	it('does not clamp quads that bleed outside the cover', () => {
		// text_blocks range from -0.36 to 1.17 in the data and must overflow the frame
		expect(quadToPoints([-0.5, 0, 0, 0, 0, 0, 0, 0]).split(' ')[0]).toBe(
			`${FRAME_X - 0.5 * FRAME_SIZE},${FRAME_Y}`,
		);
	});

	it('collapses a single detected style to one vertex', () => {
		expect(activeTraitVertices(album({ isGeometric: true }))).toEqual([
			HEXAGON_VERTICES.geometric,
		]);
	});

	it('connects two detected styles, in clockwise order', () => {
		expect(
			activeTraitVertices(album({ isUrban: true, isDrawing: true })),
		).toEqual([HEXAGON_VERTICES.drawing, HEXAGON_VERTICES.urban]);
	});

	it('ranks colours by weight, most dominant first', () => {
		const ranked = sortColorsByWeight([
			{ color: '#111111', priority: 0, weight: 0.15 },
			{ color: '#222222', priority: 0, weight: 0.35 },
			{ color: '#333333', priority: 0, weight: 0.05 },
		]);
		expect(ranked.map((c) => c.color)).toEqual([
			'#222222',
			'#111111',
			'#333333',
		]);
	});
});
