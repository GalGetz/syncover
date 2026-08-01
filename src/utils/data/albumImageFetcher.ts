/**
 * Covers are loaded straight from Spotify's CDN by the browser, lazily, as the
 * grid scrolls - see AlbumItem. There used to be a boot-time pass here that
 * pulled all 3,567 thumbnails through `fetch` into blob object URLs before the
 * grid could paint; that made first load slow on a desktop and impossible on a
 * phone, and it held every cover in memory at once.
 *
 * What remains is the single-image fetch used to hot-swap a cover for its
 * high-resolution version, where waiting for the bytes before showing them is
 * the point (it avoids a half-drawn image replacing a complete one).
 */
export const fetchImage = async (url: string): Promise<string> => {
	const res = await fetch(url);
	const imageBlob = await res.blob();
	const imageObjectURL = URL.createObjectURL(imageBlob);
	return imageObjectURL;
};
