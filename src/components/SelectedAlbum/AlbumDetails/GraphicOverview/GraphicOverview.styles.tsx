import styled from 'styled-components';
import { media } from '../../../../common/breakpoints';
import { FadeInDiv } from '../../../Base/FadeInDiv';
import { AlbumGraphic } from '../../../AlbumGraphic/AlbumGraphic';

/** 609 / 444 - the design aspect of the graphic's canvas. */
const CANVAS_ASPECT = 1.3716;

export const GraphicOverviewContainer = styled(FadeInDiv)`
	width: 100%;
	display: flex;
	justify-content: center;
	align-items: center;
	margin-top: 70px;

	${media.belowWide} {
		margin-top: 10px;
	}

	${media.mobile} {
		justify-content: flex-start;
		/* clearance for the DRAWING/PHOTOGRAPHY labels, which sit at the very
		   top of the canvas and would otherwise crowd the legend above */
		margin-top: 16px;
	}
`;

/**
 * The graphic's canvas is 609x444 by design - it is the Characteristics *label*
 * container, not the cover square, so the hexagon vertices land under the
 * labels. This box only ever scales it: width drives the size, and the vh term
 * stops it overflowing the details column on short laptops (a 1280x800 screen
 * used to clip it, since the only breakpoint was 1800px wide).
 */
/**
 * 440px is the rest of the vertical budget the graphic has to share the window
 * with: header, title, colour strip, its own margins, and the similar-albums
 * row underneath. Measured at 1280x800, the tightest common laptop.
 */
const VERTICAL_BUDGET = '360px';

export const GraphicFitBox = styled.div`
	position: relative;
	width: min(
		100%,
		609px,
		max(240px, calc((100vh - ${VERTICAL_BUDGET}) * ${CANVAS_ASPECT}))
	);
	aspect-ratio: 609 / 444;
	/* lets the labels size themselves off this box - see Characteristics.styles */
	container-type: inline-size;

	${media.mobile} {
		/* the column scrolls on mobile, so height stops being a constraint */
		width: min(100%, 609px);
	}
`;

export const GraphicOverviewImage = styled(AlbumGraphic)`
	width: 100%;
	height: 100%;
`;
