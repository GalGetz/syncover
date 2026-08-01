export interface RawAlbumData {
	['album_name']: string;
	['animal']: string;
	['artist_name']: string;
	['big_thumbnail']: string;
	['colors']: number[][];
	['drawing']: number;
	['face_ratio']: number;
	['faces']: number[][];
	['fashion']: number;
	['fine_arts']: number;
	['genre']: string;
	['geometric']: number;
	['musical']: number;
	['nature']: number;
	['persons_ratio']: number;
	['pesrons']: number[][];
	['photography']: number;
	['release_year']: number;
	['small_thumbnail']: string;
	['text_blocks']: number[][];
	['text_ratio']: number;
	['track_name']: string;
	['urban']: string;
	['youtube_link']: string;
}

export type AlbumId = string;

export interface AlbumImage {
	id: AlbumId;
	image: string;
}

export interface AlbumColor {
	color: string;
	priority: number;
	// Share of the cover's pixels, straight from the raw data. `priority` is kept as-is so
	// the colour strip's existing order is untouched.
	weight: number;
}

export interface Album {
	id: AlbumId;
	albumName: string;
	trackName: string;
	artistName: string;
	releaseYear: number;
	genre: string;
	thumbnails: {
		small: string;
		large: string;
	};
	colors: AlbumColor[];
	isDrawing: boolean;
	isPhotography: boolean;
	isMusical: boolean;
	isGeometric: boolean;
	isFashion: boolean;
	isUrban: boolean;
	youtubeId: string;
	youtubeUrl: string;
	similarAlbums: AlbumId[];
	// Detection quads: 8 floats each = 4 corner points, normalised 0..1 against the cover.
	personQuads: number[][];
	textQuads: number[][];
}

export interface AlbumData extends Album {
	image?: string;
}
