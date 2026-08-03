import styled from 'styled-components';
import { media } from '../../../../common/breakpoints';
import { FadeInDiv } from '../../../Base/FadeInDiv';

export const TitleContainer = styled(FadeInDiv)`
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	justify-content: center;
	margin-bottom: 20px;
`;

export const Title = styled.span`
	font-size: 36px;
	color: #ffffff;
	font-weight: 700;
	margin-bottom: 24px;
	text-align: left;
	user-select: none;

	${media.belowWide} {
		font-size: 28px;
		margin-bottom: 8px;
	}

	${media.mobile} {
		font-size: 22px;
	}
`;

export const Subtitle = styled.span`
	font-size: 18px;
	color: rgba(255, 255, 255, 0.8);
	font-weight: 400;
	user-select: none;
	/* .App centres text; harmless while this is one line, but it wraps to two
	   on a phone and then reads as centred under a left-aligned title */
	text-align: left;

	${media.belowWide} {
		font-size: 16px;
	}
`;
