// katha-end-card — closing card: कथा mark, "Made by Katha Srijana", handle; optional `line` pill. Works by night or day.
// No offer by default: the free-edit / DM offer lives in the post caption, never in the video.
import React from "react";
import { font, katha } from "../theme";
import { KathaMark } from "./KathaMark";
import { ramp } from "./motion";

export const KathaEndCard: React.FC<{ t: number; at: number; dark?: boolean; line?: string }> = ({
  t,
  at,
  dark = true,
  line,
}) => {
  if (t < at) return null;
  const a = ramp(t, at, 0.7);
  const b = ramp(t, at + 0.35, 0.6);
  const c = ramp(t, at + 0.7, 0.6);
  const ink = dark ? "#F4EEE2" : katha.ink;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 560 }}>
      <div style={{ opacity: a, transform: `scale(${0.8 + 0.2 * a})` }}>
        <KathaMark mode="inline" size={300} opacity={1} />
      </div>
      <div style={{ marginTop: 56, opacity: b, transform: `translateY(${(1 - b) * 24}px)`, fontFamily: font, fontWeight: 800, fontSize: 60, color: ink }}>
        Made by Katha Srijana
      </div>
      {line ? (<div
        style={{
          marginTop: 30,
          opacity: c,
          transform: `translateY(${(1 - c) * 24}px)`,
          padding: "16px 34px",
          borderRadius: 999,
          background: katha.marigold,
          border: `4px solid ${katha.ink}`,
          fontFamily: font,
          fontWeight: 800,
          fontSize: 40,
          color: katha.ink,
        }}
      >
        {line}
      </div>) : null}
      <div style={{ marginTop: 26, opacity: c * 0.8, fontFamily: font, fontWeight: 600, fontSize: 36, color: ink }}>@katha.srijana</div>
    </div>
  );
};
