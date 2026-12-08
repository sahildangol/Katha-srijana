import React from "react";
import { Composition } from "remotion";
import { StreetPreview } from "./Preview";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="StreetKit"
    component={StreetPreview}
    durationInFrames={180}
    fps={30}
    width={1080}
    height={1920}
  />
);
