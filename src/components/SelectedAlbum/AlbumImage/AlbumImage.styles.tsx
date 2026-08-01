import styled, { css } from 'styled-components';
import { media } from '../../../common/breakpoints';
import { Rect } from '../../../common/uiTypes';

export const AlbumImg = styled.img`
	width: 100%;
	height: 100%;
	transition: all 1000ms ease-in-out;
	user-select: none;
`;

/**
 * The cover is square and bounded on both axes: width so it never crowds the
 * details column, height so it never runs off a short laptop. It used to be a
 * two-value step (586 / 420) keyed only off a 1800px width breakpoint.
 */
const COVER_BOX = css`
	flex: 0 0 auto;
	width: min(586px, 38vw, 46vh);
	aspect-ratio: 1;

	${media.mobile} {
		width: 100%;
	}
`;

const COVER_FRAME = css`
	border: 1px solid rgba(255, 255, 255, 0.6);
	box-shadow: 7px 7px 14px -8px rgba(0, 0, 0, 0.81);
	background-color: #282c34;
	background-size: contain;
`;

/**
 * Reserves the cover's place in normal flow. The animating cover is positioned
 * absolutely, so this box is what tells it where to land - which is why the
 * target no longer has to be guessed from hardcoded pixel offsets.
 */
export const AlbumImageSlot = styled.div`
	${COVER_BOX}
`;

/** The cover in flight, from its grid tile to the slot measured above. */
export const AlbumImageWrapper = styled.div<{ rect: Rect }>`
	position: absolute;
	${COVER_FRAME}
	z-index: 9999;
	top: ${({ rect }) => rect.top}px;
	left: ${({ rect }) => rect.left}px;
	width: ${({ rect }) => rect.width}px;
	height: ${({ rect }) => rect.height}px;
	transition: all 800ms cubic-bezier(0.25, 0.1, 0.25, 1);
`;

/**
 * Touch variant: rendered in flow, no fly-in. Animating a 28px tile out to a
 * full-bleed cover on a phone reads as a glitch rather than a transition.
 *
 * The player sits below the cover here rather than overflowing out of it the
 * way it does under the absolutely-positioned desktop wrapper - in flow that
 * overflow would land on top of the album title.
 */
export const AlbumImageColumn = styled.div`
	${COVER_BOX}
	/* height comes from the cover plus the player underneath it */
	aspect-ratio: auto;
	display: flex;
	flex-direction: column;

	${media.mobile} {
		/* cover first, details below it */
		order: -1;
	}
`;

export const AlbumImageStatic = styled.div`
	${COVER_FRAME}
	position: relative;
	width: 100%;
	aspect-ratio: 1;
	animation: fadeIn 400ms;
`;
