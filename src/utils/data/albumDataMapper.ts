import { Album, AlbumId, AlbumData } from '../../common/dataTypes';

export const buildAlbumDataMapping = (
	albums: Album[],
): Record<AlbumId, AlbumData> => {
	const allAlbumIds = albums.map((album) => album.id);

	return albums.reduce<Record<AlbumId, AlbumData>>((res, album) => {
		const validSimilarAlbums = album.similarAlbums.filter(
			(similarAlbumId) => allAlbumIds.includes(similarAlbumId),
		);

		const albumData = {
			...album,
			similarAlbums: validSimilarAlbums,
			// the CDN url itself - the browser fetches it lazily when the tile
			// scrolls into view, rather than all 3,567 of them up front
			image: album.thumbnails.small,
		};

		return {
			...res,
			[album.id as AlbumId]: albumData,
		};
	}, {});
};

export const resolveSimilarAlbums = (
	allAlbums: Record<AlbumId, AlbumData>,
	selectedAlbum: AlbumData,
) => {
	const similarAlbumIds = selectedAlbum.similarAlbums;
	const similarAlbums = similarAlbumIds.map((id) => {
		return allAlbums[id];
	});
	return similarAlbums;
};
