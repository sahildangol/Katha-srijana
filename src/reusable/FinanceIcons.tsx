// finance-line-icons — animated 100×100 line icons for finance explainers on paper (first used in
// video_008): earnings bars, debt weight, cash-flow loop, statement doc, valuation dial, building,
// news, sentiment gauge, policy stamp, globe, factory, dam, cement bag, person, eye-off, lens,
// volume, candles. Props: s = px size, c = colour, a = animation progress/phase (0→1 or seconds).
import React from "react";
import { clamp01 as clamp, colors } from "../theme";

const lerp = (a: number, b: number, p: number): number => a + (b - a) * p;
const P = {
  card: colors.white,
  green: colors.captionGreenOnPaper,
  red: colors.negative,
  ink: colors.ink,
  muted: colors.muted,
  hairStrong: "rgba(23, 33, 28, 0.18)",
};

type IconProps = { s?: number; c?: string; a?: number };

const Svg: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => (
  <svg width={s} height={s} viewBox="0 0 100 100" fill="none" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

/** Earnings: bars grow with `a`. */
export const IconBars: React.FC<IconProps> = ({ s = 120, c = P.green, a = 1 }) => (
  <Svg s={s}>
    <line x1="12" y1="88" x2="88" y2="88" stroke={P.ink} strokeWidth="5" />
    {[28, 46, 64, 82].map((h, i) => {
      const k = clamp(a * 4 - i);
      return <rect key={i} x={16 + i * 19} y={86 - h * k} width="13" height={h * k} rx="3" fill={c} />;
    })}
  </Svg>
);

/** Debt: a weight hanging from a chain. `a` swings it in. */
export const IconDebt: React.FC<IconProps> = ({ s = 120, c = P.red, a = 1 }) => (
  <Svg s={s}>
    <line x1="50" y1="8" x2="50" y2={lerp(8, 34, a)} stroke={P.ink} strokeWidth="5" />
    <g transform={`translate(0 ${lerp(-26, 0, a)})`} opacity={clamp(a * 2)}>
      <path d="M30 40 H70 L82 88 H18 Z" fill={c} />
      <circle cx="50" cy="36" r="7" stroke={P.ink} strokeWidth="5" />
    </g>
  </Svg>
);

/** Cash flow: arrows circulating; `a` drives the phase. */
export const IconFlow: React.FC<IconProps> = ({ s = 120, c = P.green, a = 0 }) => (
  <Svg s={s}>
    <g transform={`rotate(${a * 360} 50 50)`}>
      <path d="M50 14 A36 36 0 0 1 86 50" stroke={c} strokeWidth="8" />
      <path d="M86 50 l-10 -10 M86 50 l10 -10" stroke={c} strokeWidth="8" />
      <path d="M50 86 A36 36 0 0 1 14 50" stroke={P.ink} strokeWidth="8" />
      <path d="M14 50 l-10 10 M14 50 l10 10" stroke={P.ink} strokeWidth="8" />
    </g>
    <text x="50" y="62" textAnchor="middle" fontSize="34" fontWeight="900" fill={P.ink} fontFamily="Poppins">
      ₨
    </text>
  </Svg>
);

/** Financial statement: a document whose rows write in with `a`. */
export const IconDoc: React.FC<IconProps> = ({ s = 120, c = P.green, a = 1 }) => (
  <Svg s={s}>
    <path d="M22 8 H64 L80 24 V92 H22 Z" fill={P.card} stroke={P.ink} strokeWidth="5" />
    <path d="M64 8 V24 H80" stroke={P.ink} strokeWidth="5" />
    {[34, 46, 58, 70, 82].map((y, i) => {
      const k = clamp(a * 5 - i);
      const len = i === 4 ? 26 : 42;
      return <line key={y} x1="32" y1={y} x2={32 + len * k} y2={y} stroke={i === 4 ? c : P.muted} strokeWidth="5" />;
    })}
  </Svg>
);

/** Valuation: a dial whose needle settles with `a`. */
export const IconDial: React.FC<IconProps & { needle?: number }> = ({ s = 120, c = P.green, a = 1, needle = 0.62 }) => {
  const ang = Math.PI * (1 - needle * a);
  return (
    <Svg s={s}>
      <path d="M12 70 A38 38 0 0 1 88 70" stroke={P.hairStrong} strokeWidth="10" />
      <path d="M12 70 A38 38 0 0 1 88 70" stroke={c} strokeWidth="10" strokeDasharray="120" strokeDashoffset={120 * (1 - a)} />
      <line x1="50" y1="70" x2={50 + Math.cos(ang) * 30} y2={70 - Math.sin(ang) * 30} stroke={P.ink} strokeWidth="6" />
      <circle cx="50" cy="70" r="7" fill={P.ink} />
    </Svg>
  );
};

export const IconBuilding: React.FC<IconProps> = ({ s = 120, c = P.ink }) => (
  <Svg s={s}>
    <path d="M20 92 V26 L50 10 L80 26 V92" stroke={c} strokeWidth="6" />
    <line x1="12" y1="92" x2="88" y2="92" stroke={c} strokeWidth="6" />
    {[38, 56, 74].map((y) => (
      <g key={y}>
        <rect x="32" y={y - 6} width="10" height="10" rx="2" fill={c} />
        <rect x="58" y={y - 6} width="10" height="10" rx="2" fill={c} />
      </g>
    ))}
  </Svg>
);

export const IconNews: React.FC<IconProps> = ({ s = 120, c = P.ink, a = 1 }) => (
  <Svg s={s}>
    <rect x="10" y="16" width="80" height="68" rx="8" fill={P.card} stroke={c} strokeWidth="5" />
    <rect x="20" y="28" width={60 * clamp(a * 2)} height="12" rx="3" fill={c} />
    {[52, 62, 72].map((y, i) => (
      <line key={y} x1="20" y1={y} x2={20 + 60 * clamp(a * 4 - 1 - i)} y2={y} stroke={P.muted} strokeWidth="5" />
    ))}
  </Svg>
);

/** Sentiment: gauge that sweeps between fear (red) and greed (green). */
export const IconMood: React.FC<IconProps> = ({ s = 120, a = 0 }) => {
  const ang = Math.PI * (0.5 + 0.38 * Math.sin(a * Math.PI * 2));
  return (
    <Svg s={s}>
      <path d="M12 70 A38 38 0 0 1 50 32" stroke={P.red} strokeWidth="10" />
      <path d="M50 32 A38 38 0 0 1 88 70" stroke={P.green} strokeWidth="10" />
      <line x1="50" y1="70" x2={50 + Math.cos(ang) * 32} y2={70 - Math.sin(ang) * 32} stroke={P.ink} strokeWidth="6" />
      <circle cx="50" cy="70" r="7" fill={P.ink} />
    </Svg>
  );
};

/** Government policy: document with a stamp that lands with `a`. */
export const IconPolicy: React.FC<IconProps> = ({ s = 120, c = P.ink, a = 1 }) => (
  <Svg s={s}>
    <path d="M18 8 H70 L82 20 V92 H18 Z" fill={P.card} stroke={c} strokeWidth="5" />
    {[28, 40, 52].map((y) => (
      <line key={y} x1="28" y1={y} x2="70" y2={y} stroke={P.muted} strokeWidth="5" />
    ))}
    <g transform={`translate(58 74) scale(${lerp(1.8, 1, clamp(a))})`} opacity={clamp(a * 2)}>
      <circle r="15" stroke={P.green} strokeWidth="5" fill={P.card} />
      <path d="M-7 0 l5 5 l9 -10" stroke={P.green} strokeWidth="5" />
    </g>
  </Svg>
);

/** Global economy: rotating globe meridians. */
export const IconGlobe: React.FC<IconProps> = ({ s = 120, c = P.ink, a = 0 }) => {
  const k = Math.cos(a * Math.PI * 2);
  return (
    <Svg s={s}>
      <circle cx="50" cy="50" r="38" stroke={c} strokeWidth="5" />
      <ellipse cx="50" cy="50" rx={Math.abs(38 * k)} ry="38" stroke={c} strokeWidth="4" />
      <ellipse cx="50" cy="50" rx={Math.abs(38 * Math.sin(a * Math.PI * 2))} ry="38" stroke={P.muted} strokeWidth="3" />
      <line x1="12" y1="50" x2="88" y2="50" stroke={c} strokeWidth="4" />
      <path d="M18 32 H82 M18 68 H82" stroke={P.muted} strokeWidth="3" />
    </Svg>
  );
};

export const IconFactory: React.FC<IconProps> = ({ s = 120, c = P.ink, a = 0 }) => (
  <Svg s={s}>
    <path d="M10 90 V48 L32 60 V48 L54 60 V48 L76 60 V22 H88 V90 Z" fill={P.card} stroke={c} strokeWidth="5" />
    <circle cx={82} cy={14 - 6 * (a % 1)} r={4 + 3 * (a % 1)} fill={P.muted} opacity={1 - (a % 1)} />
    {[22, 44, 66].map((x) => (
      <rect key={x} x={x} y="72" width="10" height="10" rx="2" fill={c} />
    ))}
  </Svg>
);

export const IconDam: React.FC<IconProps> = ({ s = 120, c = P.ink }) => (
  <Svg s={s}>
    <path d="M14 90 L26 20 H74 L86 90 Z" fill={P.card} stroke={c} strokeWidth="5" />
    <path d="M50 32 l-9 18 h12 l-8 18" stroke={P.green} strokeWidth="6" />
  </Svg>
);

export const IconCement: React.FC<IconProps> = ({ s = 120, c = P.ink }) => (
  <Svg s={s}>
    <path d="M22 18 Q50 10 78 18 L84 86 Q50 94 16 86 Z" fill={P.card} stroke={c} strokeWidth="5" />
    <rect x="32" y="40" width="36" height="22" rx="4" fill={c} />
    <path d="M38 51 H62" stroke={P.card} strokeWidth="4" />
  </Svg>
);

export const IconPerson: React.FC<IconProps> = ({ s = 120, c = P.ink }) => (
  <Svg s={s}>
    <circle cx="50" cy="30" r="16" fill={c} />
    <path d="M18 92 Q18 56 50 56 Q82 56 82 92 Z" fill={c} />
  </Svg>
);

export const IconEyeOff: React.FC<IconProps> = ({ s = 120, c = P.red, a = 1 }) => (
  <Svg s={s}>
    <path d="M8 50 Q50 10 92 50 Q50 90 8 50 Z" stroke={P.ink} strokeWidth="6" fill={P.card} />
    <circle cx="50" cy="50" r="13" fill={P.ink} />
    <line x1="16" y1="84" x2={16 + 68 * clamp(a)} y2={84 - 68 * clamp(a)} stroke={c} strokeWidth="8" />
  </Svg>
);

export const IconLens: React.FC<IconProps> = ({ s = 120, c = P.ink }) => (
  <Svg s={s}>
    <circle cx="42" cy="42" r="28" stroke={c} strokeWidth="8" fill="rgba(255,255,255,0.35)" />
    <line x1="63" y1="63" x2="90" y2="90" stroke={c} strokeWidth="11" />
  </Svg>
);

export const IconVolume: React.FC<IconProps> = ({ s = 120, c = P.ink, a = 1 }) => (
  <Svg s={s}>
    <line x1="10" y1="90" x2="90" y2="90" stroke={P.ink} strokeWidth="5" />
    {[30, 18, 44, 26, 70].map((h, i) => (
      <rect key={i} x={14 + i * 16} y={88 - h * clamp(a * 2 - i * 0.2)} width="11" height={h * clamp(a * 2 - i * 0.2)} rx="2" fill={i === 4 ? P.green : c} />
    ))}
  </Svg>
);

export const IconCandles: React.FC<IconProps> = ({ s = 120 }) => (
  <Svg s={s}>
    <line x1="30" y1="14" x2="30" y2="70" stroke={P.red} strokeWidth="5" />
    <rect x="20" y="24" width="20" height="32" rx="3" fill={P.red} />
    <line x1="68" y1="24" x2="68" y2="88" stroke={P.green} strokeWidth="5" />
    <rect x="58" y="36" width="20" height="40" rx="3" fill={P.green} />
  </Svg>
);
