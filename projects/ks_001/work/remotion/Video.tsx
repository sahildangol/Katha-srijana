// ks_001 v3 — Suman's fines. Cold open on the Rs 3,000 payoff, rewind, then the day; night only for the party ride
// and Aama's door. Every time is a real word onset from work/anchors.json (written by work/cues.py from words.json),
// so re-voicing re-times scenes, SFX and music together. One text layer: captions carry the voice; on-screen text is
// labels and data only (place/time tags, Devanagari object labels, numbers).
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
import { font, katha, keywordText } from "../../../../src/theme";
import { CAPTIONS } from "../captions";
import manifest from "../manifest.json";
import anchors from "../anchors.json";

const FPS = 30;
const f = (s: number): number => Math.round(s * FPS);
export const OUTRO = 2.6;
const END = manifest.duration;
const A = anchors as Record<string, number>;
const KEYWORDS = ["thousand", "notice", "rewind", "illegal", "middle", "wrong", "away", "mirror", "drink", "doubles", "fifteen", "class", "mum", "minutes", "comment"];
const IMG = (n: string): string => `graphics/kathmandu-traffic/${n}.jpg`;
const LEAD = 0.25; // scenes cut this far ahead of their first word

const STAGE_TOP = 420;
const ROAD_Y = 836; // rider baseline inside the stage
const HUD: [number, number] = [190, 340];

// Fines land on these times (chip flies into the HUD).
const HITS = [A.hit1, A.hit2, A.hit3, A.hit4, A.hit5, A.hit6];
const STEPS: [number, number][] = HITS.map((h, i) => [h, 500 * (i + 1)]);

const NIGHT: [number, number][] = [
  [A.drink - LEAD, A.twist - LEAD],
  [A.heart - LEAD, A.cta - LEAD],
];
const isNight = (t: number): boolean => NIGHT.some(([a, b]) => t >= a && t < b);

const useT = (start: number): number => start + useCurrentFrame() / FPS;
type SceneProps = { start: number; end: number };

/** "+Rs 500" chip: pops at `hit - 0.8`, flies into the HUD, lands at `hit`. */
const Chip: React.FC<{ t: number; hit: number; from: [number, number] }> = ({ t, hit, from }) => {
  const s = hit - 0.8;
  if (t < s || t > hit + 0.04) return null;
  const pop = springIn(t, s, 260, 14);
  const k = clamp01((t - (hit - 0.42)) / 0.42);
  const fly = k * k;
  const x = from[0] + (HUD[0] - from[0]) * fly;
  const y = from[1] + (HUD[1] - from[1]) * fly - Math.sin(fly * Math.PI) * 120;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${pop * (1 - 0.5 * fly)})`, padding: "12px 28px", borderRadius: 999, background: katha.marigold, border: `4px solid ${katha.ink}`, fontFamily: font, fontWeight: 900, fontSize: 54, color: katha.ink, boxShadow: "0 10px 20px rgba(20,32,31,0.2)" }}>
      +Rs 500
    </div>
  );
};

const Paper: React.FC = () => <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 35%, #FBF8F1 0%, ${katha.lokta} 70%)` }} />;

const Stage: React.FC<{ children: React.ReactNode; zoom?: number; origin?: [number, number] }> = ({ children, zoom = 1, origin = [540, 700] }) => (
  <div style={{ position: "absolute", left: 0, top: STAGE_TOP, width: 1080, height: 900, transform: `scale(${zoom})`, transformOrigin: `${origin[0]}px ${origin[1] - STAGE_TOP}px` }}>{children}</div>
);

/** Place/time tag, top-left under the HUD row: a name and a time, never narration. */
const PlaceTag: React.FC<{ t: number; at: number; out: number; place: string; dev: string; time: string }> = ({ t, at, out, place, dev, time }) => {
  const o = ramp(t, at, 0.5) * (1 - ramp(t, out, 0.35));
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", right: 70, top: 470, opacity: o, transform: `translateX(${(1 - ramp(t, at, 0.5)) * 40}px)`, padding: "14px 26px", borderRadius: 28, background: "#FBF8F1", border: `3px solid ${katha.ink}`, boxShadow: "0 14px 30px rgba(20,32,31,0.14)", fontFamily: font, textAlign: "right" }}>
      <div style={{ fontWeight: 900, fontSize: 44, color: katha.ink, lineHeight: 1.05 }}>{place} <span style={{ color: katha.tealDeep }}>{dev}</span></div>
      <div style={{ fontWeight: 700, fontSize: 28, letterSpacing: 2, color: katha.marigoldDeep }}>{time}</div>
    </div>
  );
};

// ── Hook: cold open on the payoff, then rewind ─────────────────────────────────
const Hook: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
  const rw = A.h_rewind; // rewind starts on the word
  const back = clamp01((t - rw) / Math.max(0.6, end - rw));
  // Frame one moves: Suman rides in from the right; on "rewind" he reverses out.
  const rx = t < rw ? 1400 - 860 * ramp(t, 0, 1.1) : 540 + 900 * back * back;
  const num = springIn(t, A.h_three - 0.1, 240, 13) * (1 - ramp(t, rw + 0.1, 0.5));
  const cool = t >= A.h_notice + 0.35 && t < rw;
  const scan = t >= rw ? ramp(t, rw, 0.2) : 0;
  return (
    <AbsoluteFill>
      <Paper />
      <PhotoCard src={IMG("motorbike-traffic")} t={t} at={0} x={160} y={700} w={760} h={430} rotate={3} from={[1.06, 40, 55]} to={[1.2, 30, 60]} until={end} />
      <div style={{ position: "absolute", left: 0, top: 1218, width: 1080, height: 6, background: `repeating-linear-gradient(90deg, ${katha.ink} 0 40px, transparent 40px 70px)`, opacity: 0.25 }} />
      <Rider t={t} x={rx} y={1225} scale={1.0} speed={t < 1.1 ? 1 : t < rw ? 0.2 : 0.9} mood={cool ? "cool" : t < rw ? "smug" : "neutral"} glasses={cool} helmet="mirror" />
      {num > 0 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center", transform: `scale(${num}) rotate(-5deg)`, fontFamily: font }}>
          <div style={{ fontSize: 190, lineHeight: 1, ...keywordText(190) }}>Rs 3,000</div>
          <div style={{ marginTop: 8, fontWeight: 800, fontSize: 56, color: katha.tealDeep }}>रु ३,०००</div>
        </div>
      ) : null}
      {scan > 0 ? (
        <AbsoluteFill style={{ opacity: 0.55 * scan * (1 - ramp(t, end - 0.2, 0.2)), background: `repeating-linear-gradient(0deg, rgba(20,32,31,0.10) 0 3px, transparent 3px 9px)` }}>
          <div style={{ position: "absolute", left: 70, top: 470, fontFamily: font, fontWeight: 900, fontSize: 64, color: katha.ink }}>◀◀</div>
          <div style={{ position: "absolute", right: 70, top: 440 }}>
            <ClockDial clocks={[{ hour: 20 - 12 * back, minute: 0, label: "" }]} at={0} time={t - rw + 1} size={200} accent={katha.marigold} />
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// ── Horn ──────────────────────────────────────────────────────────────────────
const Horn: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  const honk = t > A.honk - 0.06 && t < A.honk + 0.7;
  const peep = t > A.honk + 0.55 && t < A.honk + 1.0;
  return (
    <AbsoluteFill>
      <Paper />
      <Stage>
        <StreetStage t={t} scroll={30 * t} cars={[{ x: 760, color: katha.sindoor, kind: "car" }, { x: 975, color: "#EBE4D5", kind: "micro" }, { x: 120, color: katha.tealDeep, kind: "bike", honk: peep }]}>
          <Rider t={t} x={440} y={ROAD_Y} scale={0.9} speed={0.12} mood={t < A.honk ? "neutral" : "smug"} helmet="on" honk={honk} />
        </StreetStage>
      </Stage>
      <PlaceTag t={t} at={A.kalanki - 0.1} out={A.valley - 0.3} place="Kalanki" dev="कलंकी" time="8:00 AM" />
      <NepalMap t={t} at={A.valley - 0.1} out={A.stop - LEAD - 0.4} x={560} y={240} w={440} pinAt={A.valley + 0.1} label="NO-HORN ZONE · KATHMANDU VALLEY" />
      <Chip t={t} hit={HITS[0]} from={[480, 760]} />
    </AbsoluteFill>
  );
};

// ── Stop ──────────────────────────────────────────────────────────────────────
const Stop: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  const stopT = A.stops + 0.15;
  const scroll = t < stopT ? 120 * (t - start) : 120 * (stopT - start) + 60 * (1 - Math.exp(-(t - stopT) * 3));
  const q = ramp(t, A.middle + 0.1, 0.9);
  const honk = t > A.middle + 0.7 && t < A.middle + 1.7;
  return (
    <AbsoluteFill>
      <Paper />
      <Stage zoom={1 + 0.18 * ramp(t, stopT, 1.2)} origin={[560, STAGE_TOP + 600]}>
        <StreetStage
          t={t}
          scroll={scroll}
          friend={{ x: 800, wave: t > A.wave - 0.1 }}
          sign={{ x: 660, children: <RoadSign kind="noStopping" t={t} at={start + 0.2} size={130} /> }}
          cars={[
            { x: -260 + 380 * q, color: katha.sindoor, kind: "car", honk },
            { x: -520 + 380 * q, color: "#EBE4D5", kind: "micro", honk: honk && t > A.middle + 1.15 },
          ]}
        >
          <Rider t={t} x={470} y={ROAD_Y} scale={0.9} speed={t < stopT ? 0.6 : 0} mood={t < stopT - 0.2 ? "happy" : t < A.middle + 0.7 ? "smug" : "sneaky"} helmet="on" />
        </StreetStage>
      </Stage>
      <Callout t={t} at={A.middle + 0.2} out={A.wrong - LEAD - 0.3} x={657} y={800} lx={600} ly={560} text="No stopping · रोक्न निषेध" color={katha.sindoor} ink={katha.ink} size={24} />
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
      <LaneDiagram t={t} at={start} cutAt={A.cut - 0.05} nearAt={A.wrongw + 0.3} top={top} />
      <Callout t={t} at={start + 0.3} x={900} y={top + LANE_GEOM.LANE_TOP - 70} lx={760} ly={top + 40} text="Traffic flow" color={katha.tealDeep} size={24} />
      <Callout t={t} at={A.wrongw + 0.15} x={540} y={top + LANE_GEOM.LANE_BOT + 4} lx={300} ly={top + 735} text="Wrong side" color={katha.sindoor} ink={katha.ink} size={26} />
      <Chip t={t} hit={HITS[2]} from={[560, top + LANE_GEOM.LANE_BOT - 60]} />
    </AbsoluteFill>
  );
};

// ── Signal ────────────────────────────────────────────────────────────────────
const Signal: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
  const rx = -380 + 1800 * clamp01((t - A.away) / 1.9);
  return (
    <AbsoluteFill>
      <Paper />
      <PhotoCard src={IMG("traffic-controllers")} t={t} at={start + 0.05} x={60} y={300} w={560} h={720} rotate={-4} from={[1.15, 36, 55]} to={[1.6, 30, 58]} until={end} caption="Traffic police · ट्राफिक प्रहरी" />
      <StopHand t={t} at={A.hand - 0.15} x={650} y={360} size={330} />
      <Callout t={t} at={A.hand + 0.3} x={815} y={470} lx={900} ly={330} text="Stop" color={katha.sindoor} ink={katha.ink} size={28} />
      {t > A.away - 0.05 ? <Rider t={t} x={rx} y={1300} scale={0.7} speed={1} mood="sneaky" helmet="on" /> : null}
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
            <Rider t={t} x={440} y={ROAD_Y} scale={0.9} speed={0.6} mood={t < A.cool - 0.1 ? "smug" : "cool"} glasses={t >= A.cool - 0.1} helmet="mirror" />
          </StreetStage>
        </Stage>
      </div>
      <Callout t={t} at={A.mirror - 0.1} x={712} y={880} lx={690} ly={570} text="हेल्मेट" color={katha.sindoor} ink={katha.ink} size={24} />
      <Chip t={t} hit={HITS[4]} from={[560, 700]} />
    </AbsoluteFill>
  );
};

// ── Drink (night) ─────────────────────────────────────────────────────────────
const Drink: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  const wob = 0.15 + 0.75 * ramp(t, A.rides, 0.8);
  return (
    <AbsoluteFill style={{ background: katha.night }}>
      <Stage>
        <StreetStage t={t} scroll={90 * t} night>
          <Rider t={t} x={440} y={ROAD_Y} scale={0.9} speed={t < A.rides ? 0.15 : 0.6} mood={t < A.drinkw ? "happy" : "wobbly"} helmet="mirror" wobble={t < A.rides ? 0 : wob} night />
        </StreetStage>
      </Stage>
      <div style={{ opacity: ramp(t, A.party - 0.1, 0.6) }}>
        <StringLights t={t} y={230} sag={70} />
      </div>
      <DrinkGlass t={t} at={A.drinkw - 0.1} x={720} y={420} size={190} />
      <Chip t={t} hit={HITS[5]} from={[480, 760]} />
    </AbsoluteFill>
  );
};

// ── Twist (day) ───────────────────────────────────────────────────────────────
const ROWS: TicketRow[] = [
  { kind: "noHorn", label: "Horn in no-horn zone" },
  { kind: "noStopping", label: "Stopping mid-road" },
  { kind: "noEntry", label: "Wrong side", stampAt: A.class + 0.25 },
  { kind: "signal", label: "Ignoring police signal", stampAt: A.class + 0.47 },
  { kind: "helmet", label: "No helmet" },
  { kind: "drink", label: "Drink driving", stampAt: A.class + 0.69 },
];
const TIERS: [number, number][] = [
  [A.twist - 0.05, 500],
  [A.doubles - 0.1, 1000],
  [A.fifteen - 0.1, 1500],
];
const FOOT = "Nepal Police fine schedule · MVTM Act 2049, Sec. 164(1)";

const Twist: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  const day = ramp(t, start, 0.9);
  const bars = [
    { at: A.again - 0.1, h: 230, v: "Rs 500", l: "1ST TIME", c: katha.tealLight },
    { at: A.doubles - 0.1, h: 460, v: "Rs 1,000", l: "2ND TIME", c: katha.teal },
    { at: A.fifteen - 0.1, h: 690, v: "up to Rs 1,500", l: "3RD+", c: katha.marigold },
  ];
  const barsIn = A.again - 0.2;
  const barsOut = A.class3 - 0.35;
  const barsO = t < barsIn ? 0 : t < barsOut ? ramp(t, barsIn, 0.4) : 1 - ramp(t, barsOut, 0.3);
  return (
    <AbsoluteFill>
      <KathaSky t={t} day={day} sun={false} grain={false} />
      <FineTicket t={t} at={A.twist - 0.05} out={A.again - 0.25} top={300} rows={ROWS} tiers={TIERS} tierLabels={["1ST TIME", "2ND TIME", "3RD+ TIME"]} footnote={FOOT} />
      {barsO > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: barsO }}>
          <StepBars base={1200} width={240} axis={[90, 990]} bars={bars.map((b, i) => ({ x: 110 + i * 310, h: b.h, p: ramp(t, b.at, 0.6), value: b.v, label: b.l, color: b.c }))} />
        </div>
      ) : null}
      <FineTicket t={t} at={barsOut + 0.05} top={300} rows={ROWS} tiers={TIERS} tierLabels={["1ST TIME", "2ND TIME", "3RD+ TIME"]} totalPrefix={(i) => (i === 2 ? "up to " : "")} footnote={FOOT} />
    </AbsoluteFill>
  );
};

// ── Heart (night) ─────────────────────────────────────────────────────────────
const Heart: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
  const minute = 40 + Math.min(14, (t - start) * 3);
  const rx = -420 + 760 * ramp(t, A.minutes + 0.6, 1.1);
  return (
    <AbsoluteFill style={{ background: katha.night }}>
      <HomeDoor t={t} top={300} arrive={ramp(t, A.minutes + 1.4, 0.8)} glow={0.75 + 0.25 * ramp(t, A.mum - 0.1, 0.6)} />
      <Callout t={t} at={A.mum - 0.05} out={end - 0.3} x={520} y={700} lx={250} ly={560} text="आमा" color={katha.marigold} ink={katha.ink} size={40} />
      <div style={{ position: "absolute", left: 780, top: 380 }}>
        <ClockDial clocks={[{ hour: 23, minute, label: "" }]} at={0} time={t - start + 1} size={180} accent={katha.marigold} />
      </div>
      {t > A.minutes + 0.5 ? <Rider t={t} x={rx} y={1300} scale={0.62} speed={t < A.minutes + 1.6 ? 0.5 : 0} mood={t < A.minutes + 1.8 ? "guilty" : "relieved"} helmet="mirror" night /> : null}
    </AbsoluteFill>
  );
};

// ── CTA (day) ─────────────────────────────────────────────────────────────────
const Cta: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  return (
    <AbsoluteFill>
      <KathaSky t={t} day={ramp(t, start, 0.8)} sun grain={false} />
      <FineTicket t={t} at={start + 0.3} top={300} rows={ROWS} tiers={[[0, 500]]} tierLabels={["THIS WEEK"]} mysteryAt={start + 0.5} checkAt={A.count - 0.05} footnote={FOOT} />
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
const cut = (k: string): number => A[k] - LEAD;
const SCENES: Scene[] = [
  { start: 0, end: cut("horn"), C: Hook },
  { start: cut("horn"), end: cut("stop"), C: Horn },
  { start: cut("stop"), end: cut("wrong"), C: Stop },
  { start: cut("wrong"), end: cut("signal"), C: Wrong },
  { start: cut("signal"), end: cut("helmet"), C: Signal },
  { start: cut("helmet"), end: cut("drink"), C: Helmet },
  { start: cut("drink"), end: cut("twist"), C: Drink },
  { start: cut("twist"), end: cut("heart"), C: Twist },
  { start: cut("heart"), end: cut("cta"), C: Heart },
  { start: cut("cta"), end: END, C: Cta },
  { start: END, end: END + OUTRO, C: Outro },
];
// Twist and CTA grow out of the night sky (KathaSky day ramp); every other cut gets a soft dip.
const CUTS = SCENES.slice(1).map((s) => s.start).filter((c) => c !== cut("twist") && c !== cut("cta"));

const Overlay: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const night = isNight(t);
  return (
    <>
      {CUTS.map((at) => (
        <Dip key={at} t={t} at={at} half={0.2} color={isNight(at + 0.01) || isNight(at - 0.2) ? katha.night : katha.lokta} />
      ))}
      <FineHud t={t} at={A.horn - LEAD + 0.2} steps={STEPS} count={HITS.length} out={A.twist - LEAD - 0.1} light={!night} label="जरिवाना · YOUR FINES" />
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
