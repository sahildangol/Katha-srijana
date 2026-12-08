// ks_001 v2 — Suman's fines. Day-mood story with explainer graphics; night only for the party ride and mum's door.
// Scene times are real word onsets (`reel.py words 001`). One text layer: captions carry the voice; on-screen
// text is labels and data only.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { FontGate } from "../../../../src/reusable/FontGate";
import { ChunkCaptions } from "../../../../src/reusable/ChunkCaptions";
import { Dip, ramp, springIn } from "../../../../src/reusable/motion";
import { KathaMark } from "../../../../src/reusable/KathaMark";
import { KathaEndCard } from "../../../../src/reusable/KathaEndCard";
import { KathaSky } from "../../../../src/reusable/KathaSky";
import { RoadSign } from "../../../../src/reusable/RoadSign";
import { FineHud, FineTicket, type TicketRow } from "../../../../src/reusable/FineTally";
import { Rider } from "../../../../src/reusable/Rider";
import { StreetStage } from "../../../../src/reusable/StreetStage";
import { PhotoCard } from "../../../../src/reusable/PhotoCard";
import { Callout } from "../../../../src/reusable/Callout";
import { NepalMap } from "../../../../src/reusable/NepalMap";
import { LaneDiagram, LANE_GEOM } from "../../../../src/reusable/LaneDiagram";
import { HomeDoor } from "../../../../src/reusable/HomeDoor";
import { StopHand, StringLights, DrinkGlass } from "../../../../src/reusable/StoryProps";
import { StepBars } from "../../../../src/reusable/StepBars";
import { ClockDial } from "../../../../src/reusable/ClockDial";
import { clamp01 } from "../../../../src/reusable/timing";
import { font, katha } from "../../../../src/theme";
import { CAPTIONS } from "../captions";
import manifest from "../manifest.json";

const FPS = 30;
const f = (s: number): number => Math.round(s * FPS);
export const OUTRO = 2.6;
const END = manifest.duration;
const KEYWORDS = ["fines", "illegal", "middle", "wrong", "pretends", "mirror", "drink", "thousand", "doubles", "fifteen", "class", "mum", "minutes", "comment"];
const IMG = (n: string): string => `graphics/kathmandu-traffic/${n}.jpg`;

const STAGE_TOP = 420;
const ROAD_Y = 836; // rider baseline inside the stage
const HUD: [number, number] = [190, 340];

// Fines land on these times (chip flies into the HUD).
const HITS = [10.9, 16.9, 20.45, 24.75, 28.6, 33.5];
const STEPS: [number, number][] = HITS.map((h, i) => [h, 500 * (i + 1)]);

const NIGHT: [number, number][] = [
  [29.8, 34.5],
  [44.0, 49.6],
];
const isNight = (t: number): boolean => NIGHT.some(([a, b]) => t >= a && t < b);

const useT = (start: number): number => start + useCurrentFrame() / FPS;
type SceneProps = { start: number; end: number };

/** "+Rs 500" chip: pops at `from`, flies into the HUD, lands at `hit`. */
const Chip: React.FC<{ t: number; hit: number; from: [number, number] }> = ({ t, hit, from }) => {
  const s = hit - 0.8;
  if (t < s || t > hit + 0.04) return null;
  const pop = springIn(t, s, 260, 14);
  const k = clamp01((t - (hit - 0.42)) / 0.42);
  const fly = k * k;
  const x = from[0] + (HUD[0] - from[0]) * fly;
  const y = from[1] + (HUD[1] - from[1]) * fly - Math.sin(fly * Math.PI) * 120;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${pop * (1 - 0.5 * fly)})`, padding: "10px 24px", borderRadius: 999, background: katha.marigold, border: `4px solid ${katha.ink}`, fontFamily: font, fontWeight: 900, fontSize: 46, color: katha.ink, boxShadow: "0 10px 20px rgba(20,32,31,0.2)" }}>
      +Rs 500
    </div>
  );
};

const Paper: React.FC = () => <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 35%, #FBF8F1 0%, ${katha.lokta} 70%)` }} />;

const Stage: React.FC<{ children: React.ReactNode; zoom?: number; origin?: [number, number] }> = ({ children, zoom = 1, origin = [540, 700] }) => (
  <div style={{ position: "absolute", left: 0, top: STAGE_TOP, width: 1080, height: 900, transform: `scale(${zoom})`, transformOrigin: `${origin[0]}px ${origin[1] - STAGE_TOP}px` }}>{children}</div>
);

// ── Hook ──────────────────────────────────────────────────────────────────────
const Hook: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  const rx = -380 + 920 * ramp(t, 0.45, 1.3);
  return (
    <AbsoluteFill>
      <Paper />
      <PhotoCard src={IMG("motorbike-traffic")} t={t} at={0.05} x={190} y={440} w={720} h={430} rotate={-3} from={[1.04, 40, 55]} to={[1.16, 30, 60]} until={6} />
      <div style={{ position: "absolute", left: 0, top: 1218, width: 1080, height: 6, background: `repeating-linear-gradient(90deg, ${katha.ink} 0 40px, transparent 40px 70px)`, opacity: 0.25 }} />
      <Rider t={t} x={rx} y={1225} scale={0.85} speed={t < 1.8 ? 0.8 : 0.25} mood={t < 1.46 ? "happy" : "smug"} helmet="off" />
      <Callout t={t} at={0.9} x={rx - 95} y={830} lx={rx - 300} ly={1010} text="Suman" color={katha.tealDeep} size={30} />
    </AbsoluteFill>
  );
};

// ── Horn ──────────────────────────────────────────────────────────────────────
const Horn: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  const honk = (t > 8.0 && t < 8.55) || (t > 8.25 && t < 9.0);
  return (
    <AbsoluteFill>
      <Paper />
      <Stage>
        <StreetStage t={t} scroll={30 * t} cars={[{ x: 760, color: katha.sindoor, kind: "car" }, { x: 975, color: "#EBE4D5", kind: "micro" }, { x: 120, color: katha.tealDeep, kind: "bike" }]}>
          <Rider t={t} x={440} y={ROAD_Y} scale={0.9} speed={0.12} mood={t < 8 ? "neutral" : "smug"} helmet="on" honk={honk} />
        </StreetStage>
      </Stage>
      <NepalMap t={t} at={9.06} out={12.9} x={560} y={240} w={440} pinAt={9.26} label="NO-HORN ZONE" />
      <Chip t={t} hit={HITS[0]} from={[480, 760]} />
    </AbsoluteFill>
  );
};

// ── Stop ──────────────────────────────────────────────────────────────────────
const Stop: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  const stopT = 15.65;
  const scroll = t < stopT ? 120 * (t - start) : 120 * (stopT - start) + 60 * (1 - Math.exp(-(t - stopT) * 3));
  const q = ramp(t, 15.9, 0.9);
  const honk = t > 16.6 && t < 17.6;
  return (
    <AbsoluteFill>
      <Paper />
      <Stage>
        <StreetStage
          t={t}
          scroll={scroll}
          friend={{ x: 800, wave: t > 13.6 }}
          sign={{ x: 660, children: <RoadSign kind="noStopping" t={t} at={start + 0.2} size={130} /> }}
          cars={[
            { x: -260 + 380 * q, color: katha.sindoor, kind: "car", honk },
            { x: -520 + 380 * q, color: "#EBE4D5", kind: "micro", honk: honk && t > 17.0 },
          ]}
        >
          <Rider t={t} x={470} y={ROAD_Y} scale={0.9} speed={t < stopT ? 0.6 : 0} mood={t < 15.4 ? "happy" : t < 16.6 ? "smug" : "sneaky"} helmet="on" />
        </StreetStage>
      </Stage>
      <Callout t={t} at={16.0} out={18.2} x={657} y={800} lx={600} ly={560} text="No-stopping zone" color={katha.sindoor} ink={katha.ink} size={24} />
      <Chip t={t} hit={HITS[1]} from={[510, 760]} />
    </AbsoluteFill>
  );
};

// ── Wrong side ────────────────────────────────────────────────────────────────
const Wrong: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  const top = 420;
  return (
    <AbsoluteFill>
      <Paper />
      <LaneDiagram t={t} at={start} cutAt={19.42} nearAt={20.15} top={top} />
      <Callout t={t} at={18.8} x={900} y={top + LANE_GEOM.LANE_TOP - 70} lx={760} ly={top + 40} text="Traffic flow" color={katha.tealDeep} size={24} />
      <Callout t={t} at={19.95} x={540} y={top + LANE_GEOM.LANE_BOT + 4} lx={300} ly={top + 735} text="Wrong side" color={katha.sindoor} ink={katha.ink} size={26} />
      <Chip t={t} hit={HITS[2]} from={[560, top + LANE_GEOM.LANE_BOT - 60]} />
    </AbsoluteFill>
  );
};

// ── Signal ────────────────────────────────────────────────────────────────────
const Signal: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
  const rx = -380 + 1800 * clamp01((t - 23.35) / 1.9);
  return (
    <AbsoluteFill>
      <Paper />
      <PhotoCard src={IMG("traffic-controllers")} t={t} at={start + 0.05} x={60} y={300} w={560} h={720} rotate={-4} from={[1.15, 36, 55]} to={[1.6, 30, 58]} until={end} />
      <StopHand t={t} at={22.27} x={650} y={360} size={330} />
      <Callout t={t} at={22.7} x={815} y={470} lx={900} ly={330} text="Stop" color={katha.sindoor} ink={katha.ink} size={28} />
      {t > 23.3 ? <Rider t={t} x={rx} y={1300} scale={0.7} speed={1} mood="sneaky" helmet="on" /> : null}
      <Chip t={t} hit={HITS[3]} from={[Math.min(900, Math.max(200, rx)), 960]} />
    </AbsoluteFill>
  );
};

// ── Helmet ────────────────────────────────────────────────────────────────────
const Helmet: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  const z = 1 + 0.55 * ramp(t, start, 1.1);
  return (
    <AbsoluteFill>
      <Paper />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1330, overflow: "hidden" }}>
        <Stage zoom={z} origin={[560, STAGE_TOP + 560]}>
          <StreetStage t={t} scroll={140 * t}>
            <Rider t={t} x={440} y={ROAD_Y} scale={0.9} speed={0.6} mood={t < 27.6 ? "smug" : "cool"} glasses={t >= 27.6} helmet="mirror" />
          </StreetStage>
        </Stage>
      </div>
      <Callout t={t} at={26.7} x={712} y={880} lx={690} ly={570} text="Helmet: on the mirror" color={katha.sindoor} ink={katha.ink} size={24} />
      <Chip t={t} hit={HITS[4]} from={[560, 700]} />
    </AbsoluteFill>
  );
};

// ── Drink (night) ─────────────────────────────────────────────────────────────
const Drink: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  const wob = 0.15 + 0.75 * ramp(t, 32.8, 0.8);
  return (
    <AbsoluteFill style={{ background: katha.night }}>
      <Stage>
        <StreetStage t={t} scroll={90 * t} night>
          <Rider t={t} x={440} y={ROAD_Y} scale={0.9} speed={t < 32.8 ? 0.15 : 0.6} mood={t < 31.6 ? "happy" : "wobbly"} helmet="mirror" wobble={t < 32.8 ? 0 : wob} night />
        </StreetStage>
      </Stage>
      <div style={{ opacity: ramp(t, 30.4, 0.6) }}>
        <StringLights t={t} y={230} sag={70} />
      </div>
      <DrinkGlass t={t} at={31.62} x={720} y={420} size={190} />
      <Chip t={t} hit={HITS[5]} from={[480, 760]} />
    </AbsoluteFill>
  );
};

// ── Twist (day) ───────────────────────────────────────────────────────────────
const ROWS: TicketRow[] = [
  { kind: "noHorn", label: "Horn in no-horn zone" },
  { kind: "noStopping", label: "Stopping mid-road" },
  { kind: "noEntry", label: "Wrong side", stampAt: 41.31 },
  { kind: "signal", label: "Ignoring police signal", stampAt: 41.47 },
  { kind: "helmet", label: "No helmet" },
  { kind: "drink", label: "Drink driving", stampAt: 41.62 },
];
const TIERS: [number, number][] = [
  [34.9, 500],
  [38.03, 1000],
  [40.0, 1500],
];
const FOOT = "Nepal Police fine schedule · MVTM Act 2049, Sec. 164(1)";

const Twist: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  const day = ramp(t, start, 0.9);
  const bars = [
    { at: 37.0, h: 230, v: "Rs 500", l: "1ST TIME", c: katha.tealLight },
    { at: 38.03, h: 460, v: "Rs 1,000", l: "2ND TIME", c: katha.teal },
    { at: 40.0, h: 690, v: "up to Rs 1,500", l: "3RD+", c: katha.marigold },
  ];
  const barsO = t < 36.9 ? 0 : t < 40.9 ? ramp(t, 36.9, 0.4) : 1 - ramp(t, 40.9, 0.3);
  return (
    <AbsoluteFill>
      <KathaSky t={t} day={day} sun={false} grain={false} />
      <FineTicket t={t} at={34.85} out={36.85} top={300} rows={ROWS} tiers={TIERS} tierLabels={["1ST TIME", "2ND TIME", "3RD+ TIME"]} footnote={FOOT} />
      {barsO > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: barsO }}>
          <StepBars base={1200} width={240} axis={[90, 990]} bars={bars.map((b, i) => ({ x: 110 + i * 310, h: b.h, p: ramp(t, b.at, 0.6), value: b.v, label: b.l, color: b.c }))} />
        </div>
      ) : null}
      <FineTicket t={t} at={41.0} top={300} rows={ROWS} tiers={TIERS} tierLabels={["1ST TIME", "2ND TIME", "3RD+ TIME"]} totalPrefix={(i) => (i === 2 ? "up to " : "")} footnote={FOOT} />
    </AbsoluteFill>
  );
};

// ── Heart (night) ─────────────────────────────────────────────────────────────
const Heart: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  const minute = 40 + Math.min(14, (t - start) * 3);
  const rx = -420 + 760 * ramp(t, 47.0, 1.1);
  return (
    <AbsoluteFill style={{ background: katha.night }}>
      <HomeDoor t={t} top={300} arrive={ramp(t, 48.0, 0.8)} glow={0.75 + 0.25 * ramp(t, 47.8, 0.6)} />
      <div style={{ position: "absolute", left: 780, top: 380 }}>
        <ClockDial clocks={[{ hour: 23, minute, label: "" }]} at={0} time={t - start + 1} size={180} accent={katha.marigold} />
      </div>
      {t > 46.9 ? <Rider t={t} x={rx} y={1300} scale={0.62} speed={t < 48.1 ? 0.5 : 0} mood={t < 48.3 ? "guilty" : "relieved"} helmet="mirror" night /> : null}
    </AbsoluteFill>
  );
};

// ── CTA (day) ─────────────────────────────────────────────────────────────────
const Cta: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  return (
    <AbsoluteFill>
      <KathaSky t={t} day={ramp(t, start, 0.8)} sun grain={false} />
      <FineTicket t={t} at={start + 0.3} top={300} rows={ROWS} tiers={[[0, 500]]} tierLabels={["THIS WEEK"]} mysteryAt={start + 0.5} checkAt={51.4} footnote={FOOT} />
    </AbsoluteFill>
  );
};

const Outro: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  return (
    <AbsoluteFill>
      <Paper />
      <KathaEndCard t={t} at={start + 0.1} dark={false} />
    </AbsoluteFill>
  );
};

type Scene = { start: number; end: number; C: React.FC<SceneProps> };
const SCENES: Scene[] = [
  { start: 0, end: 6.0, C: Hook },
  { start: 6.0, end: 13.3, C: Horn },
  { start: 13.3, end: 18.4, C: Stop },
  { start: 18.4, end: 21.4, C: Wrong },
  { start: 21.4, end: 25.8, C: Signal },
  { start: 25.8, end: 29.8, C: Helmet },
  { start: 29.8, end: 34.5, C: Drink },
  { start: 34.5, end: 44.0, C: Twist },
  { start: 44.0, end: 49.6, C: Heart },
  { start: 49.6, end: END, C: Cta },
  { start: END, end: END + OUTRO, C: Outro },
];
const CUTS = SCENES.slice(1).map((s) => s.start).filter((c) => c !== 34.5 && c !== 49.6);

const Overlay: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const night = isNight(t);
  return (
    <>
      {CUTS.map((at) => (
        <Dip key={at} t={t} at={at} half={0.14} color={isNight(at + 0.01) || isNight(at - 0.2) ? katha.night : katha.lokta} />
      ))}
      <FineHud t={t} at={3.16} steps={STEPS} count={HITS.length} out={34.4} light={!night} />
      {t < END ? <ChunkCaptions captions={CAPTIONS} onFootage={night} keywords={KEYWORDS} /> : null}
      {t < END ? <KathaMark /> : null}
      {t < END ? (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 36, textAlign: "center", fontFamily: font, fontWeight: 500, fontSize: 22, color: night ? "rgba(244,238,226,0.55)" : "rgba(20,32,31,0.45)" }}>
          Voice: AI · Photos: Wikimedia Commons (CC)
        </div>
      ) : null}
    </>
  );
};

export const Video: React.FC = () => (
  <FontGate>
    <AbsoluteFill style={{ backgroundColor: katha.lokta }}>
      {SCENES.map(({ start, end, C }) => (
        <Sequence key={start} from={f(start)} durationInFrames={f(end) - f(start)} layout="none">
          <C start={start} end={end} />
        </Sequence>
      ))}
      <Overlay />
    </AbsoluteFill>
  </FontGate>
);
