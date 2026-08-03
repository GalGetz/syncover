import { Album, AlbumId, AlbumData } from '../../common/dataTypes';

export const buildAlbumDataMapping = (
	albums: Album[],
): Record<AlbumId, AlbumData> => {
	const albumById = new Map(albums.map((album) => [album.id, album]));

	return albums.reduce<Record<AlbumId, AlbumData>>((res, album) => {
		/*
		 * Two things get dropped from the nearest-neighbours list:
		 *
		 * ids that aren't loaded, which matters when ALBUMS_AMOUNT in App.tsx
		 * truncates the dataset; and entries whose cover image is one already in
		 * the list. 280 of the 3,567 lists contain two records the dataset gave
		 * the same Spotify cover url - distinct albums by name ("Led Zeppelin
		 * III" and "Led Zeppelin II", "Bob Dylan" and "Dylan"), so deduplicating
		 * by id or title does not catch them, but they render as the same cover
		 * twice in a row. The list is ordered by similarity, so keep the first.
		 */
		const seenImages = new Set<string>();
		const validSimilarAlbums = album.similarAlbums.filter((similarAlbumId) => {
			const similarAlbum = albumById.get(similarAlbumId);
			if (!similarAlbum) return false;

			const cover = similarAlbum.thumbnails.small;
			if (seenImages.has(cover)) return false;

			seenImages.add(cover);
			return true;
		});

		// assigned rather than spread into a new object each time: at 3,567
		// albums, rebuilding the accumulator per entry is millions of copies
		res[album.id as AlbumId] = {
			...album,
			similarAlbums: validSimilarAlbums,
			// the CDN url itself - the browser fetches it lazily when the tile
			// scrolls into view, rather than all 3,567 of them up front
			image: album.thumbnails.small,
		};

		return res;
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
