// fine-tally — interactive "count your fines" system. `FineHud`: compact running total with rolling digits and
// one pip per offence. `FineTicket`: the full ticket for the twist — rows, amount column that switches with the
// offence tier, stamps (e.g. CLASS) per row, and a big total. Katha-branded tally, not an official document.
import React from "react";
import { font, katha, keywordText } from "../theme";
import { ramp, springIn } from "./motion";
import { RoadSign, type SignKind } from "./RoadSign";

const rs = (n: number): string => `Rs ${Math.round(n).toLocaleString("en-US")}`;

/** Value that eases from the previous step to the current one over `dur` after each step time. */
export const steppedValue = (t: number, steps: [number, number][], dur = 0.5): number => {
  let v = 0;
  let prev = 0;
  for (const [at, val] of steps) {
    if (t < at) break;
    const p = ramp(t, at, dur);
    v = prev + (val - prev) * p;
    prev = val;
  }
  return v;
};

export const FineHud: React.FC<{
  t: number;
  at: number;
  /** [time, total] steps. */
  steps: [number, number][];
  count: number;
  label?: string;
  out?: number;
  top?: number;
  /** Day mood: lokta-white card, teal hairline. */
  light?: boolean;
}> = ({ t, at, steps, count, label = "YOUR FINES", out, top = 262, light = false }) => {
  if (t < at) return null;
  const a = ramp(t, at, 0.5);
  const o = out !== undefined ? 1 - ramp(t, out, 0.35) : 1;
  const value = steppedValue(t, steps);
  const done = steps.filter(([s]) => t >= s).length;
  const lastAt = [...steps].reverse().find(([s]) => t >= s)?.[0] ?? -9;
  const bump = t - lastAt < 0.35 ? 1 + 0.08 * Math.sin(((t - lastAt) / 0.35) * Math.PI) : 1;
  return (
    <div style={{ position: "absolute", left: 70, top, opacity: a * o, transform: `translateY(${(1 - a) * -20}px)` }}>
      <div style={{ padding: "18px 30px 20px", borderRadius: 28, background: light ? "#FBF8F1" : "rgba(14,26,28,0.82)", border: `3px solid ${light ? katha.ink : katha.teal}`, boxShadow: light ? "0 14px 30px rgba(20,32,31,0.14)" : "0 18px 40px rgba(0,0,0,0.35)" }}>
        <div style={{ fontFamily: font, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: light ? katha.tealDeep : katha.tealLight }}>{label}</div>
        <div style={{ fontFamily: font, fontSize: 76, lineHeight: 1.05, transform: `scale(${bump})`, transformOrigin: "0% 50%", ...keywordText(76) }}>{rs(value)}</div>
        <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
          {Array.from({ length: count }, (_, i) => (
            <div key={i} style={{ width: 34, height: 12, borderRadius: 6, background: i < done ? katha.marigold : light ? "rgba(20,32,31,0.12)" : "rgba(244,238,226,0.2)", border: `2px solid ${i < done ? katha.ink : "transparent"}` }} />
          ))}
        </div>
      </div>
    </div>
  );
};

export type TicketRow = { kind: SignKind; label: string; stampAt?: number; stamp?: string };

export const FineTicket: React.FC<{
  t: number;
  at: number;
  rows: TicketRow[];
  /** [time, per-row amount] tiers, e.g. [[31.3, 500], [34.9, 1000], [36.4, 1500]]. */
  tiers: [number, number][];
  tierLabels: string[];
  totalPrefix?: (tier: number) => string;
  footnote?: string;
  /** From this time the total becomes "Rs ?" (the viewer's own total). */
  mysteryAt?: number;
  /** From this time each row gets an empty tick box ("count yours"). */
  checkAt?: number;
  out?: number;
  top?: number;
}> = ({ t, at, rows, tiers, tierLabels, totalPrefix, footnote, mysteryAt, checkAt, out, top = 400 }) => {
  if (t < at) return null;
  const a = springIn(t, at, 150, 17);
  const o = out !== undefined ? 1 - ramp(t, out, 0.4) : 1;
  const per = steppedValue(t, tiers, 0.45) || tiers[0][1];
  const tierIdx = Math.max(0, tiers.filter(([s]) => t >= s).length - 1);
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top, opacity: Math.min(1, a * 1.3) * o, transform: `translateY(${(1 - a) * 80}px) rotate(${(1 - a) * 3}deg)` }}>
      <div style={{ borderRadius: 30, background: "#FBF8F1", boxShadow: "0 40px 90px rgba(0,0,0,0.5)", overflow: "hidden", border: `4px solid ${katha.ink}` }}>
        <div style={{ background: katha.teal, padding: "20px 34px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: font, fontWeight: 800, fontSize: 34, letterSpacing: 2, color: "#FFFFFF" }}>FINE TALLY</div>
          <div style={{ fontFamily: font, fontWeight: 800, fontSize: 28, padding: "6px 18px", borderRadius: 999, background: katha.marigold, color: katha.ink, border: `3px solid ${katha.ink}` }}>{tierLabels[tierIdx]}</div>
        </div>
        {rows.map((r, i) => {
          const rowIn = ramp(t, at + 0.08 * i, 0.4);
          const st = r.stampAt !== undefined && t >= r.stampAt ? springIn(t, r.stampAt, 260, 14) : 0;
          return (
            <div key={i} style={{ position: "relative", display: "flex", alignItems: "center", gap: 18, padding: "12px 30px", borderBottom: "2px dashed rgba(20,32,31,0.18)", opacity: rowIn, transform: `translateX(${(1 - rowIn) * 30}px)` }}>
              {checkAt !== undefined && t >= checkAt ? (
                <div style={{ width: 46, height: 46, flex: "none", borderRadius: 10, border: `4px solid ${katha.ink}`, background: "#FFFFFF", transform: `scale(${springIn(t, checkAt + 0.07 * i, 260, 14)})` }} />
              ) : null}
              <div style={{ width: 78, height: 78, flex: "none" }}>
                <RoadSign kind={r.kind} t={t} at={-1} size={74} />
              </div>
              <div style={{ flex: 1, fontFamily: font, fontWeight: 700, fontSize: 32, color: katha.ink }}>{r.label}</div>
              <div style={{ fontFamily: font, fontWeight: 900, fontSize: 36, color: katha.ink, fontVariantNumeric: "tabular-nums" }}>{rs(per)}</div>
              {st > 0 ? (
                <div style={{ position: "absolute", right: 210, top: "50%", transform: `translateY(-50%) rotate(-8deg) scale(${1.8 - 0.8 * st})`, opacity: Math.min(1, st * 1.5), padding: "4px 16px", border: `5px solid ${katha.sindoor}`, borderRadius: 12, color: katha.sindoor, fontFamily: font, fontWeight: 900, fontSize: 30, background: "rgba(251,248,241,0.92)" }}>
                  {r.stamp ?? "CLASS"}
                </div>
              ) : null}
            </div>
          );
        })}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "20px 30px 24px" }}>
          <div style={{ fontFamily: font, fontWeight: 800, fontSize: 34, color: katha.ink }}>TOTAL</div>
          {mysteryAt !== undefined && t >= mysteryAt ? (
            <div style={{ fontFamily: font, fontSize: 96, transform: `scale(${1 + 0.06 * Math.sin((t - mysteryAt) * 6)})`, ...keywordText(96) }}>Rs ?</div>
          ) : (
            <div style={{ fontFamily: font, fontSize: 80, ...keywordText(80) }}>
              {totalPrefix ? totalPrefix(tierIdx) : ""}
              {rs(per * rows.length)}
            </div>
          )}
        </div>
        {footnote ? <div style={{ padding: "0 30px 20px", fontFamily: font, fontWeight: 500, fontSize: 22, color: katha.muted }}>{footnote}</div> : null}
      </div>
    </div>
  );
};
