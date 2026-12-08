import React from "react";
import { colors, font } from "../../../theme";
import { at, useT } from "../../../reusable/timing";

const NOTE_POSITIONS = [
  { left: 28, top: 1075, rot: -12 },
  { left: 148, top: 1165, rot: 8 },
  { left: 22, top: 1238, rot: 4 },
  { left: 942, top: 1075, rot: 12 },
  { left: 824, top: 1160, rot: -8 },
  { left: 950, top: 1238, rot: 5 },
];

/**
 * A translucent overlay for a talking-head hook: floating notes, a hero word
 * and a gold rule. Keep the face above y~900 clear. Use local scene time.
 */
export const MoneyOverlay: React.FC<{
  label?: string;
  sublabel?: string;
  startAt?: number;
  wordAt?: number;
  subAt?: number;
}> = ({ label = "BILLIONS", sublabel = "IN FOREIGN RESERVES", startAt = 2.05, wordAt = 2.32, subAt = 3.62 }) => {
  const t = useT();
  const wash = at(t, startAt, 0.55);
  const word = at(t, wordAt, 0.4);
  const sub = at(t, subAt, 0.45);

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: wash }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, bottom: 0, background: "linear-gradient(180deg, rgba(23,33,28,0) 0%, rgba(23,33,28,0.62) 52%, rgba(23,33,28,0.84) 100%)" }} />

      {NOTE_POSITIONS.map((n, i) => {
        const p = at(t, startAt + 0.07 + i * 0.05, 0.45);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: n.left,
              top: n.top,
              width: 108,
              height: 56,
              borderRadius: 8,
              background: "linear-gradient(155deg, #DFF3D2 0%, #A8DE8A 55%, #6FBF52 100%)",
              border: "1.5px solid rgba(255,255,255,0.55)",
              boxShadow: "0 10px 22px rgba(0,0,0,0.28)",
              transform: `rotate(${n.rot}deg) translateY(${(1 - p) * 26}px) scale(${0.9 + p * 0.1})`,
              opacity: p * 0.96,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: font,
              fontWeight: 700,
              fontSize: 26,
              color: "#25521C",
            }}
          >
            $
          </div>
        );
      })}

      <div style={{ position: "absolute", left: 72, right: 72, top: 1002, textAlign: "center", opacity: word, transform: `translateY(${(1 - word) * 16}px) scale(${0.94 + word * 0.06})` }}>
        <div style={{ fontFamily: font, fontSize: 122, fontWeight: 700, lineHeight: 0.95, letterSpacing: -5, color: colors.paper, textShadow: "0 4px 24px rgba(0,0,0,0.65)" }}>
          {label}
        </div>
        <div style={{ width: 230, height: 6, borderRadius: 99, backgroundColor: colors.gold, margin: "16px auto 0", boxShadow: "0 0 22px rgba(255,215,0,0.55)" }} />
      </div>

      <div style={{ position: "absolute", left: 72, right: 72, top: 1158, textAlign: "center", opacity: sub, transform: `translateY(${(1 - sub) * 10}px)` }}>
        <div style={{ fontFamily: font, fontSize: 24, fontWeight: 700, letterSpacing: 5, color: colors.gold, textShadow: "0 2px 12px rgba(0,0,0,0.8)" }}>
          {sublabel}
        </div>
      </div>
    </div>
  );
};
