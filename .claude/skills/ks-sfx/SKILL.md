---
name: ks-sfx
description: Use when placing sound effects in a Katha Srijana reel (edit stage of ks-edit, or "fix the sfx in ks NNN") — cue rules, library lookup and work/sfx.json format; also how to add a new SFX to the library.
---

# SFX

Output: `projects/ks_NNN/work/sfx.json` → `[{"t": 1.33, "type": "pop", "cause": "badge appears", "db": -2}]`
(`db` optional trim; `dur` + `fadeout` cut a bed short). `reel.py mix NNN` levels each type.

## Find a sound
Read the table in `assets/audio/sfx/README.md` (types → file → cause). Search by cause, not by name.

## Rules
- **Visible cause:** every cue sits on the frame where its cause happens (object lands, card flips, scan crosses).
  Write the cause in `cause`. No cause → no sound.
- **Onsets:** cue times come from the scene/reveal times you set from `reel.py words` — never guessed.
- **Density:** at most one accent per ~0.8 s; no stacked hits; no SFX under plain talking-head speech; none
  on top of a key spoken word (place it 2–4 frames before the word, or on the visual just after).
- **Risers** end exactly on the reveal; never start one more than its length before the reveal.
- **Suspense vacuum:** before a punchline/answer, hold the visual 1.5–2 s and let `ks-sound` drop the bed; the
  reveal gets one `hit` or `chime`.
- **Ambience beds** (`flow_bed`…) stay ≥ 8 dB under voice; chain long beds as the README says.
- **Last 20 s:** calm — end card gets at most `sting` or `chime`, no showers of pops.
- Typical palette per 45 s reel: 1 hook accent, 4–8 reveal accents, 1–2 transitions, 1 signature-moment cue, 1 end cue.

## New sound
Missing a cause? Download a CC0/licensed SFX (freesound CC0, Pixabay, Mixkit) or generate one
(`scripts/generators/generate_sfx.py`). Save to `assets/audio/sfx/`, peak-level to −3.1 dBFS with ffmpeg, add a
README row (type · file · cause), add the type → file/level to `SFX` in `scripts/mix.py`, and a row in
`assets/licenses/README.md`. Never edit an existing file in place.
