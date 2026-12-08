# Katha Srijana

Prompt-driven reel studio for @katha.srijana. Open Claude Code here and say what you want:

```
make a reel about why momo prices keep rising      # research → script → AI voice → edit → captions → final
find what's trending                               # trend scan → 3 format ideas with evidence
post ks 003                                        # uploads via Chrome (kathasrijana profile)
weekly review                                      # pulls insights → analytics/log.csv → next experiments
```

Manual pipeline (what the skills run):
```bash
python3 scripts/reel.py new 003      # scaffold projects/ks_003
python3 scripts/reel.py voice 003    # AI voiceover from work/tts_script.txt (local Kokoro, free)
python3 scripts/reel.py prep 003     # word timings + captions
python3 scripts/reel.py mix 003      # after work/sfx.json + work/audio.json
python3 scripts/reel.py render 003   # → outputs/ks_003/final.mp4 + work/sheet.jpg
```

Rules and map: [CLAUDE.md](./CLAUDE.md). Setup: ffmpeg, Node (`npm ci`), `.venv` + `.venv-tts` (symlinked
from `~/reels`; recreate with the commands in `~/reels/README.md` if that repo moves). Chrome: the Claude in Chrome extension must run in the kathasrijana@gmail.com profile.
