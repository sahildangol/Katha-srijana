import React from "react";
import { Composition } from "remotion";
import { FPS, HEIGHT, WIDTH } from "../../../theme";
import { BodyKitPreview } from "./BodyPreview";
import { MedicalKitPreview } from "./Preview";

export const MedicalKitRoot: React.FC = () => (
  <>
    <Composition
      id="MedicalKit"
      component={MedicalKitPreview}
      durationInFrames={600}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition
      id="BodyKit"
      component={BodyKitPreview}
      durationInFrames={300}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  </>
);
