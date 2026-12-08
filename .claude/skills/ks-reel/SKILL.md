---
name: ks-reel
description: Use for "make a reel about X", "ks NNN", "do the next experiment", or any one-line request for a finished Katha Srijana reel — orchestrates research → script → voice → edit → sound → captions → package end to end without mid-run questions.
---

# One prompt → finished reel

The user gives a topic (or "next experiment"). Deliver `outputs/ks_NNN/final.mp4`, `cover.jpg` and `post.md`
ready to post. Never ask mid-run; stop only for the cases at the bottom.

## Chain
1. **Pick the slot.** Next free number: `ls projects`. "Next experiment" with no topic → take the top `idea` or
   `testing` row in `strategy/formats.md` and the freshest scan in `research/`; none → run `ks-research` trend scan
   first and pick the strongest idea for a buyer vertical.
2. **Experiment row.** The reel must demo something we sell (`~/buisness/pitch/pricing-plan.html` page 3: explainer,
   talking head, voiceover, podcast clip, tips, promo) on a topic from a buyer's field (medical, legal, finance,
   education, food, real estate, travel…). Fun and shareable first: a topic people send to friends. AI-generated
   footage is never the hero. Choose format + buyer vertical (`strategy/positioning.md`) and one variable to test. Add the
   row to `strategy/experiments.md` and `strategy/calendar.md`.
3. **Research** → `ks-research` (fact mode) → `research/YYYY-MM-DD-<slug>.md`. Every number gets a source.
4. **Script** → `ks-script` → `projects/ks_NNN/input/{script.md,brief.md}` (from `templates/BRIEF_TEMPLATE.md`)
   and `work/tts_script.txt` + `work/voice.json`. `reel.py new NNN` first so the folders exist; write `input/` once,
   before editing starts, and never touch it again.
5. **Edit** → `ks-edit` (it calls `ks-captions`, `ks-sfx`, `ks-sound`, `ks-assets`).
6. **Package** → `ks-captions` post mode → `outputs/ks_NNN/post.md` (from `templates/POST_TEMPLATE.md`), AI-label
   decision filled, cover exported.
7. **Reply (≤ 12 lines):** final path, length, hook line, format + vertical + hypothesis, wording changes,
   unverified facts, AI-label decision, music credit, and "say `post ks NNN` to upload".

Do not upload. Posting needs the user's own "post"/"upload" message (`ks-upload`).

## Defaults (when the user didn't say)
| Choice | Default |
|---|---|
| Length | 35–60 s (≤ 90 s for explainers that need it) |
| Voice | English Kokoro voice per `brand/BRAND.md`; Nepali only with a real recording |
| Visual style | `brand/BRAND.md`: night (story) → day (reveal), one signature animated build |
| Music | from `assets/audio/music/README.md` by mood (`ks-sound`) |
| CTA | spoken: save/share line; caption footer: DM REEL |

## Stop and tell the user (don't guess)
A fact that can't be sourced and the story depends on it; a topic that needs a real person's likeness, a
brand's logo or copyrighted footage; medical/finance claims that need professional review before posting;
a tool failing twice; a Nepali-language reel with no recording (Kokoro has no Nepali voice).
