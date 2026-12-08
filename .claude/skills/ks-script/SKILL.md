---
name: ks-script
description: Use for "script X", "write the script for ks NNN", or the script stage of ks-reel — turns a research fact sheet into a hook-first short-form script, brief, AI-voice text (tts_script.txt, voice.json) and spoken.txt for alignment.
---

# Script

Input: a fact sheet in `research/`. Output (after `reel.py new NNN`):
- `projects/ks_NNN/input/script.md` — the narration, sections headed `## Hook`, `## Context`… (+ `[VISUAL: …]` notes).
- `projects/ks_NNN/input/brief.md` — from `templates/BRIEF_TEMPLATE.md` (experiment, story, beats, facts, AI disclosure).
- AI voice: `work/tts_script.txt` (one paragraph per section), `work/voice.json` (`ks-sound`), and
  `work/spoken.txt` = the same words with any `[audio tags]` removed (the aligner reads spoken.txt).

## Hook (first 3 s)
- First spoken line and first frame carry one claim: a surprising number, a contradiction, a relatable problem
  or a question the viewer needs answered. Write 3 options, pick the strongest, keep the others in the brief.
- Concrete beats vague: "1 in 4 deaths in Nepal" > "many people". Nepali context: places, Rs prices, local life.
- No "hello guys", no channel intro, no clickbait the video doesn't pay off.

## Structure (35–60 s ≈ 90–150 words at tempo 1.08)
1. Hook (0–3 s) → 2. Stakes/context (why it matters to you) → 3. Mechanism, one step per beat, each beat a
   visual → 4. Twist/insight → 5. Payoff (before 60% of runtime for the main question) → 6. Takeaway → 7. CTA.
- Open a loop early ("…and the third one is the one nobody checks"), close it on screen.
- Every sentence earns the next second; cut filler. Narration must stand alone without visuals.
- CTA, spoken, ≤ 6 words: "Save this." / "Send this to someone who…" — the business CTA lives in the caption.

## Language and voice text
- English (default): plain spoken English, short sentences, numbers written as they should be spoken
  ("six years", "Rs ninety thousand") so TTS and captions agree.
- Nepali: Kokoro can't speak Nepali. Nepali reels need a real recording (`input/talking_head.mp4` or a voice
  note); write the script for the speaker in Romanized Nepali and skip `tts_script.txt`.
- Kokoro reads plain text: no audio tags. Steer pacing with punctuation (commas, full stops, "…") and the
  paragraph breaks (each paragraph = one section with a breath after it).

## Check before handing to ks-edit
- [ ] Every number is in the fact sheet with a source; status not `estimate` unless said aloud as an estimate.
- [ ] Hook works with sound off (on-screen line) and on (spoken line).
- [ ] Length target met; each beat has a `[VISUAL: …]` idea that is buildable (registry or new component).
- [ ] No real person's likeness, brand logo or copyrighted footage needed.
- [ ] Health/finance: education only; professional-review flag set in the brief if needed.
