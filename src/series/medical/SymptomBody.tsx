import React, { useId } from "react";
import { font } from "../../theme";
import { clamp01 } from "../../reusable/timing";
import { medicalPalette } from "./palette";

export type SymptomZoneId = "chest" | "leftArm" | "jaw" | "back" | "breath" | "sweat";

export type SymptomZoneSpec = {
  id: SymptomZoneId;
  /** Scene clock time (seconds) when this zone starts glowing. */
  at: number;
  /** Optional label displayed with a leader line. */
  label?: string;
};

export type SymptomBodyProps = {
  /** Scene clock in seconds. */
  t: number;
  /** Rendered width in px (viewBox 680x660, scaled proportionally). */
  size?: number;
  /** List of symptomatic zones with activation timestamps and optional labels. */
  zones: SymptomZoneSpec[];
  /** Multiplies label font sizes (default 1; ~1.8 for phone-legible episode use). */
  labelScale?: number;
  style?: React.CSSProperties;
};

const SYM_W = 680;
const SYM_H = 660;

// Upper body front view centered at x=304 (viewer's right = patient's left arm)
const HEAD_CONTOUR =
  "M 264 114 " +
  "C 256 76, 274 44, 304 44 " +
  "C 334 44, 352 76, 344 114 " +
  "C 343 136, 336 156, 326 168 " +
  "C 316 179, 309 182, 304 182 " +
  "C 299 182, 292 179, 282 168 " +
  "C 272 156, 265 136, 264 114 Z";

const TORSO_ARMS_OUTLINE =
  "M 278 164 " +
  "C 278 192, 272 206, 250 214 " +
  "C 214 226, 174 232, 152 252 " +
  "C 132 270, 126 306, 120 356 " +
  "L 104 472 C 102 496, 108 524, 114 548 " +
  "L 146 546 C 146 516, 152 478, 160 444 " +
  "L 176 346 " +
  "C 178 394, 184 448, 192 504 " +
  "L 196 588 L 412 588 L 416 504 " +
  "C 424 448, 430 394, 432 346 " +
  "L 448 444 C 456 478, 462 516, 462 546 " +
  "L 494 548 C 500 524, 506 496, 504 472 " +
  "L 488 356 C 482 306, 476 270, 456 252 " +
  "C 434 232, 394 226, 358 214 " +
  "C 336 206, 330 192, 330 164";

const CLAVICLES = [
  "M 294 226 C 266 226, 224 226, 188 242",
  "M 314 226 C 342 226, 384 226, 420 242",
];

const ANATOMICAL_DETAILS = [
  "M 262 106 C 254 108, 254 128, 263 132",
  "M 346 106 C 354 108, 354 128, 345 132",
  "M 278 184 C 284 204, 294 218, 298 228",
  "M 330 184 C 324 204, 314 218, 310 228",
  "M 196 312 C 228 332, 268 334, 292 318",
  "M 412 312 C 380 332, 340 334, 316 318",
  "M 224 426 C 254 402, 282 384, 304 374 C 326 384, 354 402, 384 426",
  "M 304 234 L 304 364",
];

const REAR_INSET_OUTLINE =
  "M -20 -34 C -20 -45, -11 -52, 0 -52 C 11 -52, 20 -45, 20 -34 C 20 -22, 14 -15, 11 -13 " +
  "C 13 -6, 20 0, 33 6 C 44 12, 49 22, 49 40 L 42 58 L -42 58 L -49 40 C -49 22, -44 12, -33 6 " +
  "C -20 0, -13 -6, -11 -13 C -14 -15, -20 -22, -20 -34 Z";

const renderPulseGlow = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rotDeg: number,
  t: number,
  at: number,
  gradId: string,
  key: string,
) => {
  const p = clamp01((t - at) / 0.45);
  const ease = 1 - Math.pow(1 - p, 3);
  if (ease <= 0.01) return null;

  const localT = Math.max(0, t - at);
  const breath = 0.88 + 0.12 * Math.sin(localT * 5.2);
  const ring1 = (localT * 0.85) % 1;
  const ring2 = (localT * 0.85 + 0.5) % 1;

  return (
    <g key={key} opacity={ease} transform={`translate(${cx}, ${cy}) rotate(${rotDeg})`}>
      <ellipse cx={0} cy={0} rx={rx * breath} ry={ry * breath} fill={`url(#${gradId})`} />
      {[ring1, ring2].map((rp, idx) => (
        <ellipse
          key={idx}
          cx={0}
          cy={0}
          rx={rx * (0.35 + 0.65 * rp)}
          ry={ry * (0.35 + 0.65 * rp)}
          fill="none"
          stroke={medicalPalette.symptomRed}
          strokeWidth={1.8}
          strokeOpacity={(1 - rp) * 0.52}
        />
      ))}
    </g>
  );
};

export const SymptomBody: React.FC<SymptomBodyProps> = ({ t, size = 800, zones, style, labelScale = 1}) => {
  const uid = useId().replace(/:/g, "");
  const h = Math.round((size * SYM_H) / SYM_W);
  const zoneMap = new Map<SymptomZoneId, SymptomZoneSpec>();
  for (const z of zones) zoneMap.set(z.id, z);

  const chestZ = zoneMap.get("chest");
  const armZ = zoneMap.get("leftArm");
  const jawZ = zoneMap.get("jaw");
  const backZ = zoneMap.get("back");
  const breathZ = zoneMap.get("breath");
  const sweatZ = zoneMap.get("sweat");

  const insetCx = 82;
  const insetCy = 132;

  // Clean open-paper label coordinates well outside body outline without crossing glows
  const labelAnchor: Record<SymptomZoneId, { ax: number; ay: number; kx: number; lx: number; ly: number; align: "start" | "end" }> = {
    jaw: { ax: 332, ay: 150, kx: 518, lx: 658, ly: 124, align: "end" },
    chest: { ax: 318, ay: 298, kx: 492, lx: 658, ly: 222, align: "end" },
    leftArm: { ax: 472, ay: 394, kx: 534, lx: 658, ly: 432, align: "end" },
    back: { ax: insetCx, ay: insetCy - 60, kx: insetCx, lx: insetCx, ly: 42, align: "start" },
    breath: { ax: 252, ay: 300, kx: 130, lx: -90, ly: 300, align: "start" },
    sweat: { ax: 210, ay: 330, kx: 100, lx: -90, ly: 420, align: "start" },
  };

  return (
    <svg
      width={size}
      height={h}
      viewBox={`0 0 ${SYM_W} ${SYM_H}`}
      style={{ overflow: "visible", display: "block", ...style }}
    >
      <defs>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={medicalPalette.symptomRed} stopOpacity={0.78} />
          <stop offset="45%" stopColor={medicalPalette.symptomRed} stopOpacity={0.34} />
          <stop offset="100%" stopColor={medicalPalette.symptomRed} stopOpacity={0} />
        </radialGradient>

        <linearGradient id={`${uid}-bodyWash`} x1="15%" y1="5%" x2="85%" y2="95%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.94} />
          <stop offset="100%" stopColor="#ECEFE8" stopOpacity={0.68} />
        </linearGradient>

        <clipPath id={`${uid}-rearClip`}>
          <circle cx={insetCx} cy={insetCy} r={60} />
        </clipPath>
      </defs>

      {backZ ? (
        (() => {
          const bp = clamp01((t - backZ.at) / 0.45);
          const bease = 1 - Math.pow(1 - bp, 3);
          const pulse = 0.9 + 0.1 * Math.sin(Math.max(0, t - backZ.at) * 5.2);
          return bease > 0.01 ? (
            <g opacity={bease}>
              <ellipse cx={304} cy={262} rx={76 * pulse} ry={44 * pulse} fill={`url(#${uid}-glow)`} opacity={0.45} />
              <ellipse
                cx={304}
                cy={262}
                rx={64}
                ry={34}
                fill="none"
                stroke={medicalPalette.symptomRed}
                strokeWidth={1.6}
                strokeDasharray="6 5"
                strokeOpacity={0.62}
              />
            </g>
          ) : null;
        })()
      ) : null}

      <g>
        <path d={TORSO_ARMS_OUTLINE} fill={`url(#${uid}-bodyWash)`} stroke={medicalPalette.ink} strokeWidth={2.2} strokeLinejoin="round" />
        <path d={HEAD_CONTOUR} fill={`url(#${uid}-bodyWash)`} stroke={medicalPalette.ink} strokeWidth={2.2} strokeLinejoin="round" />

        {CLAVICLES.map((d, i) => (
          <path key={`cl-${i}`} d={d} fill="none" stroke={medicalPalette.ink} strokeWidth={1.5} strokeOpacity={0.65} strokeLinecap="round" />
        ))}
        {ANATOMICAL_DETAILS.map((d, i) => (
          <path key={`ad-${i}`} d={d} fill="none" stroke={medicalPalette.ink} strokeWidth={1.15} strokeOpacity={0.28} strokeLinecap="round" />
        ))}
      </g>

      {breathZ ? (
        (() => {
          const bp = clamp01((t - breathZ.at) / 0.45);
          const e = 1 - Math.pow(1 - bp, 3);
          if (e <= 0.01) return null;
          // fast, shallow breathing: both lungs swell on a short cycle
          const s = 1 + 0.07 * Math.sin(Math.max(0, t - breathZ.at) * 9);
          return (
            <g opacity={e}>
              {[[262, 300, 6], [346, 300, -6]].map(([cx, cy, rot], i) => (
                <g key={i} transform={`translate(${cx}, ${cy}) rotate(${rot}) scale(${s})`}>
                  <ellipse cx={0} cy={0} rx={40} ry={66} fill={`url(#${uid}-glow)`} opacity={0.7} />
                  <ellipse cx={0} cy={0} rx={34} ry={58} fill="none" stroke={medicalPalette.symptomRed} strokeWidth={1.6} strokeDasharray="5 5" strokeOpacity={0.7} />
                </g>
              ))}
            </g>
          );
        })()
      ) : null}
      {sweatZ ? (
        (() => {
          const local = Math.max(0, t - sweatZ.at);
          const drops: [number, number, number][] = [[282, 80, 0], [326, 84, 0.12], [304, 70, 0.24], [232, 258, 0.3], [380, 262, 0.18], [210, 330, 0.42], [398, 340, 0.36]];
          return (
            <g>
              {drops.map(([x, y, d], i) => {
                const p = clamp01((local - d) / 0.35);
                if (p <= 0.01) return null;
                const fall = ((local - d) * 6) % 14;
                return (
                  <path
                    key={i}
                    d={`M ${x} ${y + fall - 9} C ${x + 6} ${y + fall - 1}, ${x + 6} ${y + fall + 6}, ${x} ${y + fall + 6} C ${x - 6} ${y + fall + 6}, ${x - 6} ${y + fall - 1}, ${x} ${y + fall - 9} Z`}
                    fill="#9CC9E8"
                    stroke={medicalPalette.ink}
                    strokeWidth={1}
                    strokeOpacity={0.5}
                    opacity={p * (1 - fall / 20)}
                  />
                );
              })}
            </g>
          );
        })()
      ) : null}
      {chestZ ? renderPulseGlow(316, 304, 68, 56, -8, t, chestZ.at, `${uid}-glow`, "zone-chest") : null}
      {armZ ? (
        <g>
          {renderPulseGlow(454, 304, 34, 62, -16, t, armZ.at, `${uid}-glow`, "zone-arm1")}
          {renderPulseGlow(474, 412, 26, 72, -10, t, armZ.at + 0.12, `${uid}-glow`, "zone-arm2")}
        </g>
      ) : null}
      {jawZ ? (
        <g>
          {renderPulseGlow(322, 152, 34, 24, -22, t, jawZ.at, `${uid}-glow`, "zone-jaw1")}
          {renderPulseGlow(314, 182, 24, 28, -8, t, jawZ.at + 0.1, `${uid}-glow`, "zone-jaw2")}
        </g>
      ) : null}

      {backZ ? (
        (() => {
          const bp = clamp01((t - backZ.at + 0.25) / 0.45);
          const insetVis = 1 - Math.pow(1 - bp, 3);
          return insetVis > 0.01 ? (
            <g opacity={insetVis}>
              <circle
                cx={insetCx}
                cy={insetCy}
                r={62}
                fill="#FFFFFF"
                stroke={medicalPalette.ink}
                strokeWidth={1.6}
                strokeOpacity={0.45}
              />
              <g clipPath={`url(#${uid}-rearClip)`}>
                <g transform={`translate(${insetCx}, ${insetCy + 8})`}>
                  <path d={REAR_INSET_OUTLINE} fill={medicalPalette.paper} stroke={medicalPalette.ink} strokeWidth={1.6} />
                  <path d="M -24 14 C -20 28, -12 36, -9 36" fill="none" stroke={medicalPalette.ink} strokeWidth={1} strokeOpacity={0.32} />
                  <path d="M 24 14 C 20 28, 12 36, 9 36" fill="none" stroke={medicalPalette.ink} strokeWidth={1} strokeOpacity={0.32} />
                  <line x1={0} y1={-12} x2={0} y2={54} stroke={medicalPalette.ink} strokeWidth={1} strokeOpacity={0.28} />
                </g>
                {renderPulseGlow(insetCx, insetCy + 28, 32, 24, 0, t, backZ.at, `${uid}-glow`, "zone-back-inset")}
              </g>
              <text
                x={insetCx}
                y={insetCy + 82}
                textAnchor="middle"
                fontFamily={font}
                fontWeight={600}
                fontSize={12 * labelScale}
                letterSpacing={1.4 * labelScale}
                fill={medicalPalette.ink}
                opacity={0.75}
              >
                POSTERIOR
              </text>
            </g>
          ) : null;
        })()
      ) : null}

      {zones.map((z) => {
        if (!z.label) return null;
        const lp = clamp01((t - z.at) / 0.38);
        const ease = 1 - Math.pow(1 - lp, 3);
        if (ease <= 0.01) return null;
        const pos = labelAnchor[z.id];
        if (z.id === "back") {
          return (
            <g key={`zlbl-${z.id}`} opacity={ease}>
              <text
                x={insetCx}
                y={52}
                textAnchor="middle"
                fontFamily={font}
                fontWeight={600}
                fontSize={15 * labelScale}
                letterSpacing={1.4 * labelScale}
                fill={medicalPalette.ink}
                style={{ textTransform: "uppercase" }}
              >
                {z.label}
              </text>
            </g>
          );
        }
        return (
          <g key={`zlbl-${z.id}`} opacity={ease}>
            <circle cx={pos.ax} cy={pos.ay} r={3.5} fill={medicalPalette.ink} />
            <path
              d={`M ${pos.ax} ${pos.ay} L ${pos.kx} ${pos.ly} L ${pos.lx} ${pos.ly}`}
              fill="none"
              stroke={medicalPalette.ink}
              strokeWidth={1.35}
              strokeOpacity={0.68}
            />
            <text
              x={pos.lx}
              y={pos.ly - 8}
              textAnchor={pos.align}
              fontFamily={font}
              fontWeight={600}
              fontSize={15 * labelScale}
              letterSpacing={1.4 * labelScale}
              fill={medicalPalette.ink}
              style={{ textTransform: "uppercase" }}
            >
              {z.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
