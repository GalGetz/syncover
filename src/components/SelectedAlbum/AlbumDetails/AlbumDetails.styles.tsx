import styled from 'styled-components';
import { media } from '../../../common/breakpoints';

export const AlbumDetailsContainer = styled.div`
	/* takes the room the cover leaves, capped at the original design widths
	   instead of demanding them outright */
	flex: 1 1 auto;
	min-width: 0;
	max-width: 850px;
	user-select: none;

	${media.belowWide} {
		max-width: 650px;
	}

	${media.mobile} {
		max-width: none;
		margin-bottom: 24px;
	}

	margin-bottom: 50px;

	/* every px counts on a short laptop, where the similar-albums row below
	   used to be pushed off the bottom of the window */
	${media.shortViewport} {
		margin-bottom: 16px;
	}
	z-index: 9999;
	display: flex;
	flex-direction: column;
	justify-content: flex-start;
	align-items: flex-start;
`;

export const ColorContainer = styled.div`
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	width: 100%;
	align-items: flex-start;

	/* the palette and the person/text legend will not sit side by side on a
	   phone - the palette alone is ten swatches wide */
	${media.mobile} {
		flex-direction: column;
		align-items: flex-start;
		gap: 12px;
	}
`;
