// katha-mark — the कथा logo (teal circle, white Devanagari) as a corner watermark or a hero lockup.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { font, katha } from "../theme";
import { SAFE } from "./layout";

export const KathaMark: React.FC<{
  /** Diameter in px. 96 for the corner mark, 320+ for end cards. */
  size?: number;
  /** "corner" pins top-right in the safe area; "inline" renders in flow (end cards, lockups). */
  mode?: "corner" | "inline";
  opacity?: number;
  /** Frame the mark fades in on (corner mode). */
  enterAt?: number;
  style?: React.CSSProperties;
}> = ({ size = 96, mode = "corner", opacity = 0.9, enterAt = 0, style }) => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [enterAt, enterAt + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const disc: React.CSSProperties = {
    width: size,
    height: size,
    borderRadius: size,
    background: katha.teal,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#FFFFFF",
    fontFamily: font,
    fontWeight: 700,
    fontSize: size * 0.36,
    lineHeight: 1,
    paddingTop: size * 0.024,
    boxSizing: "border-box",
    boxShadow: "0 6px 18px rgba(20, 32, 31, 0.18)",
    opacity: opacity * (mode === "corner" ? fade : 1),
  };
  if (mode === "inline") return <div style={{ ...disc, ...style }}>कथा</div>;
  return (
    <div style={{ position: "absolute", top: SAFE.top + 40, right: SAFE.marginX, ...style }}>
      <div style={disc}>कथा</div>
    </div>
  );
};
