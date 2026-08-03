import { useState, useEffect } from 'react';
import { observeVisibility } from '../utils/ui/visibilityObserver';

/**
 * Whether `elementRef` has come near the viewport yet. Starts false and only
 * ever flips to true, so tiles mount as they are scrolled to and then stay
 * mounted - a grid of 3,567 covers cannot all be live at once on a phone.
 */
export const useIsVisible = (elementRef: { current: Element | null }) => {
	const [isVisible, setIsVisible] = useState(false);

	useEffect(() => {
		const element = elementRef.current;
		if (isVisible || !element) return undefined;

		return observeVisibility(element, () => setIsVisible(true));
	}, [elementRef, isVisible]);

	return { isVisible };
};
