import styled from 'styled-components';

/**
 * Every offset below is a percentage of the graphic's 609x444 design canvas, so
 * the labels track the hexagon vertices however GraphicFitBox is sized. The
 * original px values are kept alongside as the arithmetic that produced them.
 */
const COL = {
	left: `${(25 / 609) * 100}%`, // 25px  - musical
	innerLeft: `${(168 / 609) * 100}%`, // 168px - drawing, fashion
	innerRight: `${(345 / 609) * 100}%`, // 345px - photography
	urban: `${(370 / 609) * 100}%`, // 370px - urban
	right: `${(505 / 609) * 100}%`, // 505px - geometric
};

const ROW = {
	middle: `${(213 / 444) * 100}%`, // 213px
	bottom: `${(430 / 444) * 100}%`, // 430px
};

export const CharacteristicsContainer = styled.div`
	position: absolute;
	inset: 0;
	z-index: 6;
`;

export const CharacteristicText = styled.span<{
	isActive: boolean;
}>`
	/* 15px at the 609px design width, floored so it stays legible on a phone */
	font-size: clamp(8px, ${(15 / 609) * 100}cqw, 15px);
	line-height: 1.2;
	font-weight: 700;
	transition: opacity 250ms ease-in-out;
	opacity: ${({ isActive }) => (isActive ? 1 : 0.33)};
	color: #ffffff;
	text-transform: uppercase;
	position: absolute;
	white-space: nowrap;
`;

export const DrawingCharacteristic = styled(CharacteristicText)`
	top: 0;
	left: ${COL.innerLeft};
`;

export const PhotographCharacteristic = styled(CharacteristicText)`
	top: 0;
	left: ${COL.innerRight};
`;

export const MusicalCharacteristic = styled(CharacteristicText)`
	top: ${ROW.middle};
	left: ${COL.left};
`;

export const GeometricCharacteristic = styled(CharacteristicText)`
	top: ${ROW.middle};
	left: ${COL.right};
`;

export const FashionCharacteristic = styled(CharacteristicText)`
	top: ${ROW.bottom};
	left: ${COL.innerLeft};
`;

export const UrbanCharacteristic = styled(CharacteristicText)`
	top: ${ROW.bottom};
	left: ${COL.urban};
`;
