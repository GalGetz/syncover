/**
 * Single source of truth for responsive behaviour.
 *
 * Each value is the *inclusive upper bound* of its band, so a band is
 * `(previous + 1) .. value`. The 1799px figure predates this file - it was
 * copy-pasted into eight styles files as `@media (max-width: 1799px)` and is
 * kept here verbatim so the existing large-display layout is untouched.
 */
export const BREAKPOINTS = {
	/** below this the dense grid and the detail column stop being usable at all */
	unsupported: 320,
	mobile: 767,
	tablet: 1023,
	laptop: 1439,
	/** everything at or below this gets the compact detail panel */
	desktop: 1799,
} as const;

/**
 * Viewports too small for the grid to mean anything. MobilePage takes over.
 * The height clause catches landscape phones, where the detail column has no
 * room to stack.
 */
export const UNSUPPORTED_QUERY = `(max-width: ${BREAKPOINTS.unsupported}px), (max-height: 380px)`;

/** Queries for `useMediaQuery` - the JS side of the same breakpoints. */
export const QUERIES = {
	unsupported: UNSUPPORTED_QUERY,
	mobile: `(max-width: ${BREAKPOINTS.mobile}px)`,
	tablet: `(min-width: ${BREAKPOINTS.mobile + 1}px) and (max-width: ${
		BREAKPOINTS.tablet
	}px)`,
	laptop: `(min-width: ${BREAKPOINTS.tablet + 1}px) and (max-width: ${
		BREAKPOINTS.laptop
	}px)`,
	belowWide: `(max-width: ${BREAKPOINTS.desktop}px)`,
	/**
	 * Whether the primary pointer can hover. This - not width - is what decides
	 * tap-vs-hover behaviour: a touchscreen laptop keeps hover, and a narrow
	 * desktop window keeps hover too.
	 */
	touch: '(hover: none)',
} as const;

/** Prebuilt `@media` prefixes for styled-components. */
export const media = {
	mobile: `@media ${QUERIES.mobile}`,
	tabletDown: `@media (max-width: ${BREAKPOINTS.tablet}px)`,
	laptopDown: `@media (max-width: ${BREAKPOINTS.laptop}px)`,
	/** the pre-existing compact tier: anything that is not a >=1800px display */
	belowWide: `@media ${QUERIES.belowWide}`,
	/**
	 * Short windows - 1440x900 and below. The axis nothing used to key off, and
	 * where the similar-albums row used to fall off the bottom. 920 rather than
	 * 900 so a 900px-tall window is included.
	 */
	shortViewport: '@media (max-height: 920px)',
	touch: `@media ${QUERIES.touch}`,
	hover: '@media (hover: hover)',
} as const;

/** Matches the GridWrapper scale transition, for code that waits it out. */
export const GRID_ZOOM_DURATION_MS = 500;

/**
 * Grid tile edge in px. Mobile stays dense on purpose - the mosaic *is* the
 * point - which at 28px is ~12 columns on a 390px phone.
 */
export const TILE_SIZE = {
	mobile: 28,
	tablet: 34,
	default: 40,
} as const;
