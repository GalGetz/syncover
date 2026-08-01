import styled from 'styled-components';
import { FadeInDiv } from '../../../Base/FadeInDiv';
import { AlbumGraphic } from '../../../AlbumGraphic/AlbumGraphic';

export const GraphicOverviewContainer = styled(FadeInDiv)`
	width: 100%;
	height: 100%;
	display: flex;
	justify-content: center;
	align-items: center;
	margin-top: 70px;
	@media (max-width: 1799px) {
		transform: scale(0.8);
		margin-top: 10px;
	}
`;

// Sized to the Characteristics label container so the hexagon vertices line up with the
// labels - both are centred by the same flex container.
export const GraphicOverviewImage = styled(AlbumGraphic)`
	width: 609px;
	height: 444px;
`;
