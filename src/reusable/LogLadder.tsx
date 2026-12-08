// log-ladder — "how many times stronger" bars on a log scale; each bar rises on its cue with a counting label.
// Bars taller than the chart run off the top with a break mark (the "it doesn't even fit" moment).
import React from "react";
import { font, katha, keywordText } from "../theme";
import { ramp } from "./motion";

export type LadderItem = {
  label: string;
  /** Ratio to the first item (1 = baseline). */
  value: number;
  /** Text shown above the bar when fully grown, e.g. "×30,000". */
  display: string;
  at: number;
  color?: string;
  icon?: React.ReactNode;
};

const fmt = (n: number): string => Math.round(n).toLocaleString("en-US");

export const LogLadder: React.FC<{
  t: number;
  items: LadderItem[];
  /** log10 value that fills the chart height; bigger values overflow. */
  maxLog?: number;
  /** Chart box (absolute px). */
  left?: number;
  top?: number;
  width?: number;
  height?: number;
  dark?: boolean;
  note?: string;
  grow?: number;
}> = ({ t, items, maxLog = 2.6, left = 90, top = 470, width = 900, height = 760, dark = false, note, grow = 1.1 }) => {
  const ink = dark ? "#F4EEE2" : katha.ink;
  const colW = width / items.length;
  const barW = Math.min(190, colW * 0.62);
  const base = 34;
  const labelH = 120;
  const chartH = height - labelH;
  return (
    <div style={{ position: "absolute", left, top, width, height }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: chartH, height: 4, background: ink, opacity: 0.8, borderRadius: 2 }} />
      {items.map((it, i) => {
        const p = ramp(t, it.at, grow);
        if (t < it.at - 0.01) return null;
        const full = base + (Math.log10(Math.max(1, it.value)) / maxLog) * (chartH - base);
        const h = full * p;
        const over = h > chartH + 60;
        const shown = Math.min(h, chartH + 60);
        const x = colW * i + (colW - barW) / 2;
        const num = 1 + (it.value - 1) * Math.pow(p, 3);
        const color = it.color ?? katha.teal;
        return (
          <React.Fragment key={it.label}>
            <div
              style={{
                position: "absolute",
                left: x,
                top: chartH - shown,
                width: barW,
                height: shown,
                background: color,
                borderRadius: "22px 22px 0 0",
                border: `4px solid ${katha.ink}`,
                borderBottom: "none",
                boxSizing: "border-box",
              }}
            >
              {over ? (
                <svg width={barW} height={40} style={{ position: "absolute", top: 18, left: -4 }} viewBox={`0 0 ${barW} 40`}>
                  <polyline points={Array.from({ length: 7 }, (_, k) => `${(k * barW) / 6},${k % 2 ? 30 : 10}`).join(" ")} fill="none" stroke={dark ? katha.night : katha.lokta} strokeWidth={10} />
                </svg>
              ) : null}
            </div>
            <div
              style={{
                position: "absolute",
                left: x + barW / 2,
                top: over ? -10 : chartH - shown - 86,
                transform: "translateX(-50%)",
                fontFamily: font,
                fontSize: 64,
                ...keywordText(64),
                whiteSpace: "nowrap",
                opacity: Math.min(1, p * 2),
              }}
            >
              {p >= 0.999 ? it.display : `×${fmt(num)}`}
            </div>
            <div style={{ position: "absolute", left: colW * i, width: colW, top: chartH + 18, textAlign: "center", color: ink, fontFamily: font, opacity: Math.min(1, p * 2) }}>
              {it.icon ? <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}>{it.icon}</div> : null}
              <div style={{ fontWeight: 800, fontSize: 36, lineHeight: 1.1 }}>{it.label}</div>
            </div>
          </React.Fragment>
        );
      })}
      {note ? (
        <div style={{ position: "absolute", right: 0, top: chartH + labelH - 10, fontFamily: font, fontSize: 22, fontWeight: 500, color: ink, opacity: 0.55 }}>{note}</div>
      ) : null}
    </div>
  );
};
