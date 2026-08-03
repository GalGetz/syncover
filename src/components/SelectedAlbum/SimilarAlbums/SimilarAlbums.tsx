import React, { FC, useCallback, useMemo, useState } from 'react';
import { ActionButton } from '../ActionButton/ActionButton';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import { SimilarAlbum } from './SimilarAlbum';
import {
	SimilarAlbumsContainer,
	SimilarAlbumsHeader,
	SimilarAlbumsLineContainer,
	SimilarAlbumsTitle,
} from './SimilarAlbums.styles';
import { ISimilarAlbumsProps } from './SimilarAlbums.types';

export const SimilarAlbums: FC<ISimilarAlbumsProps> = ({
	selectedAlbum,
	albums,
	onClick,
}) => {
	const [showGraphicOverview, setShowGraphicOverview] = useState(false);
	const { isMobile } = useBreakpoint();

	const handleClickShowGraphicOverview = useCallback(() => {
		setShowGraphicOverview(!showGraphicOverview);
	}, [showGraphicOverview]);

	const AlbumComponents = useMemo(() => {
		return albums.slice(0, 10).map((album, index) => {
			return (
				<SimilarAlbum
					key={album.id}
					album={album}
					albumIndex={index}
					onClick={onClick}
					showGraphicOverview={showGraphicOverview}
				/>
			);
		});
	}, [albums, onClick, showGraphicOverview]);

	const graphicOverviewToggle = (
		<ActionButton
			isSelected={showGraphicOverview}
			icon={showGraphicOverview ? 'graphicOverviewFull' : 'graphicOverview'}
			onClick={handleClickShowGraphicOverview}
		/>
	);

	return (
		<SimilarAlbumsContainer>
			<SimilarAlbumsHeader>
				<SimilarAlbumsTitle>{'Similar albums:'}</SimilarAlbumsTitle>
				{/* on mobile the row below scrolls, which would carry the toggle
				    out of reach - keep it up here beside the title instead */}
				{isMobile && graphicOverviewToggle}
			</SimilarAlbumsHeader>
			<SimilarAlbumsLineContainer>
				{AlbumComponents}
				{!isMobile && graphicOverviewToggle}
			</SimilarAlbumsLineContainer>
		</SimilarAlbumsContainer>
	);
};
