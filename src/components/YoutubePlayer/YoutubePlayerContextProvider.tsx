import React, { FC, ReactNode, useCallback, useEffect, useState } from 'react';
import YouTube, { YouTubeProps } from 'react-youtube';
import styled from 'styled-components';
import { useIsTouch } from '../../hooks/useBreakpoint';
import { YoutubePlayerContext } from './YoutubePlayerContext';

interface IYoutubePlayerProps {
	children: ReactNode;
}

/**
 * The player is audio-only, but the iframe react-youtube renders is 640x390 by
 * default. Left at that size it is wider than a phone, which makes the browser
 * widen the layout viewport to fit it and scales the entire page down - so the
 * grid and the detail column arrive pre-shrunk on mobile.
 *
 * Collapsing the wrapper and clipping the iframe keeps the iframe itself
 * rendered (hiding it outright can stop playback) while taking no layout space.
 */
const YoutubePlayerWrapper = styled.div`
	opacity: 0;
	position: absolute;
	bottom: 0;
	left: 0;
	width: 0;
	height: 0;
	overflow: hidden;
	pointer-events: none;
`;

export const YoutubePlayerContextProvider: FC<IYoutubePlayerProps> = ({
	children,
}) => {
	const [playerElement, setPlayerElement] = useState<any>();
	const [isPlaying, setIsPlaying] = useState(false);
	const [currentVideoId, setCurrentVideoId] = useState('');
	const isTouch = useIsTouch();

	// playerElement is guarded as well as the id: without autoplay warming the
	// player up first, a play tap can now land before onReady has fired.
	const pauseVideo = useCallback(() => {
		if (!currentVideoId || !playerElement) return;
		playerElement.pauseVideo();
		setIsPlaying(false);
	}, [currentVideoId, playerElement]);

	const playVideo = useCallback(() => {
		if (!currentVideoId || !playerElement) return;

		playerElement.playVideo();
		setIsPlaying(true);
	}, [currentVideoId, playerElement]);

	const handleVideoToggle = useCallback(() => {
		if (!currentVideoId) {
			return;
		}

		if (isPlaying) {
			pauseVideo();
		} else {
			playVideo();
		}
	}, [currentVideoId, isPlaying, pauseVideo, playVideo]);

	const handleSelectVideoId = useCallback(
		(videoId: string) => {
			pauseVideo();
			setCurrentVideoId(videoId);
		},
		[pauseVideo],
	);

	// Autoplay on select. iOS refuses playback that is not inside a user gesture,
	// and this fires from a timeout, so on touch the play button has to be the
	// thing that starts it - otherwise the UI would claim to be playing silence.
	useEffect(() => {
		const shouldAutoplay = !isTouch && currentVideoId && playVideo;
		const timer = shouldAutoplay ? setTimeout(playVideo, 300) : undefined;

		return () => clearTimeout(timer);
	}, [currentVideoId, isTouch, playVideo]);

	return (
		<YoutubePlayerContext.Provider
			value={{
				isPlaying,
				toggleVideoPlay: handleVideoToggle,
				setVideoId: handleSelectVideoId,
				videoId: currentVideoId,
			}}
		>
			<YoutubePlayerWrapper>
				<YouTube
					videoId={currentVideoId}
					onReady={(event) => {
						setPlayerElement(event.target);
					}}
				/>
			</YoutubePlayerWrapper>
			{children}
		</YoutubePlayerContext.Provider>
	);
};
