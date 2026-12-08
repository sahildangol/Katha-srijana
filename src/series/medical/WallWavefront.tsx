import React, { useId } from "react";
import { font } from "../../theme";
import { clamp01 } from "../../reusable/timing";
import { medicalPalette } from "./palette";
import { AnalogClockBadge } from "./parts/AnalogClockBadge";
import { lerpNum, Point2D } from "./parts/svgUtils";

export type WallWavefrontProps = {
  /** Scene clock in seconds. */
  t: number;
  /** Rendered width in px (default 920). */
  w?: number;
  /** Rendered height in px (default 520). */
  h?: number;
  /** 0..1 necrosis wavefront progression from endocardium (inner) to epicardium (outer). */
  spread: number;
  /** Elapsed ischemia time in minutes shown on the analog clock badge. */
  minutes: number;
  /** Time in seconds when the analog minute clock fades in. */
  clockAt?: number;
  /** Multiplies label font sizes (default 1; ~1.8 for phone-legible episode use). */
  labelScale?: number;
  style?: React.CSSProperties;
};

const VIEW_W = 920;
const VIEW_H = 520;

const ARC_CX = -195;
const ARC_CY = 272;
const R_IN = 315;
const R_OUT = 635;
const THETA_MAX = (20 * Math.PI) / 180;

const polarPt = (r: number, theta: number): Point2D => ({
  x: ARC_CX + r * Math.cos(theta),
  y: ARC_CY + r * Math.sin(theta),
});

const buildSectorBand = (
  rInFn: (theta: number) => number,
  rOutFn: (theta: number) => number,
  steps = 34,
): string => {
  const outer: Point2D[] = [];
  const inner: Point2D[] = [];
  for (let i = 0; i <= steps; i++) {
    const th = lerpNum(-THETA_MAX, THETA_MAX, i / steps);
    outer.push(polarPt(rOutFn(th), th));
    inner.push(polarPt(rInFn(th), th));
  }
  const fwd = outer.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const rev = [...inner]
    .reverse()
    .map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  return `${fwd} ${rev} Z`;
};

const endoRadiusAt = (theta: number): number =>
  R_IN + 4.5 * Math.sin(theta * 14) + 2.2 * Math.cos(theta * 25);

export const WallWavefront: React.FC<WallWavefrontProps> = ({
  t,
  w = VIEW_W,
  h = VIEW_H,
  spread,
  minutes,
  clockAt = 0,
  style, labelScale = 1}) => {
  const uid = useId().replace(/:/g, "");
  const sp = clamp01(spread);
  const clockP = clamp01((t - clockAt) / 0.45);
  const clockEase = 1 - Math.pow(1 - clockP, 3);

  const wallBandPath = buildSectorBand(endoRadiusAt, () => R_OUT, 40);
  const ischFrontFrac = clamp01(sp * 1.15);
  const necFrontFrac = clamp01((sp - 0.12) / 0.88);

  const ischBandPath =
    sp > 0.005
      ? buildSectorBand(
          () => R_IN - 12,
          (th) => {
            const wave = 0.048 * Math.sin(th * 18 + 0.6) + 0.025 * Math.cos(th * 32);
            const f = Math.max(0, Math.min(1.06, ischFrontFrac + wave * Math.min(1, sp * 3)));
            return lerpNum(R_IN - 6, R_OUT + 14, f);
          },
          38,
        )
      : "";

  const necBandPath =
    necFrontFrac > 0.005
      ? buildSectorBand(
          () => R_IN - 12,
          (th) => {
            const wave = 0.042 * Math.sin(th * 22 + 2.1) + 0.022 * Math.cos(th * 38);
            const f = Math.max(0, Math.min(1.05, necFrontFrac + wave * Math.min(1, necFrontFrac * 3)));
            return lerpNum(R_IN - 6, R_OUT + 10, f);
          },
          38,
        )
      : "";

  const fiberLayers = [0.16, 0.30, 0.45, 0.60, 0.74, 0.87];
  const ladOuterPt = polarPt(R_OUT + 9, 0);

  const endoAnchor = polarPt(R_IN, THETA_MAX * 0.58);
  const epiAnchor = polarPt(R_OUT, -THETA_MAX * 0.74);
  const myoAnchor = polarPt((R_IN + R_OUT) * 0.52, -THETA_MAX);

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      style={{ overflow: "visible", display: "block", ...style }}
    >
      <defs>
        <radialGradient id={`${uid}-healthy`} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor={medicalPalette.myocardiumHighlight} />
          <stop offset="52%" stopColor={medicalPalette.myocardiumBase} />
          <stop offset="100%" stopColor={medicalPalette.myocardiumShadow} />
        </radialGradient>

        <linearGradient id={`${uid}-isch`} x1="0%" y1="20%" x2="100%" y2="75%">
          <stop offset="0%" stopColor={medicalPalette.ischemicShadow} />
          <stop offset="55%" stopColor={medicalPalette.ischemicViolet} />
          <stop offset="100%" stopColor={medicalPalette.ischemicHighlight} />
        </linearGradient>

        <linearGradient id={`${uid}-nec`} x1="0%" y1="20%" x2="100%" y2="75%">
          <stop offset="0%" stopColor={medicalPalette.necroticShadow} />
          <stop offset="55%" stopColor={medicalPalette.necroticGrey} />
          <stop offset="100%" stopColor={medicalPalette.necroticHighlight} />
        </linearGradient>

        <linearGradient id={`${uid}-cavity`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(72, 12, 18, 0)" />
          <stop offset="100%" stopColor="rgba(72, 12, 18, 0.16)" />
        </linearGradient>

        <linearGradient id={`${uid}-epi`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={medicalPalette.epicardialFatHighlight} />
          <stop offset="55%" stopColor={medicalPalette.epicardialFat} />
          <stop offset="100%" stopColor={medicalPalette.epicardialFatShadow} />
        </linearGradient>

        <clipPath id={`${uid}-wallClip`}>
          <path d={wallBandPath} />
        </clipPath>

        <filter id={`${uid}-waveBlur`} x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="11" />
        </filter>

        <filter id={`${uid}-drop`} x="-10%" y="-10%" width="125%" height="125%">
          <feDropShadow dx="3" dy="8" stdDeviation="9" floodColor="#17211C" floodOpacity="0.14" />
        </filter>
      </defs>

      <path d={buildSectorBand(() => R_IN - 56, endoRadiusAt, 28)} fill={`url(#${uid}-cavity)`} />

      <g filter={`url(#${uid}-drop)`}>
        <path d={wallBandPath} fill={`url(#${uid}-healthy)`} stroke={medicalPalette.inkHairline} strokeWidth={1.8} />

        <g clipPath={`url(#${uid}-wallClip)`}>
          {ischBandPath ? (
            <path d={ischBandPath} fill={`url(#${uid}-isch)`} opacity={0.94} filter={`url(#${uid}-waveBlur)`} />
          ) : null}

          {necBandPath ? (
            <path d={necBandPath} fill={`url(#${uid}-nec)`} opacity={0.96} filter={`url(#${uid}-waveBlur)`} />
          ) : null}

          {fiberLayers.map((frac, idx) => {
            const r = lerpNum(R_IN, R_OUT, frac);
            const pts: Point2D[] = [];
            for (let s = 0; s <= 28; s++) {
              const th = lerpNum(-THETA_MAX * 0.98, THETA_MAX * 0.98, s / 28);
              const ripple = 3.2 * Math.sin(th * 24 + idx * 1.4);
              pts.push(polarPt(r + ripple, th));
            }
            const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
            return (
              <path
                key={`mf-${idx}`}
                d={d}
                fill="none"
                stroke={idx % 2 === 0 ? medicalPalette.myocardiumFiberLight : medicalPalette.myocardiumFiberDark}
                strokeWidth={2.0}
                strokeDasharray="22 8 10 8"
                strokeLinecap="round"
              />
            );
          })}

          {Array.from({ length: 13 }, (_, i) => {
            const th = lerpNum(-THETA_MAX * 0.85, THETA_MAX * 0.85, i / 12);
            const p0 = polarPt(R_IN + 14, th);
            const p1 = polarPt(R_OUT - 14, th);
            return (
              <line
                key={`sar-${i}`}
                x1={p0.x}
                y1={p0.y}
                x2={p1.x}
                y2={p1.y}
                stroke="rgba(255,255,255,0.08)"
                strokeWidth={1.1}
                strokeDasharray="5 9"
              />
            );
          })}

          <path
            d={buildSectorBand(endoRadiusAt, (th) => endoRadiusAt(th) + 12, 34)}
            fill={sp > 0.2 ? medicalPalette.necroticHighlight : medicalPalette.endocardium}
            opacity={0.45}
          />
        </g>

        <path
          d={buildSectorBand(() => R_OUT - 9, () => R_OUT + 4, 34)}
          fill={`url(#${uid}-epi)`}
          stroke={medicalPalette.inkHairline}
          strokeWidth={1.3}
          opacity={0.9}
        />

        {/* Cross-section of occluded epicardial coronary artery */}
        <g transform={`translate(${ladOuterPt.x.toFixed(1)}, ${ladOuterPt.y.toFixed(1)})`}>
          <circle cx={0} cy={0} r={16} fill={medicalPalette.media} stroke={medicalPalette.inkHairline} strokeWidth={1.3} />
          <circle cx={0} cy={0} r={10.5} fill={medicalPalette.thrombusCore} />
          <circle cx={-3} cy={-3} r={3.2} fill={medicalPalette.thrombusHighlight} opacity={0.75} />
        </g>
      </g>

      {/* Clean non-overlapping anatomical labels */}
      <g>
        <circle cx={endoAnchor.x} cy={endoAnchor.y} r={3.5} fill={medicalPalette.ink} />
        <path
          d={`M ${endoAnchor.x} ${endoAnchor.y} L ${endoAnchor.x - 28} ${endoAnchor.y + 42} L 8 ${endoAnchor.y + 42}`}
          fill="none"
          stroke={medicalPalette.ink}
          strokeWidth={1.3}
          strokeOpacity={0.7}
        />
        <text
          x={8}
          y={endoAnchor.y + 62}
          fontFamily={font}
          fontWeight={600}
          fontSize={14 * labelScale}
          letterSpacing={1.3 * labelScale}
          fill={medicalPalette.ink}
        >
          ENDOCARDIUM
        </text>

        <circle cx={myoAnchor.x} cy={myoAnchor.y} r={3.5} fill={medicalPalette.ink} />
        <path
          d={`M ${myoAnchor.x} ${myoAnchor.y} L ${myoAnchor.x - 16} 46 L 160 46`}
          fill="none"
          stroke={medicalPalette.ink}
          strokeWidth={1.3}
          strokeOpacity={0.7}
        />
        <text x={160} y={36} fontFamily={font} fontWeight={600} fontSize={15 * labelScale} letterSpacing={1.5 * labelScale} fill={medicalPalette.ink}>
          MYOCARDIUM
        </text>

        <circle cx={epiAnchor.x} cy={epiAnchor.y} r={3.5} fill={medicalPalette.ink} />
        <path
          d={`M ${epiAnchor.x} ${epiAnchor.y} L ${epiAnchor.x + 28} ${epiAnchor.y - 24} L ${epiAnchor.x + 40} ${epiAnchor.y - 24}`}
          fill="none"
          stroke={medicalPalette.ink}
          strokeWidth={1.3}
          strokeOpacity={0.7}
        />
        <text
          x={epiAnchor.x + 46}
          y={epiAnchor.y - 24 + 5 * labelScale}
          textAnchor="start"
          fontFamily={font}
          fontWeight={600}
          fontSize={15 * labelScale}
          letterSpacing={1.4 * labelScale}
          fill={medicalPalette.ink}
        >
          EPICARDIUM
        </text>

        <g transform="translate(150, 492)">
          <line x1={0} y1={0} x2={265} y2={0} stroke={medicalPalette.ink} strokeWidth={2} strokeOpacity={0.65} />
          <polygon points="274,0 260,-6 260,6" fill={medicalPalette.ink} fillOpacity={0.7} />
          <text
            x={132}
            y={22}
            textAnchor="middle"
            fontFamily={font}
            fontWeight={600}
            fontSize={14 * labelScale}
            letterSpacing={1.5 * labelScale}
            fill={medicalPalette.ink}
          >
            NECROSIS WAVEFRONT
          </text>
        </g>
      </g>

      <AnalogClockBadge
        cx={748}
        cy={246}
        r={112}
        minutes={minutes}
        ease={clockEase}
        dropFilter={`url(#${uid}-drop)`}
      />
    </svg>
  );
};
