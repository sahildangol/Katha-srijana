---
name: ks-edit
description: Use for "edit ks NNN", "fix/rework ks NNN", or the edit stage of ks-reel — turns projects/ks_NNN (AI voiceover or recording + brief) into a 1080×1920 Katha Srijana reel with scripts/reel.py and shared Remotion components.
---

# Edit ks_NNN

Goal: a premium, retention-first reel a business would pay for. Work autonomously; never ask mid-run.

## Workflow
1. `python3 scripts/reel.py status NNN` (`new NNN` scaffolds). Read `input/brief.md` headings, then the sections you need.
2. **Source plate**
   - AI voice (default): `work/tts_script.txt` + `work/voice.json` (see `ks-sound`) → `reel.py voice NNN`.
   - Recording: `input/talking_head.mp4`. Multi-clip: `work/assemble.json` → `reel.py assemble NNN`.
3. `reel.py prep NNN` → `work/words.json`, `work/captions.ts`, `work/script_check.md`.
   Recordings only: `reel.py tighten NNN` with `work/tighten.json` {"keep": 0.6, "min": 0.9, "lead": 0.38}
   (trims pauses > 0.9 s; never rush), then author cues on the original timeline via `CueWarpContext` (PaperKit).
4. **Words win.** Read `script_check.md` flags. Recordings: confirm each flag and the hook with
   `.venv/bin/python scripts/verify_clip.py <src> START DUR --model large-v3` (two passes agree → trust), write the
   heard wording to `work/spoken.txt`, `reel.py align NNN`. AI voice: the TTS text is the wording; still check that
   numbers were pronounced as written. Report wording changes in the final reply.
5. Cue lookup: `reel.py words NNN "regex"` or `--from A --to B`. Never open words.json/captions.ts whole. Every
   scene, reveal and SFX starts on a printed onset. Verified exceptions → `work/onsets.json` → `align --onsets`.
6. Build `work/remotion/Video.tsx` (+ scene files) from the template. Grep `src/reusable/registry.json` and
   `src/series/*/README.md` first; import by path; extend, never copy. Keep `<KathaMark/>` (corner) on and end
   on the Katha end card (inline mark + "Made by Katha Srijana" + handle). Never put the DM/free-edit offer in
   the video; it stays in the post caption.
   Stills for 4–6 key moments, then one draft if needed:
   `npx remotion still projects/ks_NNN/work/remotion/index.ts main /tmp/s.jpg --frame=F --scale=0.5 --public-dir=projects/ks_NNN/work/public`
   `reel.py render NNN --draft` / `--frames A-B`. View ≤ 6 images per turn.
7. Captions: `ks-captions` (on-screen rules + KEYWORDS). Sound: `ks-sfx` → `work/sfx.json`, `ks-sound` →
   `work/audio.json`; then `reel.py mix NNN`.
8. `reel.py render NNN` → `outputs/ks_NNN/final.mp4`; check `work/sheet.jpg` once against the premium list.
   Export the cover: `ffmpeg -ss <hook-frame s> -i outputs/ks_NNN/final.mp4 -frames:v 1 outputs/ks_NNN/cover.jpg`.
9. `ks-assets` (extract reusables, licences, AI-asset log). `ks-captions` writes `outputs/ks_NNN/post.md`.
10. Final reply ≤ 12 lines: output path, wording changes, deviations, open doubts, unmet premium items, music credit.
11. On user approval: `reel.py clean NNN`.

## Hook (0–3 s decides everything)
- Frame one moves: a bold visual or face punch-in plus a large on-screen promise/question tied to the first
  spoken claim. Open a loop; pay it off on the spoken answer, before 60% of runtime.
- One idea at a time, each held ≥ 1.5 s; eased 0.5–0.7 s entrances; no shakes or strobes; soft dips.
- Pattern interrupt every 3–5 s (new object, camera move, reveal) — never a frozen hold.

## Premium standard (portfolio work)
- **Fill the content band** `SAFE.contentTop`–`SAFE.lowerThirdMaxY` (430–1290); no content block under ~470 px tall.
  Below 1290 is captions + platform UI: keep it clear of content but alive (texture, drifting particles, grain).
- **Nothing static:** every hold > 1.2 s has camera life (`Cam`, `FocalCamera`, token micro push-in), no wobble.
- **Variety:** never three scenes in a row with the same layout; rotate chart / object metaphor / flow or map / hero number.
- **Connected transitions:** carry an element into the next scene; `Whip`/`Dip` only between unrelated sections;
  wipes never cross text still being read.
- **One signature moment:** at least one multi-step animated build — the shot a client remembers.
- **Sheet check:** small floating blocks, same layout ×3, dead areas, text crossing 1290, a key word caught mid-transition.

## Visual rules
- **One text layer.** The bottom captions carry the narration. Never put a headline or title on screen that
  repeats or paraphrases what is being said. On-screen text is only for what the voice doesn't say at that
  moment: labels on objects, a number on a chart, a name or a date. A full-screen title beat is allowed only if
  captions are hidden for it.
- **Story first, Day look.** Default to lokta (light) backgrounds; night only for a story beat, then back to day.
  Give the topic a character (`Rider`/props) and one emotional turn (warmth, stakes) before the CTA. Explainer
  graphics (diagrams, maps, callouts) and real photos as `PhotoCard`s, never only full-bleed backgrounds. Check every
  photo for flags or political symbols.
- **Quality bar: no flat clip-art.** Every hero visual needs depth, light and material: 3D (`@remotion/three`, see
  `src/series/medical/three`), licensed photos/footage with motion, rich illustration with shading and texture.
  Simple flat shapes (plain circles and rectangles) are never the hero. Match or beat video_016's anatomy/3D level.
- Design language: `brand/BRAND.md` (day = lokta, night = katha). Read it before the first scene; values only from
  `src/theme.ts` (`katha`, `colors`). Nothing from other channels' styles.
- Visuals over labels: illustrated objects, maps, flows, comparisons, hero numbers 50 px+; never paragraphs or
  bullet cards.
- Talking-head overlays only in the chest zone y 860–1260; any audio-only stretch is fully covered by graphics.
- Platform-safe areas: `src/reusable/layout.ts` (`SAFE`, `PLATFORM_SAFE`).

## Facts
Never fabricate figures, official documents, seals, logos, screenshots or people. Every shown number matches
`research/` and the brief; list unverified ones in the reply. Education only for health/finance.

## Stop and tell the user
Missing input; brief vs voice-track factual conflict; two ASR passes disagreeing on a shown number or noun;
a tool failing twice.

## Don'ts
Don't modify `input/` or brand values; no plan files, beat maps or QC JSON; don't re-read files in context;
don't open whole transcripts, geometry or frame folders. Remotion API: `remotion-best-practices`. FFmpeg: `ffmpeg-skill`.
