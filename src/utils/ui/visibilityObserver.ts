/**
 * One IntersectionObserver shared by every grid tile.
 *
 * With ~3,500 tiles, an observer per tile is itself the cost you were trying to
 * avoid, which is the trap the first attempt at virtualising this grid fell
 * into. A single observer with many targets is what the API is for.
 *
 * Targets are unobserved as soon as they appear, so a tile that has been seen
 * stays mounted - scrolling back over it neither re-mounts it nor re-fades it.
 */
const ROOT_MARGIN = '300px';

type OnVisible = () => void;

const callbacks = new Map<Element, OnVisible>();

let observer: IntersectionObserver | undefined;

const getObserver = () => {
	if (!observer) {
		observer = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (!entry.isIntersecting) return;

					const onVisible = callbacks.get(entry.target);
					callbacks.delete(entry.target);
					observer?.unobserve(entry.target);
					onVisible?.();
				});
			},
			{ root: null, rootMargin: ROOT_MARGIN, threshold: 0 },
		);
	}

	return observer;
};

/** Calls `onVisible` once, the first time `element` comes near the viewport. */
export const observeVisibility = (element: Element, onVisible: OnVisible) => {
	callbacks.set(element, onVisible);
	getObserver().observe(element);

	return () => {
		callbacks.delete(element);
		getObserver().unobserve(element);
	};
};
