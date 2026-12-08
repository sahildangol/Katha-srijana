import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { colors, font } from "../theme";

/**
 * Two-sided order balance.
 *
 * A physical beam scale with a stack of order slips on each tray. The beam
 * starts tilted, the slips land on their cues, and the beam levels when the
 * order flow balances. Copy and colours are props, so the component works for
 * any auction, matching engine, or supply/demand explanation.
 */

export type OrderSide = {
  /** Slip text, e.g. "BUY" or "SELL". */
  label: string;
  /** How many slips to stack; defaults to 2. */
  count?: number;
  /** Scene-local seconds when this side's slips start landing. */
  at: number;
  /** Slip edge and text colours. */
  color?: string;
  textColor?: string;
};

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (v: number): number => {
  const p = clamp01(v);
  return p * p * (3 - 2 * p);
};

const useT = (): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

const DESIGN_W = 560;
const DESIGN_H = 500;
const BEAM_Y = 150;
const ARM = 190;
const TRAY_DROP = 122;
const SLIP_W = 92;
const SLIP_H = 26;

const SlipStack: React.FC<{
  side: OrderSide;
  cx: number;
  trayY: number;
  t: number;
}> = ({ side, cx, trayY, t }) => {
  const count = side.count ?? 2;
  const color = side.color ?? colors.positive;
  const textColor = side.textColor ?? "#2C6A12";
  const stackH = count * SLIP_H + (count - 1) * 6;
  const topY = trayY - stackH - 2;

  return (
    <div style={{ position: "absolute", left: cx - SLIP_W / 2, top: topY, width: SLIP_W }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        {Array.from({ length: count }, (_, i) => {
          const p = smooth((t - side.at - i * 0.1) / 0.5);
          return (
            <div
              key={i}
              style={{
                width: SLIP_W - i * 8,
                height: SLIP_H,
                boxSizing: "border-box",
                padding: "0 8px",
                borderRadius: 5,
                background: "rgba(247,248,244,0.96)",
                border: `1.5px solid ${color}80`,
                borderLeft: `5px solid ${color}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: font,
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: 1.8,
                color: textColor,
                opacity: p,
                transform: `translateY(${(1 - p) * (i * 8 + 16)}px)`,
              }}
            >
              {side.label}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const OrderBalanceBoard: React.FC<{
  buy: OrderSide;
  sell: OrderSide;
  /** Scene-local seconds when the beam levels out. */
  balancedAt: number;
  /** Scene-local seconds when the result label appears; defaults to balancedAt. */
  resultAt?: number;
  /** Result copy under the scale. Omit to hide. */
  resultLabel?: string;
  /** Supporting caption below everything. Omit to hide. */
  caption?: string;
  /** Scene-local time override; defaults to the current sequence time. */
  time?: number;
  /** Scale the whole diagram; 1 = 560×500 px. */
  scale?: number;
  accent?: string;
  ink?: string;
  style?: React.CSSProperties;
}> = ({
  buy,
  sell,
  balancedAt,
  resultAt,
  resultLabel,
  caption,
  time,
  scale = 1,
  accent = colors.goldDeep,
  ink = colors.ink,
  style,
}) => {
  const localT = useT();
  const t = time ?? localT;

  const balanceP = smooth((t - balancedAt) / 0.9);
  const tilt = (1 - balanceP) * 7;
  const rad = (tilt * Math.PI) / 180;
  const leftX = DESIGN_W / 2 - Math.cos(rad) * ARM;
  const leftY = BEAM_Y - Math.sin(rad) * ARM;
  const rightX = DESIGN_W / 2 + Math.cos(rad) * ARM;
  const rightY = BEAM_Y + Math.sin(rad) * ARM;

  const trayTop = (y: number) => y + TRAY_DROP;

  return (
    <div style={{ width: DESIGN_W * scale, height: DESIGN_H * scale, ...style }}>
      <div
        style={{
          position: "relative",
          width: DESIGN_W,
          height: DESIGN_H,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      >
        <svg width={DESIGN_W} height={DESIGN_H} viewBox={`0 0 ${DESIGN_W} ${DESIGN_H}`} style={{ position: "absolute", inset: 0 }}>
          <rect x={DESIGN_W / 2 - 110} y={368} width={220} height={16} rx={8} fill={ink} />
          <rect x={DESIGN_W / 2 - 60} y={348} width={120} height={22} rx={6} fill={accent} />
          <line x1={DESIGN_W / 2} y1={BEAM_Y} x2={DESIGN_W / 2} y2={350} stroke={ink} strokeWidth={9} strokeLinecap="round" />
          <circle cx={DESIGN_W / 2} cy={BEAM_Y} r={15} fill={colors.gold} stroke={ink} strokeWidth={4} />

          <line x1={leftX} y1={leftY} x2={rightX} y2={rightY} stroke={ink} strokeWidth={7} strokeLinecap="round" />
          <circle cx={leftX} cy={leftY} r={6} fill={accent} />
          <circle cx={rightX} cy={rightY} r={6} fill={accent} />

          <line x1={leftX} y1={leftY} x2={leftX - 74} y2={leftY + TRAY_DROP} stroke="rgba(23,33,28,0.40)" strokeWidth={2} />
          <line x1={leftX} y1={leftY} x2={leftX + 74} y2={leftY + TRAY_DROP} stroke="rgba(23,33,28,0.40)" strokeWidth={2} />
          <line x1={rightX} y1={rightY} x2={rightX - 74} y2={rightY + TRAY_DROP} stroke="rgba(23,33,28,0.40)" strokeWidth={2} />
          <line x1={rightX} y1={rightY} x2={rightX + 74} y2={rightY + TRAY_DROP} stroke="rgba(23,33,28,0.40)" strokeWidth={2} />

          <path
            d={`M ${leftX - 100} ${leftY + TRAY_DROP - 13} L ${leftX - 80} ${leftY + TRAY_DROP} L ${leftX + 80} ${leftY + TRAY_DROP} L ${leftX + 100} ${leftY + TRAY_DROP - 13}`}
            fill="none"
            stroke={ink}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M ${rightX - 100} ${rightY + TRAY_DROP - 13} L ${rightX - 80} ${rightY + TRAY_DROP} L ${rightX + 80} ${rightY + TRAY_DROP} L ${rightX + 100} ${rightY + TRAY_DROP - 13}`}
            fill="none"
            stroke={ink}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <SlipStack side={buy} cx={leftX} trayY={trayTop(leftY)} t={t} />
        <SlipStack side={sell} cx={rightX} trayY={trayTop(rightY)} t={t} />

        {resultLabel ? (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 420,
              textAlign: "center",
              fontFamily: font,
              fontSize: 30,
              fontWeight: 700,
              letterSpacing: -0.8,
              color: ink,
              opacity: smooth((t - (resultAt ?? balancedAt)) / 0.6),
            }}
          >
            {resultLabel}
          </div>
        ) : null}

        {caption ? (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 466,
              textAlign: "center",
              fontFamily: font,
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: 3.2,
              color: colors.muted,
              opacity: smooth((t - (resultAt ?? balancedAt)) / 0.6),
            }}
          >
            {caption}
          </div>
        ) : null}
      </div>
    </div>
  );
};
