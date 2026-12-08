// ks_001 v4 — "Best driver in Kathmandu. According to Suman." Comedy cut: six quick gags, each freezes on its
// "Five hundred" (record scratch + one stamp), then the tally, the punchline, Aama's door and "Tag your Suman".
// Light motion on purpose: one entrance per element, gentle dips, no flying chips or camera shakes.
// Every time is a real word onset from work/anchors.json (written by work/cues.py from words.json).
// One text layer: captions carry the voice; on-screen text is labels only (place tag, Devanagari object labels,
// jokes the voice doesn't say).
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { FontGate } from "../../../../src/reusable/FontGate";
import { ChunkCaptions } from "../../../../src/reusable/ChunkCaptions";
import { Dip, ramp, springIn, Stamp } from "../../../../src/reusable/motion";
import { KathaMark } from "../../../../src/reusable/KathaMark";
import { KathaEndCard } from "../../../../src/reusable/KathaEndCard";
import { KathaSky } from "../../../../src/reusable/KathaSky";
import { RoadSign } from "../../../../src/reusable/RoadSign";
import { FineHud, FineTicket, type TicketRow } from "../../../../src/reusable/FineTally";
import { Rider } from "../../../../src/reusable/Rider";
import { StreetStage } from "../../../../src/reusable/StreetStage";
import { PhotoCard } from "../../../../src/reusable/PhotoCard";
import { Callout } from "../../../../src/reusable/Callout";
import { LaneDiagram } from "../../../../src/reusable/LaneDiagram";
import { HomeDoor } from "../../../../src/reusable/HomeDoor";
import { StopHand, StringLights, DrinkGlass } from "../../../../src/reusable/StoryProps";
import { clamp01 } from "../../../../src/reusable/timing";
import { font, katha } from "../../../../src/theme";
import { CAPTIONS } from "../captions";
import manifest from "../manifest.json";
import anchors from "../anchors.json";

const FPS = 30;
const f = (s: number): number => Math.round(s * FPS);
export const OUTRO = 2.6;
const END = manifest.duration;
const A = anchors as Record<string, number>;
const KEYWORDS = ["best", "according", "illegal", "middle", "wrong", "hands", "mirror", "drink", "thousand", "doubles", "fifteen", "class", "mum", "minutes", "tag"];
const IMG = (n: string): string => `graphics/kathmandu-traffic/${n}.jpg`;
const LEAD = 0.25; // scenes cut this far ahead of their first word

const STAGE_TOP = 420;
const ROAD_Y = 836; // rider baseline inside the stage

const HITS = [A.hit1, A.hit2, A.hit3, A.hit4, A.hit5, A.hit6];
const STEPS: [number, number][] = HITS.map((h, i) => [h, 500 * (i + 1)]);

const NIGHT: [number, number][] = [
  [A.drink - LEAD, A.tally - LEAD],
  [A.heart - LEAD, A.cta - LEAD],
];
const isNight = (t: number): boolean => NIGHT.some(([a, b]) => t >= a && t < b);

const useT = (start: number): number => start + useCurrentFrame() / FPS;
type SceneProps = { start: number; end: number };

const Paper: React.FC = () => <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 35%, #FBF8F1 0%, ${katha.lokta} 70%)` }} />;

const Stage: React.FC<{ children: React.ReactNode; zoom?: number; origin?: [number, number] }> = ({ children, zoom = 1, origin = [540, 700] }) => (
  <div style={{ position: "absolute", left: 0, top: STAGE_TOP, width: 1080, height: 900, transform: `scale(${zoom})`, transformOrigin: `${origin[0]}px ${origin[1] - STAGE_TOP}px` }}>{children}</div>
);

/** Caught! The scene's clock stops at `at`, colour drains a little, one "+Rs 500" stamp lands on the word. */
const Caught: React.FC<{ t: number; i: number; children: (tf: number) => React.ReactNode; night?: boolean }> = ({ t, i, children, night }) => {
  const at = A[`freeze${i}`];
  const tf = Math.min(t, at);
  const k = ramp(t, at, 0.12);
  return (
    <>
      <AbsoluteFill style={{ filter: `saturate(${1 - 0.6 * k}) brightness(${1 + (night ? 0.12 : 0.04) * k})` }}>{children(tf)}</AbsoluteFill>
      <Stamp t={t} at={A[`hit${i}`]} text="+Rs 500" color={katha.sindoor} x={540} y={600} size={96} rotate={-8} />
    </>
  );
};

/** Small gold crown, drawn in ink line; sits on the rider's head. */
const Crown: React.FC<{ t: number; at: number; out?: number; x: number; y: number; size?: number }> = ({ t, at, out, x, y, size = 120 }) => {
  if (t < at) return null;
  const p = springIn(t, at, 220, 14);
  const o = out !== undefined ? 1 - ramp(t, out, 0.3) : 1;
  return (
    <svg width={size} height={size * 0.75} viewBox="0 0 120 90" style={{ position: "absolute", left: x - size / 2, top: y - size * 0.75, opacity: o, transform: `translateY(${(1 - p) * -60}px) rotate(-8deg)` }}>
      <path d="M10 78 L16 26 L40 50 L60 12 L80 50 L104 26 L110 78 Z" fill={katha.marigold} stroke={katha.ink} strokeWidth={5} strokeLinejoin="round" />
      <rect x={10} y={70} width={100} height={14} rx={5} fill={katha.marigoldDeep} stroke={katha.ink} strokeWidth={5} />
      <circle cx={60} cy={56} r={7} fill={katha.sindoor} stroke={katha.ink} strokeWidth={3} />
    </svg>
  );
};

/** Place/time tag, top-right: a name and a time, never narration. */
const PlaceTag: React.FC<{ t: number; at: number; out: number; place: string; dev: string; time: string }> = ({ t, at, out, place, dev, time }) => {
  const o = ramp(t, at, 0.5) * (1 - ramp(t, out, 0.35));
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", right: 70, top: 262, opacity: o, padding: "14px 26px", borderRadius: 28, background: "#FBF8F1", border: `3px solid ${katha.ink}`, boxShadow: "0 14px 30px rgba(20,32,31,0.14)", fontFamily: font, textAlign: "right" }}>
      <div style={{ fontWeight: 900, fontSize: 44, color: katha.ink, lineHeight: 1.05 }}>{place} <span style={{ color: katha.tealDeep }}>{dev}</span></div>
      <div style={{ fontWeight: 700, fontSize: 28, letterSpacing: 2, color: katha.marigoldDeep }}>{time}</div>
    </div>
  );
};

const Ground: React.FC<{ y?: number }> = ({ y = 1218 }) => (
  <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: 6, background: `repeating-linear-gradient(90deg, ${katha.ink} 0 40px, transparent 40px 70px)`, opacity: 0.25 }} />
);

// Rider at x=540, baseline 1225, scale 1: head top ≈ (496, 705).
const HERO: [number, number] = [540, 1225];
const HEAD: [number, number] = [HERO[0] - 44, HERO[1] - 520];

// ── Hook: "Meet Suman. Best driver in Kathmandu. According to Suman." ─────────
const Hook: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  const rx = 1400 - 860 * ramp(t, 0, 1.0);
  return (
    <AbsoluteFill>
      <Paper />
      <Ground />
      <Rider t={t} x={rx} y={HERO[1]} scale={1} speed={t < 1.0 ? 0.8 : 0} mood={t < A.best ? "happy" : "smug"} glasses={t >= A.best} helmet="mirror" />
      <Crown t={t} at={A.best - 0.1} x={HEAD[0] + (rx - HERO[0])} y={HEAD[1]} />
      <Callout t={t} at={A.according} x={HEAD[0] + 40} y={HEAD[1] - 50} lx={820} ly={520} text="Self-declared" color={katha.tealDeep} size={34} />
    </AbsoluteFill>
  );
};

// ── 1 Horn: honks in a jam that cannot move ──────────────────────────────────
const Horn: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  return (
    <AbsoluteFill>
      <Paper />
      <Caught t={t} i={1}>
        {(tf) => {
          const honk = (tf > A.honk - 0.06 && tf < A.honk + 0.7) || (tf > A.surely + 0.35 && tf < A.surely + 1.0);
          return (
            <Stage>
              <StreetStage t={tf} scroll={0} cars={[{ x: 760, color: katha.sindoor, kind: "car" }, { x: 975, color: "#EBE4D5", kind: "micro" }, { x: 120, color: katha.tealDeep, kind: "bike" }]}>
                <Rider t={tf} x={440} y={ROAD_Y} scale={0.9} speed={0} mood={tf < A.honk ? "neutral" : tf < A.illegal ? "smug" : "guilty"} helmet="mirror" honk={honk} />
              </StreetStage>
            </Stage>
          );
        }}
      </Caught>
      <PlaceTag t={t} at={A.horn} out={A.f1 - 0.6} place="Kalanki" dev="कलंकी" time="8:00 AM" />
    </AbsoluteFill>
  );
};

// ── 2 Stop: brakes mid-road to chat ──────────────────────────────────────────
const Stop: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  const stopT = A.stops + 0.1;
  return (
    <AbsoluteFill>
      <Paper />
      <Caught t={t} i={2}>
        {(tf) => {
          const scroll = tf < stopT ? 120 * (tf - start) : 120 * (stopT - start) + 50 * (1 - Math.exp(-(tf - stopT) * 3));
          const q = ramp(tf, A.middle, 1.0);
          const honk = tf > A.chat - 0.6 && tf < A.chat + 0.4;
          return (
            <Stage>
              <StreetStage
                t={tf}
                scroll={scroll}
                friend={{ x: 800, wave: tf > A.friend - 0.1 }}
                sign={{ x: 660, children: <RoadSign kind="noStopping" t={tf} at={start + 0.2} size={130} /> }}
                cars={[
                  { x: -260 + 380 * q, color: katha.sindoor, kind: "car", honk },
                  { x: -520 + 380 * q, color: "#EBE4D5", kind: "micro", honk },
                ]}
              >
                <Rider t={tf} x={470} y={ROAD_Y} scale={0.9} speed={tf < stopT ? 0.6 : 0} mood="happy" helmet="mirror" />
              </StreetStage>
            </Stage>
          );
        }}
      </Caught>
      <Callout t={t} at={A.middle} out={A.f2 - 0.5} x={657} y={800} lx={600} ly={560} text="रोक्न निषेध · No stopping" color={katha.sindoor} ink={katha.ink} size={26} />
    </AbsoluteFill>
  );
};

// ── 3 Wrong side: "invents a new lane" ───────────────────────────────────────
const Wrong: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  return (
    <AbsoluteFill>
      <Paper />
      <Caught t={t} i={3}>{(tf) => <LaneDiagram t={tf} at={start} cutAt={A.invents + 0.2} nearAt={A.wrongw + 0.3} top={420} />}</Caught>
      <Callout t={t} at={A.invents + 0.4} out={A.f3 - 0.4} x={540} y={1150} lx={300} ly={1180} text="Suman's lane" color={katha.sindoor} ink={katha.ink} size={28} />
    </AbsoluteFill>
  );
};

// ── 4 Signal: "Suddenly, Suman can't see hands." ─────────────────────────────
const Signal: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
  return (
    <AbsoluteFill>
      <Paper />
      <Caught t={t} i={4}>
        {(tf) => {
          const rx = -380 + 1100 * clamp01((tf - A.suddenly) / 1.4);
          return (
            <>
              <PhotoCard src={IMG("traffic-controllers")} t={tf} at={start + 0.05} x={70} y={430} w={520} h={660} rotate={-3} from={[1.1, 36, 55]} to={[1.25, 32, 57]} until={end} caption="ट्राफिक प्रहरी" />
              <StopHand t={tf} at={A.hand - 0.15} x={650} y={470} size={300} />
              {tf > A.suddenly - 0.05 ? <Rider t={tf} x={rx} y={1250} scale={0.75} speed={0.8} mood="sneaky" helmet="mirror" /> : null}
            </>
          );
        }}
      </Caught>
    </AbsoluteFill>
  );
};

// ── 5 Helmet: "Protecting the mirror." ───────────────────────────────────────
const Helmet: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  return (
    <AbsoluteFill>
      <Paper />
      <Caught t={t} i={5}>
        {(tf) => (
          <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1330, overflow: "hidden" }}>
            <Stage zoom={1 + 0.35 * ramp(tf, A.mirror - 0.2, 1.2)} origin={[600, 860]}>
              <StreetStage t={tf} scroll={100 * (tf - start)}>
                <Rider t={tf} x={440} y={ROAD_Y} scale={0.9} speed={0.5} mood="cool" glasses helmet="mirror" />
              </StreetStage>
            </Stage>
          </div>
        )}
      </Caught>
      <Callout t={t} at={A.protecting} out={A.f5 - 0.4} x={650} y={900} lx={820} ly={600} text="Mirror: safe ✓" color={katha.tealDeep} size={30} />
    </AbsoluteFill>
  );
};

// ── 6 Drink (night): "Just one drink. They all say that." ────────────────────
const Drink: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  return (
    <AbsoluteFill style={{ background: katha.night }}>
      <Caught t={t} i={6} night>
        {(tf) => {
          const wob = 0.15 + 0.6 * ramp(tf, A.theyall, 0.8);
          return (
            <>
              <Stage>
                <StreetStage t={tf} scroll={tf < A.theyall ? 20 * (tf - start) : 20 * (A.theyall - start) + 80 * (tf - A.theyall)} night>
                  <Rider t={tf} x={440} y={ROAD_Y} scale={0.9} speed={tf < A.theyall ? 0.1 : 0.5} mood={tf < A.drinkw ? "happy" : "wobbly"} helmet="mirror" wobble={tf < A.theyall ? 0 : wob} night />
                </StreetStage>
              </Stage>
              <div style={{ opacity: ramp(tf, A.party - 0.1, 0.6) }}>
                <StringLights t={tf} y={230} sag={70} />
              </div>
              <DrinkGlass t={tf} at={A.drinkw - 0.1} x={720} y={440} size={180} />
            </>
          );
        }}
      </Caught>
    </AbsoluteFill>
  );
};

// ── Tally (day) ───────────────────────────────────────────────────────────────
const ROWS: TicketRow[] = [
  { kind: "noHorn", label: "Horn in no-horn zone" },
  { kind: "noStopping", label: "Stopping mid-road" },
  { kind: "noEntry", label: "Wrong side", stampAt: A.class3 + 0.3 },
  { kind: "signal", label: "Ignoring police signal", stampAt: A.class3 + 0.52 },
  { kind: "helmet", label: "No helmet" },
  { kind: "drink", label: "Drink driving", stampAt: A.class3 + 0.74 },
];
const TIERS: [number, number][] = [
  [A.tally - 0.05, 500],
  [A.doubles - 0.1, 1000],
  [A.fifteen - 0.1, 1500],
];
const FOOT = "Nepal Police fine schedule · MVTM Act 2049, Sec. 164(1)";

const Tally: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  return (
    <AbsoluteFill>
      <KathaSky t={t} day={ramp(t, start, 0.9)} sun={false} grain={false} />
      <FineTicket t={t} at={A.tally - 0.05} top={300} rows={ROWS} tiers={TIERS} tierLabels={["1ST TIME", "2ND TIME", "3RD+ TIME"]} totalPrefix={(i) => (i === 2 ? "up to " : "")} footnote={FOOT} />
    </AbsoluteFill>
  );
};

// ── Punchline: "Still the best driver in Kathmandu. According to Suman." ─────
const Punch: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  return (
    <AbsoluteFill>
      <Paper />
      <Ground />
      <Rider t={t} x={HERO[0]} y={HERO[1]} scale={1} speed={0} mood="cool" glasses helmet="mirror" />
      <Crown t={t} at={A.punch - 0.1} x={HEAD[0]} y={HEAD[1]} />
      <Callout t={t} at={A.according2} x={HERO[0] + 60} y={HERO[1] - 300} lx={820} ly={560} text="Rs 3,000 poorer" color={katha.sindoor} ink={katha.ink} size={34} />
    </AbsoluteFill>
  );
};

// ── Heart (night): Aama's door ───────────────────────────────────────────────
const Heart: React.FC<SceneProps> = ({ start, end }) => {
  const t = useT(start);
  const rx = -420 + 760 * ramp(t, A.minutes + 0.4, 1.1);
  return (
    <AbsoluteFill style={{ background: katha.night }}>
      <HomeDoor t={t} top={300} arrive={ramp(t, A.minutes + 1.2, 0.8)} glow={0.75 + 0.25 * ramp(t, A.mum - 0.1, 0.6)} />
      <Callout t={t} at={A.mum - 0.05} out={end - 0.3} x={520} y={700} lx={250} ly={560} text="आमा" color={katha.marigold} ink={katha.ink} size={40} />
      {t > A.minutes + 0.3 ? <Rider t={t} x={rx} y={1300} scale={0.62} speed={t < A.minutes + 1.4 ? 0.5 : 0} mood={t < A.minutes + 1.6 ? "guilty" : "relieved"} helmet="mirror" night /> : null}
    </AbsoluteFill>
  );
};

// ── CTA: "Tag your Suman." ───────────────────────────────────────────────────
const TagChip: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  if (t < at) return null;
  const p = springIn(t, at, 220, 14);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, 0) scale(${p})`, transformOrigin: "50% 0%" }}>
      <div style={{ width: 0, height: 0, margin: "0 auto", borderLeft: "18px solid transparent", borderRight: "18px solid transparent", borderBottom: `18px solid ${katha.ink}` }} />
      <div style={{ padding: "16px 34px", borderRadius: 18, background: katha.ink, color: "#F4EEE2", fontFamily: font, fontWeight: 800, fontSize: 48, whiteSpace: "nowrap" }}>@your_suman</div>
    </div>
  );
};

const Cta: React.FC<SceneProps> = ({ start }) => {
  const t = useT(start);
  return (
    <AbsoluteFill>
      <Paper />
      <Ground />
      <Rider t={t} x={HERO[0]} y={HERO[1]} scale={1} speed={0} mood="smug" glasses helmet="mirror" />
      <Crown t={t} at={start} x={HEAD[0]} y={HEAD[1]} />
      <TagChip t={t} at={A.cta - 0.05} x={HERO[0] - 40} y={HERO[1] - 250} />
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
  { start: cut("drink"), end: cut("tally"), C: Drink },
  { start: cut("tally"), end: cut("punch"), C: Tally },
  { start: cut("punch"), end: cut("heart"), C: Punch },
  { start: cut("heart"), end: cut("cta"), C: Heart },
  { start: cut("cta"), end: END, C: Cta },
  { start: END, end: END + OUTRO, C: Outro },
];
// The tally grows out of the night sky (KathaSky day ramp); every other cut gets a soft dip.
const CUTS = SCENES.slice(1).map((s) => s.start).filter((c) => c !== cut("tally"));

const Overlay: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const night = isNight(t);
  return (
    <>
      {CUTS.map((at) => (
        <Dip key={at} t={t} at={at} half={0.22} color={isNight(at + 0.01) || isNight(at - 0.2) ? katha.night : katha.lokta} />
      ))}
      <FineHud t={t} at={cut("horn") + 0.3} steps={STEPS} count={HITS.length} out={cut("tally") - 0.1} light={!night} label="जरिवाना · YOUR FINES" />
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
