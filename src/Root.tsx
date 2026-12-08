import React from "react";
import { Composition } from "remotion";
import { GoldLibraryPreview } from "./Preview";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="GoldLibrary"
    component={GoldLibraryPreview}
    durationInFrames={180}
    fps={30}
    width={1080}
    height={1920}
  />
);
