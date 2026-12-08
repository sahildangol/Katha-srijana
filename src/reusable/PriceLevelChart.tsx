// price-level-chart — support/resistance chart on paper: a price path that draws itself by
// progress with a glowing head, horizontal levels (draw-on, optional zone band, value tag,
// colour/label flip for role reversal, crack for a broken level), bounce rings on chosen
// path points, an optional dashed y-grid and x labels. All motion comes in as 0–1 progress
// props, so scenes stay word-cued. Values are in price units; geometry in canvas px.
import React from "react";
import { clamp01, colors, font } from "../theme";

export type PricePoint = [number, number]; // [x 0–1 across the plot, price]

export type PriceLevel = {
  v: number;
  color: string;
  /** Draw-on progress (line grows left → right). */
  p: number;
  label?: string;
  /** Value tag on the right edge, e.g. "2,580". */
  tag?: string;
  dashed?: boolean;
  /** Half-height of a translucent zone band, in price units. */
  zone?: number;
  /** Role reversal: crossfade to a new colour/label by p. */
  flip?: { color: string; label: string; p: number };
  /** 0–1 pulse (glow + thickness). */
  glow?: number;
  /** 0–1: the line splits apart at crackX with a jagged gap. */
  crack?: number;
  crackX?: number;
  /** Label above (default) or below the line. */
  labelBelow?: boolean;
  /** Label font size (default 40). */
  labelSize?: number;
  /** Fade the whole level out (1 = gone). */
  out?: number;
};

export type PriceBounce = { at: number; p: number; color: string }; // at = path point index

const mix = (a: string, b: string, k: number): string => {
  const h = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const [x, y] = [h(a), h(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(",")})`;
};

export const PriceLevelChart: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  min: number;
  max: number;
  path: PricePoint[];
  /** Path draw progress: 0–1 by length, or a float point index when `byIndex` (3.5 = halfway from point 3 to 4). */
  p: number;
  byIndex?: boolean;
  levels?: PriceLevel[];
  bounces?: PriceBounce[];
  lineColor?: string;
  /** Area tint under the drawn line. */
  area?: boolean;
  /** Dashed price grid every `grid` units with labels. */
  grid?: number;
  gridFormat?: (v: number) => string;
  xLabels?: { x: number; text: string; p?: number }[];
  /** Overall fade-in. */
  opacity?: number;
  /** Stroke width of the price path. */
  thick?: number;
}> = ({ x, y, w, h, min, max, path, p, byIndex = false, levels = [], bounces = [], lineColor = colors.ink, area = true, grid, gridFormat = (v) => v.toLocaleString("en-US"), xLabels = [], opacity = 1, thick = 9 }) => {
  const Y = (v: number) => y + h - ((v - min) / (max - min)) * h;
  const X = (k: number) => x + k * w;
  const pts = path.map(([k, v]) => [X(k), Y(v)] as [number, number]);
  const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  const idx = Math.max(0, Math.min(seg.length, p));
  const dist = byIndex ? seg.slice(0, Math.floor(idx)).reduce((a, b) => a + b, 0) + (seg[Math.floor(idx)] ?? 0) * (idx % 1) : clamp01(p) * total;
  let left = dist;
  const drawn: [number, number][] = [pts[0]];
  for (let i = 0; i < seg.length && left > 0; i++) {
    const k = Math.min(1, left / seg[i]);
    drawn.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]);
    left -= seg[i];
  }
  const head = drawn[drawn.length - 1];
  const d = drawn.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ");
  const areaD = `${d} L${head[0].toFixed(1)},${y + h} L${pts[0][0].toFixed(1)},${y + h} Z`;
  const gridVals: number[] = [];
  if (grid) for (let v = Math.ceil(min / grid) * grid; v <= max; v += grid) gridVals.push(v);
  const id = `plc${Math.round(x)}${Math.round(y)}`;
  return (
    <div style={{ position: "absolute", inset: 0, opacity, pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={lineColor} stopOpacity={0.14} />
            <stop offset="100%" stopColor={lineColor} stopOpacity={0} />
          </linearGradient>
          <filter id={`${id}g`} x="-20%" y="-200%" width="140%" height="500%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>
        {gridVals.map((v) => (
          <g key={v}>
            <line x1={x} x2={x + w} y1={Y(v)} y2={Y(v)} stroke="rgba(23,33,28,0.10)" strokeWidth={2} strokeDasharray="6 10" />
            <text x={x - 16} y={Y(v) + 9} textAnchor="end" fontFamily={font} fontWeight={600} fontSize={26} fill={colors.muted}>
              {gridFormat(v)}
            </text>
          </g>
        ))}
        <line x1={x} x2={x + w} y1={y + h} y2={y + h} stroke="rgba(23,33,28,0.22)" strokeWidth={3} />
        {levels.map((L, i) => {
          const fade = 1 - clamp01(L.out ?? 0);
          if (L.p <= 0 || fade <= 0) return null;
          const k = clamp01(L.flip?.p ?? 0);
          const c = L.flip ? mix(L.color, L.flip.color, k) : L.color;
          const ly = Y(L.v);
          const x2 = x + w * clamp01(L.p);
          const g = clamp01(L.glow ?? 0);
          const cr = clamp01(L.crack ?? 0);
          const cx = x + w * (L.crackX ?? 0.6);
          const gap = 26 * cr;
          const sw = 6 + 3 * g;
          const lines =
            cr > 0
              ? [
                  [x, cx - gap, -10 * cr],
                  [cx + gap, x2, 14 * cr],
                ]
              : [[x, x2, 0]];
          return (
            <g key={i} opacity={fade}>
              {L.zone ? <rect x={x} y={Y(L.v + L.zone)} width={x2 - x} height={Y(L.v - L.zone) - Y(L.v + L.zone)} fill={c} opacity={0.12 + 0.08 * g} rx={10} /> : null}
              {g > 0 ? <line x1={x} x2={x2} y1={ly} y2={ly} stroke={c} strokeWidth={22} opacity={0.35 * g} filter={`url(#${id}g)`} /> : null}
              {lines.map(([a, b, rot], j) => (
                <line
                  key={j}
                  x1={a}
                  x2={b}
                  y1={ly}
                  y2={ly}
                  stroke={c}
                  strokeWidth={sw}
                  strokeLinecap="round"
                  strokeDasharray={L.dashed ? "22 14" : undefined}
                  transform={rot ? `rotate(${rot} ${j ? b : a} ${ly}) translate(0 ${j ? 18 * cr : 10 * cr})` : undefined}
                />
              ))}
              {cr > 0
                ? [0, 1, 2, 3].map((s) => (
                    <polygon
                      key={s}
                      points={`${cx - 6 + s * 5},${ly - 8} ${cx + 8 + s * 5},${ly} ${cx - 2 + s * 5},${ly + 9}`}
                      fill={c}
                      opacity={1 - cr}
                      transform={`translate(${(s - 1.5) * 40 * cr} ${(s % 2 ? 1 : -1) * 50 * cr + 80 * cr * cr})`}
                    />
                  ))
                : null}
            </g>
          );
        })}
        {area ? <path d={areaD} fill={`url(#${id}a)`} /> : null}
        <path d={d} fill="none" stroke={lineColor} strokeWidth={thick} strokeLinejoin="round" strokeLinecap="round" />
        {bounces.map((b, i) => {
          const q = pts[b.at];
          const k = clamp01(b.p);
          if (!q || k <= 0 || k >= 1) return null;
          return <circle key={i} cx={q[0]} cy={q[1]} r={16 + 70 * k} fill="none" stroke={b.color} strokeWidth={8 * (1 - k)} opacity={1 - k} />;
        })}
        {dist > 0 ? (
          <g>
            <circle cx={head[0]} cy={head[1]} r={26} fill={lineColor} opacity={0.14} />
            <circle cx={head[0]} cy={head[1]} r={13} fill={colors.white} stroke={lineColor} strokeWidth={6} />
          </g>
        ) : null}
      </svg>
      {levels.map((L, i) => {
        const fade = 1 - clamp01(L.out ?? 0);
        if (L.p <= 0 || fade <= 0) return null;
        const k = clamp01(L.flip?.p ?? 0);
        const c = L.flip ? mix(L.color, L.flip.color, k) : L.color;
        const ly = Y(L.v);
        const a = clamp01(L.p * 1.6 - 0.6) * fade;
        const lab = (text: string, o: number, dy: number) => (
          <div
            style={{
              position: "absolute",
              left: x + 6,
              top: ly + (L.labelBelow ? 18 : -26 - (L.labelSize ?? 40)) + dy,
              fontFamily: font,
              fontWeight: 900,
              fontSize: L.labelSize ?? 40,
              letterSpacing: 2,
              color: c,
              opacity: o,
              whiteSpace: "nowrap",
            }}
          >
            {text}
          </div>
        );
        return (
          <React.Fragment key={i}>
            {L.label ? lab(L.label, a * (1 - k), -16 * k) : null}
            {L.flip ? lab(L.flip.label, a * k, 16 * (1 - k)) : null}
            {L.tag ? (
              <div
                style={{
                  position: "absolute",
                  left: x + w + 14,
                  top: ly - 25,
                  padding: "6px 14px",
                  borderRadius: 12,
                  background: c,
                  color: colors.white,
                  fontFamily: font,
                  fontWeight: 800,
                  fontSize: 30,
                  fontVariantNumeric: "tabular-nums",
                  opacity: a,
                  whiteSpace: "nowrap",
                }}
              >
                {L.tag}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
      {xLabels.map((l, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: X(l.x) - 100,
            width: 200,
            top: y + h + 16,
            textAlign: "center",
            fontFamily: font,
            fontWeight: 700,
            fontSize: 28,
            letterSpacing: 3,
            color: colors.muted,
            opacity: clamp01(l.p ?? 1),
          }}
        >
          {l.text}
        </div>
      ))}
    </div>
  );
};
