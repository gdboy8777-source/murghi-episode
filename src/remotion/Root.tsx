import React from "react";
import { Composition } from "remotion";
import { Episode, defaultEpisodeProps } from "./Episode";
import { DURATION } from "./script";
import { FPS, H, W } from "./theme";

// Remotion CLI:  npx remotion render src/remotion/index.ts Episode out/episode.mp4 --codec=h264
export const RemotionRoot: React.FC = () => (
  <Composition id="Episode" component={Episode} durationInFrames={DURATION} fps={FPS} width={W} height={H} defaultProps={defaultEpisodeProps} />
);
