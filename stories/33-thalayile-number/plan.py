"""Writes shots.json of this story. Run from the project folder, after `story.py sound`:
.venv-captions/Scripts/python stories/33-thalayile-number/plan.py"""
import json
import math
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, "scripts")
import story  # noqa: E402

TALL = {"shashi": 1.83, "omana": 1.76, "monu": 0.92, "muthashi": 1.62, "mla": 1.89}
OTHERS = {"omana": 3, "muthashi": 1, "monu": 2, "mla": 4821}
# Shashi's number, and the line at whose end it changes
SHASHI, CHANGE = 96, {5: 97, 7: 98, 9: 99, 11: 100, 15: 101}
shots, waiting = [], []
shashi = SHASHI


def P(look, action, x=0.0, y=0.0, z=0.0, **more):
    return {"look": look, "action": action, "at": [x, y, z], **more}


def see(high, metres, x=0.0, top=0.42, fov=34, push=0.04, up=0.0):
    """A camera that shows `metres` of height. The head of somebody `high` metres tall is at `top` of the picture, so that a number fits above it."""
    y = high - (0.5 - top) * metres
    return {"from": [round(x, 3), round(y + up, 3), round(metres / 2 / math.tan(math.radians(fov / 2)), 3)], "look": [round(x, 3), round(y, 3), 0], "fov": fov, "push": push}


def shot(line, place, camera, focus, cast, metres=2.6, at=0, after=None, x=0.0, top=0.42, falls=None, size=1.0, picture=None, bare=(), last=True, **more):
    global shashi
    after = -0.1 if at == "end" and after is None else after
    tags = []
    for who in cast:
        name = who["look"]
        if name in bare:
            continue
        angry = line >= 14
        number = shashi if name == "shashi" else OTHERS[name]
        color = "zero" if angry else "gold" if name == "shashi" and number >= 100 else "plain"
        tag = {"text": str(number), "over": name, "from": -1, "color": color, "size": size}
        if name == "shashi" and (falls or (line in CHANGE and last and at != "end")):
            new = falls or CHANGE[line]
            later = {"text": str(new), "over": name, "color": "zero" if angry else "gold", "size": round(size * 1.15, 2)}
            tags += [tag, later]
            waiting.append((len(shots), tag, later, 0.3 if falls else line))
            shashi = new
        else:
            tags.append(tag)
    tall = max((TALL[c["look"]] for c in cast), default=1.8) if camera in ("group", "wide") else TALL.get(focus, 1.8)
    shots.append({"line": line, **({"at": at} if at else {}), **({"after": after} if after else {}), "camera": camera, **({"focus": focus} if focus else {}),
                  "place": "painted", "picture": picture or f"33-{place}", "time": "morning", "cast": cast, **({"tags": tags} if tags else {}),
                  "view": more.pop("view", None) or see(tall, metres, x, top), **more})


def puff(x, y, second, size=0.5, z=-0.5):
    return {"prop": "puff", "x": x, "y": y, "z": z, "text": str(second), "size": size}


# 1 He wakes up: numbers
shot(1, "bedroom", "medium", "shashi", [P("shashi", "shocked")], 2.5, box="surprise", top=0.45)
shot(1, "yard", "group", "omana", [P("omana", "idle", -0.72), P("muthashi", "think", 0, 0, 0.1), P("monu", "wave", 0.62, 0, 0.25)], 3.5, at=0.5)
# 2 Shashi knows everything. Monu at the well is the first clue of the series.
shot(2, "bedroom", "full", "shashi", [P("shashi", "mustache", face="proud")], 3.0)
shot(2, "well", "full", "monu", [P("monu", "hold", 0.5, holding="coin", face="scared", eyes=[0.8, 0])], 2.5, at=0.6, x=0.15, top=0.5)
# 3-4 Three and ninety-six
shot(3, "yard", "medium", "omana", [P("omana", "shrug", face="confused")], 2.5)
shot(3, "yard", "medium", "shashi", [P("shashi", "proud")], 2.5, at=0.45, box="gold")
shot(4, "yard", "group", "omana", [P("omana", "point", 0.5, turn=-0.2, face="confused", eyes=[-0.8, 0.2]), P("shashi", "proud", -0.45, turn=0.2)], 3.2)
# 5-6 The first boast
shot(5, "junction", "medium", "shashi", [P("shashi", "mustache", face="proud")], 2.5)
shot(6, "junction", "group", "monu", [P("monu", "point", 0.5, 0, 0.3, turn=-0.2, face="surprised", eyes=[-0.7, 0.9]), P("shashi", "idle", -0.35, face="happy", eyes=[0, 1])], 3.1)
shot(6, "junction", "close", "shashi", [P("shashi", "idle", face="surprised", eyes=[0, 1])], 1.75, at=0.52, top=0.5, size=0.8)
# 7-8 Tiger or cat
shot(7, "junction", "low", "shashi", [P("shashi", "proud", face="laughing")], 2.6)
shot(7, "junction", "full", "shashi", [P("shashi", "cheer", face="proud")], 3.4, at=0.42, top=0.45)
shot(8, "junction", "medium", "omana", [P("omana", "pointLaugh")], 2.5)
shot(8, "junction", "full", "shashi", [P("shashi", "shocked", 0.38, eyes=[-0.8, -0.8])], 3.5, at=0.45, props=[{"prop": "cat", "x": -0.48, "z": 0.1, "size": 1.25}])
# 9 The plane
shot(9, "teashop", "full", "shashi", [P("shashi", "cheer", face="laughing")], 3.4, top=0.45, picture="32-teashop", last=False)
shot(9, "teashop", "medium", "shashi", [P("shashi", "proud")], 2.5, at=0.5, picture="32-teashop")
# 10-11 Grandmother's question
shot(10, "teashop", "medium", "muthashi", [P("muthashi", "idle", face="calm")], 2.4, picture="32-teashop")
shot(10, "teashop", "group", "muthashi", [P("muthashi", "point", 0.48, turn=-0.2, face="calm", eyes=[-0.8, 0.2]), P("shashi", "sip", -0.42, holding="tea", turn=0.2, face="surprised")], 3.1, at=0.5, picture="32-teashop")
shot(11, "teashop", "close", "shashi", [P("shashi", "idle", face="scared", eyes=[0.9, 0.1])], 1.9, top=0.5, size=0.8, picture="32-teashop")
# 12 A hundred!
shot(12, "junction", "low", "shashi", [P("shashi", "cheer", face="laughing")], 3.3, top=0.46, box="gold")
shot(12, "junction", "group", "shashi", [P("mla", "cheer", -0.72), P("shashi", "proud", 0.1, 0, 0.1, onHead="garlandWide"), P("omana", "cheer", 0.88)], 3.9, at=0.3, top=0.44, x=0.06)
shot(12, "junction", "wide", "shashi", [P("mla", "dance", -0.85), P("shashi", "dance", 0, 0, 0.1, onHead="garlandWide"), P("omana", "cheer", 0.85), P("monu", "think", 0.42, 0, 0.6, face="confused")], 4.1, at=0.62, top=0.44,
     props=[puff(-0.75, 2.2, 0.05, 0.45), puff(0.75, 2.25, 0.3, 0.45), puff(-0.35, 2.3, 0.6, 0.45)])
# 13-14 What it really counts
shot(13, "junction", "close", "monu", [P("monu", "shoutUp", face="angry")], 1.5, top=0.5, size=0.7, box="surprise")
shot(13, "junction", "group", "shashi", [P("mla", "idle", -0.75, face="confused"), P("shashi", "idle", 0, 0, 0.1, onHead="garlandWide", face="confused"), P("omana", "think", 0.85)], 3.9, at=0.45, top=0.44)
shot(14, "junction", "medium", "monu", [P("monu", "point", face="serious")], 1.7, top=0.48, size=0.75)
shot(14, "junction", "close", "shashi", [P("shashi", "idle", onHead="garlandWide", face="shocked")], 1.85, at=0.48, top=0.5, size=0.85, box="danger")
shot(14, "junction", "group", "omana", [P("omana", "shocked", -0.78), P("shashi", "shocked", 0, 0, 0.1, onHead="garlandWide"), P("muthashi", "laugh", 0.78)], 3.8, at="end", top=0.44)
# 15 One more lie
shot(15, "junction", "medium", "shashi", [P("shashi", "scold", onHead="garlandWide", face="angry")], 2.5)
# 16-17 Grandmother's one lie
shot(16, "yard", "group", "monu", [P("monu", "point", 0.45, 0, 0.2, turn=-0.2, face="happy", eyes=[-0.8, 0.5]), P("muthashi", "idle", -0.35, face="calm")], 2.9)
shot(16, "yard", "close", "muthashi", [P("muthashi", "think", face="calm", eyes=[0.6, 0.5])], 1.75, at=0.5, top=0.5, size=0.8)
shot(17, "yard", "medium", "shashi", [P("shashi", "mustache", face="proud")], 2.5)
shot(17, "yard", "medium", "muthashi", [P("muthashi", "whisper", face="laughing")], 2.4, at=0.48)
shot(17, "yard", "group", "shashi", [P("omana", "laugh", -0.85), P("shashi", "sad", 0, 0, 0.1), P("monu", "laugh", 0.45, 0, 0.45), P("muthashi", "laugh", 0.95)], 3.9, at="end", top=0.44, x=0.05, box="sad")
# 18-19 It falls by itself
shot(18, "yard", "close", "monu", [P("monu", "shocked")], 1.5, top=0.5, size=0.7, box="danger")
shot(18, "yard", "medium", "shashi", [P("shashi", "headache", face="scared", eyes=[0, 1])], 2.5, at=0.4, falls=100, top=0.45)
shot(19, "yard", "close", "omana", [P("omana", "whisper", face="scared")], 1.85, top=0.5, size=0.8)
shot(19, "yard", "close", "shashi", [P("shashi", "shiver", face="scared", eyes=[0, 1])], 1.85, at=0.58, top=0.5, size=0.85)
# 20-21 The well
shot(20, "well", "wide", None, [], view={"from": [-0.3, 1.5, 6.2], "look": [-0.3, 1.75, 0], "fov": 34, "push": 0.3})
shot(20, "well", "medium", "monu", [P("monu", "hold", 0.25, holding="brokenKite", face="sad", eyes=[-0.8, 0.1])], 2.35, at=0.5, x=0.1, top=0.5, size=0.75)
shot(21, "junction", "full", "shashi", [P("shashi", "headache", face="scared", eyes=[0, 1])], 3.1, top=0.44)
shot(21, "junction", "medium", "shashi", [P("shashi", "point", face="scared")], 2.5, at=0.3, burst={"text": "NEXT", "x": 0.5, "y": 0.76, "from": 0.05})
shot(21, "junction", "group", "omana", [P("omana", "wave", -0.75), P("shashi", "beg", 0, 0, 0.1, face="scared"), P("monu", "wave", 0.55, 0, 0.3)], 3.7, at=0.68, top=0.42, burst={"text": "SUBSCRIBE", "x": 0.5, "y": 0.84, "from": 0.05, "wide": True})

lines = story.read(HERE / "story.json")["lines"]
for s in shots:
    s["text"] = lines[s["line"] - 1]["en"]
plan = {"style": "cartoon", "finish": "painted", "voice": "made/33-thalayile-number", "format": "tall", "captions": "box", "tail": 0, "speakers": {"": "ravi"},
        "strong": ["നൂറ്!", "കള്ളത്തിന്റെ", "കുറയുന്നു!"], "shots": shots}


def write():
    (HERE / "shots.json").write_text(json.dumps(plan, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


write()
# Now the times are known: the number jumps with the "ding" at the end of the line
starts, voice = story.starts_of(HERE.name)
for i, old, new, when in waiting:
    second = when if isinstance(when, float) else round(voice["sentences"][when - 1]["end"] - starts[i], 2)
    old["until"] = new["from"] = second
write()
ends = starts[1:] + [voice["seconds"]]
print(len(shots), "shots,", voice["seconds"], "s. Under 0.7 s:", [(i + 1, round(b - a, 2)) for i, (a, b) in enumerate(zip(starts, ends)) if b - a < 0.7])
