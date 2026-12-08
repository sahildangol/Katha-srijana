// showreel-kit — portfolio / pitch primitives: PhoneClip (looping muted clip in a phone bezel),
// StepRail (pipeline progress pills), WipeCompare (before/after video wipe with handle),
// ProfileCard (avatar + handle + counting stats), ContactPill (DM / number pill).
// All take real time `t` (s); cue times are real word onsets.
import React from "react";
import { Loop, OffthreadVideo, Img, Sequence, staticFile } from "remotion";
import { colors, font } from "../theme";
import { glide, keyframes, ramp, springIn } from "./motion";

const FPS = 30;
const KEY = colors.keyword;

/** Looping muted clip inside a phone bezel; springs in on `at`, optional exit on `out`. */
export const PhoneClip: React.FC<{
  t: number;
  /** Real start (s) of the enclosing Sequence — the clip starts playing on `at`. */
  sceneStart: number;
  at: number;
  out?: number;
  src: string;
  x: number;
  y: number;
  w: number;
  rot?: number;
  loopFrames?: number;
  label?: React.ReactNode;
  glow?: string;
  style?: React.CSSProperties;
}> = ({ t, sceneStart, at, out, src, x, y, w, rot = 0, loopFrames = 100, label, glow, style }) => {
  if (t < at - 0.02) return null;
  const p = springIn(t, at, 190, 16);
  const o = out !== undefined ? 1 - ramp(t, out, 0.3) : 1;
  const h = (w * 16) / 9;
  const bez = Math.max(6, w * 0.035);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `translateY(${(1 - p) * 90}px) rotate(${rot * p}deg) scale(${0.82 + 0.18 * p})`,
        opacity: Math.min(1, p * 1.6) * o,
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: w * 0.12,
          background: colors.ink,
          padding: bez,
          boxSizing: "border-box",
          boxShadow: glow ? `0 30px 70px rgba(23,33,28,0.28), 0 0 0 4px ${glow}, 0 0 46px ${glow}` : "0 30px 70px rgba(23,33,28,0.28)",
        }}
      >
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: w * 0.095, overflow: "hidden", background: colors.paper }}>
          <Sequence from={Math.round((at - sceneStart) * FPS)} layout="none">
            <Loop durationInFrames={loopFrames} layout="none">
              <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </Loop>
          </Sequence>
          <div style={{ position: "absolute", top: bez * 1.2, left: "50%", width: w * 0.28, height: w * 0.06, marginLeft: -w * 0.14, borderRadius: 99, background: colors.ink }} />
        </div>
      </div>
      {label ? (
        <div style={{ position: "absolute", left: -40, right: -40, top: h + 18, display: "flex", justifyContent: "center" }}>{label}</div>
      ) : null}
    </div>
  );
};

/** Pipeline progress rail: pills light gold when active, green-check when done. `cues` = activation times. */
export const StepRail: React.FC<{ t: number; steps: string[]; cues: number[]; top: number; onFootage?: boolean; enterAt?: number }> = ({
  t,
  steps,
  cues,
  top,
  onFootage = false,
  enterAt = -1e9,
}) => {
  const p = ramp(t, enterAt, 0.5);
  const active = cues.reduce((a, c, i) => (t >= c ? i : a), -1);
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top,
        display: "flex",
        justifyContent: "center",
        gap: 10,
        opacity: p,
        transform: `translateY(${(1 - p) * -20}px)`,
        zIndex: 60,
      }}
    >
      {steps.map((s, i) => {
        const on = i === active;
        const done = i < active;
        const lit = springIn(t, cues[i], 240, 15);
        return (
          <div
            key={s}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 16px",
              borderRadius: 999,
              fontFamily: font,
              fontSize: 21,
              fontWeight: 800,
              letterSpacing: 1.2,
              whiteSpace: "nowrap",
              color: on ? colors.ink : done ? colors.white : onFootage ? "rgba(255,255,255,0.85)" : colors.muted,
              background: on ? KEY : done ? colors.captionGreenOnPaper : onFootage ? "rgba(10,14,12,0.45)" : "rgba(23,33,28,0.06)",
              border: on ? `2px solid ${colors.ink}` : "2px solid transparent",
              boxShadow: on ? "0 0 26px rgba(255,182,39,0.65)" : "none",
              transform: `scale(${on ? 1 + 0.08 * lit : 1})`,
            }}
          >
            {done ? "✓" : `${i + 1}`} {s}
          </div>
        );
      })}
    </div>
  );
};

/** Before/after video wipe: `before` is revealed left of the handle. `pos` keyframes = handle x (0–1). */
export const WipeCompare: React.FC<{
  t: number;
  before: React.ReactNode;
  after: React.ReactNode;
  pos: [number, number][];
  show: number;
  hide?: number;
  labels?: [string, string];
  labelTop?: number;
}> = ({ t, before, after, pos, show, hide = 1e9, labels = ["BEFORE", "AFTER"], labelTop = 470 }) => {
  const x = keyframes(t, pos) * 1080;
  const vis = Math.min(ramp(t, show, 0.3), 1 - ramp(t, hide, 0.3));
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {after}
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${1080 - x * vis}px 0 0)` }}>{before}</div>
      {vis > 0 ? (
        <>
          <div style={{ position: "absolute", top: 0, bottom: 0, left: x - 3, width: 6, background: colors.white, opacity: vis, boxShadow: "0 0 24px rgba(0,0,0,0.45)" }} />
          <div
            style={{
              position: "absolute",
              left: x - 38,
              top: 760,
              width: 76,
              height: 76,
              borderRadius: 99,
              background: colors.white,
              opacity: vis,
              boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: font,
              fontWeight: 900,
              fontSize: 30,
              color: colors.ink,
            }}
          >
            ‹ ›
          </div>
          {[0, 1].map((i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                top: labelTop,
                left: i === 0 ? Math.max(24, x - 250) : undefined,
                right: i === 1 ? Math.max(24, 1080 - x - 250) : undefined,
                padding: "10px 22px",
                borderRadius: 14,
                fontFamily: font,
                fontWeight: 900,
                fontSize: 30,
                letterSpacing: 3,
                opacity: vis,
                color: i === 0 ? colors.white : colors.ink,
                background: i === 0 ? "rgba(10,14,12,0.7)" : KEY,
              }}
            >
              {labels[i]}
            </div>
          ))}
        </>
      ) : null}
    </div>
  );
};

/** Count-up helper: formats a 0→value roll with a suffix. */
const roll = (t: number, at: number, dur: number, value: number): number => value * glide(t, at, at + dur);

/** Creator profile card: avatar, handle, bio, counting stats (verified numbers only). */
export const ProfileCard: React.FC<{
  t: number;
  at: number;
  avatar: string;
  handle: string;
  bio: string;
  stats: { value: number; fmt: (v: number) => string; label: string }[];
  x?: number;
  y: number;
  w?: number;
}> = ({ t, at, avatar, handle, bio, stats, x = 72, y, w = 936 }) => {
  const p = ramp(t, at, 0.6);
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        padding: 34,
        boxSizing: "border-box",
        background: colors.white,
        borderRadius: 34,
        border: "2px solid rgba(23,33,28,0.10)",
        boxShadow: colors.shadowMedium,
        opacity: p,
        transform: `translateY(${(1 - p) * 40}px)`,
        fontFamily: font,
        color: colors.ink,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
        <div style={{ width: 132, height: 132, borderRadius: 99, padding: 5, background: `conic-gradient(${KEY}, ${colors.captionGreenOnPaper}, ${KEY})` }}>
          <Img src={staticFile(avatar)} style={{ width: "100%", height: "100%", borderRadius: 99, objectFit: "cover", border: "4px solid #fff", boxSizing: "border-box" }} />
        </div>
        <div>
          <div style={{ fontSize: 52, fontWeight: 900, letterSpacing: -1.4, display: "flex", alignItems: "center", gap: 12 }}>
            {handle}
            <span style={{ display: "inline-flex", width: 34, height: 34, borderRadius: 99, background: "#20A0FF", color: "#fff", fontSize: 22, alignItems: "center", justifyContent: "center" }}>✓</span>
          </div>
          <div style={{ fontSize: 26, fontWeight: 500, color: colors.muted, marginTop: 4 }}>{bio}</div>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-around", marginTop: 30, paddingTop: 24, borderTop: "1.5px solid rgba(23,33,28,0.08)" }}>
        {stats.map((s, i) => (
          <div key={s.label} style={{ textAlign: "center" }}>
            <div style={{ fontSize: 60, fontWeight: 900, letterSpacing: -1.5, fontVariantNumeric: "tabular-nums" }}>{s.fmt(roll(t, at + 0.3 + i * 0.15, 1.3, s.value))}</div>
            <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: 2.4, color: colors.muted, textTransform: "uppercase" }}>{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

/** DM / contact pill with a chat glyph; `pulse` adds a soft attention ring. */
export const ContactPill: React.FC<{ t: number; at: number; out?: number; label: string; value: string; x?: number; y: number; dark?: boolean }> = ({
  t,
  at,
  out,
  label,
  value,
  x,
  y,
  dark = false,
}) => {
  if (t < at) return null;
  const p = springIn(t, at, 200, 15);
  const o = out !== undefined ? 1 - ramp(t, out, 0.3) : 1;
  const ring = ((t - at) % 1.4) / 1.4;
  return (
    <div style={{ position: "absolute", left: x ?? 0, right: x === undefined ? 0 : undefined, top: y, display: "flex", justifyContent: "center", opacity: Math.min(1, p * 1.5) * o }}>
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          gap: 20,
          padding: "18px 34px 18px 18px",
          borderRadius: 999,
          background: dark ? "rgba(12,16,14,0.82)" : colors.white,
          border: `3px solid ${dark ? "rgba(255,255,255,0.18)" : colors.ink}`,
          boxShadow: "0 20px 50px rgba(0,0,0,0.25)",
          transform: `scale(${0.8 + 0.2 * p})`,
          fontFamily: font,
        }}
      >
        <div style={{ position: "absolute", inset: -6, borderRadius: 999, border: `3px solid ${KEY}`, opacity: (1 - ring) * 0.8, transform: `scale(${1 + ring * 0.12})` }} />
        <div style={{ width: 74, height: 74, borderRadius: 99, background: colors.captionGreenOnPaper, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={40} height={40} viewBox="0 0 24 24">
            <path d="M4 5h16v11H9l-5 4z" fill="#fff" />
          </svg>
        </div>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: 2.6, color: dark ? KEY : colors.goldDeep }}>{label}</div>
          <div style={{ fontSize: 46, fontWeight: 900, letterSpacing: -0.5, color: dark ? colors.white : colors.ink, fontVariantNumeric: "tabular-nums" }}>{value}</div>
        </div>
      </div>
    </div>
  );
};
