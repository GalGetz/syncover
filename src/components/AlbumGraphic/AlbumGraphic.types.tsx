import { Album } from '../../common/dataTypes';

export interface IAlbumGraphicProps {
	album: Album;
	/**
	 * `hexagon` shows the whole canvas, so the trait mark sits inside the box - used by the
	 * detail panel, where the labels surround it.
	 * `cover` crops to the cover square so it fills a thumbnail; the trait mark then falls
	 * outside the viewBox and needs `overflow: visible` on the element to stay drawn.
	 */
	fit?: 'hexagon' | 'cover';
	// styled-components passes this through when the svg is wrapped
	className?: string;
}
