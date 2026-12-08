"""ks_001 v3 cue sheet: word anchors → anchors.json (scenes), sfx.json, audio.json.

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
ANCHORS = [
    ("h_three", "three thousand"), ("h_day", "one day"), ("h_notice", "notice"), ("h_rewind", "rewind"),
    ("horn", "eight"), ("kalanki", "kalanki"), ("honk", "horn"), ("valley", "valley"), ("illegal", "illegal"),
    ("stop", "a friend"), ("wave", "waves"), ("stops", "stops"), ("middle", "middle"),
    ("wrong", "still"), ("cut", "cuts"), ("wrongw", "wrong"),
    ("signal", "traffic police"), ("hand", "hand"), ("away", "away"),
    ("helmet", "his helmet"), ("mirror", "mirror"), ("cool", "cool"), ("also", "also"),
    ("drink", "that night"), ("party", "party"), ("drinkw", "drink"), ("rides", "rides"),
    ("twist", "six fines"), ("again", "again"), ("doubles", "doubles"), ("fifteen", "fifteen"), ("class3", "three of them"), ("class", "class"),
    ("heart", "but at home"), ("mum", "mum"), ("minutes", "minutes"),
    ("cta", "so how"), ("count", "count"), ("comment", "comment"),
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

# Fine chips land a few frames before the word that names the fine, or just after the action.
A["hit1"] = r(A["illegal"] - 0.1)
A["hit2"] = r(A["middle"] - 0.1)
A["hit3"] = r(A["wrongw"] + 0.55)
A["hit4"] = r(A["away"] + 0.9)
A["hit5"] = r(A["also"] - 0.1)
A["hit6"] = r(min(A["rides"] + 0.6, A["twist"] - 1.4))  # keep clear of the riser into the tally
(W / "anchors.json").write_text(json.dumps(A, indent=1) + "\n")

S = []
cue = lambda t, typ, cause, db=None, **kw: S.append({"t": r(t), "type": typ, "cause": cause, **({"db": db} if db is not None else {}), **kw})

# Street ambience under every day-road scene (hook → signal), chained 11 s apart.
road_end = A["helmet"] - 0.25
t = 0.0
while t < road_end - 1:
    cue(t, "traffic_bed", "busy Kalanki road", dur=r(min(11.6, road_end - t)), fadeout=0.6)
    t += 11.0
cue(A["h_three"] - 0.1, "hit", "Rs 3,000 slams in")
cue(A["h_notice"] + 0.35, "snap", "sunglasses drop on")
cue(A["h_rewind"] + 0.25, "whoosh", "day rewinds (clock spins back)")
cue(A["honk"] - 0.06, "horn", "Suman honks")
cue(A["honk"] + 0.55, "scooter_peep", "bike behind honks back", db=-3)
for i in range(1, 7):
    cue(A[f"hit{i}"], "tick", f"+Rs 500 chip lands in the tally ({i}/6)")
cue(A["stops"] + 0.15, "snap", "scooter brakes mid-road")
cue(A["middle"] + 0.7, "horn", "queue honks", db=-5)
cue(A["middle"] + 1.15, "scooter_peep", "micro honks", db=-5)
cue(A["cut"] - 0.05, "whoosh", "cuts into the wrong side")
cue(A["hand"] - 0.15, "whistle", "traffic police raises hand and blows")
cue(A["away"] + 0.05, "whoosh", "Suman zooms past")
cue(A["party"] - 0.1, "chime", "party lights switch on", db=-3)
cue(A["drinkw"] - 0.1, "pop", "glass appears")
cue(A["twist"] - 0.6, "riser", "night turns to day")
cue(A["twist"] - 0.05, "hit", "fine tally slams in")
cue(A["doubles"] - 0.1, "pop", "bar 2 rises")
cue(A["fifteen"] - 0.1, "pop", "bar 3 rises")
for k in range(3):
    cue(A["class"] + 0.25 + 0.22 * k, "thud", f"CLASS stamp {k + 1}/3")
cue(A["mum"] - 0.1, "ghanti", "Aama's doorway lamp warms", db=-2)
cue(A["count"] - 0.05, "tap", "tick boxes appear")
cue(END + 0.1, "end_chime", "end card")
S.sort(key=lambda c: c["t"])
(W / "sfx.json").write_text("[\n" + ",\n".join(json.dumps(c) for c in S) + "\n]\n")

audio = {
    "music": "clear_air.mp3",
    "voice_chain": "clean",
    "boost": 0.16,
    "vacuums": [A["twist"]],
    "outro": 2.6,
    "fade": 2.2,
    "keys": [
        [0.0, 0.62], [A["horn"] - 0.3, 0.45], [A["drink"] - 0.3, 0.4],
        [A["twist"] + 0.4, 0.6], [A["heart"] - 0.3, 0.3], [A["cta"] - 0.2, 0.45], [END, 0.85],
    ],
}
audio["keys"] = [[r(a), b] for a, b in audio["keys"]]
(W / "audio.json").write_text(json.dumps(audio) + "\n")
print(f"cues.py: {len(A)} anchors · {len(S)} sfx · end {END:.2f}s → anchors.json, sfx.json, audio.json")
