---
name: ks-captions
description: Use for "captions for ks NNN", on-screen caption decisions during ks-edit, and packaging — burned-in caption rules (ChunkCaptions, keywords) plus per-platform post copy, hashtags, AI-label decision and CTA written to outputs/ks_NNN/post.md.
---

# Captions

## A. On-screen (burned in)
- **One text layer.** The bottom captions carry the narration. Never put a headline or title on screen that
  repeats or paraphrases what is being said. On-screen text is only for what the voice doesn't say at that
  moment: labels on objects, a number on a chart, a name or a date. A full-screen title beat is allowed only if
  captions are hidden for it.
- `ChunkCaptions` from `work/captions.ts` (built by `reel.py prep/align` from real onsets). Show only spoken words —
  never `[VISUAL: …]` notes or script-only wording.
- Style per `brand/BRAND.md` → Captions. Mechanics: ≤ 3 words per chunk, safe band y 1300–1460, 2-frame fades,
  ≤ 0.30 s gap bridging; `onFootage` true on night scenes and footage so the active word uses `tealLight`.
- `KEYWORDS` in `Video.tsx`: 4–8 episode words (numbers, the key noun, the twist word) → marigold keyword style (ink stroke).
  Don't mark every number; mark the ones the story turns on.
- Centred captions ≤ 740 px wide clear the right-hand like/comment rail (`PLATFORM_SAFE`).

## B. Post copy → `outputs/ks_NNN/post.md` (from `templates/POST_TEMPLATE.md`)
- **First line = hook** restated as a question or claim (it's what shows before "more"). Then 2–4 short lines that
  add value (the key number + source name), then a save/share line, then the footer from the template.
- **Hashtags:** 3–6, mixed: 1–2 broad (`#nepal`, `#explainer`), 2–3 topic, 1 vertical, `#kathasrijana`. No banned or
  irrelevant tags.
- **Per platform:** Instagram ≤ 2,200 chars; TikTok keep the first 100 chars strong; Facebook same as IG minus
  extra tags; YouTube: title ≤ 100 chars ending `#Shorts` + short description with the source link.
- **Sources:** name the source in the caption ("Source: WHO, 2024"); full links go in YouTube description.
- **Disclaimers:** health → "Educational only, not medical advice. If you have symptoms, call 102."; finance →
  "Education, not financial advice."
- **AI label:** decide and write `yes/no + reason` (yes for cloned/realistic voices, AI faces, photoreal AI scenes;
  stock AI narrator voice alone → disclose in footer "Voice: AI" and label where the platform asks).
- **Music credit:** copy the line from `assets/audio/music/README.md` when CC BY.
- Spell-check everything; Romanized Nepali spelled consistently. No prices for our services.
