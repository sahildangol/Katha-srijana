// street-stage — 1080px-wide light side-view Kathmandu street with parallax hills, brick/concrete blocks,
// Newari pagoda roof, shop shutters, sagging utility wires, kerb footpath, dashed asphalt road,
// shaded vehicles (car/micro/bike), waving friend, mounted sign node, night dusk+lamps, and road-layer children.
import React, { useId } from "react";
import { katha } from "../theme";
import { clamp01 } from "./timing";

export type StageCar = {
  x: number;
  color: string;
  kind: "car" | "micro" | "bike";
  honk?: boolean;
  /** Optional travel direction: 1 (right, default) or -1 (left). */
  dir?: 1 | -1;
};

export type StageFriend = {
  x: number;
  wave: boolean;
};

export type StageSign = {
  x: number;
  children: React.ReactNode;
};

export type StageProps = {
  /** Time in seconds (animates waving, honk waves, night lamp shimmer). */
  t: number;
  /** Horizontal scroll distance in px (drives parallax back→front). */
  scroll: number;
  /** Stage height in px (default 900). */
  height?: number;
  /** Vehicles placed on the road lane. */
  cars?: StageCar[];
  /** Friend standing on the footpath. */
  friend?: StageFriend;
  /** Pole on the footpath with any node mounted on top. */
  sign?: StageSign;
  /** Road-layer foreground content (e.g. Rider). */
  children?: React.ReactNode;
  /** Dusk/night palette with lit windows and glowing street lamps. */
  night?: boolean;
  /** Optional unique ID prefix for SVG defs. */
  id?: string;
};

const W = 1080;

const mod = (n: number, m: number): number => ((n % m) + m) % m;

const hash01 = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const renderTiles = (
  scrollPx: number,
  factor: number,
  period: number,
  renderCopy: (offsetX: number, copyKey: number) => React.ReactNode,
): React.ReactNode => {
  const shift = mod(scrollPx * factor, period);
  const count = Math.ceil(W / period) + 1;
  return Array.from({ length: count }, (_, i) =>
    renderCopy(i * period - shift, i),
  );
};

const WindowGrid: React.FC<{
  x: number;
  y: number;
  cols: number;
  rows: number;
  w: number;
  h: number;
  gapX: number;
  gapY: number;
  night: boolean;
  seedBase: number;
  frameColor: string;
}> = ({ x, y, cols, rows, w, h, gapX, gapY, night, seedBase, frameColor }) => {
  const items: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = seedBase + r * 11 + c;
      const lit = night && hash01(idx) > 0.32;
      const wx = x + c * (w + gapX);
      const wy = y + r * (h + gapY);
      items.push(
        <g key={`${r}-${c}`}>
          <rect
            x={wx}
            y={wy}
            width={w}
            height={h}
            rx={3}
            fill={lit ? (hash01(idx + 3) > 0.45 ? "#FFE08A" : katha.marigold) : night ? "#19292C" : "#5F7E82"}
            stroke={katha.ink}
            strokeWidth={2.2}
          />
          {/* Window sill & centre mullion */}
          <line
            x1={wx + w / 2}
            y1={wy}
            x2={wx + w / 2}
            y2={wy + h}
            stroke={frameColor}
            strokeWidth={2}
          />
          <rect
            x={wx - 3}
            y={wy + h - 2}
            width={w + 6}
            height={5}
            rx={2}
            fill={night ? "#535D60" : "#C4B7A4"}
            stroke={katha.ink}
            strokeWidth={1.6}
          />
          {!lit ? (
            <line
              x1={wx + 4}
              y1={wy + h - 5}
              x2={wx + w - 5}
              y2={wy + 4}
              stroke="rgba(255,255,255,0.28)"
              strokeWidth={2}
              strokeLinecap="round"
            />
          ) : null}
        </g>,
      );
    }
  }
  return <g>{items}</g>;
};

const ShopShutter: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  awningColor: string;
  night: boolean;
}> = ({ x, y, w, h, color, awningColor, night }) => {
  const slats = Math.floor(h / 9);
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={2}
        fill={color}
        stroke={katha.ink}
        strokeWidth={2.6}
      />
      {Array.from({ length: slats }, (_, i) => (
        <line
          key={i}
          x1={x + 2}
          y1={y + 6 + i * 9}
          x2={x + w - 2}
          y2={y + 6 + i * 9}
          stroke={katha.ink}
          strokeWidth={1.5}
          opacity={0.45}
        />
      ))}
      {/* Shutter box */}
      <rect
        x={x - 3}
        y={y - 10}
        width={w + 6}
        height={12}
        rx={3}
        fill={night ? "#2D393B" : "#9BA8A9"}
        stroke={katha.ink}
        strokeWidth={2.2}
      />
      {/* Striped fabric shop awning */}
      <path
        d={`M ${x - 6} ${y - 6} L ${x + w + 6} ${y - 6} L ${x + w + 12} ${y + 12} L ${x - 12} ${y + 12} Z`}
        fill={awningColor}
        stroke={katha.ink}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      {Array.from({ length: 4 }, (_, i) => {
        const sx = x - 4 + (i * (w + 8)) / 4;
        const sw = (w + 8) / 8;
        return (
          <path
            key={i}
            d={`M ${sx} ${y - 5} L ${sx + sw} ${y - 5} L ${sx + sw - 2} ${y + 11} L ${sx - 2} ${y + 11} Z`}
            fill={katha.lokta}
            opacity={night ? 0.55 : 0.85}
          />
        );
      })}
    </g>
  );
};

const StreetBlockTile: React.FC<{
  baseY: number;
  night: boolean;
  uid: string;
}> = ({ baseY, night, uid }) => {
  const brickFill = night ? "#6B4034" : `url(#${uid}-brick)`;
  const brickWarmFill = night ? "#5B362C" : `url(#${uid}-brickWarm)`;
  const creamWall = night ? "#4E524D" : `url(#${uid}-plaster)`;
  const sageWall = night ? "#354949" : `url(#${uid}-sage)`;
  const roofTerracotta = night ? "#562D24" : `url(#${uid}-tileRoof)`;
  const frameCol = night ? "#222A2B" : "#5A4435";

  return (
    <g>
      {/* ---- Building 1: 4-storey Kathmandu brick & concrete apartment (x 16..276) ---- */}
      <g>
        <rect
          x={18}
          y={baseY - 318}
          width={254}
          height={318}
          fill={brickFill}
          stroke={katha.ink}
          strokeWidth={3.2}
        />
        {/* Concrete floor slabs */}
        {[82, 162, 240].map((dy) => (
          <rect
            key={dy}
            x={12}
            y={baseY - dy - 10}
            width={266}
            height={12}
            rx={2}
            fill={night ? "#464F50" : "#DDD3C2"}
            stroke={katha.ink}
            strokeWidth={2.4}
          />
        ))}
        {/* Parapet roof + Hilltake ribbed water tank */}
        <rect
          x={14}
          y={baseY - 328}
          width={262}
          height={14}
          rx={2}
          fill={night ? "#464F50" : "#DDD3C2"}
          stroke={katha.ink}
          strokeWidth={2.6}
        />
        <g transform={`translate(198, ${baseY - 368})`}>
          {/* Tank stand */}
          <line x1={6} y1={28} x2={6} y2={40} stroke={katha.ink} strokeWidth={3} />
          <line x1={42} y1={28} x2={42} y2={40} stroke={katha.ink} strokeWidth={3} />
          <rect
            x={4}
            y={4}
            width={40}
            height={30}
            rx={5}
            fill={night ? "#151F21" : "#222C2E"}
            stroke={katha.ink}
            strokeWidth={2.6}
          />
          {[12, 19, 26].map((ry) => (
            <line key={ry} x1={6} y1={ry} x2={42} y2={ry} stroke="rgba(255,255,255,0.22)" strokeWidth={2} />
          ))}
          <rect x={16} y={0} width={16} height={5} rx={2} fill={katha.teal} stroke={katha.ink} strokeWidth={2} />
        </g>
        {/* Windows */}
        <WindowGrid
          x={40}
          y={baseY - 296}
          cols={3}
          rows={3}
          w={44}
          h={44}
          gapX={38}
          gapY={36}
          night={night}
          seedBase={10}
          frameColor={frameCol}
        />
        {/* Balcony railing on 2nd floor */}
        <rect
          x={26}
          y={baseY - 196}
          width={98}
          height={24}
          fill="none"
          stroke={katha.ink}
          strokeWidth={2.4}
        />
        {[38, 52, 66, 80, 94, 108].map((bx) => (
          <line key={bx} x1={bx} y1={baseY - 196} x2={bx} y2={baseY - 172} stroke={katha.ink} strokeWidth={2} />
        ))}
        {/* Potted plant on balcony */}
        <path d={`M 36 ${baseY - 196} L 40 ${baseY - 208} L 54 ${baseY - 208} L 58 ${baseY - 196} Z`} fill={katha.sindoor} stroke={katha.ink} strokeWidth={2} />
        <circle cx={47} cy={baseY - 216} r={9} fill={night ? "#23533C" : "#3E8B5F"} stroke={katha.ink} strokeWidth={2} />
        {/* Ground-floor shop shutters */}
        <ShopShutter
          x={32}
          y={baseY - 68}
          w={104}
          h={68}
          color={night ? "#235153" : katha.tealLight}
          awningColor={night ? "#7C5214" : katha.marigold}
          night={night}
        />
        <ShopShutter
          x={156}
          y={baseY - 68}
          w={96}
          h={68}
          color={night ? "#3D4748" : "#C5CECE"}
          awningColor={night ? "#6D2722" : katha.sindoor}
          night={night}
        />
      </g>

      {/* ---- Building 2: 3-storey cream plaster block (x 276..480) ---- */}
      <g>
        <rect
          x={276}
          y={baseY - 258}
          width={202}
          height={258}
          fill={creamWall}
          stroke={katha.ink}
          strokeWidth={3.2}
        />
        <rect
          x={272}
          y={baseY - 268}
          width={210}
          height={12}
          rx={2}
          fill={night ? "#364546" : katha.teal}
          stroke={katha.ink}
          strokeWidth={2.6}
        />
        {/* Rooftop solar water heater */}
        <g transform={`translate(310, ${baseY - 300})`}>
          <line x1={8} y1={32} x2={22} y2={10} stroke={katha.ink} strokeWidth={2.6} />
          <line x1={52} y1={32} x2={52} y2={16} stroke={katha.ink} strokeWidth={2.6} />
          <polygon points="8,30 50,12 58,18 16,34" fill={night ? "#223E48" : "#3C7687"} stroke={katha.ink} strokeWidth={2.2} />
          <rect x={44} y={4} width={22} height={14} rx={5} fill={night ? "#8A9496" : "#EFF3F3"} stroke={katha.ink} strokeWidth={2.2} />
        </g>
        <WindowGrid
          x={298}
          y={baseY - 234}
          cols={3}
          rows={2}
          w={38}
          h={48}
          gapX={22}
          gapY={28}
          night={night}
          seedBase={44}
          frameColor={frameCol}
        />
        {/* Ground-floor warm shop front + signboard placard */}
        <rect
          x={294}
          y={baseY - 94}
          width={166}
          height={18}
          rx={4}
          fill={night ? "#7D5618" : katha.marigold}
          stroke={katha.ink}
          strokeWidth={2.4}
        />
        <ShopShutter
          x={298}
          y={baseY - 68}
          w={158}
          h={68}
          color={night ? "#2D3638" : "#D6DFDF"}
          awningColor={night ? "#1C4F51" : katha.teal}
          night={night}
        />
      </g>

      {/* ---- Building 3: Small Newari Pagoda Temple (x 492..690) ---- */}
      <g>
        {/* Stone plinth */}
        <rect
          x={494}
          y={baseY - 24}
          width={190}
          height={24}
          rx={2}
          fill={night ? "#414544" : "#B9AE9C"}
          stroke={katha.ink}
          strokeWidth={3}
        />
        {/* Lower temple sanctum */}
        <rect
          x={520}
          y={baseY - 122}
          width={138}
          height={98}
          fill={brickWarmFill}
          stroke={katha.ink}
          strokeWidth={3}
        />
        {/* Carved timber doorway & warm sanctum light */}
        <path
          d={`M 564 ${baseY - 24} L 564 ${baseY - 82} C 564 ${baseY - 98} 614 ${baseY - 98} 614 ${baseY - 82} L 614 ${baseY - 24} Z`}
          fill={night ? "#FFB627" : "#3E261A"}
          stroke={katha.ink}
          strokeWidth={3}
        />
        {night ? (
          <ellipse cx={589} cy={baseY - 58} rx={26} ry={34} fill={katha.marigold} opacity={0.32} />
        ) : null}
        {/* Hanging brass temple bell */}
        <path
          d={`M 540 ${baseY - 114} L 540 ${baseY - 94}`}
          stroke={katha.ink}
          strokeWidth={2}
        />
        <path
          d={`M 534 ${baseY - 94} L 546 ${baseY - 94} L 549 ${baseY - 84} L 531 ${baseY - 84} Z`}
          fill={katha.marigold}
          stroke={katha.ink}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        {/* Carved wooden roof struts */}
        <line x1={518} y1={baseY - 102} x2={504} y2={baseY - 118} stroke="#4C2B1B" strokeWidth={4.5} strokeLinecap="round" />
        <line x1={660} y1={baseY - 102} x2={674} y2={baseY - 118} stroke="#4C2B1B" strokeWidth={4.5} strokeLinecap="round" />
        {/* Lower tiered pagoda roof */}
        <path
          d={`M 482 ${baseY - 114} Q 530 ${baseY - 128} 546 ${baseY - 160} L 632 ${baseY - 160} Q 648 ${baseY - 128} 696 ${baseY - 114} Q 676 ${baseY - 106} 662 ${baseY - 116} L 516 ${baseY - 116} Q 502 ${baseY - 106} 482 ${baseY - 114} Z`}
          fill={roofTerracotta}
          stroke={katha.ink}
          strokeWidth={3.2}
          strokeLinejoin="round"
        />
        {[534, 560, 589, 618, 644].map((rx) => (
          <line
            key={rx}
            x1={rx}
            y1={baseY - 156}
            x2={rx + (rx - 589) * 0.25}
            y2={baseY - 118}
            stroke={katha.ink}
            strokeWidth={1.6}
            opacity={0.38}
          />
        ))}
        {/* Upper sanctum tier */}
        <rect
          x={544}
          y={baseY - 206}
          width={90}
          height={46}
          fill={brickWarmFill}
          stroke={katha.ink}
          strokeWidth={2.8}
        />
        <rect
          x={574}
          y={baseY - 194}
          width={30}
          height={24}
          rx={2}
          fill={night ? "#FFE08A" : "#3E261A"}
          stroke={katha.ink}
          strokeWidth={2.2}
        />
        {/* Upper pagoda roof */}
        <path
          d={`M 514 ${baseY - 196} Q 558 ${baseY - 210} 576 ${baseY - 242} L 602 ${baseY - 242} Q 620 ${baseY - 210} 664 ${baseY - 196} Q 646 ${baseY - 190} 634 ${baseY - 198} L 544 ${baseY - 198} Q 532 ${baseY - 190} 514 ${baseY - 196} Z`}
          fill={roofTerracotta}
          stroke={katha.ink}
          strokeWidth={3.2}
          strokeLinejoin="round"
        />
        {/* Gilded marigold Gajur finial spire */}
        <path
          d={`M 581 ${baseY - 242} L 589 ${baseY - 274} L 597 ${baseY - 242} Z`}
          fill={katha.marigold}
          stroke={katha.ink}
          strokeWidth={2.6}
          strokeLinejoin="round"
        />
        <circle cx={589} cy={baseY - 252} r={5} fill={katha.marigold} stroke={katha.ink} strokeWidth={2} />
      </g>

      {/* ---- Building 4: 5-storey modern Kathmandu mixed-use block (x 702..970) ---- */}
      <g>
        <rect
          x={702}
          y={baseY - 374}
          width={266}
          height={374}
          fill={sageWall}
          stroke={katha.ink}
          strokeWidth={3.2}
        />
        {/* Terracotta vertical stair tower accent */}
        <rect
          x={716}
          y={baseY - 374}
          width={52}
          height={292}
          fill={brickFill}
          stroke={katha.ink}
          strokeWidth={2.8}
        />
        <rect
          x={730}
          y={baseY - 350}
          width={24}
          height={244}
          rx={4}
          fill={night ? "#F0B941" : "#7FA7AA"}
          stroke={katha.ink}
          strokeWidth={2.4}
          opacity={night ? 0.78 : 0.9}
        />
        {/* Concrete slab trims */}
        {[92, 184, 276, 374].map((dy) => (
          <rect
            key={dy}
            x={698}
            y={baseY - dy - 10}
            width={274}
            height={11}
            rx={2}
            fill={night ? "#464F50" : "#DED6C8"}
            stroke={katha.ink}
            strokeWidth={2.4}
          />
        ))}
        {/* Windows */}
        <WindowGrid
          x={790}
          y={baseY - 350}
          cols={3}
          rows={3}
          w={42}
          h={48}
          gapX={20}
          gapY={44}
          night={night}
          seedBase={88}
          frameColor={frameCol}
        />
        {/* Ground-floor shutters */}
        <ShopShutter
          x={718}
          y={baseY - 68}
          w={108}
          h={68}
          color={night ? "#7D5618" : "#F3C567"}
          awningColor={night ? "#1C4F51" : katha.teal}
          night={night}
        />
        <ShopShutter
          x={844}
          y={baseY - 68}
          w={108}
          h={68}
          color={night ? "#235153" : "#9EC6C5"}
          awningColor={night ? "#6D2722" : katha.sindoor}
          night={night}
        />
      </g>

      {/* ---- Building 5: 3-storey warm ochre/brick corner house (x 972..1420) ---- */}
      <g>
        <rect
          x={972}
          y={baseY - 282}
          width={260}
          height={282}
          fill={brickWarmFill}
          stroke={katha.ink}
          strokeWidth={3.2}
        />
        <rect
          x={968}
          y={baseY - 292}
          width={268}
          height={12}
          rx={2}
          fill={night ? "#414A4B" : "#D6CBB8"}
          stroke={katha.ink}
          strokeWidth={2.4}
        />
        <WindowGrid
          x={998}
          y={baseY - 256}
          cols={3}
          rows={2}
          w={48}
          h={50}
          gapX={32}
          gapY={38}
          night={night}
          seedBase={130}
          frameColor={frameCol}
        />
        <ShopShutter
          x={992}
          y={baseY - 68}
          w={220}
          h={68}
          color={night ? "#364041" : "#CBD3D2"}
          awningColor={night ? "#7C5214" : katha.marigold}
          night={night}
        />
        {/* Small leafy street tree / wall courtyard (x 1232..1424) */}
        <rect
          x={1232}
          y={baseY - 76}
          width={192}
          height={76}
          fill={creamWall}
          stroke={katha.ink}
          strokeWidth={3}
        />
        <path
          d={`M 1318 ${baseY - 76} L 1318 ${baseY - 176} M 1318 ${baseY - 142} L 1294 ${baseY - 166} M 1318 ${baseY - 150} L 1344 ${baseY - 172}`}
          stroke="#4E3524"
          strokeWidth={10}
          strokeLinecap="round"
        />
        <path
          d={`M 1270 ${baseY - 172} C 1250 ${baseY - 184} 1252 ${baseY - 218} 1278 ${baseY - 224} C 1286 ${baseY - 254} 1332 ${baseY - 262} 1354 ${baseY - 238} C 1384 ${baseY - 242} 1404 ${baseY - 210} 1386 ${baseY - 184} C 1396 ${baseY - 162} 1368 ${baseY - 146} 1340 ${baseY - 154} C 1316 ${baseY - 144} 1278 ${baseY - 150} 1270 ${baseY - 172} Z`}
          fill={night ? "#1F4B3B" : `url(#${uid}-foliage)`}
          stroke={katha.ink}
          strokeWidth={3.2}
          strokeLinejoin="round"
        />
        <path
          d={`M 1286 ${baseY - 216} C 1298 ${baseY - 236} 1330 ${baseY - 242} 1348 ${baseY - 226}`}
          fill="none"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth={3.5}
          strokeLinecap="round"
        />
      </g>

      {/* ---- Kathmandu Utility Poles & Sagging Wires across the street block (period 480) ---- */}
      {[120, 600, 1080].map((px, idx) => (
        <g key={idx}>
          {/* Concrete pole */}
          <rect
            x={px - 6}
            y={baseY - 324}
            width={12}
            height={324}
            fill={night ? "#3A4244" : "#9FA7A6"}
            stroke={katha.ink}
            strokeWidth={2.6}
          />
          {/* Cross-arms */}
          <rect
            x={px - 28}
            y={baseY - 304}
            width={56}
            height={7}
            rx={2}
            fill={night ? "#2B3233" : "#707877"}
            stroke={katha.ink}
            strokeWidth={2.2}
          />
          <rect
            x={px - 22}
            y={baseY - 278}
            width={44}
            height={6}
            rx={2}
            fill={night ? "#2B3233" : "#707877"}
            stroke={katha.ink}
            strokeWidth={2}
          />
          {/* Insulator caps */}
          {[-20, 0, 20].map((ix) => (
            <circle key={ix} cx={px + ix} cy={baseY - 307} r={3.5} fill={katha.tealLight} stroke={katha.ink} strokeWidth={1.6} />
          ))}
        </g>
      ))}
      {/* Sagging catenary cables connecting poles */}
      {[0, 480, 960].map((segX) => {
        const x1 = segX + 120;
        const x2 = segX + 600;
        const mid = (x1 + x2) / 2;
        return (
          <g key={segX}>
            <path
              d={`M ${x1 + 20} ${baseY - 305} Q ${mid} ${baseY - 238} ${x2 - 20} ${baseY - 305}`}
              fill="none"
              stroke={katha.ink}
              strokeWidth={2.4}
              opacity={0.85}
            />
            <path
              d={`M ${x1} ${baseY - 305} Q ${mid} ${baseY - 252} ${x2} ${baseY - 305}`}
              fill="none"
              stroke={katha.ink}
              strokeWidth={2}
              opacity={0.7}
            />
            <path
              d={`M ${x1 + 16} ${baseY - 275} Q ${mid} ${baseY - 206} ${x2 - 16} ${baseY - 275}`}
              fill="none"
              stroke={katha.ink}
              strokeWidth={2.8}
              opacity={0.8}
            />
            <path
              d={`M ${x1 - 14} ${baseY - 275} Q ${mid + 24} ${baseY - 220} ${x2 - 14} ${baseY - 275}`}
              fill="none"
              stroke={katha.ink}
              strokeWidth={1.8}
              opacity={0.65}
            />
          </g>
        );
      })}
    </g>
  );
};

const ShadedVehicle: React.FC<{
  car: StageCar;
  roadY: number;
  t: number;
  night: boolean;
  uid: string;
}> = ({ car, roadY, t, night, uid }) => {
  const dir = car.dir ?? 1;
  const honkPhase = ((t * 2.4) % 1 + 1) % 1;

  const renderBody = () => {
    if (car.kind === "micro") {
      // Iconic Kathmandu white/colored HiAce microbus (~250px wide)
      return (
        <g>
          {/* Soft shadow ellipse */}
          <ellipse cx={0} cy={3} rx={124} ry={10} fill="rgba(20,32,31,0.28)" />
          {/* Main van silhouette */}
          <path
            d="M -116 -18 L -116 -98 C -116 -112 -104 -120 -88 -120 L 66 -120 C 86 -120 100 -106 108 -82 L 118 -56 C 122 -44 122 -24 118 -18 Z"
            fill={car.color}
            stroke={katha.ink}
            strokeWidth={3.2}
            strokeLinejoin="round"
          />
          {/* Gradient shading overlay (top-left light, bottom-right shade) */}
          <path
            d="M -116 -18 L -116 -98 C -116 -112 -104 -120 -88 -120 L 66 -120 C 86 -120 100 -106 108 -82 L 118 -56 C 122 -44 122 -24 118 -18 Z"
            fill={`url(#${uid}-vehshade)`}
            pointerEvents="none"
          />
          {/* Accent waist stripe */}
          <path
            d="M -114 -56 L 116 -56 L 118 -44 L -114 -44 Z"
            fill={katha.teal}
            stroke={katha.ink}
            strokeWidth={2}
          />
          {/* Roof luggage rack */}
          <path
            d="M -92 -120 L -86 -130 L 48 -130 L 54 -120"
            fill="none"
            stroke={katha.ink}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Windows row */}
          {[-96, -50, -4, 40].map((wx, idx) => (
            <rect
              key={idx}
              x={wx}
              y={-106}
              width={idx === 3 ? 34 : 38}
              height={36}
              rx={4}
              fill={night ? "#23363A" : "#A8CBCE"}
              stroke={katha.ink}
              strokeWidth={2.4}
            />
          ))}
          {/* Windshield */}
          <path
            d="M 80 -106 L 98 -102 L 110 -70 L 80 -70 Z"
            fill={night ? "#283E42" : "#BFE0E2"}
            stroke={katha.ink}
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          {/* Bumpers & headlight */}
          <rect x={108} y={-38} width={14} height={18} rx={4} fill={night ? "#FFF4B8" : "#FFFDF6"} stroke={katha.ink} strokeWidth={2.2} />
          <rect x={-122} y={-26} width={16} height={12} rx={4} fill="#31393B" stroke={katha.ink} strokeWidth={2.2} />
          <rect x={106} y={-26} width={16} height={12} rx={4} fill="#31393B" stroke={katha.ink} strokeWidth={2.2} />
          {night ? (
            <polygon points="122,-36 220,-10 220,10 122,-22" fill={`url(#${uid}-carbeam)`} />
          ) : null}
          {/* Wheels */}
          {[-70, 74].map((wx) => (
            <g key={wx} transform={`translate(${wx}, -18)`}>
              <circle r={20} fill="#212729" stroke={katha.ink} strokeWidth={3} />
              <circle r={11} fill="#D5DCDD" stroke={katha.ink} strokeWidth={2.2} />
              <circle r={4} fill={katha.ink} />
            </g>
          ))}
        </g>
      );
    }

    if (car.kind === "bike") {
      // Shaded commuter motorcycle with helmeted rider (~140px wide)
      return (
        <g>
          <ellipse cx={0} cy={3} rx={72} ry={8} fill="rgba(20,32,31,0.26)" />
          {/* Wheels */}
          {[-46, 48].map((wx) => (
            <g key={wx} transform={`translate(${wx}, -20)`}>
              <circle r={20} fill="#1E2426" stroke={katha.ink} strokeWidth={3} />
              <circle r={12} fill="#CED6D7" stroke={katha.ink} strokeWidth={2} />
              <circle r={4} fill={katha.ink} />
            </g>
          ))}
          {/* Frame, engine & exhaust */}
          <path d="M -46 -22 L -16 -46 L 26 -46 L 48 -20" fill="none" stroke={katha.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          <rect x={-18} y={-40} width={28} height={22} rx={5} fill="#505A5C" stroke={katha.ink} strokeWidth={2.6} />
          <path d="M -54 -20 L -16 -24 L -16 -14 L -54 -12 Z" fill="#9AA3A5" stroke={katha.ink} strokeWidth={2.4} strokeLinejoin="round" />
          {/* Fuel tank & tail cowl in car.color */}
          <path
            d="M -58 -52 L -20 -48 C -10 -66 24 -68 34 -48 L -18 -40 L -56 -40 Z"
            fill={car.color}
            stroke={katha.ink}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <path
            d="M -58 -52 L -20 -48 C -10 -66 24 -68 34 -48 L -18 -40 L -56 -40 Z"
            fill={`url(#${uid}-vehshade)`}
          />
          {/* Rider silhouette */}
          <g>
            {/* Leg & boot */}
            <path d="M -22 -48 L -6 -44 L 0 -22 L -16 -22 Z" fill="#1D262B" stroke={katha.ink} strokeWidth={2.6} strokeLinejoin="round" />
            {/* Jacket torso & arm reaching to bar */}
            <path d="M -30 -52 C -30 -72 -18 -86 -4 -86 C 6 -86 10 -72 6 -52 Z" fill={night ? "#465658" : "#5F787A"} stroke={katha.ink} strokeWidth={2.8} strokeLinejoin="round" />
            <path d="M -8 -78 L 28 -64 L 24 -56 L -12 -68 Z" fill={night ? "#465658" : "#5F787A"} stroke={katha.ink} strokeWidth={2.6} strokeLinejoin="round" />
            {/* Helmeted head */}
            <circle cx={-6} cy={-100} r={14} fill={night ? "#B9B2A4" : katha.lokta} stroke={katha.ink} strokeWidth={2.8} />
            <path d="M -2 -106 L 9 -104 L 8 -95 L -2 -96 Z" fill="#1D2729" stroke={katha.ink} strokeWidth={1.8} />
          </g>
          {/* Handlebar & headlight */}
          <line x1={32} y1={-66} x2={48} y2={-20} stroke="#B8C2C4" strokeWidth={4.5} strokeLinecap="round" />
          <circle cx={44} cy={-58} r={8} fill={night ? "#FFF4B8" : "#FFFDF6"} stroke={katha.ink} strokeWidth={2.4} />
          {night ? (
            <polygon points="52,-60 150,-28 150,4 52,-52" fill={`url(#${uid}-carbeam)`} />
          ) : null}
        </g>
      );
    }

    // Default: "car" (compact shaded hatchback ~210px wide)
    return (
      <g>
        <ellipse cx={0} cy={3} rx={104} ry={9} fill="rgba(20,32,31,0.28)" />
        {/* Main body */}
        <path
          d="M -98 -18 L -96 -54 C -92 -62 -80 -66 -68 -68 L -42 -98 C -30 -106 24 -106 42 -96 L 68 -66 L 94 -60 C 102 -56 106 -44 106 -30 L 104 -18 Z"
          fill={car.color}
          stroke={katha.ink}
          strokeWidth={3.2}
          strokeLinejoin="round"
        />
        <path
          d="M -98 -18 L -96 -54 C -92 -62 -80 -66 -68 -68 L -42 -98 C -30 -106 24 -106 42 -96 L 68 -66 L 94 -60 C 102 -56 106 -44 106 -30 L 104 -18 Z"
          fill={`url(#${uid}-vehshade)`}
        />
        {/* Roof highlight */}
        <path
          d="M -36 -96 C -14 -100 18 -100 38 -94"
          fill="none"
          stroke="rgba(255,255,255,0.5)"
          strokeWidth={3}
          strokeLinecap="round"
        />
        {/* Cabin windows */}
        <path
          d="M -56 -66 L -36 -92 L -2 -92 L -2 -66 Z"
          fill={night ? "#23363A" : "#A9CCCF"}
          stroke={katha.ink}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
        <path
          d="M 6 -66 L 6 -92 L 36 -90 L 58 -66 Z"
          fill={night ? "#283E42" : "#BFE0E2"}
          stroke={katha.ink}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
        {/* Door seam & handle */}
        <line x1={2} y1={-62} x2={2} y2={-22} stroke={katha.ink} strokeWidth={2} opacity={0.5} />
        <rect x={12} y={-54} width={12} height={5} rx={2} fill={katha.ink} />
        {/* Headlight & tail light */}
        <path d="M 94 -52 L 105 -48 L 105 -36 L 94 -38 Z" fill={night ? "#FFF4B8" : "#FFFDF6"} stroke={katha.ink} strokeWidth={2.2} />
        <path d="M -97 -52 L -88 -50 L -88 -38 L -97 -38 Z" fill={katha.sindoor} stroke={katha.ink} strokeWidth={2.2} />
        {night ? (
          <polygon points="105,-48 210,-18 210,6 105,-36" fill={`url(#${uid}-carbeam)`} />
        ) : null}
        {/* Wheels */}
        {[-58, 60].map((wx) => (
          <g key={wx} transform={`translate(${wx}, -18)`}>
            <circle r={19} fill="#212729" stroke={katha.ink} strokeWidth={3} />
            <circle r={11} fill="#D5DCDD" stroke={katha.ink} strokeWidth={2.2} />
            <circle r={4} fill={katha.ink} />
          </g>
        ))}
      </g>
    );
  };

  const honkX = car.kind === "micro" ? 128 : car.kind === "bike" ? 64 : 114;
  const honkY = car.kind === "micro" ? -64 : car.kind === "bike" ? -64 : -50;

  return (
    <g transform={`translate(${car.x}, ${roadY}) scale(${dir}, 1)`}>
      {renderBody()}
      {car.honk ? (
        <g transform={`translate(${honkX}, ${honkY})`}>
          {[0, 1].map((i) => {
            const pArc = (honkPhase + i * 0.45) % 1;
            const r = 12 + i * 11 + pArc * 8;
            return (
              <path
                key={i}
                d={`M ${r * 0.3} ${-r} Q ${r * 1.1} 0 ${r * 0.3} ${r}`}
                fill="none"
                stroke={i === 0 ? katha.marigold : katha.sindoor}
                strokeWidth={4}
                strokeLinecap="round"
                opacity={0.45 + 0.55 * Math.sin(pArc * Math.PI)}
              />
            );
          })}
        </g>
      ) : null}
    </g>
  );
};

const FootpathFriend: React.FC<{
  x: number;
  y: number;
  wave: boolean;
  t: number;
  night: boolean;
  uid: string;
}> = ({ x, y, wave, t, night, uid }) => {
  const waveDeg = wave ? Math.sin(t * 7.2) * 18 : 0;
  const headNod = wave ? Math.sin(t * 3.6) * 3 : 0;
  const skinCol = night ? "#9E643E" : "#C47D50";
  const hoodieCol = night ? "#1C5E60" : katha.teal;
  const pantsCol = night ? "#151D22" : "#243038";

  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx={0} cy={2} rx={28} ry={7} fill="rgba(20,32,31,0.24)" />
      {/* Legs & sneakers */}
      <rect x={-14} y={-68} width={12} height={62} rx={5} fill={pantsCol} stroke={katha.ink} strokeWidth={2.8} />
      <rect x={2} y={-68} width={12} height={62} rx={5} fill={pantsCol} stroke={katha.ink} strokeWidth={2.8} />
      <path d="M -18 -6 L -1 -6 L -1 0 L -21 0 C -21 -4 -19 -6 -18 -6 Z" fill={katha.lokta} stroke={katha.ink} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M 1 -6 L 18 -6 C 20 -6 22 -4 22 0 L 1 0 Z" fill={katha.lokta} stroke={katha.ink} strokeWidth={2.5} strokeLinejoin="round" />

      {/* Left arm waving OUTWARD toward the road (x < 0) so waving hand reads clearly */}
      {wave ? (
        <g transform={`translate(-18, -114)`}>
          <path
            d="M 0 0 L -20 -12"
            stroke={katha.ink}
            strokeWidth={14}
            strokeLinecap="round"
          />
          <path
            d="M 0 0 L -20 -12"
            stroke={hoodieCol}
            strokeWidth={9}
            strokeLinecap="round"
          />
          <g transform={`translate(-20, -12) rotate(${waveDeg})`}>
            <path
              d="M 0 0 L -8 -28"
              stroke={katha.ink}
              strokeWidth={13}
              strokeLinecap="round"
            />
            <path
              d="M 0 0 L -8 -28"
              stroke={hoodieCol}
              strokeWidth={8}
              strokeLinecap="round"
            />
            <circle cx={-9} cy={-31} r={7.5} fill={skinCol} stroke={katha.ink} strokeWidth={2.5} />
          </g>
        </g>
      ) : (
        <g transform="translate(-17, -114) rotate(12)">
          <rect x={-6} y={0} width={12} height={44} rx={6} fill={hoodieCol} stroke={katha.ink} strokeWidth={2.8} />
          <circle cx={0} cy={46} r={6} fill={skinCol} stroke={katha.ink} strokeWidth={2.4} />
        </g>
      )}

      {/* Torso (Teal hoodie with gradient & drawstrings) */}
      <path
        d="M -20 -122 C -20 -132 20 -132 20 -122 L 18 -64 L -18 -64 Z"
        fill={hoodieCol}
        stroke={katha.ink}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <path
        d="M -20 -122 C -20 -132 20 -132 20 -122 L 18 -64 L -18 -64 Z"
        fill={`url(#${uid}-vehshade)`}
      />
      <line x1={-5} y1={-124} x2={-5} y2={-104} stroke={katha.lokta} strokeWidth={2} strokeLinecap="round" />
      <line x1={5} y1={-124} x2={5} y2={-106} stroke={katha.lokta} strokeWidth={2} strokeLinecap="round" />

      {/* Right arm relaxed */}
      <g transform="translate(17, -114) rotate(-10)">
        <rect x={-5} y={0} width={11} height={44} rx={5.5} fill={hoodieCol} stroke={katha.ink} strokeWidth={2.8} />
        <circle cx={0} cy={46} r={6} fill={skinCol} stroke={katha.ink} strokeWidth={2.4} />
      </g>

      {/* Head */}
      <g transform={`translate(0, -146) rotate(${headNod})`}>
        <circle cx={0} cy={0} r={19} fill={skinCol} stroke={katha.ink} strokeWidth={3} />
        <path
          d="M -19 -3 C -20 -19 -6 -24 6 -23 C 16 -22 20 -14 19 -4 C 12 -10 -4 -10 -19 -3 Z"
          fill="#171D1F"
          stroke={katha.ink}
          strokeWidth={2.6}
          strokeLinejoin="round"
        />
        <circle cx={-7} cy={1} r={2.3} fill={katha.ink} />
        <circle cx={5} cy={1} r={2.3} fill={katha.ink} />
        <path d="M -7 8 Q -1 13 6 8" fill="none" stroke={katha.ink} strokeWidth={2.4} strokeLinecap="round" />
      </g>
    </g>
  );
};

export const StreetStage: React.FC<StageProps> = ({
  t,
  scroll,
  height = 900,
  cars = [],
  friend,
  sign,
  children,
  night = false,
  id,
}) => {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const uid = id ? id.replace(/[^a-zA-Z0-9_-]/g, "") : `st-${reactId}`;

  const h = height;
  const roadBottom = h - 16;
  const roadTop = h - 252;
  const kerbTop = roadTop - 22;
  const footpathBack = roadTop - 82;
  const standY = roadTop - 42;
  const poleTopY = standY - 196;
  const roadCentreY = (roadTop + roadBottom) / 2;
  const carLaneY = roadTop + 96;

  // Star field deterministic coordinates for night mode
  const stars = Array.from({ length: 28 }, (_, i) => ({
    x: hash01(i * 3 + 1) * W,
    y: 44 + hash01(i * 3 + 2) * (footpathBack * 0.42),
    r: 1.3 + hash01(i * 3 + 3) * 1.8,
    tw: 0.45 + 0.55 * Math.sin(t * (1.2 + hash01(i) * 1.5) + i),
  }));

  // Deterministic asphalt aggregate specks (fixed in screen-scrolled space)
  const asphaltSpecks = Array.from({ length: 42 }, (_, i) => ({
    baseX: hash01(i * 7 + 11) * 1080,
    y: roadTop + 14 + hash01(i * 7 + 12) * (roadBottom - roadTop - 28),
    r: 1.5 + hash01(i * 7 + 13) * 2.2,
    light: i % 3 === 0,
  }));

  return (
    <div
      style={{
        position: "relative",
        width: W,
        height: h,
        overflow: "hidden",
      }}
    >
      <svg
        width={W}
        height={h}
        viewBox={`0 0 ${W} ${h}`}
        style={{ display: "block" }}
      >
        <defs>
          {/* Sky top blend so stage integrates cleanly into #F4EEE2 lokta cream */}
          <linearGradient id={`${uid}-sky`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={night ? "#15282B" : katha.lokta} stopOpacity={0} />
            <stop offset="16%" stopColor={night ? "#182F33" : katha.lokta} stopOpacity={0.96} />
            <stop offset="100%" stopColor={night ? "#2B4A4D" : "#E5EDE9"} stopOpacity={1} />
          </linearGradient>

          {/* Distant Kathmandu valley hills */}
          <linearGradient id={`${uid}-hillFar`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={night ? "#234044" : "#CBE3E0"} />
            <stop offset="100%" stopColor={night ? "#1A3236" : "#E4EFEA"} />
          </linearGradient>
          <linearGradient id={`${uid}-hillMid`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={night ? "#193034" : "#A7D0CD"} />
            <stop offset="100%" stopColor={night ? "#132629" : "#CFE4E1"} />
          </linearGradient>

          {/* Building materials */}
          <linearGradient id={`${uid}-brick`} x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#E09475" />
            <stop offset="55%" stopColor="#CA7759" />
            <stop offset="100%" stopColor="#A65A40" />
          </linearGradient>
          <linearGradient id={`${uid}-brickWarm`} x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#D67C5E" />
            <stop offset="100%" stopColor="#9B4D36" />
          </linearGradient>
          <linearGradient id={`${uid}-plaster`} x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#F2E9D8" />
            <stop offset="100%" stopColor="#CFC2AE" />
          </linearGradient>
          <linearGradient id={`${uid}-sage`} x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#C7D8D4" />
            <stop offset="100%" stopColor="#92A8A4" />
          </linearGradient>
          <linearGradient id={`${uid}-tileRoof`} x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#B85B44" />
            <stop offset="100%" stopColor="#7C3424" />
          </linearGradient>
          <linearGradient id={`${uid}-foliage`} x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#75BF8A" />
            <stop offset="55%" stopColor="#4F9A69" />
            <stop offset="100%" stopColor="#316E4A" />
          </linearGradient>

          {/* Footpath & asphalt */}
          <linearGradient id={`${uid}-footpath`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={night ? "#4A4D49" : "#E5DBC9"} />
            <stop offset="100%" stopColor={night ? "#363A38" : "#CFC2AE"} />
          </linearGradient>
          <linearGradient id={`${uid}-kerb`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={night ? "#4D5555" : "#D6CEC0"} />
            <stop offset="100%" stopColor={night ? "#2D3435" : "#A9A192"} />
          </linearGradient>
          <linearGradient id={`${uid}-asphalt`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={night ? "#202A2C" : "#4D585A"} />
            <stop offset="100%" stopColor={night ? "#131B1C" : "#343E40"} />
          </linearGradient>

          {/* Vehicle shading overlay + night beams */}
          <linearGradient id={`${uid}-vehshade`} x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.32} />
            <stop offset="48%" stopColor="#FFFFFF" stopOpacity={0} />
            <stop offset="100%" stopColor={katha.ink} stopOpacity={0.32} />
          </linearGradient>
          <linearGradient id={`${uid}-carbeam`} x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#FFF7D0" stopOpacity={0.55} />
            <stop offset="100%" stopColor={katha.marigold} stopOpacity={0} />
          </linearGradient>
          <radialGradient id={`${uid}-lampPool`} cx="50%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFF5CC" stopOpacity={0.62} />
            <stop offset="45%" stopColor={katha.marigold} stopOpacity={0.22} />
            <stop offset="100%" stopColor={katha.marigold} stopOpacity={0} />
          </radialGradient>
        </defs>

        {/* 1. SKY BACKDROP */}
        <rect x={0} y={0} width={W} height={footpathBack + 20} fill={`url(#${uid}-sky)`} />

        {/* Night stars + crescent moon OR soft day clouds */}
        {night ? (
          <g>
            {stars.map((s, idx) => (
              <circle
                key={idx}
                cx={s.x}
                cy={s.y}
                r={s.r}
                fill={katha.lokta}
                opacity={0.3 + 0.65 * s.tw}
              />
            ))}
            {/* Crescent moon */}
            <g transform="translate(920, 108)">
              <circle r={26} fill={katha.lokta} opacity={0.9} />
              <circle cx={10} cy={-5} r={24} fill="#182F33" />
            </g>
          </g>
        ) : (
          <g opacity={0.85}>
            {renderTiles(scroll, 0.08, 1200, (ox, key) => (
              <g key={key} transform={`translate(${ox}, 0)`}>
                <path
                  d="M 140 134 C 140 118 158 112 172 118 C 184 96 218 96 232 116 C 248 112 266 122 264 134 Z"
                  fill="#FFFDF9"
                  stroke="rgba(43,138,140,0.22)"
                  strokeWidth={2}
                />
                <path
                  d="M 670 96 C 670 82 688 76 702 82 C 718 60 756 60 772 80 C 790 76 808 86 806 96 Z"
                  fill="#FFFDF9"
                  stroke="rgba(43,138,140,0.22)"
                  strokeWidth={2}
                />
              </g>
            ))}
          </g>
        )}

        {/* 2. DISTANT HILLS (very pale teal, 0.14x & 0.25x parallax) */}
        <g>
          {renderTiles(scroll, 0.14, 1440, (ox, key) => (
            <g key={key} transform={`translate(${ox}, 0)`}>
              <path
                d={`M -10 ${footpathBack} L -10 ${footpathBack - 290} Q 140 ${footpathBack - 395} 310 ${footpathBack - 310} Q 470 ${footpathBack - 245} 650 ${footpathBack - 375} Q 830 ${footpathBack - 445} 1020 ${footpathBack - 320} Q 1220 ${footpathBack - 240} 1450 ${footpathBack - 290} L 1450 ${footpathBack} Z`}
                fill={`url(#${uid}-hillFar)`}
                stroke={night ? "rgba(143,208,205,0.16)" : "rgba(43,138,140,0.28)"}
                strokeWidth={2.5}
              />
            </g>
          ))}
          {renderTiles(scroll, 0.25, 1440, (ox, key) => (
            <g key={key} transform={`translate(${ox}, 0)`}>
              <path
                d={`M -10 ${footpathBack} L -10 ${footpathBack - 210} Q 180 ${footpathBack - 280} 370 ${footpathBack - 220} Q 540 ${footpathBack - 170} 740 ${footpathBack - 265} Q 960 ${footpathBack - 310} 1180 ${footpathBack - 225} Q 1310 ${footpathBack - 180} 1450 ${footpathBack - 210} L 1450 ${footpathBack} Z`}
                fill={`url(#${uid}-hillMid)`}
                stroke={night ? "rgba(143,208,205,0.22)" : "rgba(28,94,96,0.3)"}
                strokeWidth={2.6}
              />
            </g>
          ))}
        </g>

        {/* 3. MID BUILDINGS + TEMPLE + SHOP SHUTTERS + SAGGING WIRES ON POLES (0.5x parallax) */}
        <g>
          {renderTiles(scroll, 0.5, 1440, (ox, key) => (
            <g key={key} transform={`translate(${ox}, 0)`}>
              <StreetBlockTile baseY={footpathBack + 4} night={night} uid={uid} />
            </g>
          ))}
        </g>

        {/* 4. FOOTPATH + KERB (1.0x parallax) */}
        <g>
          <rect
            x={0}
            y={footpathBack}
            width={W}
            height={kerbTop - footpathBack}
            fill={`url(#${uid}-footpath)`}
            stroke={katha.ink}
            strokeWidth={3}
          />
          {/* Paving slab perspective joints */}
          {renderTiles(scroll, 1.0, 120, (ox, key) => (
            <line
              key={key}
              x1={ox + 20}
              y1={footpathBack + 2}
              x2={ox - 10}
              y2={kerbTop}
              stroke={katha.ink}
              strokeWidth={2}
              opacity={0.28}
            />
          ))}
          {/* Kerb vertical drop */}
          <rect
            x={0}
            y={kerbTop}
            width={W}
            height={roadTop - kerbTop}
            fill={`url(#${uid}-kerb)`}
            stroke={katha.ink}
            strokeWidth={3}
          />
          {renderTiles(scroll, 1.0, 120, (ox, key) => (
            <line
              key={key}
              x1={ox - 10}
              y1={kerbTop}
              x2={ox - 10}
              y2={roadTop}
              stroke={katha.ink}
              strokeWidth={2.2}
              opacity={0.55}
            />
          ))}
        </g>

        {/* 5. ASPHALT ROAD + DASHED CENTRE LINE (1.0x parallax) */}
        <g>
          <rect
            x={0}
            y={roadTop}
            width={W}
            height={roadBottom - roadTop}
            fill={`url(#${uid}-asphalt)`}
            stroke={katha.ink}
            strokeWidth={3.2}
          />
          {/* Subtle top kerb shadow on asphalt */}
          <rect
            x={0}
            y={roadTop + 2}
            width={W}
            height={14}
            fill={katha.ink}
            opacity={0.18}
          />
          {/* Deterministic asphalt grit specks */}
          {asphaltSpecks.map((sp, i) => {
            const sx = mod(sp.baseX - scroll, W);
            return (
              <circle
                key={i}
                cx={sx}
                cy={sp.y}
                r={sp.r}
                fill={sp.light ? "rgba(244,238,226,0.12)" : "rgba(14,26,28,0.32)"}
              />
            );
          })}
          {/* Dashed marigold/cream road centre line */}
          {renderTiles(scroll, 1.0, 160, (ox, key) => (
            <rect
              key={key}
              x={ox + 20}
              y={roadCentreY - 5}
              width={92}
              height={10}
              rx={5}
              fill={night ? "#C68F22" : katha.marigold}
              stroke={katha.ink}
              strokeWidth={2}
            />
          ))}
          {/* Bottom foreground kerb/verge border */}
          <rect
            x={0}
            y={roadBottom}
            width={W}
            height={h - roadBottom}
            fill={night ? "#1C2425" : "#C7BCA9"}
            stroke={katha.ink}
            strokeWidth={3}
          />
        </g>

        {/* 6. STREET LAMPS along footpath (1.0x parallax, behind/alongside footpath props) */}
        <g>
          {renderTiles(scroll, 1.0, 540, (ox, key) => {
            const lx = ox + 270;
            const lampTop = standY - 246;
            const pulse = 0.9 + 0.1 * Math.sin(t * 4 + key);
            return (
              <g key={key}>
                {/* Night warm light pool across footpath and road */}
                {night ? (
                  <ellipse
                    cx={lx + 34}
                    cy={lampTop + 175}
                    rx={140}
                    ry={190}
                    fill={`url(#${uid}-lampPool)`}
                    opacity={0.75 * pulse}
                  />
                ) : null}
                {/* Lamp post base & curved arm */}
                <ellipse cx={lx} cy={standY + 1} rx={12} ry={4} fill="rgba(20,32,31,0.28)" />
                <rect x={lx - 7} y={standY - 18} width={14} height={18} rx={3} fill="#263133" stroke={katha.ink} strokeWidth={2.5} />
                <path
                  d={`M ${lx} ${standY - 18} L ${lx} ${lampTop + 26} Q ${lx} ${lampTop} ${lx + 26} ${lampTop} L ${lx + 42} ${lampTop}`}
                  fill="none"
                  stroke={katha.ink}
                  strokeWidth={8}
                  strokeLinecap="round"
                />
                <path
                  d={`M ${lx} ${standY - 18} L ${lx} ${lampTop + 26} Q ${lx} ${lampTop} ${lx + 26} ${lampTop} L ${lx + 42} ${lampTop}`}
                  fill="none"
                  stroke="#495759"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                />
                {/* Lamp hood & glowing bulb */}
                <path
                  d={`M ${lx + 28} ${lampTop + 2} Q ${lx + 44} ${lampTop - 10} ${lx + 60} ${lampTop + 2} Z`}
                  fill="#232D2F"
                  stroke={katha.ink}
                  strokeWidth={2.4}
                  strokeLinejoin="round"
                />
                <ellipse
                  cx={lx + 44}
                  cy={lampTop + 6}
                  rx={10}
                  ry={6}
                  fill={night ? "#FFF4BA" : "#DCE5E4"}
                  stroke={katha.ink}
                  strokeWidth={2}
                />
              </g>
            );
          })}
        </g>

        {/* 7. FRIEND ON FOOTPATH */}
        {friend ? (
          <FootpathFriend
            x={friend.x}
            y={standY + 6}
            wave={friend.wave}
            t={t}
            night={night}
            uid={uid}
          />
        ) : null}

        {/* 8. SIGN POLE ON FOOTPATH (node itself mounts cleanly in HTML overlay above) */}
        {sign ? (
          <g>
            <ellipse cx={sign.x} cy={standY + 5} rx={14} ry={5} fill="rgba(20,32,31,0.28)" />
            <rect
              x={sign.x - 10}
              y={standY - 8}
              width={20}
              height={12}
              rx={3}
              fill="#5D6769"
              stroke={katha.ink}
              strokeWidth={2.4}
            />
            <rect
              x={sign.x - 5}
              y={poleTopY}
              width={10}
              height={standY - 8 - poleTopY}
              rx={3}
              fill={night ? "#687375" : "#C9D2D3"}
              stroke={katha.ink}
              strokeWidth={2.8}
            />
          </g>
        ) : null}

        {/* 9. VEHICLES ON THE FAR ROAD LANE */}
        {cars.map((car, idx) => (
          <ShadedVehicle
            key={idx}
            car={car}
            roadY={carLaneY}
            t={t}
            night={night}
            uid={uid}
          />
        ))}
      </svg>

      {/* Sign mounted node (supports any ReactNode: SVG or HTML) */}
      {sign ? (
        <div
          style={{
            position: "absolute",
            left: sign.x,
            top: poleTopY,
            transform: "translate(-50%, -50%)",
            pointerEvents: "none",
          }}
        >
          {sign.children}
        </div>
      ) : null}

      {/* Road-layer foreground children (e.g. Rider) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          opacity: clamp01(1),
        }}
      >
        {children}
      </div>
    </div>
  );
};
