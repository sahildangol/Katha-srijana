import React from "react";
import { Composition } from "remotion";
import manifest from "../manifest.json";
import { OUTRO, Video } from "./Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="main" component={Video} durationInFrames={Math.round((manifest.duration + OUTRO) * 30)} fps={30} width={1080} height={1920} />
);
