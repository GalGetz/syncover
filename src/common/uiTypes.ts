export type GridItemId = {
	row: number;
	col: number;
};

export type GridItemPosition = {
	top: number;
	bottom: number;
	left: number;
	right: number;
};

/** A measured box, in viewport coordinates. */
export type Rect = {
	top: number;
	left: number;
	width: number;
	height: number;
};

export type FocusType = 'focus' | 'related' | 'none';
