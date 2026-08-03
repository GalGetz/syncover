import { useCallback, useEffect, useState } from 'react';
import { AlbumData } from '../common/dataTypes';

export const useFocusAlbum = (izZoomedOut: boolean) => {
	const [focusedAlbum, setFocusedAlbum] = useState<AlbumData>();
	const [disableFocus, setDisableFocus] = useState(true);

	/**
	 * Hover-driven focus: suppressed while zoomed out (the neighbours are
	 * already laid out, so hovering must not move the focus) and during the
	 * entry animation.
	 */
	const handleFocusAlbum = useCallback(
		(album?: AlbumData) => {
			if (izZoomedOut || disableFocus) return;

			setFocusedAlbum(album);
		},
		[disableFocus, izZoomedOut],
	);

	/**
	 * Tap-driven focus, and the shuffle button. Allowed while zoomed out,
	 * because there tapping a neighbour is the only way to move the focus at
	 * all - on touch there is no hover to do it.
	 */
	const forceFocusAlbum = useCallback(
		(album?: AlbumData) => {
			if (disableFocus) return;

			setFocusedAlbum(album);
		},
		[disableFocus],
	);

	useEffect(() => {
		setTimeout(() => {
			setDisableFocus(false);
		}, 1500);
	}, []);

	return {
		focusedAlbum,
		handleFocusAlbum,
		forceFocusAlbum,
	};
};
