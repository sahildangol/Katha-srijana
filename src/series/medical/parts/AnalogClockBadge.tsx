import React from "react";
import { font } from "../../../theme";
import { medicalPalette } from "../palette";

const describeClockArc = (cx: number, cy: number, r: number, startDeg: number, endDeg: number): string => {
  const sweep = Math.min(359.9, Math.max(0, endDeg - startDeg));
  if (sweep <= 0.1) return "";
  const a0 = ((startDeg - 90) * Math.PI) / 180;
  const a1 = ((startDeg + sweep - 90) * Math.PI) / 180;
  const x0 = cx + r * Math.cos(a0);
  const y0 = cy + r * Math.sin(a0);
  const x1 = cx + r * Math.cos(a1);
  const y1 = cy + r * Math.sin(a1);
  const large = sweep > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`;
};

export const AnalogClockBadge: React.FC<{
  cx: number;
  cy: number;
  r: number;
  minutes: number;
  ease: number;
  dropFilter: string;
}> = ({ cx, cy, r, minutes, ease, dropFilter }) => {
  if (ease <= 0.01) return null;

  const minsVal = Math.max(0, minutes);
  const minAngle = minsVal * 6;
  const hrAngle = minsVal * 0.5;
  const sectorSweep = Math.min(359.9, hrAngle);

  return (
    <g
      opacity={ease}
      transform={`translate(${cx}, ${cy}) scale(${(0.92 + 0.08 * ease).toFixed(4)}) translate(${-cx}, ${-cy})`}
    >
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="#FFFFFF"
        stroke="rgba(23, 33, 28, 0.16)"
        strokeWidth={2.2}
        filter={dropFilter}
      />
      <circle cx={cx} cy={cy} r={r - 9} fill="none" stroke="rgba(122, 88, 5, 0.45)" strokeWidth={1.5} />

      {/* Elapsed time sector matched exactly to hour hand */}
      {sectorSweep > 0.5 ? (
        <path d={describeClockArc(cx, cy, r - 14, 0, sectorSweep)} fill="rgba(215, 43, 46, 0.14)" />
      ) : null}

      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        const outer = r - 14;
        const inner = i % 3 === 0 ? outer - 14 : outer - 8;
        return (
          <line
            key={`tick-${i}`}
            x1={cx + Math.sin(a) * inner}
            y1={cy - Math.cos(a) * inner}
            x2={cx + Math.sin(a) * outer}
            y2={cy - Math.cos(a) * outer}
            stroke={i % 3 === 0 ? medicalPalette.ink : "rgba(23, 33, 28, 0.35)"}
            strokeWidth={i % 3 === 0 ? 3 : 1.5}
            strokeLinecap="round"
          />
        );
      })}

      {/* Hour hand */}
      <line
        x1={cx}
        y1={cy}
        x2={cx + Math.sin((hrAngle * Math.PI) / 180) * (r * 0.46)}
        y2={cy - Math.cos((hrAngle * Math.PI) / 180) * (r * 0.46)}
        stroke={medicalPalette.ink}
        strokeWidth={5.5}
        strokeLinecap="round"
      />

      {/* Sweeping minute hand */}
      <line
        x1={cx}
        y1={cy}
        x2={cx + Math.sin((minAngle * Math.PI) / 180) * (r * 0.7)}
        y2={cy - Math.cos((minAngle * Math.PI) / 180) * (r * 0.7)}
        stroke={medicalPalette.arterialRed}
        strokeWidth={3.4}
        strokeLinecap="round"
      />

      <circle cx={cx} cy={cy} r={6.5} fill="#D4AF37" stroke={medicalPalette.ink} strokeWidth={2.2} />

      <text
        x={cx}
        y={cy + r + 46}
        textAnchor="middle"
        fontFamily={font}
        fontWeight={700}
        fontSize={36}
        letterSpacing={-0.6}
        fill={medicalPalette.ink}
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        {`${Math.round(minsVal)} MIN`}
      </text>
      <text
        x={cx}
        y={cy + r + 72}
        textAnchor="middle"
        fontFamily={font}
        fontWeight={600}
        fontSize={14}
        letterSpacing={1.8}
        fill={medicalPalette.ink}
        opacity={0.72}
      >
        ISCHEMIC TIME
      </text>
    </g>
  );
};
