---
name: ks-sound
description: Use for voice and music decisions in a Katha Srijana reel — local Kokoro voice settings (work/voice.json), music bed choice and mix settings (work/audio.json), loudness targets, and adding new licensed music.
---

# Sound: voice + music + mix

## Voice → `work/voice.json`
```json
{"voice": "am_michael", "lang": "a", "speed": 1.0, "tempo": 1.05, "gap": 0.45}
```
- Engine: Kokoro-82M, local and free (`scripts/tts.py`, run via `reel.py voice NNN`). Default narrator `am_michael`
  (brand voice, `brand/BRAND.md`). Others: US `lang "a"` — af_heart, af_bella, af_nicole, am_adam, am_echo, am_liam,
  am_onyx; UK `lang "b"` — bf_emma, bf_isabella, bm_george, bm_lewis, bm_daniel. Pick by format (calm explainer →
  am_michael / af_heart; story → bm_george / am_onyx) and note it in the brief.
- `speed` is Kokoro's own rate (0.9–1.1); `tempo` is a pitch-safe ffmpeg speed-up after (1.0–1.12; above that words
  smear). `gap` 0.3–0.6 s between sections.
- No Nepali voice in Kokoro (Hindi `hf_alpha`/`hm_omega` mispronounce Nepali): Nepali reels use a real recording.
- Optional `tail`: a real on-camera clip after the narration (`{"file", "in", "out"}`, repo-relative).
- Runs offline in seconds; re-run freely after any text change.
- Never clone a real person's voice; any AI narration → disclose per `ks-captions`.

## Music → `work/audio.json`
```json
{"music": "dreams_become_real.mp3", "voice_chain": "clean", "vacuums": [41.15], "keys": [[0.3, 0.5], [41.7, 0.85]], "fade": 1.6}
```
- Choose from `assets/audio/music/README.md` by mood + BPM, matching the format: explainers → calm documentary
  (`dreams_become_real`, `deliberate_thought`); stories → cinematic/tense (`investigations`, `unanswered_questions`);
  upbeat promos → `electro_cabello`, `clear_air`. Don't reuse the same bed on consecutive posts.
- `voice_chain: "clean"` for AI voices (skips denoise/de-esser). `vacuums`: real onsets of reveal words — the bed
  dips to near-silence before them. `keys`: [time, gain] envelope; lift at the hook, settle under explanation, lift on
  the signature moment and end card.
- Music sits ≈ 10 dB under voice; `mix.py` owns loudness (−13.7 LUFS integrated, −1.5 dBTP). Don't hand-level.

## New music
Download only licensed tracks (Kevin MacLeod CC BY 4.0, Pixabay Music, YouTube Audio Library "no attribution",
Free Music Archive CC BY). Save to `assets/audio/music/`, add a README row (file · length · licence · BPM/mood),
add the licence row in `assets/licenses/README.md`, and put the credit line in `post.md` when required.
Never use trending commercial songs in the file; if a platform trend sound matters, note it in `post.md` for the
user to add in-app.
