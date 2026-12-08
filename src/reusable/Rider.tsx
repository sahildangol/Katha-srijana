// rider — illustrated 3/4 side-view Nepali scooter rider (Suman on a teal Activa/Dio-like scooter),
// pure function of `t` with 8 facial moods, blink cycle, helmet states (on/off/mirror), glasses, honk, lookBack, wobble, night.
import React, { useId } from "react";
import { katha } from "../theme";
import { ramp } from "./motion";
import { clamp01 } from "./timing";

export type RiderMood =
  | "neutral"
  | "smug"
  | "sneaky"
  | "cool"
  | "wobbly"
  | "guilty"
  | "relieved"
  | "happy";

export type HelmetMode = "on" | "off" | "mirror";

export type RiderProps = {
  /** Time in seconds. */
  t: number;
  /** Bottom-centre X on the road (px). */
  x: number;
  /** Bottom-centre Y on the road (px). */
  y: number;
  /** Uniform scale (1 = ~560px wide). */
  scale?: number;
  /** 0..1: wheel spin rate, chassis bob, speed lines, hair wind flutter. */
  speed?: number;
  /** Facial expression. */
  mood?: RiderMood;
  /** Helmet state: on head, off, or hanging & swinging from handlebar mirror. */
  helmet?: HelmetMode;
  /** Sunglasses override (also auto-enabled when mood is "cool"). */
  glasses?: boolean;
  /** Animated horn sound-wave arcs from front of scooter. */
  honk?: boolean;
  /** Turn head 3/4 backward over shoulder. */
  lookBack?: boolean;
  /** 0..1 drunk/unsteady riding sway across the scooter & rider. */
  wobble?: number;
  /** Night mode: headlight beam cone on, darker shaded tones. */
  night?: boolean;
  /** Optional explicit gradient ID prefix. */
  id?: string;
};

type Palette = {
  ink: string;
  skinHi: string;
  skinMid: string;
  skinSh: string;
  hairHi: string;
  hairLo: string;
  jacketHi: string;
  jacketMid: string;
  jacketSh: string;
  jeansHi: string;
  jeansMid: string;
  jeansSh: string;
  tealHi: string;
  tealMid: string;
  tealSh: string;
  seatHi: string;
  seatLo: string;
  helmetHi: string;
  helmetMid: string;
  helmetSh: string;
  metalHi: string;
  metalLo: string;
  rubberHi: string;
  rubberLo: string;
};

const getPalette = (night: boolean): Palette =>
  night
    ? {
        ink: katha.ink,
        skinHi: "#AA6F49",
        skinMid: "#8D5635",
        skinSh: "#663A20",
        hairHi: "#232A2E",
        hairLo: "#0E1315",
        jacketHi: "#DDA026",
        jacketMid: "#BD7E10",
        jacketSh: "#875402",
        jeansHi: "#24313A",
        jeansMid: "#182127",
        jeansSh: "#0F1519",
        tealHi: "#5B9B9B",
        tealMid: "#216A6C",
        tealSh: "#134345",
        seatHi: "#2E3537",
        seatLo: "#181D1E",
        helmetHi: "#DCD6CA",
        helmetMid: "#BFB7A8",
        helmetSh: "#928A7C",
        metalHi: "#B6C0C2",
        metalLo: "#626C6E",
        rubberHi: "#262D2F",
        rubberLo: "#121718",
      }
    : {
        ink: katha.ink,
        skinHi: "#CF8B5E",
        skinMid: "#B66F44",
        skinSh: "#8E4D2A",
        hairHi: "#2C3337",
        hairLo: "#141A1C",
        jacketHi: "#FFD15C",
        jacketMid: katha.marigold,
        jacketSh: katha.marigoldDeep,
        jeansHi: "#344652",
        jeansMid: "#222E36",
        jeansSh: "#141C22",
        tealHi: katha.tealLight,
        tealMid: katha.teal,
        tealSh: katha.tealDeep,
        seatHi: "#444B4D",
        seatLo: "#202526",
        helmetHi: "#FFFDF8",
        helmetMid: katha.lokta,
        helmetSh: "#CFC6B6",
        metalHi: "#EEF2F2",
        metalLo: "#8B9598",
        rubberHi: "#323A3C",
        rubberLo: "#171C1E",
      };

const Wheel: React.FC<{
  cx: number;
  cy: number;
  angleDeg: number;
  uid: string;
  p: Palette;
  isFront?: boolean;
}> = ({ cx, cy, angleDeg, uid, p, isFront = false }) => {
  const spokes = [0, 60, 120, 180, 240, 300];
  const treads = Array.from({ length: 16 }, (_, i) => i * 22.5);
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {/* Rubber tyre */}
      <circle r={64} fill={`url(#${uid}-tyre)`} stroke={p.ink} strokeWidth={3.6} />
      {/* Tyre sidewall groove */}
      <circle r={50} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={2} />
      {/* Spinning wheel detail group */}
      <g transform={`rotate(${angleDeg})`}>
        {treads.map((deg) => (
          <line
            key={deg}
            x1={0}
            y1={-63}
            x2={0}
            y2={-57}
            stroke={p.ink}
            strokeWidth={2.4}
            strokeLinecap="round"
            transform={`rotate(${deg})`}
            opacity={0.75}
          />
        ))}
        {/* Rim & inner well */}
        <circle r={42} fill={`url(#${uid}-metal)`} stroke={p.ink} strokeWidth={3} />
        <circle r={34} fill="#1E2527" stroke={p.ink} strokeWidth={2} />
        {/* Disc brake rotor on front wheel */}
        {isFront ? (
          <circle
            r={23}
            fill="none"
            stroke={p.metalHi}
            strokeWidth={3.6}
            strokeDasharray="6 4"
            opacity={0.7}
          />
        ) : null}
        {/* 6 alloy spokes */}
        {spokes.map((deg) => (
          <path
            key={deg}
            d="M -3.8 -12 L -2.2 -34 L 2.2 -34 L 3.8 -12 Z"
            fill={`url(#${uid}-metal)`}
            stroke={p.ink}
            strokeWidth={1.8}
            strokeLinejoin="round"
            transform={`rotate(${deg})`}
          />
        ))}
      </g>
      {/* Static brake caliper on front fork side */}
      {isFront ? (
        <path
          d="M -21 -12 C -23 -22 -18 -29 -11 -28 L -12 -11 Z"
          fill={p.metalLo}
          stroke={p.ink}
          strokeWidth={2}
          strokeLinejoin="round"
        />
      ) : null}
      <circle r={12.5} fill={`url(#${uid}-metal)`} stroke={p.ink} strokeWidth={2.8} />
      <circle r={4.8} fill={p.ink} />
    </g>
  );
};

const HelmetShell: React.FC<{
  uid: string;
  p: Palette;
  withVisor?: boolean;
  strapClosed?: boolean;
}> = ({ uid, p, withVisor = true, strapClosed = true }) => (
  <g transform="translate(0, -5)">
    {/* Dark inner padding rim peeking under shell */}
    <path
      d="M -53 16 C -55 -28 -30 -56 6 -56 C 36 -56 52 -38 54 -14 L 42 -12 C 30 -30 8 -35 -14 -27 C -30 -21 -36 2 -34 21 Z"
      fill="#1E2426"
      stroke={p.ink}
      strokeWidth={3}
      strokeLinejoin="round"
    />
    {/* Main open-face shell (raised brim gives eyebrows crisp headroom) */}
    <path
      d="M -56 16 C -60 -38 -30 -68 8 -68 C 39 -68 58 -46 60 -20 C 50 -23 36 -25 20 -25 C -2 -25 -17 -10 -25 16 C -31 24 -49 24 -56 16 Z"
      fill={`url(#${uid}-helmet)`}
      stroke={p.ink}
      strokeWidth={3.5}
      strokeLinejoin="round"
    />
    {/* Teal & marigold racing stripe along crown */}
    <path
      d="M -39 -44 C -18 -60 10 -63 34 -51 L 30 -40 C 8 -50 -16 -47 -33 -33 Z"
      fill={p.tealMid}
      stroke={p.ink}
      strokeWidth={2}
      strokeLinejoin="round"
    />
    <path
      d="M -31 -34 C -12 -46 11 -48 30 -40 L 28 -34 C 10 -42 -10 -39 -27 -28 Z"
      fill={p.jacketMid}
    />
    {/* Specular crown highlight */}
    <path
      d="M -34 -39 C -15 -56 12 -60 32 -50"
      fill="none"
      stroke="rgba(255,255,255,0.7)"
      strokeWidth={4}
      strokeLinecap="round"
    />
    {/* Raised clear visor perched cleanly on forehead brim */}
    {withVisor ? (
      <g>
        <path
          d="M 14 -39 C 35 -46 59 -38 66 -20 L 56 -13 C 48 -26 31 -30 12 -26 Z"
          fill={`url(#${uid}-visor)`}
          stroke={p.ink}
          strokeWidth={2.6}
          strokeLinejoin="round"
        />
        <line
          x1={26}
          y1={-37}
          x2={42}
          y2={-28}
          stroke="rgba(255,255,255,0.85)"
          strokeWidth={2.4}
          strokeLinecap="round"
        />
        <circle cx={13} cy={-28} r={5} fill={p.metalHi} stroke={p.ink} strokeWidth={2} />
      </g>
    ) : null}
    {/* Chin strap */}
    {strapClosed ? (
      <path
        d="M -18 18 C -15 47 5 50 22 42"
        fill="none"
        stroke={p.ink}
        strokeWidth={4.5}
        strokeLinecap="round"
      />
    ) : null}
  </g>
);

export const Rider: React.FC<RiderProps> = ({
  t,
  x,
  y,
  scale = 1,
  speed = 0.5,
  mood = "neutral",
  helmet = "on",
  glasses = false,
  honk = false,
  lookBack = false,
  wobble = 0,
  night = false,
  id,
}) => {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const uid = id ? id.replace(/[^a-zA-Z0-9_-]/g, "") : `r-${reactId}`;

  const spd = clamp01(speed);
  const wob = clamp01(wobble);
  const p = getPalette(night);

  // Wheel rotation: ~2.5 rev/s at full speed
  const wheelAngle = t * spd * 900;

  // Suspension bob on chassis & rider (wheels stay on road)
  const bobY = spd * Math.sin(t * (8 + spd * 10)) * 3.0;
  const chassisPitch = spd * Math.sin(t * 11 + 0.5) * 0.7;

  // Drunk/unsteady wobble across whole scooter around ground line (0, 0)
  const wobbleWave =
    Math.sin(t * 2.85 + 0.85) * 0.75 + Math.cos(t * 1.9 + 0.4) * 0.45;
  const wobbleRoll = wob * wobbleWave * 10.5;
  const wobbleX = wob * Math.sin(t * 2.85 + 0.85) * 14;

  // Mirror helmet pendulum swing when helmet === "mirror"
  const mirrorSwing =
    -spd * 12 +
    Math.sin(t * 4.6) * (6 + spd * 13) +
    wob * Math.sin(t * 6.8) * 14;

  // Blink cycle: every ~3.1s, blink lasts 0.16s
  const blinkPhase = ((t % 3.1) + 3.1) % 3.1;
  const blink =
    blinkPhase < 0.16 ? Math.sin((blinkPhase / 0.16) * Math.PI) : 0;

  // Head facing direction (+1 right, -1 looking back left)
  const faceDir = lookBack ? -1 : 1;
  const headTilt =
    (lookBack ? -6 : 2 + spd * 2) +
    wob * Math.sin(t * 3.1 + 0.9) * 8.5 +
    (mood === "smug" ? -5 : mood === "guilty" ? 4 : 0);

  // Wind flutter on hair when bare head (helmet !== "on") and speed > 0
  const hairWind = spd * (0.6 + 0.4 * Math.sin(t * 17));
  const hairFlutterA = spd * Math.sin(t * 21) * 6;
  const hairFlutterB = spd * Math.cos(t * 18 + 1.2) * 7;

  // Sunglasses active if glasses prop OR cool mood
  const hasSunglasses = glasses || mood === "cool";

  // Eye geometry helpers
  const nearX = -2 * faceDir;
  const farX = 24 * faceDir;
  const eyeY = -5;

  // Pupil look offset
  const pupilDx =
    mood === "sneaky"
      ? -5.2 * faceDir
      : mood === "wobbly"
      ? Math.sin(t * 4.2) * 3.8
      : mood === "guilty"
      ? -3.0 * faceDir
      : 2.2 * faceDir;
  const pupilDy =
    mood === "wobbly"
      ? Math.cos(t * 3.6) * 2.5
      : mood === "smug"
      ? 1.8
      : 0;

  // Sweat drop progression for guilty mood (visible at any t, smoothly looping)
  const sweatLoop = ((t * 0.9 + 0.35) % 1 + 1) % 1;
  const sweatOp = ramp(sweatLoop, 0.02, 0.16) * (1 - ramp(sweatLoop, 0.82, 0.18));
  const sweatY = -20 + sweatLoop * 16;

  // Honk arcs cycle smoothly
  const honkBase = ((t * 2.2) % 1 + 1) % 1;

  // Speed lines visibility
  const speedLineAlpha = clamp01((spd - 0.06) / 0.35);

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 0,
        height: 0,
        overflow: "visible",
        pointerEvents: "none",
      }}
    >
      <svg
        width={920}
        height={600}
        viewBox="-380 -540 920 600"
        style={{
          position: "absolute",
          left: -380,
          top: -540,
          transformOrigin: "380px 540px",
          transform: `scale(${scale})`,
          overflow: "visible",
        }}
      >
        <defs>
          {/* Ground shadow */}
          <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={katha.ink} stopOpacity={night ? 0.5 : 0.32} />
            <stop offset="65%" stopColor={katha.ink} stopOpacity={night ? 0.22 : 0.14} />
            <stop offset="100%" stopColor={katha.ink} stopOpacity={0} />
          </radialGradient>

          {/* Tyre & metal */}
          <radialGradient id={`${uid}-tyre`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor={p.rubberHi} />
            <stop offset="70%" stopColor={p.rubberLo} />
            <stop offset="100%" stopColor="#0C1011" />
          </radialGradient>
          <linearGradient id={`${uid}-metal`} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor={p.metalHi} />
            <stop offset="55%" stopColor="#B8C2C4" />
            <stop offset="100%" stopColor={p.metalLo} />
          </linearGradient>

          {/* Teal scooter body */}
          <linearGradient id={`${uid}-teal`} x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor={p.tealHi} />
            <stop offset="38%" stopColor={p.tealMid} />
            <stop offset="100%" stopColor={p.tealSh} />
          </linearGradient>

          {/* Seat */}
          <linearGradient id={`${uid}-seat`} x1="10%" y1="0%" x2="90%" y2="100%">
            <stop offset="0%" stopColor={p.seatHi} />
            <stop offset="100%" stopColor={p.seatLo} />
          </linearGradient>

          {/* Suman skin, hair, jacket, jeans */}
          <linearGradient id={`${uid}-skin`} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor={p.skinHi} />
            <stop offset="55%" stopColor={p.skinMid} />
            <stop offset="100%" stopColor={p.skinSh} />
          </linearGradient>
          <linearGradient id={`${uid}-hair`} x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor={p.hairHi} />
            <stop offset="100%" stopColor={p.hairLo} />
          </linearGradient>
          <linearGradient id={`${uid}-jacket`} x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor={p.jacketHi} />
            <stop offset="45%" stopColor={p.jacketMid} />
            <stop offset="100%" stopColor={p.jacketSh} />
          </linearGradient>
          <linearGradient id={`${uid}-jeans`} x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor={p.jeansHi} />
            <stop offset="50%" stopColor={p.jeansMid} />
            <stop offset="100%" stopColor={p.jeansSh} />
          </linearGradient>

          {/* Helmet & visor */}
          <linearGradient id={`${uid}-helmet`} x1="20%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor={p.helmetHi} />
            <stop offset="52%" stopColor={p.helmetMid} />
            <stop offset="100%" stopColor={p.helmetSh} />
          </linearGradient>
          <linearGradient id={`${uid}-visor`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.85} />
            <stop offset="100%" stopColor={katha.tealLight} stopOpacity={0.5} />
          </linearGradient>

          {/* Night headlight cone */}
          <linearGradient id={`${uid}-beam`} x1="0%" y1="25%" x2="100%" y2="65%">
            <stop offset="0%" stopColor="#FFF6D2" stopOpacity={0.82} />
            <stop offset="45%" stopColor={katha.marigold} stopOpacity={0.36} />
            <stop offset="100%" stopColor={katha.marigold} stopOpacity={0} />
          </linearGradient>
          <radialGradient id={`${uid}-lampglow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFBEB" stopOpacity={0.95} />
            <stop offset="50%" stopColor={katha.marigold} stopOpacity={0.45} />
            <stop offset="100%" stopColor={katha.marigold} stopOpacity={0} />
          </radialGradient>

          {/* Blush radial */}
          <radialGradient id={`${uid}-blush`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={katha.sindoor} stopOpacity={0.68} />
            <stop offset="100%" stopColor={katha.sindoor} stopOpacity={0} />
          </radialGradient>
        </defs>

        {/* Ground contact shadow */}
        <ellipse
          cx={wobbleX * 0.5}
          cy={3}
          rx={270 - Math.abs(wobbleRoll) * 2}
          ry={15}
          fill={`url(#${uid}-shadow)`}
        />

        {/* Speed lines behind scooter */}
        {speedLineAlpha > 0.02 ? (
          <g opacity={speedLineAlpha * 0.85}>
            {[
              { y: -335, baseX: -245, len: 92, ph: 0.0 },
              { y: -265, baseX: -275, len: 120, ph: 0.35 },
              { y: -195, baseX: -280, len: 85, ph: 0.7 },
              { y: -125, baseX: -265, len: 105, ph: 0.2 },
              { y: -55, baseX: -255, len: 74, ph: 0.55 },
            ].map((line, idx) => {
              const cyc = ((t * (1.4 + spd * 2.2) + line.ph) % 1 + 1) % 1;
              const shift = cyc * 65;
              const op = Math.sin(cyc * Math.PI);
              return (
                <path
                  key={idx}
                  d={`M ${line.baseX - shift} ${line.y} L ${line.baseX - shift - line.len * (0.65 + 0.35 * spd)} ${line.y}`}
                  stroke={idx % 2 === 0 ? p.tealMid : p.ink}
                  strokeWidth={idx % 2 === 0 ? 4.5 : 3.2}
                  strokeLinecap="round"
                  opacity={op * 0.8}
                />
              );
            })}
          </g>
        ) : null}

        {/* Wobble motion arcs around scooter when wob > 0.2 */}
        {wob > 0.2 ? (
          <g opacity={wob * 0.8}>
            <path
              d="M -270 -318 Q -292 -290 -276 -260"
              fill="none"
              stroke={katha.marigold}
              strokeWidth={4}
              strokeLinecap="round"
            />
            <path
              d="M -286 -310 Q -306 -290 -292 -268"
              fill="none"
              stroke={katha.tealLight}
              strokeWidth={3.2}
              strokeLinecap="round"
            />
            <path
              d="M 248 -360 Q 266 -336 254 -310"
              fill="none"
              stroke={katha.marigold}
              strokeWidth={4}
              strokeLinecap="round"
            />
          </g>
        ) : null}

        {/* Whole scooter + rider wobble group */}
        <g transform={`translate(${wobbleX}, 0) rotate(${wobbleRoll} 0 0)`}>
          {/* Night headlight cone */}
          {night ? (
            <g transform={`translate(0, ${bobY})`}>
              <polygon
                points="206,-318 535,-185 535,12 204,-294"
                fill={`url(#${uid}-beam)`}
              />
            </g>
          ) : null}

          {/* Far-side arm peeking ahead toward handlebar */}
          <g transform={`translate(0, ${bobY}) rotate(${chassisPitch} 0 -100)`}>
            <path
              d="M -38 -350 L 34 -316 L 106 -324 L 104 -304 L 24 -296 L -48 -330 Z"
              fill={p.jacketSh}
              stroke={p.ink}
              strokeWidth={3.2}
              strokeLinejoin="round"
            />
            <circle
              cx={112}
              cy={-318}
              r={10}
              fill={p.skinSh}
              stroke={p.ink}
              strokeWidth={2.8}
            />
          </g>

          {/* Rear & Front Wheels */}
          <Wheel cx={-190} cy={-64} angleDeg={wheelAngle} uid={uid} p={p} />
          <Wheel cx={195} cy={-64} angleDeg={wheelAngle} uid={uid} p={p} isFront />

          {/* Suspended chassis + rider */}
          <g transform={`translate(0, ${bobY}) rotate(${chassisPitch} 0 -110)`}>
            {/* Front telescopic fork & suspension */}
            <path
              d="M 142 -210 L 188 -66 L 204 -70 L 160 -216 Z"
              fill={`url(#${uid}-metal)`}
              stroke={p.ink}
              strokeWidth={3.2}
              strokeLinejoin="round"
            />
            {/* Front mudguard hugging front wheel */}
            <path
              d="M 124 -94 C 136 -138 176 -150 222 -140 C 246 -134 264 -116 270 -96 C 248 -110 218 -118 186 -116 C 158 -114 140 -102 124 -94 Z"
              fill={`url(#${uid}-teal)`}
              stroke={p.ink}
              strokeWidth={3.4}
              strokeLinejoin="round"
            />

            {/* Rear mudflap */}
            <path
              d="M -258 -124 L -246 -62 L -264 -58 L -272 -124 Z"
              fill={p.rubberLo}
              stroke={p.ink}
              strokeWidth={3}
              strokeLinejoin="round"
            />

            {/* Sleek exhaust muffler tucked along lower-rear rim */}
            <g>
              <path
                d="M -112 -52 L -218 -64 C -228 -64 -233 -54 -231 -46 C -229 -38 -220 -35 -208 -36 L -108 -40 Z"
                fill={p.rubberHi}
                stroke={p.ink}
                strokeWidth={3}
                strokeLinejoin="round"
              />
              <path
                d="M -126 -50 L -212 -59 C -219 -59 -220 -44 -212 -42 L -126 -43 Z"
                fill={`url(#${uid}-metal)`}
                stroke={p.ink}
                strokeWidth={2}
              />
            </g>

            {/* Step-through lower chassis & floorboard */}
            <path
              d="M -68 -114 L 116 -114 L 136 -84 L -64 -84 Z"
              fill={`url(#${uid}-teal)`}
              stroke={p.ink}
              strokeWidth={3.5}
              strokeLinejoin="round"
            />
            <path
              d="M -52 -120 L 98 -120 L 106 -110 L -58 -110 Z"
              fill={p.rubberHi}
              stroke={p.ink}
              strokeWidth={2.8}
              strokeLinejoin="round"
            />
            {[-34, -10, 14, 38, 62, 82].map((rx) => (
              <line
                key={rx}
                x1={rx}
                y1={-117}
                x2={rx + 4}
                y2={-112}
                stroke={p.ink}
                strokeWidth={2}
                strokeLinecap="round"
              />
            ))}

            {/* Pillion grab rail behind seat */}
            <path
              d="M -204 -224 C -236 -230 -266 -236 -268 -248 C -270 -258 -244 -260 -216 -250"
              fill="none"
              stroke={`url(#${uid}-metal)`}
              strokeWidth={11}
              strokeLinecap="round"
            />
            <path
              d="M -204 -224 C -236 -230 -266 -236 -268 -248 C -270 -258 -244 -260 -216 -250"
              fill="none"
              stroke={p.ink}
              strokeWidth={3.2}
              strokeLinecap="round"
            />

            {/* Scooter Rear Body (Activa/Dio swooping side cowl) */}
            <path
              d="M -66 -112 C -68 -164 -64 -212 -52 -224 L -222 -232 C -250 -232 -266 -212 -262 -184 C -256 -152 -246 -138 -232 -136 C -218 -148 -196 -148 -174 -144 C -138 -138 -118 -114 -102 -112 Z"
              fill={`url(#${uid}-teal)`}
              stroke={p.ink}
              strokeWidth={3.6}
              strokeLinejoin="round"
            />
            {/* Sculpted side crease & marigold/cream stripe on rear body */}
            <path
              d="M -82 -166 C -134 -188 -198 -194 -244 -182"
              fill="none"
              stroke={p.jacketMid}
              strokeWidth={5.5}
              strokeLinecap="round"
            />
            <path
              d="M -78 -175 C -132 -198 -198 -204 -246 -192"
              fill="none"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            {/* Tail lamp & rear blinker */}
            <path
              d="M -262 -208 L -246 -204 L -246 -178 L -260 -180 C -264 -188 -265 -200 -262 -208 Z"
              fill={katha.sindoor}
              stroke={p.ink}
              strokeWidth={2.8}
              strokeLinejoin="round"
            />
            {night ? (
              <circle cx={-258} cy={-194} r={18} fill={katha.sindoor} opacity={0.35} />
            ) : null}

            {/* Contoured Seat */}
            <path
              d="M -228 -230 C -234 -246 -218 -260 -182 -260 C -144 -260 -122 -246 -94 -246 C -68 -246 -50 -240 -48 -226 C -50 -216 -64 -214 -88 -216 L -216 -222 Z"
              fill={`url(#${uid}-seat)`}
              stroke={p.ink}
              strokeWidth={3.5}
              strokeLinejoin="round"
            />
            <path
              d="M -218 -242 C -174 -250 -132 -236 -58 -232"
              fill="none"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth={2.5}
              strokeLinecap="round"
            />

            {/* Dark matte inner leg-shield behind apron */}
            <path
              d="M 96 -116 L 116 -292 L 154 -292 L 146 -114 Z"
              fill={p.rubberHi}
              stroke={p.ink}
              strokeWidth={3.2}
              strokeLinejoin="round"
            />

            {/* Teal Front Apron */}
            <path
              d="M 112 -112 C 122 -176 134 -244 148 -292 C 166 -296 196 -288 212 -268 C 228 -248 232 -196 226 -146 C 204 -138 176 -126 144 -112 Z"
              fill={`url(#${uid}-teal)`}
              stroke={p.ink}
              strokeWidth={3.6}
              strokeLinejoin="round"
            />
            {/* Front apron V-trim, badge & amber turn indicator */}
            <path
              d="M 152 -264 C 186 -248 210 -216 218 -170"
              fill="none"
              stroke="rgba(255,255,255,0.52)"
              strokeWidth={3}
              strokeLinecap="round"
            />
            <circle cx={196} cy={-264} r={5.5} fill={p.metalHi} stroke={p.ink} strokeWidth={2} />
            <path
              d="M 196 -250 L 216 -240 L 218 -216 L 198 -226 Z"
              fill={katha.marigold}
              stroke={p.ink}
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
            {/* Horn grille slits on apron */}
            {[-206, -197, -188].map((gy) => (
              <line
                key={gy}
                x1={182}
                y1={gy}
                x2={204}
                y2={gy + 4}
                stroke={p.ink}
                strokeWidth={2.4}
                strokeLinecap="round"
                opacity={0.7}
              />
            ))}

            {/* Handlebar Nacelle & Headlight */}
            <path
              d="M 116 -294 C 118 -324 136 -340 168 -338 C 194 -336 208 -320 206 -294 C 184 -288 142 -288 116 -294 Z"
              fill={`url(#${uid}-teal)`}
              stroke={p.ink}
              strokeWidth={3.5}
              strokeLinejoin="round"
            />
            <ellipse
              cx={201}
              cy={-312}
              rx={11}
              ry={18}
              fill={night ? "#FFF9DA" : "#FFFDF6"}
              stroke={p.ink}
              strokeWidth={3}
            />
            {night ? (
              <circle cx={206} cy={-312} r={34} fill={`url(#${uid}-lampglow)`} />
            ) : (
              <path
                d="M 198 -322 L 204 -318 L 198 -304"
                fill="none"
                stroke={katha.tealLight}
                strokeWidth={2.5}
                strokeLinecap="round"
              />
            )}

            {/* Rear-view Mirror Stalk + Hanging Helmet + Housing */}
            <path
              d="M 150 -334 C 154 -366 164 -388 172 -408"
              fill="none"
              stroke={p.ink}
              strokeWidth={6.5}
              strokeLinecap="round"
            />
            <path
              d="M 150 -334 C 154 -366 164 -388 172 -408"
              fill="none"
              stroke={p.metalHi}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            {/* Hanging helmet on mirror if helmet === "mirror" */}
            {helmet === "mirror" ? (
              <g transform={`translate(168, -400) rotate(${mirrorSwing})`}>
                {/* Looped strap hooked cleanly over mirror stem */}
                <path
                  d="M -4 0 C -4 24 2 44 12 52 C 20 56 22 34 12 2"
                  fill="none"
                  stroke={p.ink}
                  strokeWidth={4.8}
                  strokeLinecap="round"
                />
                <circle cx={11} cy={46} r={5} fill={p.metalHi} stroke={p.ink} strokeWidth={2} />
                <g transform="translate(30, 74) rotate(84) scale(0.84)">
                  <HelmetShell uid={uid} p={p} withVisor strapClosed={false} />
                </g>
              </g>
            ) : null}
            {/* Mirror housing */}
            <path
              d="M 154 -416 C 154 -428 180 -432 188 -420 C 194 -410 184 -398 166 -400 C 156 -402 154 -408 154 -416 Z"
              fill={p.rubberHi}
              stroke={p.ink}
              strokeWidth={3.2}
              strokeLinejoin="round"
            />
            <ellipse
              cx={162}
              cy={-414}
              rx={5}
              ry={10}
              fill={katha.tealLight}
              stroke={p.ink}
              strokeWidth={2}
            />

            {/* Handlebar rubber grip & brake lever */}
            <rect
              x={88}
              y={-328}
              width={44}
              height={16}
              rx={7}
              fill={p.rubberLo}
              stroke={p.ink}
              strokeWidth={3}
            />
            <path
              d="M 128 -314 L 154 -304"
              fill="none"
              stroke={p.metalHi}
              strokeWidth={4}
              strokeLinecap="round"
            />

            {/* ================= SUMAN (RIDER) ================= */}
            {/* Near leg: dark jeans + sneaker on floorboard */}
            <g>
              <path
                d="M -108 -234 C -74 -238 -18 -228 18 -212 C 36 -204 42 -184 36 -160 L 32 -124 L -4 -124 L -4 -180 L -94 -192 C -114 -196 -122 -218 -108 -234 Z"
                fill={`url(#${uid}-jeans)`}
                stroke={p.ink}
                strokeWidth={3.5}
                strokeLinejoin="round"
              />
              <path
                d="M -10 -196 L 10 -184"
                stroke={p.ink}
                strokeWidth={2.4}
                strokeLinecap="round"
                opacity={0.7}
              />
              <path
                d="M -68 -222 C -32 -224 -2 -214 18 -204"
                fill="none"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth={3}
                strokeLinecap="round"
              />
              <rect
                x={-8}
                y={-132}
                width={42}
                height={11}
                rx={4}
                fill={p.jeansHi}
                stroke={p.ink}
                strokeWidth={2.6}
              />
              {/* Sneaker resting on floorboard */}
              <path
                d="M -8 -121 L 28 -121 C 42 -118 62 -114 64 -104 L -10 -104 Z"
                fill={p.tealMid}
                stroke={p.ink}
                strokeWidth={3.2}
                strokeLinejoin="round"
              />
              <path
                d="M -11 -109 L 65 -109 C 66 -104 62 -102 56 -102 L -10 -102 Z"
                fill={p.helmetHi}
                stroke={p.ink}
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
              <line x1={22} y1={-117} x2={34} y2={-115} stroke={p.helmetHi} strokeWidth={2.5} strokeLinecap="round" />
            </g>

            {/* Torso: Marigold Jacket */}
            <g>
              <path
                d="M -110 -234 C -114 -286 -102 -344 -72 -374 C -54 -384 -24 -380 -16 -362 C -10 -330 -24 -274 -40 -234 C -62 -228 -90 -228 -110 -234 Z"
                fill={`url(#${uid}-jacket)`}
                stroke={p.ink}
                strokeWidth={3.6}
                strokeLinejoin="round"
              />
              <path
                d="M -110 -236 C -88 -232 -60 -232 -40 -236 L -42 -224 C -62 -220 -88 -220 -108 -224 Z"
                fill={p.jeansSh}
                stroke={p.ink}
                strokeWidth={2.8}
                strokeLinejoin="round"
              />
              <path
                d="M -72 -372 C -60 -362 -36 -362 -22 -370 L -28 -384 C -44 -388 -64 -386 -72 -372 Z"
                fill={p.jeansMid}
                stroke={p.ink}
                strokeWidth={3}
                strokeLinejoin="round"
              />
              <path
                d="M -32 -362 C -24 -322 -30 -276 -44 -236"
                fill="none"
                stroke={p.ink}
                strokeWidth={2.5}
                strokeLinecap="round"
                opacity={0.7}
              />
              <path
                d="M -68 -318 L -42 -316 L -44 -296 L -70 -298 Z"
                fill={p.jacketSh}
                stroke={p.ink}
                strokeWidth={2.2}
                strokeLinejoin="round"
                opacity={0.55}
              />
              <path
                d="M -86 -354 C -94 -322 -96 -284 -94 -254"
                fill="none"
                stroke="rgba(255,255,255,0.42)"
                strokeWidth={3.2}
                strokeLinecap="round"
              />
            </g>

            {/* Near arm: Marigold sleeve + hand on grip */}
            <g>
              <path
                d="M -72 -354 C -58 -364 -38 -354 -28 -334 L 2 -306 L 94 -322 L 96 -302 L -4 -282 C -22 -278 -36 -286 -48 -300 L -76 -332 C -82 -342 -80 -350 -72 -354 Z"
                fill={`url(#${uid}-jacket)`}
                stroke={p.ink}
                strokeWidth={3.5}
                strokeLinejoin="round"
              />
              <path
                d="M -22 -312 L -6 -298"
                stroke={p.ink}
                strokeWidth={2.4}
                strokeLinecap="round"
                opacity={0.75}
              />
              <rect
                x={84}
                y={-324}
                width={14}
                height={24}
                rx={5}
                fill={p.jeansMid}
                stroke={p.ink}
                strokeWidth={2.6}
              />
              <path
                d="M 96 -324 C 110 -328 126 -322 124 -308 C 122 -298 106 -296 96 -302 Z"
                fill={`url(#${uid}-skin)`}
                stroke={p.ink}
                strokeWidth={3}
                strokeLinejoin="round"
              />
              <line x1={108} y1={-316} x2={114} y2={-304} stroke={p.ink} strokeWidth={2} strokeLinecap="round" />
            </g>

            {/* Neck */}
            <path
              d="M -60 -374 L -56 -398 L -34 -396 L -34 -372 Z"
              fill={p.skinSh}
              stroke={p.ink}
              strokeWidth={3.2}
              strokeLinejoin="round"
            />

            {/* ================= 3/4 HEAD & EXPRESSIONS ================= */}
            <g transform={`translate(-44, -430) rotate(${headTilt})`}>
              {/* Back hair peeking under bare head */}
              {helmet !== "on" ? (
                <path
                  d={`M ${-34 * faceDir} 14 C ${-48 * faceDir} 2 ${(-54 - hairWind * 10) * faceDir} -20 ${-42 * faceDir} -40 C ${-28 * faceDir} -58 ${16 * faceDir} -62 ${34 * faceDir} -42 L ${24 * faceDir} -16 L ${-24 * faceDir} 18 Z`}
                  fill={`url(#${uid}-hair)`}
                  stroke={p.ink}
                  strokeWidth={3.4}
                  strokeLinejoin="round"
                />
              ) : null}

              {/* Head / 3/4 Face contour */}
              <path
                d={
                  faceDir === 1
                    ? "M -34 -18 C -36 -44 -14 -54 12 -52 C 36 -50 44 -32 42 -12 L 47 2 C 48 8 42 10 40 12 C 40 28 32 42 14 46 C -8 50 -30 36 -34 10 Z"
                    : "M 34 -18 C 36 -44 14 -54 -12 -52 C -36 -50 -44 -32 -42 -12 L -47 2 C -48 8 -42 10 -40 12 C -40 28 -32 42 -14 46 C 8 50 30 36 34 10 Z"
                }
                fill={`url(#${uid}-skin)`}
                stroke={p.ink}
                strokeWidth={3.5}
                strokeLinejoin="round"
              />

              {/* Ear on back-facing side */}
              <g transform={`translate(${-34 * faceDir}, 6)`}>
                <ellipse
                  cx={0}
                  cy={0}
                  rx={8}
                  ry={12}
                  fill={`url(#${uid}-skin)`}
                  stroke={p.ink}
                  strokeWidth={3}
                />
                <path
                  d={`M ${-2 * faceDir} -4 C ${3 * faceDir} -4 ${4 * faceDir} 4 ${-1 * faceDir} 5`}
                  fill="none"
                  stroke={p.ink}
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              </g>

              {/* Soft cheek blush for wobbly / relieved */}
              {mood === "wobbly" ? (
                <>
                  <ellipse cx={-12 * faceDir} cy={13} rx={14} ry={8} fill={`url(#${uid}-blush)`} />
                  <ellipse cx={30 * faceDir} cy={11} rx={10} ry={6.5} fill={`url(#${uid}-blush)`} />
                </>
              ) : mood === "relieved" ? (
                <ellipse cx={-10 * faceDir} cy={12} rx={10} ry={5.5} fill={`url(#${uid}-blush)`} opacity={0.55} />
              ) : null}

              {/* Subtle 3/4 nose bridge & tip shadow */}
              <path
                d={`M ${18 * faceDir} -7 L ${26 * faceDir} 6 L ${19 * faceDir} 10`}
                fill="none"
                stroke={p.skinSh}
                strokeWidth={2.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* EYES */}
              {mood === "relieved" ? (
                <g>
                  <path
                    d={`M ${nearX - 10} ${eyeY + 2} Q ${nearX} ${eyeY - 8} ${nearX + 10} ${eyeY + 2}`}
                    fill="none"
                    stroke={p.ink}
                    strokeWidth={3.6}
                    strokeLinecap="round"
                  />
                  <path
                    d={`M ${farX - 8} ${eyeY + 2} Q ${farX} ${eyeY - 8} ${farX + 8} ${eyeY + 2}`}
                    fill="none"
                    stroke={p.ink}
                    strokeWidth={3.6}
                    strokeLinecap="round"
                  />
                </g>
              ) : (
                <g>
                  {[
                    { ex: nearX, rx: 10, ry: 11 },
                    { ex: farX, rx: 8.4, ry: 10.4 },
                  ].map((eye, idx) => {
                    const lidFactor =
                      mood === "smug"
                        ? 0.52
                        : mood === "wobbly"
                        ? idx === 0
                          ? 0.58
                          : 0.42
                        : mood === "sneaky"
                        ? 0.36
                        : 0;
                    const effLid = Math.max(lidFactor, blink);

                    if (effLid >= 0.92) {
                      return (
                        <path
                          key={idx}
                          d={`M ${eye.ex - eye.rx} ${eyeY + 2} Q ${eye.ex} ${eyeY + 6} ${eye.ex + eye.rx} ${eyeY + 2}`}
                          fill="none"
                          stroke={p.ink}
                          strokeWidth={3.4}
                          strokeLinecap="round"
                        />
                      );
                    }

                    const lidY = eyeY - eye.ry + effLid * eye.ry * 2;
                    return (
                      <g key={idx}>
                        <ellipse
                          cx={eye.ex}
                          cy={eyeY}
                          rx={eye.rx}
                          ry={eye.ry}
                          fill="#FFFDF8"
                          stroke={p.ink}
                          strokeWidth={2.5}
                        />
                        <circle
                          cx={eye.ex + pupilDx}
                          cy={eyeY + pupilDy}
                          r={mood === "guilty" ? 4.3 : 5.2}
                          fill="#2C1910"
                        />
                        <circle
                          cx={eye.ex + pupilDx}
                          cy={eyeY + pupilDy}
                          r={mood === "guilty" ? 2.4 : 3.0}
                          fill={p.ink}
                        />
                        <circle
                          cx={eye.ex + pupilDx - 1.5}
                          cy={eyeY + pupilDy - 1.8}
                          r={1.6}
                          fill="#FFFFFF"
                        />
                        {effLid > 0.04 ? (
                          <path
                            d={`M ${eye.ex - eye.rx} ${eyeY} A ${eye.rx} ${eye.ry} 0 0 1 ${eye.ex + eye.rx} ${eyeY} L ${eye.ex + eye.rx} ${lidY} Q ${eye.ex} ${lidY + 2} ${eye.ex - eye.rx} ${lidY} Z`}
                            fill={p.skinMid}
                            stroke={p.ink}
                            strokeWidth={2.4}
                            strokeLinejoin="round"
                          />
                        ) : null}
                      </g>
                    );
                  })}
                </g>
              )}

              {/* SUNGLASSES (when mood === "cool" or glasses === true) */}
              {hasSunglasses ? (
                <g>
                  <line
                    x1={-34 * faceDir}
                    y1={eyeY - 2}
                    x2={nearX - 8 * faceDir}
                    y2={eyeY - 3}
                    stroke={p.ink}
                    strokeWidth={4}
                    strokeLinecap="round"
                  />
                  <path
                    d={`M ${Math.min(nearX, farX) + 4} ${eyeY - 5} Q ${(nearX + farX) / 2} ${eyeY - 8} ${Math.max(nearX, farX) - 4} ${eyeY - 5}`}
                    fill="none"
                    stroke={p.ink}
                    strokeWidth={3.6}
                    strokeLinecap="round"
                  />
                  <rect
                    x={nearX - 13}
                    y={eyeY - 11}
                    width={25}
                    height={19}
                    rx={6}
                    fill="#162223"
                    stroke={p.ink}
                    strokeWidth={3}
                  />
                  <line
                    x1={nearX - 7}
                    y1={eyeY + 3}
                    x2={nearX + 3}
                    y2={eyeY - 8}
                    stroke={katha.tealLight}
                    strokeWidth={3}
                    strokeLinecap="round"
                    opacity={0.75}
                  />
                  <rect
                    x={farX - 10}
                    y={eyeY - 11}
                    width={21}
                    height={18}
                    rx={5}
                    fill="#162223"
                    stroke={p.ink}
                    strokeWidth={3}
                  />
                  <line
                    x1={farX - 5}
                    y1={eyeY + 2}
                    x2={farX + 3}
                    y2={eyeY - 8}
                    stroke={katha.tealLight}
                    strokeWidth={2.6}
                    strokeLinecap="round"
                    opacity={0.75}
                  />
                </g>
              ) : null}

              {/* EYEBROWS per mood */}
              <g>
                {mood === "smug" ? (
                  <>
                    <path
                      d={`M ${nearX - 11} ${eyeY - 18} Q ${nearX} ${eyeY - 30} ${nearX + 11} ${eyeY - 17}`}
                      fill="none"
                      stroke={p.ink}
                      strokeWidth={4.4}
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${farX - 9} ${eyeY - 13} Q ${farX} ${eyeY - 18} ${farX + 9} ${eyeY - 12}`}
                      fill="none"
                      stroke={p.ink}
                      strokeWidth={4}
                      strokeLinecap="round"
                    />
                  </>
                ) : mood === "sneaky" ? (
                  <>
                    <path
                      d={`M ${nearX - 10} ${eyeY - 14} L ${nearX + 10} ${eyeY - 21}`}
                      fill="none"
                      stroke={p.ink}
                      strokeWidth={4.2}
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${farX - 9} ${eyeY - 20} L ${farX + 9} ${eyeY - 14}`}
                      fill="none"
                      stroke={p.ink}
                      strokeWidth={4.2}
                      strokeLinecap="round"
                    />
                  </>
                ) : mood === "guilty" ? (
                  <>
                    <path
                      d={`M ${nearX - 10} ${eyeY - 15} Q ${nearX} ${eyeY - 24} ${nearX + 10} ${eyeY - 26}`}
                      fill="none"
                      stroke={p.ink}
                      strokeWidth={4.2}
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${farX - 9} ${eyeY - 25} Q ${farX} ${eyeY - 23} ${farX + 9} ${eyeY - 14}`}
                      fill="none"
                      stroke={p.ink}
                      strokeWidth={4.2}
                      strokeLinecap="round"
                    />
                  </>
                ) : mood === "wobbly" ? (
                  <>
                    <path
                      d={`M ${nearX - 10} ${eyeY - 16} Q ${nearX} ${eyeY - 23} ${nearX + 10} ${eyeY - 18}`}
                      fill="none"
                      stroke={p.ink}
                      strokeWidth={3.8}
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${farX - 8} ${eyeY - 18} Q ${farX} ${eyeY - 25} ${farX + 8} ${eyeY - 15}`}
                      fill="none"
                      stroke={p.ink}
                      strokeWidth={3.8}
                      strokeLinecap="round"
                    />
                  </>
                ) : (
                  <>
                    <path
                      d={`M ${nearX - 10} ${eyeY - 17} Q ${nearX} ${eyeY - 23} ${nearX + 10} ${eyeY - 18}`}
                      fill="none"
                      stroke={p.ink}
                      strokeWidth={4}
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${farX - 8} ${eyeY - 18} Q ${farX} ${eyeY - 23} ${farX + 8} ${eyeY - 17}`}
                      fill="none"
                      stroke={p.ink}
                      strokeWidth={4}
                      strokeLinecap="round"
                    />
                  </>
                )}
              </g>

              {/* MOUTH per mood */}
              <g>
                {mood === "smug" ? (
                  <path
                    d={`M ${-1 * faceDir} 23 Q ${16 * faceDir} 26 ${28 * faceDir} 12`}
                    fill="none"
                    stroke={p.ink}
                    strokeWidth={3.8}
                    strokeLinecap="round"
                  />
                ) : mood === "sneaky" ? (
                  <path
                    d={`M ${-2 * faceDir} 24 Q ${12 * faceDir} 22 ${25 * faceDir} 15`}
                    fill="none"
                    stroke={p.ink}
                    strokeWidth={3.6}
                    strokeLinecap="round"
                  />
                ) : mood === "cool" ? (
                  <path
                    d={`M ${-2 * faceDir} 18 Q ${14 * faceDir} 22 ${28 * faceDir} 16 C ${26 * faceDir} 30 ${4 * faceDir} 31 ${-2 * faceDir} 18 Z`}
                    fill="#FFFDF8"
                    stroke={p.ink}
                    strokeWidth={3}
                    strokeLinejoin="round"
                  />
                ) : mood === "wobbly" ? (
                  <path
                    d={`M ${-3 * faceDir} 24 Q ${5 * faceDir} 17 ${12 * faceDir} 24 Q ${19 * faceDir} 30 ${26 * faceDir} 21`}
                    fill="none"
                    stroke={p.ink}
                    strokeWidth={3.6}
                    strokeLinecap="round"
                  />
                ) : mood === "guilty" ? (
                  <path
                    d={`M ${1 * faceDir} 27 Q ${12 * faceDir} 18 ${23 * faceDir} 27`}
                    fill="none"
                    stroke={p.ink}
                    strokeWidth={3.6}
                    strokeLinecap="round"
                  />
                ) : mood === "relieved" ? (
                  <path
                    d={`M ${2 * faceDir} 21 Q ${13 * faceDir} 28 ${24 * faceDir} 20`}
                    fill="none"
                    stroke={p.ink}
                    strokeWidth={3.4}
                    strokeLinecap="round"
                  />
                ) : mood === "happy" ? (
                  <g>
                    <path
                      d={`M ${-4 * faceDir} 17 Q ${13 * faceDir} 20 ${29 * faceDir} 16 C ${27 * faceDir} 35 ${1 * faceDir} 36 ${-4 * faceDir} 17 Z`}
                      fill="#7D2024"
                      stroke={p.ink}
                      strokeWidth={3}
                      strokeLinejoin="round"
                    />
                    <path
                      d={`M ${1 * faceDir} 18 Q ${13 * faceDir} 20 ${24 * faceDir} 18 L ${22 * faceDir} 23 Q ${13 * faceDir} 25 ${3 * faceDir} 23 Z`}
                      fill="#FFFDF8"
                    />
                    <ellipse cx={13 * faceDir} cy={29} rx={7} ry={3.5} fill="#E76D66" />
                  </g>
                ) : (
                  <path
                    d={`M ${3 * faceDir} 22 Q ${13 * faceDir} 25 ${23 * faceDir} 21`}
                    fill="none"
                    stroke={p.ink}
                    strokeWidth={3.3}
                    strokeLinecap="round"
                  />
                )}
              </g>

              {/* SWEAT DROP for guilty mood */}
              {mood === "guilty" ? (
                <g transform={`translate(${-21 * faceDir}, ${sweatY})`} opacity={sweatOp}>
                  <path
                    d="M 0 -11 C 7 -2 9 4 7 9 C 4 14 -4 14 -7 9 C -9 4 -7 -2 0 -11 Z"
                    fill={katha.tealLight}
                    stroke={p.ink}
                    strokeWidth={2.5}
                    strokeLinejoin="round"
                  />
                  <circle cx={-2} cy={4} r={2} fill="#FFFFFF" />
                </g>
              ) : null}

              {/* HAIR (when helmet !== "on") vs HELMET (when helmet === "on") */}
              {helmet === "on" ? (
                <g transform={faceDir === -1 ? "scale(-1, 1)" : undefined}>
                  <HelmetShell uid={uid} p={p} withVisor strapClosed />
                </g>
              ) : (
                <g>
                  <path
                    d={
                      faceDir === 1
                        ? `M -36 -16 C -42 -42 -26 -62 4 -62 C 26 -62 44 -48 44 -32 C 32 -34 18 -36 4 -30 C -8 -36 -22 -26 -36 -16 Z`
                        : `M 36 -16 C 42 -42 26 -62 -4 -62 C -26 -62 -44 -48 -44 -32 C -32 -34 -18 -36 -4 -30 C 8 -36 22 -26 36 -16 Z`
                    }
                    fill={`url(#${uid}-hair)`}
                    stroke={p.ink}
                    strokeWidth={3.4}
                    strokeLinejoin="round"
                  />
                  {/* Wind-blown trailing crown tufts */}
                  <path
                    d={`M -16 -56 Q ${-38 - hairWind * 22} ${-68 + hairFlutterA} ${-56 - hairWind * 24} ${-52 + hairFlutterA} Q ${-36 - hairWind * 12} ${-52 + hairFlutterA * 0.5} -28 -44 Z`}
                    fill={`url(#${uid}-hair)`}
                    stroke={p.ink}
                    strokeWidth={2.8}
                    strokeLinejoin="round"
                  />
                  <path
                    d={`M -28 -44 Q ${-52 - hairWind * 20} ${-48 + hairFlutterB} ${-62 - hairWind * 22} ${-30 + hairFlutterB} Q ${-42 - hairWind * 10} ${-34 + hairFlutterB * 0.5} -34 -24 Z`}
                    fill={`url(#${uid}-hair)`}
                    stroke={p.ink}
                    strokeWidth={2.8}
                    strokeLinejoin="round"
                  />
                  <path
                    d={`M ${-16 * faceDir} -50 Q ${6 * faceDir} -56 ${26 * faceDir} -45`}
                    fill="none"
                    stroke="rgba(255,255,255,0.22)"
                    strokeWidth={3.5}
                    strokeLinecap="round"
                  />
                </g>
              )}
            </g>

            {/* HONK ANIMATED SOUND WAVES */}
            {honk ? (
              <g transform="translate(232, -238)">
                {[0, 1, 2].map((i) => {
                  const pArc = (honkBase + i * 0.32) % 1;
                  const rx = 18 + i * 18 + pArc * 12;
                  const ry = 26 + i * 22 + pArc * 14;
                  const alpha = 0.4 + 0.6 * Math.sin(pArc * Math.PI);
                  const strokeCol = i === 1 ? katha.sindoor : katha.marigold;
                  return (
                    <g key={i} opacity={alpha}>
                      <path
                        d={`M ${rx * 0.45} ${-ry} Q ${rx * 1.15} 0 ${rx * 0.45} ${ry}`}
                        fill="none"
                        stroke={p.ink}
                        strokeWidth={9}
                        strokeLinecap="round"
                      />
                      <path
                        d={`M ${rx * 0.45} ${-ry} Q ${rx * 1.15} 0 ${rx * 0.45} ${ry}`}
                        fill="none"
                        stroke={strokeCol}
                        strokeWidth={4.5}
                        strokeLinecap="round"
                      />
                    </g>
                  );
                })}
              </g>
            ) : null}
          </g>
        </g>
      </svg>
    </div>
  );
};
