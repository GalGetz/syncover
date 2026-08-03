import { useMediaQuery } from 'react-responsive';
import { QUERIES, TILE_SIZE } from '../common/breakpoints';

/**
 * True when the primary pointer cannot hover. Every hover-driven interaction
 * needs a tap equivalent behind this, and it is deliberately not a width
 * check - see QUERIES.touch.
 */
export const useIsTouch = () => useMediaQuery({ query: QUERIES.touch });

export const useBreakpoint = () => {
	const isUnsupported = useMediaQuery({ query: QUERIES.unsupported });
	const isMobile = useMediaQuery({ query: QUERIES.mobile });
	const isTablet = useMediaQuery({ query: QUERIES.tablet });
	const isLaptop = useMediaQuery({ query: QUERIES.laptop });
	const isBelowWide = useMediaQuery({ query: QUERIES.belowWide });

	return { isUnsupported, isMobile, isTablet, isLaptop, isBelowWide };
};

export const useTileSize = () => {
	const { isMobile, isTablet } = useBreakpoint();

	if (isMobile) return TILE_SIZE.mobile;
	if (isTablet) return TILE_SIZE.tablet;
	return TILE_SIZE.default;
};
