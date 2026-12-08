// kinetic-headline — words rise out of a mask on their own cue (AGENTS rule 7 contrast).
// kind: key = weight-900 keyword gold with dark stroke; ink = weight-900 ink;
// soft = italic medium connecting word; green / red = signal colours; white = on footage.
import React from "react";
import { colors, font, keywordText } from "../theme";
import { ramp, springIn } from "./motion";


export type KineticWord = { text: string; at: number; kind?: "key" | "ink" | "soft" | "green" | "red" | "white" };

export const KineticHeadline: React.FC<{
  t: number;
  words: KineticWord[];
  top: number;
  size?: number;
  /** Exit cue (fade + lift). */
  out?: number;
  align?: "center" | "left";
  left?: number;
  right?: number;
  lineHeight?: number;
  /** Over talking-head footage: soft words render white italic with shadow. */
  video?: boolean;
  /** Calm motion: 0.6 s eased rise + fade, no overshoot or tilt. */
  calm?: boolean;
}> = ({ t, words, top, size = 96, out, align = "center", left = 72, right = 72, lineHeight = 1.06, video = false, calm = false }) => {
  const exit = out !== undefined ? ramp(t, out, calm ? 0.45 : 0.28) : 0;
  return (
    <div
      style={{
        position: "absolute",
        left,
        right,
        top,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        alignItems: "baseline",
        columnGap: size * 0.26,
        fontFamily: font,
        lineHeight,
        opacity: 1 - exit,
        transform: `translateY(${-30 * exit}px)`,
      }}
    >
      {words.map((w, i) => {
        const p = calm ? ramp(t, w.at, 0.6) : springIn(t, w.at, 210, 15);
        const shown = t >= w.at;
        const kind = w.kind ?? "ink";
        const base: React.CSSProperties =
          kind === "key"
            ? keywordText(size)
            : kind === "soft"
              ? video
                ? { color: "rgba(255,255,255,0.94)", fontWeight: 500, fontStyle: "italic", fontSize: size * 0.62, textShadow: "0 4px 18px rgba(0,0,0,0.7)" }
                : { color: colors.muted, fontWeight: 500, fontStyle: "italic", fontSize: size * 0.62 }
              : kind === "green"
                ? { color: colors.captionActiveOnPaper, fontWeight: 900 }
                : kind === "red"
                  ? { color: colors.negative, fontWeight: 900 }
                  : kind === "white"
                    ? { color: "#FFFFFF", fontWeight: 900, textShadow: "0 6px 26px rgba(0,0,0,0.55)" }
                    : { color: colors.ink, fontWeight: 900 };
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: size * 0.08, marginBottom: -size * 0.08 }}>
            <span
              style={{
                display: "inline-block",
                fontSize: size,
                letterSpacing: kind === "soft" ? 0 : -size * 0.025,
                transform: calm
                  ? `translateY(${(1 - p) * size * 0.45}px)`
                  : `translateY(${shown ? (1 - p) * size * 1.05 : size * 1.2}px) rotate(${kind === "soft" ? 0 : (1 - p) * 4}deg)`,
                opacity: shown ? (calm ? p : 1) : 0,
                ...base,
              }}
            >
              {w.text}
            </span>
          </span>
        );
      })}
    </div>
  );
};
