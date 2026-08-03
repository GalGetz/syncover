import styled from 'styled-components';
import { media } from '../../common/breakpoints';
import { FadeInDiv } from '../Base/FadeInDiv';

/**
 * Horizontal gutters, shared with SimilarAlbums so the two rows line up at
 * every width. Both were fixed px (150 / 220) and overflowed below ~1500px.
 */
export const GUTTER_LEFT = 'min(150px, 8vw)';
export const GUTTER_RIGHT = 'min(220px, 11vw)';
export const GUTTER_MOBILE = '16px';

export const OverlayWrapper = styled.div`
	position: fixed;
	display: flex;
	width: 100%;
	height: 100%;
	/* dvh so the collapsing iOS URL bar cannot clip the bottom of the column */
	height: 100dvh;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	flex-direction: column;
	z-index: 6;
	box-sizing: border-box;

	/* safety net: the column is sized to fit, but if a window is short enough
	   that it still does not, scrolling beats clipping the bottom off */
	${media.shortViewport} {
		overflow-y: auto;
	}

	${media.mobile} {
		/* the detail view becomes one scrolling column. OverlayBackground is
		   absolute and so only covers the first viewport - paint the backdrop
		   here instead, where it covers the whole scroll length. */
		overflow-y: auto;
		-webkit-overflow-scrolling: touch;
		background-color: rgba(0, 0, 0, 0.95);
	}
`;

export const OverlayBackground = styled(FadeInDiv)`
	position: absolute; /* Sit on top of the page content */
	display: block; /* Hidden by default */
	width: 100%; /* Full width (cover the whole page) */
	height: 100%; /* Full height (cover the whole page) */
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background-color: rgba(0, 0, 0, 0.9); /* Black background with opacity */
	z-index: 5;
`;

export const AlbumContent = styled.div`
	z-index: 7;
	flex: 0 0 auto;
	display: flex;
	flex-direction: row;
	align-items: flex-start;
	justify-content: space-between;
	gap: min(40px, 3vw);
	width: 100%;
	box-sizing: border-box;
	padding: 10px ${GUTTER_RIGHT} 0 ${GUTTER_LEFT};

	${media.mobile} {
		flex-direction: column;
		align-items: stretch;
		gap: 20px;
		padding: 0 ${GUTTER_MOBILE};
	}
`;
