import { FC } from 'react';
import { OverlayWrapper, BoldTitle, ButtonWrapper, MobilePageContainer } from './MobilePage.styles';

export const MobilePage: FC = () => {
	const handleOpenWebflow = () => {
		window.open('https://syncover.webflow.io/', '_blank');
	};

	return (
		<OverlayWrapper>
			<MobilePageContainer>
				<BoldTitle>
					<b>Syncover</b> needs a little more screen
					<br/> rotate your device, or open it on a bigger one
				</BoldTitle>
				<ButtonWrapper onClick={handleOpenWebflow}>
					LEARN MORE{' '}
				</ButtonWrapper>
			</MobilePageContainer>
		</OverlayWrapper>
	);
};
