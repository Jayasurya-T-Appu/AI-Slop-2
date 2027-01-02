"""Writes shots.json of this story. Run from the project folder, after `story.py sound`:
.venv-captions/Scripts/python stories/35-randu-shashi/plan.py"""
import json
import math
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, "scripts")
import story  # noqa: E402

TALL = {"shashi": 1.83, "omana": 1.76, "monu": 0.92, "muthashi": 1.62, "twin": 1.83, "mla": 1.89}
OTHERS = {"omana": 3, "muthashi": 1, "monu": 2, "twin": 1, "mla": 4821}
shots = []
shashi = 97  # His number. "I have no brother" makes it 96, and all the lies together 0


def T(line, seconds=0.0):
    """A moment of the recording: so many seconds after the end of a line. Becomes a second of the shot at the end of this file."""
    return ("T", line, seconds)


def P(look, action, x=0.0, y=0.0, z=0.0, **more):
    return {"look": look, "action": action, "at": [x, y, z], **more}


def see(high, metres, x=0.0, top=0.42, fov=34, push=0.04, up=0.0):
    """A camera that shows `metres` of height. The head of somebody `high` metres tall is at `top` of the picture, so that a number fits above it."""
    y = high - (0.5 - top) * metres
    return {"from": [round(x, 3), round(y + up, 3), round(metres / 2 / math.tan(math.radians(fov / 2)), 3)], "look": [round(x, 3), round(y, 3), 0], "fov": fov, "push": push}


def shot(line, place, camera, focus, cast, metres=2.6, at=0, after=None, x=0.0, top=0.42, falls=None, size=1.0, picture=None, bare=(), **more):
    global shashi
    after = -0.1 if at == "end" and after is None else after
    tags = []
    for who in cast:
        name = who["look"]
        if name in bare:
            continue
        angry = True
        number = shashi if name == "shashi" else OTHERS[name]
        color = "zero" if angry else "gold" if name == "shashi" and number >= 100 else "plain"
        # The number hangs above the head of somebody standing: lower for somebody who sits
        low = {"y": -0.42} if who.get("seat") else {}
        tag = {"text": str(number), "over": name, **low, "from": -1, "color": color, "size": size}
        if name == "shashi" and falls:
            steps = falls if isinstance(falls, list) else [falls]
            tags.append({**tag, "until": steps[0][1]})
            for k, (shashi, when) in enumerate(steps):
                tags.append({**tag, "text": str(shashi), "from": when, "size": round(size * 1.15, 2), **({"until": steps[k + 1][1]} if k + 1 < len(steps) else {})})
        else:
            tags.append(tag)
    tall = max((TALL[c["look"]] for c in cast), default=1.8) if camera in ("group", "wide") else TALL.get(focus, 1.8)
    shots.append({"line": line, **({"at": at} if at else {}), **({"after": after} if after else {}), "camera": camera, **({"focus": focus} if focus else {}),
                  "place": "painted", "picture": picture or f"33-{place}", "time": "morning", "cast": cast, **({"tags": tags} if tags else {}),
                  "view": more.pop("view", None) or see(tall, metres, x, top), **more})


def puff(x, y, second, size=0.5, z=-0.5):
    return {"prop": "puff", "x": x, "y": y, "z": z, "text": second, "size": size}


G = {"onHead": "garlandWide"}


def pair(left="shocked", right="idle", faces=("angry", "happy"), gap=0.46, **twin):
    """Both Shashis, side by side"""
    return [P("shashi", left, -gap, 0, 0, face=faces[0], eyes=[0.9, 0], **(G if garland else {})), P("twin", right, gap, 0, 0, face=faces[1], eyes=[-0.8, 0], **({} if garland else G), **twin)]


DOOR = {"picture": "34-door"}
garland = True
# 1 Hook: two of them
shot(1, "door", "group", "shashi", pair("shocked", "wave", ("shocked", "happy")), 3.1, top=0.43, box="surprise", **DOOR)
shot(1, "door", "close", "omana", [P("omana", "shocked", face="shocked")], 1.85, at=0.52, top=0.5, size=0.8, **DOOR)
# 2-3 Who is the real one?
shot(2, "door", "medium", "shashi", [P("shashi", "proud", face="angry", **G)], 2.5, **DOOR)
shot(3, "door", "close", "twin", [P("twin", "namaste", face="happy")], 1.85, top=0.5, size=0.85, **DOOR)
shot(3, "door", "medium", "twin", [P("twin", "proud", face="happy")], 2.5, at=0.48, **DOOR)
shot(3, "door", "group", "shashi", pair("scold", "idle", ("angry", "laughing"), 0.42), 2.9, at="end", top=0.44, **DOOR)
# 4 Same face, same mustache
shot(4, "yard", "close", "shashi", [P("shashi", "idle", face="confused", **G)], 1.7, top=0.5, size=0.8)
shot(4, "yard", "close", "twin", [P("twin", "idle", face="happy")], 1.7, at=0.21, top=0.5, size=0.8)
shot(4, "yard", "group", "shashi", pair("mustache", "mustache", ("proud", "proud")), 3.0, at=0.42, top=0.43)
shot(4, "yard", "group", "omana", [P("omana", "think", -0.42, face="confused"), P("monu", "point", 0.45, 0, 0.3, face="surprised")], 3.0, at=0.62, top=0.43, box="danger")
# 5 Tea for everybody
shot(5, "teashop", "medium", "twin", [P("twin", "call", face="happy")], 2.5, picture="32-teashop", box="gold")
shot(5, "teashop", "medium", "twin", [P("twin", "hold", holding="tea", face="laughing")], 2.4, at=0.5, picture="32-teashop")
shot(5, "teashop", "group", "omana", [P("omana", "cheer", -0.6, face="happy"), P("muthashi", "cheer", 0.1, 0, -0.1, face="happy"), P("monu", "cheer", 0.68, 0, 0.3, face="happy")], 3.5, at="end", picture="32-teashop", top=0.43)
# 6 Then it can not be our Shashi
shot(6, "junction", "medium", "omana", [P("omana", "laugh", face="laughing")], 2.4)
shot(6, "junction", "group", "omana", [P("omana", "point", 0.5, 0, 0.1, turn=-0.2, face="laughing", eyes=[-0.9, 0]), P("shashi", "idle", -0.45, face="angry", eyes=[0.9, 0], **G)], 3.1, at=0.42, top=0.43)
shot(6, "junction", "close", "shashi", [P("shashi", "idle", face="angry", **G)], 1.85, at="end", top=0.5, size=0.85)
# 7 The garland moves to the new one
garland = False
shot(7, "junction", "wide", "twin", [P("omana", "cheer", -0.8, face="happy"), P("twin", "wave", 0, 0, 0.1, face="happy", **G), P("muthashi", "cheer", 0.78, face="happy"), P("monu", "cheer", 0.4, 0, 0.6, face="happy")], 4.0, top=0.43)
shot(7, "junction", "medium", "twin", [P("twin", "namaste", face="laughing", **G)], 2.4, at=0.5, box="gold")
# 8 And the old one?
shot(8, "junction", "medium", "shashi", [P("shashi", "sad", face="sad")], 2.4, box="sad")
shot(8, "junction", "wide", "shashi", [P("shashi", "sad", 0, 0, -0.4, face="sad")], 5.2, at="end", top=0.5, size=1.1)
# 9 One truth: the twin only flickers
shot(9, "yard", "close", "shashi", [P("shashi", "idle", face="surprised")], 1.85, top=0.5, size=0.85)
shot(9, "yard", "group", "shashi", pair("scold", "idle", ("angry", "surprised")), 3.1, at=0.4, top=0.43)
shot(9, "yard", "wide", "shashi", pair("idle", "wave", ("surprised", "laughing"), shown=[0.45, 99]), 3.1, at="end", top=0.43, falls=(96, T(9, 0.7)), box="surprise", bare=("twin",), props=[puff(0.55, 0, T(9, 0.02), 1.0, 0.3)])
# 10-11 Not enough
shot(10, "yard", "close", "twin", [P("twin", "idle", face="laughing", **G)], 1.75, top=0.5, size=0.85, box="danger")
shot(11, "yard", "close", "muthashi", [P("muthashi", "think", face="serious")], 1.75, top=0.5, size=0.8)
shot(11, "yard", "close", "shashi", [P("shashi", "shocked", face="shocked", eyes=[0, 1])], 1.95, at=0.5, top=0.52, size=1.1)
# 12 All of it, at once: the number runs down to zero
shot(12, "yard", "medium", "shashi", [P("shashi", "sad", face="sad")], 2.4)
shot(12, "yard", "close", "shashi", [P("shashi", "beg", face="sad")], 1.85, at=0.5, top=0.5, size=0.85)
shot(12, "yard", "group", "shashi", pair("beg", "shiver", ("sad", "scared")), 3.1, at="end", top=0.43, size=1.2, box="danger", falls=[(n, T(12, 0.1 + 0.16 * k)) for k, n in enumerate((80, 61, 43, 28, 14, 5, 0))])
# 13 Poof
shot(13, "yard", "wide", "shashi", pair("shocked", "shocked", ("scared", "shocked"), shown=[0, 0.3]), 3.1, top=0.43, bare=("twin",), box="surprise", props=[puff(0.6, 0, "0.1", 1.25, 0.4)])
shot(13, "yard", "medium", "omana", [P("omana", "shocked", face="surprised")], 2.4, at=0.55)
shot(13, "yard", "medium", "shashi", [P("shashi", "cheer", face="happy")], 2.5, at="end", size=1.1, box="gold")
# 14 Aha: it is the lie that ends
shot(14, "yard", "medium", "muthashi", [P("muthashi", "point", face="happy")], 2.3)
shot(14, "yard", "group", "muthashi", [P("muthashi", "idle", -0.42, face="happy"), P("shashi", "idle", 0.42, face="surprised", eyes=[-0.8, 0])], 3.0, at=0.5, top=0.43)
shot(14, "yard", "close", "shashi", [P("shashi", "idle", face="happy")], 1.85, at="end", top=0.5, size=0.9, box="gold")
# 15 But why?
shot(15, "yard", "medium", "omana", [P("omana", "think", face="confused")], 2.4)
# 16 Monu knows
shot(16, "yard", "medium", "monu", [P("monu", "sad", face="sad")], 1.9, top=0.48, size=0.75)
shot(16, "yard", "close", "monu", [P("monu", "shiver", face="scared", eyes=[0.7, 0.3])], 1.45, at=0.45, top=0.5, size=0.7, box="danger")
# 17-18 Everybody at once
shot(17, "yard", "group", "shashi", [P("omana", "shocked", -0.72, face="shocked"), P("shashi", "shocked", 0, 0, 0.1, face="shocked"), P("muthashi", "shocked", 0.72, face="shocked")], 3.6, top=0.43, box="surprise")
shot(18, "yard", "close", "shashi", [P("shashi", "shocked", face="shocked", eyes=[0, -0.8])], 1.75, top=0.5, size=0.85)
shot(18, "yard", "wide", "shashi", [P("omana", "idle", -0.78, face="surprised", eyes=[0.7, -0.7]), P("shashi", "idle", -0.25, 0, -0.2, face="surprised", eyes=[0.4, -0.8]), P("monu", "shiver", 0.1, 0, 0.7, face="scared"), P("muthashi", "think", 0.78, face="serious", eyes=[-0.7, -0.6])], 3.9, at="end", top=0.42)
# 19 The wrong man for this sentence
shot(19, "junction", "medium", "mla", [P("mla", "proud", face="proud")], 2.6, size=0.9)
shot(19, "junction", "close", "mla", [P("mla", "namaste", face="happy")], 1.95, at=0.5, top=0.52, size=0.8)
shot(19, "junction", "medium", "mla", [P("mla", "idle", face="surprised", eyes=[0, 1])], 2.6, at="end", size=0.95, box="danger")
# 20 Two, four, a hundred
M = {"look": "mla", "action": "wave", "face": "happy", "gap": 0.05}
shot(20, "junction", "close", "omana", [P("omana", "shocked", face="shocked")], 1.85, top=0.5, size=0.8)
shot(20, "junction", "group", "mla", [P("mla", "wave", -0.45, face="happy")], 3.1, at=0.26, top=0.43, size=0.8, copies=[{**M, "at": [[0.45, 0, 0]], "from": 0.15}])
shot(20, "junction", "group", "mla", [P("mla", "wave", -0.25, 0, 0.3, face="happy")], 3.7, at=0.53, top=0.43, size=0.8, copies=[{**M, "at": [[0.35, 0, 0.2], [-0.78, 0, -0.3], [0.85, 0, -0.3]], "from": 0.1}])
CROWD = [[x, 0, z] for z, xs in ((-0.5, (-0.95, -0.3, 0.35, 1.0)), (-1.5, (-1.15, -0.5, 0.15, 0.8)), (-2.6, (-1.3, -0.65, 0.0, 0.65, 1.3))) for x in xs]
shot(20, "junction", "wide", "mla", [P("mla", "cheer", 0.0, 0, 0.5, face="happy")], 4.6, at=0.78, view={"from": [0, 2.9, 7.4], "look": [0, 1.45, -0.6], "fov": 34, "push": 0.05}, size=0.9, box="danger", copies=[{**M, "gap": 0.03, "at": CROWD, "from": 0.05}])
# 21 The question, then the call
shot(21, "yard", "close", "monu", [P("monu", "idle", face="scared", eyes=[0.8, 0.2])], 1.5, top=0.5, size=0.7)
shot(21, "well", "wide", None, [], at=0.25, picture="33-well", view={"from": [0, 1.4, 6.0], "look": [0, 1.3, 0], "fov": 34, "push": 0.3})
shot(21, "yard", "medium", "omana", [P("omana", "point", face="surprised")], 2.4, at=0.53, burst={"text": "NEXT", "x": 0.5, "y": 0.76, "from": 0.05})
shot(21, "junction", "group", "shashi", [P("mla", "wave", -0.72, 0, -0.1, face="happy"), P("shashi", "wave", 0.0, 0, 0.1, face="happy"), P("monu", "wave", 0.6, 0, 0.4)], 3.8, at=0.8, top=0.42, burst={"text": "SUBSCRIBE", "x": 0.5, "y": 0.84, "from": 0.05, "wide": True})

lines = story.read(HERE / "story.json")["lines"]
for s in shots:
    s["text"] = lines[s["line"] - 1]["en"]
plan = {"style": "cartoon", "finish": "painted", "voice": "made/35-randu-shashi", "format": "tall", "captions": "box", "tail": 0, "speakers": {"": "ravi"},
        "strong": ["ഫേക്ക്", "പുകയായി!", "കള്ളമാ!", "നൂറായി!"], "shots": shots}


def resolve(part, start, ends):
    """Turns every T(line, seconds) into a second of its shot. The smoke wants it as text."""
    if isinstance(part, tuple) and part and part[0] == "T":
        return round(ends[part[1] - 1] + part[2] - start, 2)
    if isinstance(part, dict):
        done = {k: resolve(v, start, ends) for k, v in part.items()}
        return {**done, "text": str(done["text"])} if part.get("prop") == "puff" else done
    return [resolve(v, start, ends) for v in part] if isinstance(part, list) else part


def write():
    (HERE / "shots.json").write_text(json.dumps(plan, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


write()
starts, voice = story.starts_of(HERE.name)
plan["shots"] = [resolve(s, at, [v["end"] for v in voice["sentences"]]) for s, at in zip(shots, starts)]
write()
ends = starts[1:] + [voice["seconds"]]
print(len(shots), "shots,", voice["seconds"], "s. Lengths:", [(i + 1, round(b - a, 2)) for i, (a, b) in enumerate(zip(starts, ends))])
