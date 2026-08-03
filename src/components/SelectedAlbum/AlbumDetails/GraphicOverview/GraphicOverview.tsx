import { FC } from 'react';
import { Album } from '../../../../common/dataTypes';
import { Characteristics } from './Characteristics/Characteristics';
import {
	GraphicFitBox,
	GraphicOverviewContainer,
	GraphicOverviewImage,
} from './GraphicOverview.styles';

interface GraphicOverviewProps {
	album: Album;
}

export const GraphicOverview: FC<GraphicOverviewProps> = ({ album }) => {
	return (
		<GraphicOverviewContainer>
			{/* the labels are positioned as a percentage of this box, so they
			    stay on the hexagon vertices at any size */}
			<GraphicFitBox>
				<Characteristics album={album} />
				<GraphicOverviewImage album={album} />
			</GraphicFitBox>
		</GraphicOverviewContainer>
	);
};
