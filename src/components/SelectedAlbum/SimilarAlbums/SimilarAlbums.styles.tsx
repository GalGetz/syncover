import styled from 'styled-components';
import { media } from '../../../common/breakpoints';
import { FadeInDiv } from '../../Base/FadeInDiv';
import { AlbumGraphic } from '../../AlbumGraphic/AlbumGraphic';
import { GUTTER_LEFT, GUTTER_MOBILE } from '../SelectedAlbum.styles';

/** Fluid tile edge - was a 104/80px step keyed off a single 1800px breakpoint. */
const TILE = 'clamp(64px, 6.5vw, 104px)';
const TILE_MOBILE = '76px';

export const SimilarAlbumsContainer = styled.div`
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	/* takes the space the header and content leave, and centres the row in it -
	   the height:100% this replaces relied on flex-shrink to not overflow */
	flex: 1 1 auto;
	min-height: 0;
	justify-content: center;
	/* left gutter matches AlbumContent so the two rows line up */
	padding: 0 min(35px, 3vw) min(50px, 5vh) ${GUTTER_LEFT};
	box-sizing: border-box;
	width: 100%;
	z-index: 6;
	user-select: none;

	${media.mobile} {
		/* the whole overlay scrolls, so hug the content instead */
		flex: 0 0 auto;
		justify-content: flex-start;
		/* no right padding: the row scrolls past the edge */
		padding: 0 0 32px ${GUTTER_MOBILE};
	}
`;

/**
 * Holds the title, and on mobile the graphic-vector toggle. The toggle used to
 * be the last item inside the scrolling row, where it slid out of reach as soon
 * as you scrolled the covers - here it stays put on the left.
 */
export const SimilarAlbumsHeader = styled.div`
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 12px;
	margin-bottom: 25px;

	${media.belowWide} {
		margin-bottom: 10px;
	}
`;

export const SimilarAlbumsTitle = styled.span`
	font-weight: 400;
	font-size: 18px;
	line-height: 22px;
	color: rgba(255, 255, 255, 0.8);

	${media.belowWide} {
		font-size: 16px;
	}
`;

export const SimilarAlbumArtistName = styled.div`
	font-weight: 400;
	font-size: 14px;
	line-height: 18px;
	color: rgba(255, 255, 255, 0.8);
	margin-top: 2px;

	${media.belowWide} {
		font-size: 12px;
	}
`;

export const SimilarAlbumsLineContainer = styled.div`
	width: 100%;
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
	gap: min(11px, 1vw);
	box-sizing: border-box;
	&::-webkit-scrollbar {
		display: none;
	}
	-ms-overflow-style: none;
	scrollbar-width: none;

	${media.mobile} {
		/* eleven tiles will never fit a phone: scroll them instead */
		justify-content: flex-start;
		gap: 10px;
		overflow-x: auto;
		-webkit-overflow-scrolling: touch;
		scroll-snap-type: x proximity;
		padding-right: ${GUTTER_MOBILE};
	}
`;

export const SimilarAlbumPlaceholder = styled.div`
	flex: 0 0 auto;
	width: ${TILE};
	height: ${TILE};

	${media.mobile} {
		width: ${TILE_MOBILE};
		height: ${TILE_MOBILE};
	}
`;

export const SimilarAlbumContainer = styled(FadeInDiv)`
	flex: 0 0 auto;
	width: ${TILE};
	height: ${TILE};

	${media.mobile} {
		width: ${TILE_MOBILE};
		height: ${TILE_MOBILE};
		scroll-snap-align: start;
	}

	border: 1px solid rgba(255, 255, 255, 0.6);
	background-size: contain;
	z-index: 5;
	position: relative;
	-webkit-box-shadow: 7px 7px 14px -8px rgba(0, 0, 0, 0.81);
	box-shadow: 7px 7px 14px -8px rgba(0, 0, 0, 0.81);
	&:hover {
		cursor: pointer;
	}
`;

export const SimilarAlbumName = styled.div`
	font-weight: 600;
	font-size: 14px;
	line-height: 1.15em;
	color: white;

	${media.belowWide} {
		font-size: 12px;
	}
`;

export const SimilarAlbumNameContainer = styled.div`
	text-align: left;
	line-height: 12px;
	margin-top: 16px;
	transition: all 0.2s;

	${media.belowWide} {
		margin-top: 6px;
	}

	/* revealed on hover where there is a pointer that can hover... */
	${media.hover} {
		opacity: 0;

		${SimilarAlbumContainer}:hover & {
			opacity: 1;
		}
	}

	/* ...and always visible on touch, where nothing would ever reveal it */
	${media.touch} {
		opacity: 1;
		font-size: 11px;
		max-width: ${TILE_MOBILE};
		overflow: hidden;
	}
`;

export const SimilarAlbumGraphic = styled(AlbumGraphic)<{
	isGraphic: boolean;
}>`
	width: 100%;
	height: 100%;
	position: absolute;
	top: 0;
	left: 0;
	// the cover square fills the tile; the trait mark is drawn outside the viewBox
	overflow: visible;
	opacity: ${({ isGraphic }) => (isGraphic ? '1' : '0')};
	transition: all 0.2s;

	/* the hover swap would stick after a tap on touch, so gate it */
	${media.hover} {
		${SimilarAlbumContainer}:hover && {
			opacity: ${({ isGraphic }) => (isGraphic ? '0' : '1')};
		}
	}
`;

export const SimilarAlbumImage = styled.img<{ isGraphic: boolean }>`
	width: 100%;
	height: 100%;
	transition: all 0.2s;
	opacity: ${({ isGraphic }) => (isGraphic ? '0' : '1')};

	${media.hover} {
		${SimilarAlbumContainer}:hover && {
			opacity: ${({ isGraphic }) => (isGraphic ? '1' : '0')};
		}
	}
`;
