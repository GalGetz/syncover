import styled from 'styled-components';
import { media } from '../../../../common/breakpoints';
import { FadeInDiv } from '../../../Base/FadeInDiv';

export const AlbumColorsContainer = styled(FadeInDiv)`
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: flex-start;
	user-select: none;

	${media.mobile} {
		/* ten fixed-width swatches overflow a phone in one line */
		flex-wrap: wrap;
		gap: 6px;
	}
`;

export const AlbumColorWrapper = styled.div<{ color: string }>`
	background-color: ${({ color }) => color};
	border: 1px solid #ffffff;
	margin-right: 10px;
	border-radius: 4px;
	width: 28px;
	height: 28px;
	flex-grow: 0;
	flex-shrink: 0;
	user-select: none;

	${media.belowWide} {
		width: 24px;
		height: 24px;
	}

	${media.mobile} {
		width: 22px;
		height: 22px;
		/* gap handles the spacing once these wrap */
		margin-right: 0;
	}
`;
