import React from "react";

/** Heartbeat / sonar rings rippling out from (x, y): one pair every `period` s from `from`; `strength` 0..1 fades them. */
export const PulseRings: React.FC<{ t: number; x: number; y: number; from: number; period: number; reach: number; color: string; strength: number; width?: number }> = ({
  t, x, y, from, period, reach, color, strength, width = 5,
}) => {
  if (strength <= 0.01 || t < from) return null;
  const k = (t - from) / period;
  return (
    <>
      {[0, 1].map((i) => {
        const ph = (k - i * 0.5 + 10) % 1;
        const r = 40 + reach * ph;
        return (
          <div
            key={i}
            style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", border: `${width}px solid ${color}`, opacity: strength * (1 - ph) * 0.7 }}
          />
        );
      })}
    </>
  );
};
