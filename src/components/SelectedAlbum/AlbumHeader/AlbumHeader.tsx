import React, { FC } from 'react';
import styled from 'styled-components';
import { media } from '../../../common/breakpoints';
import { ActionButton } from '../ActionButton/ActionButton';

export interface IAlbumHeader {
	onCloseClick: VoidFunction;
	onShuffleClick: VoidFunction;
}

const AlbumHeaderContainer = styled.div`
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	align-items: center;
	width: 100%;
	/* Only holds two 48px buttons. It was a flat 250px, which left a band of
	   empty space above the content on every screen and ate a third of a
	   800px-tall laptop before the details column got any room. */
	height: min(120px, 12vh);
	flex: none;
	box-sizing: border-box;
	padding: 10px min(40px, 4vw) 0;

	${media.mobile} {
		height: 72px;
		padding: 8px 12px 0;
	}
`;

export const AlbumHeader: FC<IAlbumHeader> = ({
	onCloseClick,
	onShuffleClick,
}) => {
	return (
		<AlbumHeaderContainer>
			<ActionButton isSelected={false} icon={'close'} onClick={onCloseClick} isFlat={true} />
			<ActionButton isSelected={false} icon={'shuffle'} onClick={onShuffleClick} />
		</AlbumHeaderContainer>
	);
};
