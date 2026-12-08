"""ks_001 v4 (comedy) cue sheet: word anchors → anchors.json (scenes), sfx.json, audio.json.

Run after `reel.py voice 001` + `reel.py prep 001`, before `reel.py mix 001`:
    python3 projects/ks_001/work/cues.py
Every time comes from a real word onset in work/words.json, so a re-voice re-times scenes, SFX and music together.
Stops with a clear error if an anchor word is missing (wording changed → update ANCHORS).
"""
import json
import re
import sys
from pathlib import Path

W = Path(__file__).resolve().parent
words = json.loads((W / "words.json").read_text())
manifest = json.loads((W / "manifest.json").read_text())
END = float(manifest["duration"])

norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
TOK = [norm(w["text"]) for w in words]

# name → phrase, in script order. Each is searched after the previous anchor.
# f1…f6: the "Five hundred" punch of each gag (freeze-frame + stamp).
ANCHORS = [
    ("meet", "meet suman"), ("best", "best driver"), ("according", "according"),
    ("horn", "eight"), ("honk", "the horn"), ("surely", "surely"), ("illegal", "illegal"), ("f1", "five hundred"),
    ("stop", "he spots"), ("friend", "friend"), ("stops", "stops"), ("middle", "middle"), ("chat", "chat"), ("f2", "five hundred"),
    ("wrong", "still stuck"), ("invents", "invents"), ("wrongw", "wrong side"), ("f3", "five hundred"),
    ("signal", "traffic police"), ("hand", "hand"), ("suddenly", "suddenly"), ("f4", "five hundred"),
    ("helmet", "his helmet"), ("mirror", "mirror"), ("protecting", "protecting"), ("f5", "five hundred"),
    ("drink", "that night"), ("party", "party"), ("drinkw", "drink"), ("theyall", "they all"), ("f6", "five hundred"),
    ("tally", "three thousand"), ("doubles", "doubles"), ("fifteen", "fifteen"), ("class3", "three of these"), ("class", "class"),
    ("punch", "still the best"), ("according2", "according"),
    ("heart", "but at home"), ("mum", "mum"), ("minutes", "minutes"),
    ("cta", "tag your"),
]


def find(phrase: str, after: int) -> int:
    p = [norm(x) for x in phrase.split()]
    for i in range(after, len(TOK) - len(p) + 1):
        if TOK[i:i + len(p)] == p:
            return i
    sys.exit(f"cues.py: anchor '{phrase}' not found after word {after} — did the script change? Update ANCHORS.")


A: dict[str, float] = {}
idx = 0
for name, phrase in ANCHORS:
    idx = find(phrase, idx)
    A[name] = round(words[idx]["start"], 3)
    idx += 1
A["end"] = END
r = lambda x: round(x, 3)

# Each gag freezes a beat before its "Five hundred"; the stamp and the tally step land 3 frames before the word.
FREEZE_LEAD = 0.45
for i in range(1, 7):
    A[f"freeze{i}"] = r(A[f"f{i}"] - FREEZE_LEAD)
    A[f"hit{i}"] = r(A[f"f{i}"] - 0.1)
(W / "anchors.json").write_text(json.dumps(A, indent=1) + "\n")

S = []
cue = lambda t, typ, cause, db=None, **kw: S.append({"t": r(t), "type": typ, "cause": cause, **({"db": db} if db is not None else {}), **kw})

# Street ambience under the day-road gags (horn → signal), chained 11 s apart.
road0, road1 = A["horn"] - 0.25, A["helmet"] - 0.25
t = road0
while t < road1 - 1:
    cue(t, "traffic_bed", "busy Kathmandu road", dur=r(min(11.6, road1 - t)), fadeout=0.6)
    t += 11.0
cue(0.1, "whoosh", "Suman rides in")
cue(A["best"] - 0.1, "chime", "crown pops onto Suman", db=-3)
cue(A["honk"] - 0.06, "horn", "Suman honks")
cue(A["surely"] + 0.35, "horn", "honks again, nothing moves", db=-4)
cue(A["stops"] + 0.1, "snap", "scooter brakes mid-road")
cue(A["chat"] - 0.6, "horn", "queue honks", db=-6)
cue(A["invents"] + 0.2, "whoosh", "swerves into the wrong side")
cue(A["hand"] - 0.15, "whistle", "traffic police raises hand and blows")
cue(A["suddenly"] + 0.1, "whoosh", "Suman zooms past, eyes shut")
cue(A["party"] - 0.1, "chime", "party lights switch on", db=-4)
cue(A["drinkw"] - 0.1, "pop", "glass appears")
for i in range(1, 7):
    cue(A[f"freeze{i}"], "scratch", f"gag {i} freezes (caught)")
cue(A["tally"] - 0.05, "hit", "fine tally slams in")
cue(A["doubles"] - 0.1, "pop", "tier 2 lights up")
cue(A["fifteen"] - 0.1, "pop", "tier 3 lights up")
for k in range(3):
    cue(A["class3"] + 0.3 + 0.22 * k, "thud", f"CLASS stamp {k + 1}/3")
cue(A["punch"] - 0.1, "chime", "crown pops back on", db=-3)
cue(A["mum"] - 0.1, "ghanti", "Aama's doorway lamp warms", db=-2)
cue(A["cta"] - 0.05, "tap", "tag chip pops on Suman")
cue(END + 0.1, "end_chime", "end card")
S.sort(key=lambda c: c["t"])
(W / "sfx.json").write_text("[\n" + ",\n".join(json.dumps(c) for c in S) + "\n]\n")

audio = {
    "music": "clear_air.mp3",
    "voice_chain": "clean",
    "boost": 0.16,
    "vacuums": [A["tally"]],
    "outro": 2.6,
    "fade": 2.2,
    "keys": [
        [0.0, 0.62], [A["horn"] - 0.3, 0.45], [A["drink"] - 0.3, 0.4],
        [A["tally"] + 0.4, 0.6], [A["punch"] - 0.2, 0.55], [A["heart"] - 0.3, 0.3], [A["cta"] - 0.2, 0.55], [END, 0.85],
    ],
}
audio["keys"] = [[r(a), b] for a, b in audio["keys"]]
(W / "audio.json").write_text(json.dumps(audio) + "\n")
print(f"cues.py: {len(A)} anchors · {len(S)} sfx · end {END:.2f}s → anchors.json, sfx.json, audio.json")
