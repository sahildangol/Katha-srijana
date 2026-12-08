import React from "react";
import { useCurrentFrame } from "remotion";
import { colors, font, gradients } from "../../../theme";

export const GoldBar: React.FC<{
  w?: number;
  h?: number;
  label?: string;
  shine?: number;
  style?: React.CSSProperties;
}> = ({ w = 220, h = 82, label = "", shine = 0, style }) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: h * 0.18,
      background: gradients.goldPlate,
      border: "1.5px solid #FFF8B5",
      boxShadow:
        "inset 0 2px 4px rgba(255,255,255,0.6), inset 0 -3px 8px rgba(0,0,0,0.28), 0 12px 28px rgba(212,175,55,0.30)",
      position: "relative",
      overflow: "hidden",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: font,
      fontSize: h * 0.2,
      fontWeight: 700,
      letterSpacing: 2,
      color: "rgba(92,67,0,0.80)",
      ...style,
    }}
  >
    <div style={{ position: "absolute", inset: h * 0.1, borderRadius: h * 0.1, border: "1px solid rgba(255,255,255,0.55)" }} />
    <div
      style={{
        position: "absolute",
        top: -h,
        bottom: -h,
        left: `${shine * 160 - 40}%`,
        width: w * 0.22,
        background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)",
        transform: "rotate(22deg)",
      }}
    />
    {label}
  </div>
);

export const GoldStack: React.FC<{
  rows?: number;
  scale?: number;
  style?: React.CSSProperties;
}> = ({ rows = 3, scale = 1, style }) => {
  const f = useCurrentFrame();
  const shine = (f % 90) / 90;
  return (
    <div style={{ transform: `scale(${scale})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, ...style }}>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} style={{ display: "flex", gap: 6, marginLeft: r === rows - 1 ? 0 : r % 2 ? 22 : 0 }}>
          <GoldBar w={200} h={72} shine={shine} />
          <GoldBar w={200} h={72} shine={(shine + 0.5) % 1} />
          {r < rows - 1 ? <GoldBar w={200} h={72} shine={(shine + 0.25) % 1} /> : null}
        </div>
      ))}
    </div>
  );
};

export const CashStack: React.FC<{ h?: number; opacity?: number }> = ({ h = 150, opacity = 1 }) => (
  <div style={{ width: 120, height: h, position: "relative", opacity }}>
    {Array.from({ length: 6 }).map((_, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          bottom: i * (h - 26) * 0.18,
          left: i % 2 ? 5 : 0,
          width: 112,
          height: h * 0.22,
          borderRadius: 8,
          background: "linear-gradient(160deg, #DFF3D2 0%, #A8DE8A 55%, #6FBF52 100%)",
          border: "1.5px solid rgba(23,33,28,0.30)",
          boxShadow: "0 6px 14px rgba(23,33,28,0.16)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: font,
          fontWeight: 700,
          fontSize: 18,
          color: "#25521C",
        }}
      >
        $
      </div>
    ))}
  </div>
);

export const BankNode: React.FC<{
  label: string;
  sub?: string;
  w?: number;
  accent?: string;
}> = ({ label, sub, w = 220, accent = colors.ink }) => (
  <div style={{ width: w, backgroundColor: "rgba(255,255,255,0.96)", border: "2px solid rgba(23,33,28,0.12)", borderRadius: 20, padding: "18px 14px", textAlign: "center", boxShadow: "0 16px 38px rgba(23,33,28,0.10)" }}>
    <div style={{ fontFamily: font, fontSize: 21, fontWeight: 700, color: accent, letterSpacing: 0.6, lineHeight: 1.15 }}>{label}</div>
    {sub ? <div style={{ fontFamily: font, fontSize: 15, fontWeight: 500, color: colors.muted, marginTop: 4, lineHeight: 1.2 }}>{sub}</div> : null}
  </div>
);

export const FlowArrow: React.FC<{
  w?: number;
  color?: string;
  p?: number;
  label?: string;
  reverse?: boolean;
  dashed?: boolean;
}> = ({ w = 160, color = colors.goldDeep, p = 1, label, reverse = false, dashed = false }) => (
  <div style={{ width: w, opacity: p, display: "flex", flexDirection: "column", alignItems: "center" }}>
    {label ? <div style={{ fontFamily: font, fontSize: 15, fontWeight: 700, letterSpacing: 1.6, color, marginBottom: 6, whiteSpace: "nowrap" }}>{label}</div> : null}
    <svg width={w} height={30} viewBox={`0 0 ${w} 30`}>
      <line x1="2" y1="15" x2={w - 12} y2="15" stroke={color} strokeWidth={4} strokeLinecap="round" strokeDasharray={dashed ? "8 7" : undefined} strokeDashoffset={dashed ? (1 - p) * 60 : 0} />
      <path d={reverse ? "M2 15 l14 -10 v20 z" : `M${w - 2} 15 l-14 -10 v20 z`} fill={color} />
    </svg>
  </div>
);
