// nepse-files-intro-lockup — calm Remotion series intro on clean paper, cut to the
// spoken "Welcome to Episode N of the NEPSE Files". Brand candles draw on "Welcome",
// the EPISODE pill on "Episode", the number on N, the wordmark on "NEPSE Files".
// All cue times are props (word timestamps, seconds); `t` is the same timeline.
import React from "react";
import { AbsoluteFill } from "remotion";
import { colors, font } from "../../theme";
import { KineticHeadline } from "../../reusable/KineticHeadline";
import { Candle, Geom } from "../../reusable/LiveCandleStage";
import { glide, ramp, windowed } from "../../reusable/motion";
import { clamp01 } from "../../reusable/timing";

export type IntroCues = {
  start: number;
  welcome: number;
  to?: number;
  episode: number;
  number: number;
  nepse: number;
  files: number;
  end: number;
};

const ease = (t: number, at: number, dur = 0.6): number => 1 - Math.pow(1 - clamp01((t - at) / dur), 3);

export const NepseFilesIntroLockup: React.FC<{ t: number; cues: IntroCues; episode: string; subtitle: string }> = ({ t, cues, episode, subtitle }) => {
  const wick = ease(t, cues.welcome, 0.45);
  const body = ease(t, cues.welcome + 0.26, 0.5);
  const red = ease(t, cues.welcome + 0.46, 0.5);
  const pill = ease(t, cues.episode, 0.55);
  const num = ease(t, cues.number, 0.5);
  const out = ramp(t, cues.end - 0.2, 0.2);
  const g: Geom = { top: 560, bottom: 900, min: 0, max: 10, cx: 540, bodyW: 120, left: 0, right: 1080 };
  return (
    <AbsoluteFill style={{ backgroundColor: colors.paper, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(23,33,28,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(23,33,28,0.055) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          maskImage: "radial-gradient(circle at 50% 45%, black 55%, transparent 95%)",
        }}
      />
      <div style={{ position: "absolute", inset: 0, opacity: 1 - out, transform: `scale(${1 + 0.05 * glide(t, cues.start, cues.end)})`, transformOrigin: "540px 860px" }}>
        <KineticHeadline calm t={t} top={400} size={60} words={[{ text: "WELCOME", at: cues.welcome, kind: "soft" }, ...(cues.to ? [{ text: "to", at: cues.to, kind: "soft" as const }] : [])]} />
        <Candle g={g} open={2.8} close={2.8 + 5.2 * body} high={2.8 + 6.8 * wick} low={2.8 - 2.0 * wick} cx={480} bodyW={110} tone="green" glow={0.6 * body} opacity={wick} />
        <Candle g={g} open={7.2} close={7.2 - 3.6 * red} high={7.2 + 1.4 * red} low={7.2 - 5.0 * red} cx={620} bodyW={110} tone="red" opacity={red} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 950, display: "flex", justifyContent: "center", opacity: pill, transform: `translateY(${(1 - pill) * 30}px)` }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 14, padding: "10px 30px", borderRadius: 40, background: colors.ink, fontFamily: font, fontWeight: 900, letterSpacing: 4, color: "#FFFFFF", fontSize: 40 }}>
            EPISODE
            <span style={{ color: "#FFE033", fontSize: 48, opacity: num, display: "inline-block", transform: `scale(${0.7 + 0.3 * num})` }}>{episode}</span>
          </div>
        </div>
        <KineticHeadline calm t={t} top={1050} size={140} words={[{ text: "NEPSE", at: cues.nepse }, { text: "FILES", at: cues.files, kind: "key" }]} />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1222,
            textAlign: "center",
            fontFamily: font,
            fontSize: 30,
            fontWeight: 800,
            letterSpacing: 6,
            color: colors.muted,
            textTransform: "uppercase",
            opacity: windowed(t, cues.files + 0.14, cues.end + 0.1, 0.3, 0.1),
          }}
        >
          {subtitle}
        </div>
      </div>
    </AbsoluteFill>
  );
};
