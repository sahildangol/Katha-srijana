// phone-dial — emergency-number call card on paper: digits key in one by one on their spoken onsets,
// then the green call button rings. Optional `alt` chip below (e.g. "or the nearest hospital").
// Story-independent: pass the digits and their times.
import React from "react";
import { clamp01, colors, font } from "../theme";
import { ramp } from "./motion";

export const PhoneDial: React.FC<{
  t: number;
  /** Card entrance time (s). */
  at: number;
  /** Each digit and the real onset it keys in on. */
  digits: { d: string; at: number }[];
  /** Call button starts ringing (s). */
  callAt: number;
  /** Small caps label above the number. */
  eyebrow?: string;
  /** Optional alternative shown under the card on its own cue. */
  alt?: { text: string; at: number };
  width?: number;
}> = ({ t, at, digits, callAt, eyebrow = "AMBULANCE", alt, width = 620 }) => {
  const e = ramp(t, at, 0.5);
  const ring = clamp01((t - callAt) / 0.3);
  const pulse = t >= callAt ? (((t - callAt) * 1.6) % 1) : 0;
  return (
    <div style={{ width, fontFamily: font, opacity: e, transform: `translateY(${(1 - e) * 40}px) scale(${0.96 + 0.04 * e})` }}>
      <div
        style={{
          borderRadius: 48,
          background: "#FFFFFF",
          border: `3px solid ${colors.ink}`,
          boxShadow: "0 30px 60px rgba(23,33,28,0.14)",
          padding: "44px 40px 48px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: 6, color: colors.muted }}>{eyebrow}</div>
        <div style={{ display: "flex", gap: 26, marginTop: 18, height: 230, alignItems: "center" }}>
          {digits.map(({ d, at: dAt }, i) => {
            const p = clamp01((t - dAt) / 0.18);
            const press = t >= dAt ? Math.max(0, 1 - (t - dAt) / 0.22) : 0;
            return (
              <div
                key={i}
                style={{
                  fontSize: 220,
                  fontWeight: 900,
                  letterSpacing: -6,
                  lineHeight: 1,
                  color: colors.negative,
                  opacity: p,
                  transform: `translateY(${(1 - p) * 30}px) scale(${1 + 0.12 * press})`,
                }}
              >
                {d}
              </div>
            );
          })}
        </div>
        <div style={{ position: "relative", marginTop: 26, width: 150, height: 150 }}>
          {ring > 0 ? (
            <div
              style={{
                position: "absolute",
                inset: -40 * pulse,
                borderRadius: "50%",
                border: `6px solid ${colors.captionGreenOnPaper}`,
                opacity: (1 - pulse) * 0.7 * ring,
              }}
            />
          ) : null}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              background: ring > 0 ? colors.captionGreenOnPaper : "rgba(23,33,28,0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${1 + 0.06 * ring * Math.sin(Math.PI * clamp01((t - callAt) / 0.35))})`,
            }}
          >
            <svg width={74} height={74} viewBox="0 0 24 24">
              <path
                fill="#FFFFFF"
                d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"
              />
            </svg>
          </div>
        </div>
      </div>
      {alt ? (
        <div
          style={{
            marginTop: 30,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
            opacity: ramp(t, alt.at, 0.4),
            transform: `translateY(${(1 - ramp(t, alt.at, 0.4)) * 20}px)`,
          }}
        >
          <div style={{ width: 64, height: 64, borderRadius: 16, background: colors.negative, position: "relative" }}>
            <div style={{ position: "absolute", left: 26, top: 12, width: 12, height: 40, background: "#FFFFFF", borderRadius: 2 }} />
            <div style={{ position: "absolute", left: 12, top: 26, width: 40, height: 12, background: "#FFFFFF", borderRadius: 2 }} />
          </div>
          <div style={{ fontSize: 40, fontWeight: 700, color: colors.ink }}>{alt.text}</div>
        </div>
      ) : null}
    </div>
  );
};
