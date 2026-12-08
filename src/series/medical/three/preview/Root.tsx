import React from "react";
import { Composition } from "remotion";
import { FPS, HEIGHT, WIDTH } from "../../../../theme";
import { Artery3DPreview } from "./Preview";

export const Artery3DRoot: React.FC = () => (
  <Composition
    id="Artery3D"
    component={Artery3DPreview}
    durationInFrames={480}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
