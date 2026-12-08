# Medical series — anatomy explainer kit

Premium SVG anatomy for medical explainer reels (first used in video_016, heart attack).
All components are deterministic, cue-driven (`t` in seconds plus 0..1 stage props) and import from
`src/series/medical` (index.ts). Colours come from `palette.ts`, a series-only palette; brand tokens
stay untouched.

| Component | Use |
|---|---|
| `HeartAnatomy` | anterior heart, coronaries, beat, LAD ischemia; `ladPoint(u, size)` for camera targets |
| `ArteryLongSection` | plaque → rupture → clot → wire → balloon → stent in one tube; `flowPhase` from `integrateKeys` |
| `WallWavefront` | necrosis wavefront through the LV wall + minutes clock |
| `SymptomBody` | symptom zones on a line-art body |
| `EcgTrace` | ECG monitor sweep |
| `BodyScan` | torso X-ray scan → reveal → `dive` into the heart; `heartCenter(size)`; dive=1 lines up with `HeartAnatomy` 860 at (540, 860), run dive 1→0 to pull back out |
| `three/ArteryFlythrough3D` | 3D coronary fly-through (three.js; render `--gl=angle`): LDL, plaque, rupture, platelets, clot, stent; reveal through a `clip-path: circle()` iris for zoom-through cuts |

Preview every component: `npx remotion still src/series/medical/preview/index.ts MedicalKit out.jpg --frame=N`
(0–120 heart, 120–360 artery, 360–480 wall, 480–600 body).

For no-recording episodes use `reel.py voice NNN` (AI voiceover) before `prep`.
