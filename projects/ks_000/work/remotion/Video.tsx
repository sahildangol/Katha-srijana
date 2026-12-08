// ks_000 (smoke test of the forked engine; source: reels video_016 v3) — Heart attack, inside the artery (English ElevenLabs voice, Nepal/South Asia data, face sign-off).
// Every time below is a real word onset from `reel.py words 016` (narration) or video_014's aligned words (sign-off).
// One continuous journey: body (rewind) → artery → map → body → heart → artery (3D) → heart → artery → body → face.
// No headlines: on-screen text = captions, short anatomy labels, numbers inside data graphics.
import React from "react";
import { AbsoluteFill, Sequence, getInputProps, useCurrentFrame } from "remotion";
import { FontGate } from "../../../../src/reusable/FontGate";
import { KathaMark } from "../../../../src/reusable/KathaMark";
import { ChunkCaptions } from "../../../../src/reusable/ChunkCaptions";
import type { Caption } from "../../../../src/reusable/KaraokeCaption";
import { PaperScene } from "../../../../src/reusable/SceneShell";
import { Cam, GoldDust } from "../../../../src/reusable/PaperKit";
import { keyframes, linearKeys, ramp, windowed } from "../../../../src/reusable/motion";
import { PLATFORM_SAFE } from "../../../../src/reusable/layout";
import { SafeZoneGuide } from "../../../../src/reusable/SafeZoneGuide";
import { PeopleGrid } from "../../../../src/reusable/PeopleGrid";
import { PhoneDial } from "../../../../src/reusable/PhoneDial";
import { FaceCard } from "../../../../src/reusable/FaceCard";
import { PulseRings } from "../../../../src/reusable/PulseRings";
import { RewindDial } from "../../../../src/reusable/RewindDial";
import { SOUTH_ASIA_W, southAsiaPaths, southAsiaPoint } from "../../../../src/reusable/southAsiaGeometry";
import { clamp01, colors, font } from "../../../../src/theme";
import { ArteryLabelSpec, ArteryLongSection, EcgTrace, HeartAnatomy, SymptomBody, WallWavefront, integrateKeys, ladPoint } from "../../../../src/series/medical";
import { BodyScan, heartCenter } from "../../../../src/series/medical/BodyScan";
import { ArteryFlythrough3D } from "../../../../src/series/medical/three/ArteryFlythrough3D";
import { CAPTIONS } from "../captions";

const FPS = 30;
const f = (s: number): number => Math.round(s * FPS);
const GUIDE = Boolean((getInputProps() as { guide?: boolean }).guide);

// Sign-off clip (video_014 assembled.mov 111.78–115.36 s) starts where the narration ends (89.90 s).
const TAIL_AT = 89.9;
const TAIL_SHIFT = TAIL_AT - 111.78;
const tw = (text: string, s: number, e: number) => ({ text, start: s + TAIL_SHIFT, end: e + TAIL_SHIFT });
const TAIL: Caption[] = [
  { start: 111.86 + TAIL_SHIFT, end: 113.3 + TAIL_SHIFT, text: "follow pani gardinu hola.", words: [tw("follow", 111.86, 112.2), tw("pani", 112.2, 112.42), tw("gardinu", 112.42, 112.86), tw("hola.", 112.86, 113.3)] },
  { start: 113.56 + TAIL_SHIFT, end: 115.25 + TAIL_SHIFT, text: "Aaja ko lagi eti nai, dhanyabaad.", words: [tw("Aaja", 113.56, 113.7), tw("ko", 113.7, 113.8), tw("lagi", 113.8, 113.94), tw("eti", 113.94, 114.18), tw("nai,", 114.18, 114.6), tw("dhanyabaad.", 114.64, 115.25)] },
];
const KEYWORDS = ["attack", "nowhere", "silently", "nepal", "four", "coronary", "cholesterol", "plaque", "cracks", "platelets", "blocked", "oxygen", "muscle", "wire", "balloon", "stent", "zero", "hospital", "life", "follow"];

// ── shared geometry ─────────────────────────────────────────────────────────────────
const BODY = 1000; // BodyScan height (viewBox 620×1000)
const REST = { left: 540 - 310, top: 270 };
const HC = heartCenter(BODY);
const HEART_IN_BODY = { x: REST.left + HC.x, y: REST.top + HC.y };
const DIVE_TARGET = { left: 540 - HC.x, top: 860 - HC.y };
const HEART = 860;
const HX = 540 - HEART / 2;
const HY = 860 - HEART / 2;
const lad = ladPoint(0.42, HEART);
const LAD = { x: HX + lad.x, y: HY + lad.y };
const BLOCK_U = 0.4;
const blk = ladPoint(BLOCK_U, HEART);
const BLK = { x: HX + blk.x, y: HY + blk.y };
const ISCH = { x: HX + HEART * 0.56, y: HY + HEART * 0.66 };
const AW = 1180;
const AH = Math.round((AW * 560) / 960);
const AX = 540 - AW / 2;
const AY = 860 - AH / 2;
const AK = AW / 960;
const CAP = { x: AX + 500 * AK, y: AY + 280 * AK };

const on = (t: number, a: number, b: number) => t >= a && t < b;

/** Body placed on the stage; `dive` 0 = whole body at rest, 1 = heart filling the stage at (540, 860). */
const BodyStage: React.FC<{ t: number; scan?: number; reveal?: number; glow?: number; dive?: number; opacity?: number; scale?: number }> = ({
  t, scan = 1, reveal = 1, glow = 1, dive = 0, opacity = 1, scale = 1,
}) => (
  <div
    style={{
      position: "absolute",
      left: REST.left + (DIVE_TARGET.left - REST.left) * dive,
      top: REST.top + (DIVE_TARGET.top - REST.top) * dive,
      opacity,
      transform: `scale(${scale})`,
      transformOrigin: `${HC.x}px ${HC.y}px`,
    }}
  >
    <BodyScan t={t} size={BODY} scan={scan} reveal={reveal} heartGlow={glow} dive={dive} breathe={1} />
  </div>
);

/** Full-bleed 3D artery revealed through a circular iris centred on (cx, cy). */
const Iris3D: React.FC<{ r: number; cx: number; cy: number; opacity?: number; children: React.ReactNode }> = ({ r, cx, cy, opacity = 1, children }) =>
  r <= 0.5 || opacity <= 0.001 ? null : (
    <AbsoluteFill style={{ clipPath: r >= 2300 ? undefined : `circle(${r}px at ${cx}px ${cy}px)`, opacity }}>{children}</AbsoluteFill>
  );

// ── 1 · HOOK (0–7.1) ─────────────────────────────────────────────────────────────────
// Frame 1: X-ray body with a live ECG. "strike out of nowhere" → ST elevation + red alarm + punch-in on the heart.
// "But it starts years earlier" → the whole scene REWINDS (ECG, alarm, beat run backwards; a time dial spins
// anticlockwise round the heart). "silently" → dive into the heart. "inside your arteries" → iris into the 3D
// artery where plaque is already, quietly, growing.
const REW_A = 2.95; // "But"
const REW_B = 4.35; // rewind ends just before "silently"
const REW_RATE = 2.2;
const hookTime = (t: number): number =>
  t < REW_A ? t : t < REW_B ? REW_A - (t - REW_A) * REW_RATE : REW_A - (REW_B - REW_A) * REW_RATE + (t - REW_B);
const ECG_W = 940;
const ECG_Y = 1140;

const Hook: React.FC<{ t: number }> = ({ t }) => {
  if (!on(t, 0, 7.15)) return null;
  const ht = hookTime(t);
  const alarm = keyframes(ht, [[1.39, 0], [1.9, 1]]);
  const dive = keyframes(t, [[4.4, 0], [5.3, 1]]);
  const hud = 1 - clamp01((t - 4.35) / 0.4);
  const dial = windowed(t, REW_A, 4.5, 0.35, 0.3);
  const zoom = linearKeys(t, [[0, 1.28], [1.3, 1.24], [1.94, 1.4], [2.95, 1.42], [4.3, 1.22], [7.2, 1.22]]);
  const intro = keyframes(t, [[0, 1.14], [1.2, 1.0]]);
  const iris = keyframes(t, [[5.25, 0], [5.85, 2400], [6.7, 2400], [7.08, 0]]);
  // zoom pivots on the heart wherever the dive has carried it, so the heart stays put and simply grows
  const ox = HEART_IN_BODY.x + (540 - HEART_IN_BODY.x) * dive;
  const oy = HEART_IN_BODY.y + (860 - HEART_IN_BODY.y) * dive;
  const Z = zoom * intro;
  const irisAt = { x: 540 + (LAD.x - 540) * Z, y: 860 + (LAD.y - 860) * Z };
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${Z})`, transformOrigin: `${ox}px ${oy}px`, opacity: iris >= 2300 ? 0 : 1 }}>
        <BodyStage t={ht + 3} scan={keyframes(t, [[0, 0.35], [1.2, 1]])} reveal={keyframes(t, [[0, 0.4], [1.1, 1]])} glow={keyframes(t, [[0.3, 0.4], [0.7, 1]])} dive={dive} />
        <PulseRings t={ht + 3} x={HEART_IN_BODY.x} y={HEART_IN_BODY.y} from={0} period={0.42} reach={230} color={colors.negative} strength={alarm * hud} width={6} />
        <RewindDial t={t} from={REW_A} to={REW_B} cx={HEART_IN_BODY.x} cy={HEART_IN_BODY.y} p={dial} />
      </div>
      <div style={{ position: "absolute", left: 540 - ECG_W / 2, top: ECG_Y, opacity: hud * ramp(t, 0, 0.3), transform: `translateY(${(1 - hud) * 30}px)` }}>
        <div style={{ position: "absolute", inset: -16, borderRadius: 28, background: "rgba(255,255,255,0.9)", border: "2px solid rgba(23,33,28,0.12)", boxShadow: "0 18px 40px rgba(23,33,28,0.14)" }} />
        <EcgTrace t={ht + 8} w={ECG_W} h={130} bpm={linearKeys(ht, [[1.2, 72], [1.9, 118]])} stAt={1.39 + 8} speed={340} stroke={7} fade={0.8} color={colors.negative} style={{ position: "relative" }} />
      </div>
      <Iris3D r={iris} cx={irisAt.x} cy={irisAt.y}>
        <ArteryFlythrough3D t={t} camZ={linearKeys(t, [[5.2, 0.42], [7.1, 0.6]])} camRoll={linearKeys(t, [[5.2, -0.06], [7.1, 0.05]])} ldl={1} plaque={linearKeys(t, [[5.3, 0.3], [6.9, 0.85]])} speed={1} />
      </Iris3D>
    </AbsoluteFill>
  );
};

// ── 2 · STAKES (6.9–17.2): South Asia map + age at first heart attack → Nepal → 1 in 4 deaths ──────
const MAP_S = 0.8;
const MAP = { x: 140, y: 262 };
const SOUTH_ASIA = ["India", "Pakistan", "Bangladesh", "Nepal", "Bhutan", "Sri Lanka", "Afghanistan"];
const nepal = southAsiaPoint(84.1, 28.3);
const NEPAL = { x: MAP.x + nepal.x * MAP_S, y: MAP.y + nepal.y * MAP_S };
const AGE_X = (a: number) => 140 + ((a - 45) / 20) * 760;

const AgePin: React.FC<{ t: number; at: number; age: number; value: string; label: string; color: string }> = ({ t, at, age, value, label, color }) => {
  const p = ramp(t, at, 0.45);
  const x = AGE_X(age);
  return (
    <div style={{ position: "absolute", left: x - 150, width: 300, top: 1030, height: 165, opacity: p, fontFamily: font, textAlign: "center" }}>
      <div style={{ fontSize: 84, fontWeight: 900, letterSpacing: -2, color, lineHeight: 1, transform: `translateY(${(1 - p) * 18}px)` }}>{value}</div>
      <div style={{ fontSize: 28, fontWeight: 700, color: colors.muted, marginTop: 6 }}>{label}</div>
      <div style={{ position: "absolute", left: 148, top: 125, width: 4, height: 40 * p, background: color, borderRadius: 2 }} />
      <div style={{ position: "absolute", left: 138, top: 151, width: 24, height: 24, borderRadius: "50%", background: color, border: "4px solid #FFFFFF", boxShadow: `0 0 0 2px ${color}` }} />
    </div>
  );
};

const Stakes: React.FC<{ t: number }> = ({ t }) => {
  if (!on(t, 6.85, 17.3)) return null;
  const inP = ramp(t, 6.9, 0.55);
  const mapOut = clamp01((t - 13.05) / 0.45);
  const region = ramp(t, 7.15, 0.6);
  const glowNepal = ramp(t, 12.41, 0.5);
  const ages = 1 - clamp01((t - 12.25) / 0.4);
  const gap = ramp(t, 9.24, 0.5);
  const gridOut = clamp01((t - 16.85) / 0.45);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: inP * (1 - mapOut) }}>
        <Cam t={t} centerY={860} moves={[[6.9, 1.14, 540, 860], [7.6, 1.0, 540, 860], [12.2, 1.04, 540, 860], [13.25, 2.3, NEPAL.x, NEPAL.y]]}>
          <svg
            width={SOUTH_ASIA_W * MAP_S}
            height={937 * MAP_S}
            viewBox={`0 0 ${SOUTH_ASIA_W} 937`}
            style={{ position: "absolute", left: MAP.x, top: MAP.y, overflow: "visible" }}
          >
            <defs>
              <filter id="nepalGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="9" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {Object.entries(southAsiaPaths).map(([name, d]) => {
              const sa = SOUTH_ASIA.includes(name);
              const isNepal = name === "Nepal";
              const base = sa ? `color-mix(in srgb, #F2C9A8 ${Math.round(region * 100)}%, #E9ECE6)` : "#EEF0EA";
              return (
                <path
                  key={name}
                  d={d}
                  fill={isNepal && glowNepal > 0 ? `color-mix(in srgb, ${colors.negative} ${Math.round(glowNepal * 100)}%, #F2C9A8)` : base}
                  stroke={sa ? "rgba(23,33,28,0.55)" : "rgba(23,33,28,0.22)"}
                  strokeWidth={isNepal ? 2.6 : 1.6}
                  strokeLinejoin="round"
                  filter={isNepal && glowNepal > 0 ? "url(#nepalGlow)" : undefined}
                />
              );
            })}
          </svg>
          {glowNepal > 0 ? (
            <div
              style={{
                position: "absolute",
                left: NEPAL.x - 60,
                top: NEPAL.y - 60,
                width: 120,
                height: 120,
                borderRadius: "50%",
                border: `4px solid ${colors.negative}`,
                opacity: (1 - ((t - 12.41) * 1.2) % 1) * glowNepal * 0.8,
                transform: `scale(${0.5 + ((t - 12.41) * 1.2) % 1})`,
              }}
            />
          ) : null}
        </Cam>
        <div style={{ position: "absolute", inset: 0, opacity: ages }}>
          <div style={{ position: "absolute", left: 140, top: 980, fontFamily: font, fontSize: 26, fontWeight: 800, letterSpacing: 3, color: colors.muted, opacity: ramp(t, 7.94, 0.4) }}>
            AGE AT FIRST HEART ATTACK
          </div>
          <div style={{ position: "absolute", left: 140, width: 760 * ramp(t, 7.94, 0.7), top: 1204, height: 4, background: "rgba(23,33,28,0.25)", borderRadius: 2 }} />
          <AgePin t={t} at={8.16} age={53} value="53" label="South Asia" color={colors.negative} />
          <AgePin t={t} at={8.93} age={58.8} value="58.8" label="Rest of world" color={colors.ink} />
          <div style={{ position: "absolute", left: AGE_X(53), width: (AGE_X(58.8) - AGE_X(53)) * gap, top: 1226, height: 18, borderLeft: `3px solid ${colors.negative}`, borderBottom: `3px solid ${colors.negative}`, borderRight: gap > 0.98 ? `3px solid ${colors.negative}` : undefined, opacity: gap }} />
          <div style={{ position: "absolute", left: AGE_X(53) - 40, width: AGE_X(58.8) - AGE_X(53) + 80, top: 1246, textAlign: "center", fontFamily: font, fontSize: 30, fontWeight: 800, color: colors.negative, opacity: gap }}>
            ~6 yrs earlier
          </div>
        </div>
      </div>
      {t >= 13.05 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center", opacity: ramp(t, 13.1, 0.4) * (1 - gridOut), transform: `scale(${(1 + 0.15 * gridOut) * linearKeys(t, [[13.1, 0.97], [16.9, 1.03]])})`, transformOrigin: "540px 400px" }}>
          <PeopleGrid t={t} cols={5} rows={4} size={132} at={13.27} stagger={0.025} every={4} markAt={15.32} label="1 in 4" sub="deaths in Nepal · heart & vessel disease" />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ── 3 · DIVE (16.9–26.6): body (heart pumps to the whole body) → between the ribs → heart → coronaries ──
const Dive: React.FC<{ t: number }> = ({ t }) => {
  if (!on(t, 16.9, 26.65)) return null;
  const dive = keyframes(t, [[20.12, 0], [21.9, 1]]);
  const heartIn = clamp01((t - 21.85) / 0.08);
  const inP = ramp(t, 16.95, 0.55);
  const rings = windowed(t, 17.38, 20.2, 0.4, 0.4);
  return (
    <AbsoluteFill style={{ opacity: inP }}>
      {t < 21.95 ? (
        <>
          <BodyStage t={t} dive={dive} scale={1 + 0.12 * (1 - inP)} />
          <PulseRings t={t} x={HEART_IN_BODY.x} y={HEART_IN_BODY.y} from={17.38} period={0.9} reach={520} color={colors.negative} strength={rings * 0.8} width={4} />
        </>
      ) : null}
      {heartIn > 0 ? (
        <Cam t={t} centerY={860} moves={[[21.9, 1.0, 540, 860], [25.1, 1.05, 540, 860], [26.15, 3.0, LAD.x, LAD.y]]}>
          <HeartAnatomy
            t={t}
            size={HEART}
            beat={1}
            arteriesP={1}
            flowP={keyframes(t, [[22.19, 0], [23.6, 1]])}
            highlight={t >= 23.01 ? "lad" : null}
            sway={keyframes(t, [[21.95, 0], [22.8, 1]])}
            style={{ position: "absolute", left: HX, top: HY, opacity: heartIn }}
          />
          <AnatomyLabel t={t} at={24.41} out={25.5} x={LAD.x + 40} y={LAD.y - 150} tx={LAD.x + 8} ty={LAD.y - 10} text="Coronary arteries" />
        </Cam>
      ) : null}
    </AbsoluteFill>
  );
};

/** Short anatomy label with a leader line to its target (stage px). */
const AnatomyLabel: React.FC<{ t: number; at: number; out: number; x: number; y: number; tx: number; ty: number; text: string }> = ({ t, at, out, x, y, tx, ty, text }) => {
  const p = windowed(t, at, out, 0.3, 0.25);
  if (p <= 0) return null;
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
        <line x1={tx} y1={ty} x2={x} y2={y + 30} stroke={colors.ink} strokeWidth={3} opacity={p} />
        <circle cx={tx} cy={ty} r={7} fill={colors.ink} opacity={p} />
      </svg>
      <div style={{ position: "absolute", left: x - 10, top: y - 20, padding: "10px 22px", borderRadius: 999, background: "#FFFFFF", border: `3px solid ${colors.ink}`, fontFamily: font, fontSize: 36, fontWeight: 800, color: colors.ink, opacity: p, whiteSpace: "nowrap" }}>
        {text}
      </div>
    </>
  );
};

// ── 4 · 3D: cholesterol seeps into the wall (26.0–30.1) ─────────────────────────────
const Ldl3D: React.FC<{ t: number }> = ({ t }) => {
  if (!on(t, 26.0, 30.1)) return null;
  const r = keyframes(t, [[26.05, 0], [26.6, 2400]]);
  const out = clamp01((t - 29.6) / 0.45);
  return (
    <Iris3D r={r} cx={540} cy={860} opacity={1 - out}>
      <ArteryFlythrough3D t={t} camZ={linearKeys(t, [[26, 0.05], [30.1, 0.5]])} camRoll={linearKeys(t, [[26, -0.06], [30.1, 0.06]])} ldl={keyframes(t, [[27.03, 0], [28.9, 1]])} speed={1} />
    </Iris3D>
  );
};

// ── 5 · 2D cutaway: white cells, fatty core, thin cap (29.55–40.9) ──────────────────
const L = 30;
const Plaque2D: React.FC<{ t: number }> = ({ t }) => {
  if (!on(t, 29.55, 40.9)) return null;
  const labels: ArteryLabelSpec[] = [
    { text: "White blood cells", x: 472, y: 380, at: 29.95, out: 32.5, size: 26 },
    { text: "Fatty core", x: 430, y: 374, at: 33.1, out: 39.6, size: L },
    { text: "Thin cap", x: 510, y: 278, at: 34.34, out: 39.6, size: L },
  ];
  return (
    <AbsoluteFill style={{ opacity: ramp(t, 29.55, 0.45) }}>
      <Cam t={t} centerY={860} moves={[[29.55, 1.6, 540, 860], [30.4, 1.0, 540, 860], [31.4, 1.12, 520, 900], [33.4, 1.04, 540, 870], [35.6, 1.0, 540, 860], [39.3, 1.07, 540, 860], [40.35, 2.4, CAP.x, CAP.y]]}>
        <ArteryLongSection
          t={t}
          w={AW}
          h={AH}
          flowPhase={integrateKeys([[29.55, 1], [40.9, 1]], t)}
          ldl={1}
          macrophages={keyframes(t, [[29.95, 0], [31.8, 1]])}
          plaque={linearKeys(t, [[32.69, 0], [34.5, 0.8], [36.22, 0.82], [38.95, 1]])}
          labels={labels}
          style={{ position: "absolute", left: AX, top: AY }}
        />
      </Cam>
    </AbsoluteFill>
  );
};

// ── 6 · 3D signature: cap cracks, platelets, clot seals the vessel (40.2–49.0) ───────
const FLOW_RUPTURE: [number, number][] = [[40.2, 1], [41.2, 0.9], [44, 0.6], [46, 0.3], [47.72, 0], [49, 0]];
const Rupture3D: React.FC<{ t: number }> = ({ t }) => {
  if (!on(t, 40.2, 49.0)) return null;
  const r = keyframes(t, [[40.25, 0], [40.8, 2400], [48.3, 2400], [48.95, 0]]);
  return (
    <Iris3D r={r} cx={540} cy={860}>
      <ArteryFlythrough3D
        t={t}
        camZ={linearKeys(t, [[40.2, 0.62], [42, 0.74], [47.8, 0.9], [49, 0.92]])}
        camRoll={linearKeys(t, [[40.2, 0.05], [44, -0.04], [49, 0.03]])}
        ldl={1}
        plaque={1}
        rupture={keyframes(t, [[41.15, 0], [41.85, 1]])}
        platelets={keyframes(t, [[44.36, 0], [46.2, 1]])}
        clot={keyframes(t, [[45.75, 0], [47.72, 1]])}
        flowPhase={integrateKeys(FLOW_RUPTURE, t)}
        speed={linearKeys(t, FLOW_RUPTURE)}
      />
    </Iris3D>
  );
};

// ── 7 · Ischemia: heart turns grey past the block → damage spreads through the wall (48.25–60.3) ──
const WW = 1000;
const WH = Math.round((WW * 520) / 920);
const Ischemia: React.FC<{ t: number }> = ({ t }) => {
  if (!on(t, 48.25, 60.3)) return null;
  const wall = clamp01((t - 52.0) / 0.45);
  const out = clamp01((t - 59.85) / 0.45);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      {wall < 1 ? (
        <Cam t={t} centerY={860} moves={[[48.25, 3.0, BLK.x, BLK.y], [48.95, 3.0, BLK.x, BLK.y], [50.0, 1.0, 540, 860], [51.2, 1.03, 540, 860], [52.4, 2.2, ISCH.x, ISCH.y]]}>
          <HeartAnatomy
            t={t}
            size={HEART}
            beat={linearKeys(t, [[48.25, 0.9], [53, 0.45]])}
            arteriesP={1}
            flowP={0.45}
            highlight="lad"
            blockAt={BLOCK_U}
            ischemia={linearKeys(t, [[49.76, 0], [51.16, 0.6], [52, 0.8]])}
            style={{ position: "absolute", left: HX, top: HY, opacity: 1 - wall }}
          />
        </Cam>
      ) : null}
      {wall > 0 ? (
        <Cam t={t} centerY={860} moves={[[52.0, 1.25, 540, 860], [52.9, 1.0, 540, 860], [59.9, 1.06, 540, 860]]}>
          <div style={{ position: "absolute", left: 540 - WW / 2 - 20, top: 860 - WH / 2, opacity: wall }}>
            <WallWavefront
              t={t}
              w={WW}
              h={WH}
              spread={linearKeys(t, [[53.09, 0], [55.97, 0.75], [58.45, 1]])}
              minutes={Math.round(linearKeys(t, [[52.33, 0], [55.97, 45], [58.45, 60], [59.9, 64]]))}
              clockAt={52.33}
              labelScale={1.6}
            />
          </div>
        </Cam>
      ) : null}
    </AbsoluteFill>
  );
};

// ── 8 · Fix: wire → balloon → stent, flow returns (59.85–71.4) ─────────────────────
const FLOW_FIX: [number, number][] = [[59.85, 0], [70.15, 0], [70.9, 1]];
const Fix2D: React.FC<{ t: number }> = ({ t }) => {
  if (!on(t, 59.85, 71.4)) return null;
  const labels: ArteryLabelSpec[] = [
    { text: "Guidewire", x: 340, y: 280, at: 63.75, out: 65.4, size: L },
    { text: "Balloon", x: 470, y: 250, at: 65.63, out: 67.3, size: L },
    { text: "Stent", x: 526, y: 188, at: 68.71, out: 70.9, size: L },
  ];
  return (
    <AbsoluteFill style={{ opacity: ramp(t, 59.85, 0.45) }}>
      <Cam t={t} centerY={860} moves={[[59.85, 1.18, 540, 860], [60.7, 1.0, 540, 860], [62.2, 1.08, 520, 860], [63.4, 1.0, 540, 860], [64.7, 1.2, 470, 860], [66.6, 1.22, 520, 860], [67.5, 1.0, 540, 860], [70.2, 1.03, 540, 860], [71.2, 2.4, CAP.x, CAP.y]]}>
        <ArteryLongSection
          t={t}
          w={AW}
          h={AH}
          flowPhase={integrateKeys(FLOW_FIX, t)}
          ldl={1}
          macrophages={1}
          plaque={1}
          rupture={1}
          platelets={1}
          clot={1}
          wire={keyframes(t, [[63.6, 0], [64.9, 1]])}
          balloon={keyframes(t, [[65.63, 0], [66.6, 1]])}
          stent={keyframes(t, [[68.71, 0], [70.15, 1]])}
          labels={labels}
          style={{ position: "absolute", left: AX, top: AY }}
        />
      </Cam>
    </AbsoluteFill>
  );
};

// ── 9 · 3D payoff: blood flows through the open stent (70.85–74.2) ──────────────────
const Stent3D: React.FC<{ t: number }> = ({ t }) => {
  if (!on(t, 70.85, 74.2)) return null;
  const r = keyframes(t, [[70.9, 0], [71.45, 2400], [73.5, 2400], [74.1, 0]]);
  return (
    <Iris3D r={r} cx={540} cy={860}>
      <ArteryFlythrough3D t={t} camZ={linearKeys(t, [[70.85, 0.82], [74.2, 1.0]])} camRoll={linearKeys(t, [[70.85, -0.04], [74.2, 0.04]])} ldl={0.4} plaque={1} rupture={1} stent={1} speed={1} />
    </Iris3D>
  );
};

// ── 10 · Warning signs → call 102 or the nearest hospital (73.75–86.6) ───────────────
const SYM = 820;
const Signs: React.FC<{ t: number }> = ({ t }) => {
  if (!on(t, 73.75, 86.6)) return null;
  const bodyOut = clamp01((t - 81.5) / 0.45);
  const dialOut = clamp01((t - 86.15) / 0.4);
  return (
    <AbsoluteFill>
      {bodyOut < 1 ? (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - bodyOut }}>
          <Cam t={t} centerY={860} moves={[[73.75, 1.1, 540, 860], [74.6, 1.0, 540, 860], [77.5, 1.03, 560, 840], [81.6, 1.05, 540, 840]]}>
            <div style={{ position: "absolute", left: 540 - SYM / 2 + 40, top: 450 }}>
              <SymptomBody
                t={t}
                size={SYM}
                zones={[
                  { id: "chest", at: 74.0, label: "Chest pressure" },
                  { id: "leftArm", at: 76.25, label: "Arm" },
                  { id: "jaw", at: 76.74, label: "Jaw" },
                  { id: "back", at: 77.39, label: "Back" },
                  { id: "breath", at: 78.22, label: "Breathless" },
                  { id: "sweat", at: 79.48, label: "Cold sweat" },
                ]}
                labelScale={1.7}
              />
            </div>
          </Cam>
        </div>
      ) : null}
      {t >= 81.6 ? (
        <div style={{ position: "absolute", left: 540 - 310, top: 400, opacity: 1 - dialOut, transform: `scale(${1.32 * (1 - 0.06 * dialOut) * linearKeys(t, [[81.7, 0.98], [86.2, 1.02]])})`, transformOrigin: "310px 0px" }}>
          <PhoneDial
            t={t}
            at={81.7}
            digits={[{ d: "1", at: 83.04 }, { d: "0", at: 83.33 }, { d: "2", at: 83.72 }]}
            callAt={84.01}
            alt={{ text: "or the nearest hospital", at: 84.95 }}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ── 11 · Pull back out of the heart to the whole body, calm beat (86.2–90.2) ──────
const Bridge: React.FC<{ t: number }> = ({ t }) => {
  if (!on(t, 86.2, 90.2)) return null;
  const out = clamp01((t - 89.6) / 0.5);
  const op = ramp(t, 86.2, 0.4) * (1 - out);
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <BodyStage t={t} dive={keyframes(t, [[86.45, 1], [88.4, 0]])} scale={1 - 0.08 * out} />
      <PulseRings t={t} x={HEART_IN_BODY.x} y={HEART_IN_BODY.y} from={88.42} period={0.9} reach={420} color={colors.captionGreenOnPaper} strength={ramp(t, 88.42, 0.4)} width={4} />
    </AbsoluteFill>
  );
};

// ── 12 · Face sign-off (89.9–end): real clip in a presenter card + name ───────────
const SignOff: React.FC = () => {
  const t = TAIL_AT + useCurrentFrame() / FPS;
  return <FaceCard t={t} from={TAIL_AT} at={TAIL_AT} nameAt={90.4} name="Sahil Dangol" zoom={[[TAIL_AT, 1.0], [93.4, 1.04]]} />;
};

const DARK: [number, number][] = [[5.55, 6.95], [26.3, 29.8], [40.5, 48.7], [71.15, 73.85]];

const Stage: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const dark = Math.max(...DARK.map(([a, b]) => windowed(t, a, b, 0.2, 0.2)));
  return (
    <>
      <GoldDust t={t} count={12} opacity={0.18} />
      <Hook t={t} />
      <Stakes t={t} />
      <Dive t={t} />
      <Plaque2D t={t} />
      <Ldl3D t={t} />
      <Ischemia t={t} />
      <Rupture3D t={t} />
      <Fix2D t={t} />
      <Signs t={t} />
      <Stent3D t={t} />
      <Bridge t={t} />
      <ChunkCaptions captions={[...CAPTIONS, ...TAIL]} onFootage={false} keywords={KEYWORDS} maxWidth={PLATFORM_SAFE.captionMaxWidth} opacity={1 - dark} />
      {dark > 0 ? <ChunkCaptions captions={CAPTIONS} onFootage keywords={KEYWORDS} maxWidth={PLATFORM_SAFE.captionMaxWidth} opacity={dark} strongOnFootage /> : null}
    </>
  );
};

export const Video: React.FC = () => (
  <FontGate>
    <PaperScene>
      <Stage />
      <Sequence from={f(TAIL_AT)} layout="none">
        <SignOff />
      </Sequence>
      <KathaMark />
      <SafeZoneGuide show={GUIDE} />
    </PaperScene>
  </FontGate>
);
