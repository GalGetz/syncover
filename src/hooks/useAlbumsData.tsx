import { useEffect, useState } from 'react';
import { AlbumId, AlbumData } from '../common/dataTypes';
import { fetchAlbums } from '../utils/data/albumDataLoader';
import { buildAlbumDataMapping } from '../utils/data/albumDataMapper';

export const useAlbumsData = (limitAlbumsCount?: number) => {
	const [albumsData, setAlbumsData] = useState<Record<AlbumId, AlbumData>>();
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const loadTask = async () => {
			// only the dataset is waited on now: covers stream in per tile, so
			// the loader is no longer gated on ~3,500 image requests
			const albums = await fetchAlbums(limitAlbumsCount);
			setAlbumsData(buildAlbumDataMapping(albums));
			setIsLoading(false);
		};

		loadTask();
	}, [limitAlbumsCount]);

	return {
		isLoading,
		albums: albumsData,
	};
};
