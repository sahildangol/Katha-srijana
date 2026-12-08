// step-bars — rate/level staircase on paper: bars rise from a baseline on their own
// progress, value label on top, period label below; `dashed` marks a projected step.
import React from "react";
import { colors, font } from "../theme";

export type StepBar = {
  x: number;
  /** Full bar height in px. */
  h: number;
  /** 0–1 entrance progress (drive with ramp on the word onset). */
  p: number;
  value: string;
  label: string;
  color: string;
  dashed?: boolean;
  /** Colour for dashed outline + labels of a projected bar. */
  accent?: string;
};

export const StepBars: React.FC<{ bars: StepBar[]; base: number; width?: number; axis?: [number, number] }> = ({ bars, base, width = 220, axis = [100, 980] }) => (
  <>
    <div style={{ position: "absolute", left: axis[0], width: axis[1] - axis[0], top: base, height: 3, background: colors.ink, opacity: 0.25 }} />
    {bars.map((b) => {
      if (b.p <= 0) return null;
      const accent = b.dashed ? (b.accent ?? colors.negative) : colors.ink;
      return (
        <div key={b.label} style={{ position: "absolute", left: b.x, width, top: base - b.h * b.p, height: b.h * b.p, opacity: Math.min(1, b.p * 1.4) }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "22px 22px 6px 6px",
              background: b.dashed ? "transparent" : b.color,
              border: b.dashed ? `5px dashed ${accent}` : `3px solid ${colors.ink}`,
              boxSizing: "border-box",
            }}
          />
          <div style={{ position: "absolute", top: -78, left: -20, right: -20, textAlign: "center", fontFamily: font, fontWeight: 900, fontSize: 38, color: accent, letterSpacing: -0.8 }}>{b.value}</div>
          <div style={{ position: "absolute", bottom: -62, left: 0, right: 0, textAlign: "center", fontFamily: font, fontWeight: 800, fontSize: 32, color: b.dashed ? accent : colors.muted }}>{b.label}</div>
        </div>
      );
    })}
  </>
);
