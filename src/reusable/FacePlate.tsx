// face-plate — graded talking-head plate (work/public/face.mp4 from `reel.py prep`) with
// keyframed zoom centred on the eyes (47% 35%) and a soft lower scrim so chest-zone
// overlays (y 860–1260) and captions read over the shirt.
import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import { keyframes } from "./motion";

export const FacePlate: React.FC<{
  /** Cue-timeline time (s). */
  t: number;
  /** Real start of this Sequence in the recording (s) — keeps lip sync. */
  from: number;
  zoom?: [number, number][];
  src?: string;
  scrim?: boolean;
  children?: React.ReactNode;
}> = ({ t, from, zoom = [[0, 1.04]], src = "face.mp4", scrim = true, children }) => (
  <AbsoluteFill style={{ backgroundColor: "#0B0F0D", overflow: "hidden" }}>
    <OffthreadVideo
      src={staticFile(src)}
      startFrom={Math.round(from * 30)}
      muted
      style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${keyframes(t, zoom)})`, transformOrigin: "47% 35%" }}
    />
    {scrim ? (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 820,
          bottom: 0,
          background: "linear-gradient(to bottom, rgba(6,10,8,0) 0%, rgba(6,10,8,0.38) 40%, rgba(6,10,8,0.55) 100%)",
        }}
      />
    ) : null}
    {children}
  </AbsoluteFill>
);
