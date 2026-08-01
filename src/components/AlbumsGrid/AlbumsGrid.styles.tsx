import styled, { css } from 'styled-components';
import { GRID_ZOOM_DURATION_MS, media } from '../../common/breakpoints';

export const GridWrapper = styled.div<{ size: number; isZoomedOut: boolean }>`
	/* deliberately wider than the window: the mosaic is meant to be panned */
	width: 180%;
	/* no padding: it read as a band of dead space along the top and left edges
	   once you scrolled to them. The mosaic goes edge to edge. */
	padding: 0;
	display: grid;
	box-sizing: border-box;
	grid-template-columns: ${({ size }) =>
		`repeat(auto-fill, minmax(${size}px, 1fr));`};
	grid-auto-rows: ${({ size }) => `minmax(${size}px, 1fr)`};
	column-gap: 1px;
	row-gap: 1px;
	background-color: rgba(0, 0, 0, 0.7);
	overflow: visible;
	transform-origin: left;
	transition: transform ${GRID_ZOOM_DURATION_MS}ms;
	${({ isZoomedOut }) =>
		isZoomedOut &&
		css`
			transform: scale(0.55);
		`}

	${media.tabletDown} {
		/* panning in two axes at once on a touch screen is miserable - fit the
		   width and let it scroll vertically only */
		width: 100%;

		/*
		 * No zoom-out scale here. The desktop grid is 180% wide, so scaling it
		 * to 0.55 lands back on the viewport (180 * 0.55 ~= 100); at 100% wide
		 * the same scale just squeezes the mosaic into a strip with empty
		 * margins either side. The zoomed-out state still reads clearly from
		 * the dimming and the enlarged neighbours, and it keeps the grid
		 * filling the screen.
		 */
		transform: none;
	}
`;

export const GridSimilarAlbumsTitle = styled.div<{ isZoomedOut: boolean }>`
	position: fixed;
	color: white;
	top: -100px;
	left: 40px;
	font-size: 58px;
	font-weight: 600;
	transition: opacity 0.5s 1.25s;
	opacity: ${({ isZoomedOut }) => (isZoomedOut ? 0.85 : 0)};

	span {
		opacity: 0.6;
	}

	/* top is left alone on purpose: this is position:fixed inside the scaled
	   GridWrapper, so its offset is entangled with the zoom transform */
	${media.tabletDown} {
		font-size: 22px;
		left: 16px;
		line-height: 1.3;
	}
`;

export const GridCloseZoombutton = styled.div`
	position: fixed;
	top: 10px;
	left: 20px;
	z-index: 6;
`;
