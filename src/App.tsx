import './App.css';
import { AlbumsGrid } from './components/AlbumsGrid/AlbumsGrid';
import { GridLoader } from './components/GridLoader/GridLoader';
import { YoutubePlayerContextProvider } from './components/YoutubePlayer/YoutubePlayerContextProvider';
import { useAlbumsData } from './hooks/useAlbumsData';
import { useBreakpoint, useTileSize } from './hooks/useBreakpoint';
import { MobilePage } from './components/MobilePage/MobilePage';

const ALBUMS_AMOUNT = 3567;

export const App = () => {
	const { isLoading, albums } = useAlbumsData(ALBUMS_AMOUNT);
	// the grid runs on phones now; MobilePage is only the fallback for screens
	// too small or too short for it to mean anything
	const { isUnsupported } = useBreakpoint();
	const tileSize = useTileSize();

	if (isUnsupported) {
		return <MobilePage />;
	}

	if (isLoading) {
		return <GridLoader />;
	}

	if (!albums) {
		return null;
	}

	return (
		<div className="App">
			<YoutubePlayerContextProvider>
				<AlbumsGrid albums={albums} tileSize={tileSize} />
			</YoutubePlayerContextProvider>
		</div>
	);
};
