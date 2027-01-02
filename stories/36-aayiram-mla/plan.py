"""Writes shots.json of this story. Run from the project folder, after `story.py sound`:
.venv-captions/Scripts/python stories/36-aayiram-mla/plan.py"""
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
shashi = 0  # His number: he stopped lying in episode 3
numbers = True  # until the wish is over, in line 18


def T(line, seconds=0.0):
    """A moment of the recording: so many seconds after the end of a line. Becomes a second of the shot at the end of this file."""
    return ("T", line, seconds)


def P(look, action, x=0.0, y=0.0, z=0.0, **more):
    return {"look": look, "action": action, "at": [x, y, z], **more}


def see(high, metres, x=0.0, top=0.42, fov=34, push=0.04, up=0.0):
    """A camera that shows `metres` of height. The head of somebody `high` metres tall is at `top` of the picture, so that a number fits above it."""
    y = high - (0.5 - top) * metres
    return {"from": [round(x, 3), round(y + up, 3), round(metres / 2 / math.tan(math.radians(fov / 2)), 3)], "look": [round(x, 3), round(y, 3), 0], "fov": fov, "push": push}


def shot(line, place, camera, focus, cast, metres=2.6, at=0, after=None, x=0.0, top=0.42, falls=None, size=1.0, picture=None, bare=(), vanish=None, **more):
    global shashi
    after = -0.1 if at == "end" and after is None else after
    tags = []
    for who in cast:
        name = who["look"]
        if name in bare or not numbers:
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
    if vanish:
        tags = [{**g, "until": vanish} for g in tags]
    tall = max((TALL[c["look"]] for c in cast), default=1.8) if camera in ("group", "wide") else TALL.get(focus, 1.8)
    shots.append({"line": line, **({"at": at} if at else {}), **({"after": after} if after else {}), "camera": camera, **({"focus": focus} if focus else {}),
                  "place": "painted", "picture": picture or f"33-{place}", "time": "morning", "cast": cast, **({"tags": tags} if tags else {}),
                  "view": more.pop("view", None) or see(tall, metres, x, top), **more})


def puff(x, y, second, size=0.5, z=-0.5):
    return {"prop": "puff", "x": x, "y": y, "z": z, "text": second, "size": size}


G = {"onHead": "garlandWide"}


M = {"look": "mla", "gap": 0.02, "from": -3}


def mlas(at, action="wave", face="happy", **more):
    """More of the same MLA. Only the real one has a number."""
    return [{**M, "action": action, "face": face, "at": at, **more}]


ROWS = [[x, 0, z] for z, xs in ((-0.5, (-0.95, -0.3, 0.35, 1.0)), (-1.5, (-1.15, -0.5, 0.15, 0.8)), (-2.6, (-1.3, -0.65, 0.0, 0.65, 1.3))) for x in xs]
CROWD = {"from": [0, 2.9, 7.4], "look": [0, 1.45, -0.6], "fov": 34, "push": 0.06}
ROAD, IN, WELL = {"picture": "36-road"}, {"picture": "36-wellinside"}, {"picture": "33-well"}
TREE = {"prop": "branch", "x": 0, "y": 1.8, "z": -0.05}


def bush(**more):
    return {"prop": "eyesInBush", "x": 0.42, "z": -0.1, "size": 1.15, "text": "-1", **more}


# 1 Hook: where episode 3 stopped
shot(1, "junction", "wide", "mla", [P("mla", "cheer", 0, 0, 0.5, face="happy")], 4.6, view=CROWD, size=0.9, box="danger", copies=mlas(ROWS))
shot(1, "junction", "close", "omana", [P("omana", "shocked", face="shocked")], 1.85, at=0.48, top=0.5, size=0.8)
# 2 Promises
shot(2, "junction", "medium", "mla", [P("mla", "proud", face="proud")], 2.6, size=0.9)
shot(2, "road", "medium", "mla", [P("mla", "point", face="happy")], 2.7, at=0.29, size=0.9, **ROAD)
shot(2, "teashop", "wide", "mla", [P("mla", "wave", 0, 0, 0.4, face="happy")], 3.9, at=0.58, top=0.42, size=0.85, picture="32-teashop", copies=mlas([[-0.75, 0, -0.1], [0.75, 0, -0.1], [-0.4, 0, -0.9], [0.45, 0, -0.9]]))
# 3 And it is true: everywhere
shot(3, "junction", "close", "omana", [P("omana", "headache", face="scared")], 1.95, top=0.52, size=0.8)
shot(3, "junction", "wide", "mla", [P("mla", "wave", 0, 1.5, 0, seat=True, face="happy")], 5.0, at=0.36, view=see(2.9, 5.0, 0, 0.42), size=0.9, props=[TREE], copies=mlas([[-0.85, 0, 0.1], [0.8, 0, 0.1]]))
shot(3, "yard", "group", "omana", [P("omana", "shocked", 0, 0, 0.5, face="shocked")], 3.5, at=0.68, top=0.43, box="surprise", copies=mlas([[-0.72, 0, -0.1], [0.72, 0, -0.1], [-0.35, 0, -0.9], [0.4, 0, -0.9]]))
# 4 Muthashi asks
shot(4, "yard", "medium", "muthashi", [P("muthashi", "think", face="serious")], 2.2)
shot(4, "yard", "group", "muthashi", [P("muthashi", "idle", -0.42, face="serious", eyes=[0.8, -0.6]), P("monu", "shiver", 0.42, 0, 0.2, face="scared", eyes=[-0.7, 0.6])], 2.9, at=0.5, top=0.43)
# 5 The wish
shot(5, "yard", "close", "monu", [P("monu", "sad", face="sad")], 1.5, top=0.5, size=0.7)
shot(5, "yard", "full", "monu", [P("monu", "point", 0, 0, 0.3, face="scared", eyes=[0, 0.8])], 2.6, at=0.2, view=see(0.92, 2.6, 0, 0.62), bare=("monu",),
     props=[{"prop": "tiger", "x": -0.52, "y": 1.1, "z": -0.2, "size": 0.42, "text": "pet"}, {"prop": "plane", "x": 0.5, "y": 1.15, "z": -0.2, "size": 0.32}])
shot(5, "well", "medium", "monu", [P("monu", "hold", 0.45, holding="coin", face="happy")], 2.2, at=0.42, x=0.1, top=0.5, size=0.75, **WELL)
shot(5, "well", "wide", None, [], at=0.64, view={"from": [0, 1.4, 6.0], "look": [0, 1.3, 0], "fov": 34, "push": 0.35}, **WELL)
shot(5, "yard", "medium", "monu", [P("monu", "proud", face="angry")], 1.8, at=0.83, top=0.48, size=0.75, box="gold")
# 6-7 Only Shashi goes with him
shot(6, "yard", "medium", "shashi", [P("shashi", "idle", face="sad", eyes=[0.5, -0.7])], 2.4)
shot(6, "yard", "group", "shashi", [P("shashi", "proud", -0.35, face="happy", eyes=[0.7, -0.7]), P("monu", "cheer", 0.42, 0, 0.2, face="happy")], 2.9, at=0.52, top=0.43)
shot(7, "junction", "group", "omana", [P("omana", "shoutUp", 0, 0, 0.6, face="angry")], 3.5, top=0.43, copies=mlas([[-0.75, 0, -0.1], [0.75, 0, -0.1], [-0.35, 0, -0.9], [0.4, 0, -0.9]]))
shot(7, "junction", "wide", "shashi", [P("shashi", "walk", -0.5, 0, 0, turn=1.2, to=[0.35, 0, 0], moveAt=0, moveFor=1.5), P("monu", "walk", 0.0, 0, 0.3, turn=1.2, to=[0.85, 0, 0.3], moveAt=0, moveFor=1.5)], 3.6, at=0.5, top=0.42)
# 8 The well
shot(8, "well", "group", "shashi", [P("shashi", "idle", 0.62, 0, -0.1, face="surprised", eyes=[-0.8, -0.3]), P("monu", "point", 0.1, 0, 0.3, face="happy", eyes=[-0.8, -0.2])], 3.2, x=0.15, top=0.42, **WELL)
shot(8, "well", "close", "monu", [P("monu", "shocked", face="shocked")], 1.5, at=0.55, top=0.5, size=0.7, box="surprise", **WELL)
shot(8, "in", "wide", "monu", [P("monu", "shocked", 0, 3.6, 0, face="shocked", to=[0, 0, 0], moveAt=0, moveFor=0.75)], 4.0, at=0.8, view=see(1.9, 4.0, 0, 0.5), size=0.9, box="danger", **IN)
# 9 Help!
shot(9, "well", "close", "shashi", [P("shashi", "shocked", face="shocked")], 1.85, top=0.5, size=0.9, box="danger", **WELL)
shot(9, "junction", "medium", "shashi", [P("shashi", "shoutUp", face="scared")], 2.4, at=0.55)
# 10 Nobody looks up
shot(10, "junction", "medium", "omana", [P("omana", "laugh", face="laughing")], 2.4)
shot(10, "junction", "group", "omana", [P("omana", "pointLaugh", 0, 0, 0.2, face="laughing"), P("twin", "wave", 0.8, 0, -0.5, face="happy")], 3.6, at=0.3, top=0.5, bare=("omana", "twin"),
     props=[{"prop": "tiger", "x": -0.72, "z": -0.3, "size": 0.8, "text": "pet"}, {"prop": "plane", "x": -0.55, "y": 2.0, "z": -0.6, "size": 0.35}])
shot(10, "junction", "group", "omana", [P("shashi", "beg", -0.45, face="scared", eyes=[0.9, 0]), P("omana", "pointLaugh", 0.5, 0, 0.1, face="laughing")], 3.1, at=0.68, top=0.43, size=1.1)
# 11-12 The truth
shot(11, "junction", "close", "shashi", [P("shashi", "beg", face="sad")], 1.85, top=0.5, size=0.95)
shot(11, "junction", "group", "shashi", [P("shashi", "beg", 0, 0, 0.6, face="scared")], 3.5, at=0.45, top=0.43, size=1.1, copies=mlas([[-0.75, 0, -0.1], [0.75, 0, -0.1], [-0.35, 0, -0.9], [0.4, 0, -0.9]], "laugh", "laughing"))
shot(12, "junction", "medium", "shashi", [P("shashi", "sad", face="sad")], 2.4, size=1.1, box="sad")
shot(12, "junction", "wide", "shashi", [P("shashi", "sad", 0, 0, -0.4, face="sad")], 5.2, at=0.6, top=0.5, size=1.2)
# 13 Down there
shot(13, "in", "wide", "monu", [P("monu", "shiver", face="scared", eyes=[0, 0.9])], 3.6, top=0.62, size=0.9, **IN)
shot(13, "in", "close", "monu", [P("monu", "sad", face="sad")], 1.5, at=0.5, top=0.5, size=0.7, **IN)
# 14 He goes back alone
shot(14, "well", "medium", "shashi", [P("shashi", "shiver", 0.3, face="scared", eyes=[-0.6, -0.8])], 2.4, x=0.15, **WELL)
shot(14, "well", "close", "shashi", [P("shashi", "proud", face="angry")], 1.85, at=0.55, top=0.5, size=0.9, box="gold", **WELL)
# 15 Look above his head
shot(15, "junction", "medium", "muthashi", [P("muthashi", "point", face="shocked")], 2.3)
shot(15, "well", "close", "shashi", [P("shashi", "idle", face="sad", eyes=[-0.5, -0.5])], 2.0, at=0.42, top=0.56, size=1.5, box="gold", **WELL)
shot(15, "junction", "group", "omana", [P("omana", "shocked", -0.35, 0, 0.3, face="shocked")], 3.3, at=0.68, top=0.43, copies=mlas([[0.5, 0, 0], [-0.8, 0, -0.5], [0.1, 0, -0.8]], "shocked", "shocked"))
# 16 Everybody pulls
shot(16, "well", "wide", "mla", [P("mla", "carry", 0.35, 0, 0.1, turn=-1.35, face="angry")], 4.2, top=0.4, x=0.25, size=0.85, box="speed", props=[{"prop": "rope", "x": 1.35, "y": 1.13, "z": 0.33, "text": "across"}], copies=mlas([[1.0, 0, 0.1], [-0.3, 0, 0.1]], "carry", "angry", turn=-1.35), **WELL)
shot(16, "in", "wide", "shashi", [P("shashi", "hold", -0.28, 0.2, 0, face="happy", to=[-0.28, 1.6, 0], moveAt=0, moveFor=2.2), P("monu", "cheer", 0.32, 0.5, 0.2, face="happy", to=[0.32, 1.9, 0.2], moveAt=0, moveFor=2.2)], 4.4, at=0.48, view=see(2.6, 4.4, 0, 0.45), props=[{"prop": "rope", "x": 0.02, "y": 2.6, "z": 0.0}], **IN)
# 17 The coin
shot(17, "well", "medium", "monu", [P("monu", "hold", 0.2, holding="coin", face="laughing")], 1.8, x=0.1, top=0.48, size=0.75, box="gold", **WELL)
shot(17, "well", "group", "shashi", [P("omana", "cheer", -0.62, face="happy"), P("shashi", "cheer", 0.08, 0, -0.1, face="happy"), P("monu", "cheer", 0.66, 0, 0.3, face="happy")], 3.5, at=0.52, top=0.43, **WELL)
# 18 Poof: one MLA, and no more numbers
shot(18, "junction", "wide", "mla", [P("mla", "shocked", 0, 0, 0.5, face="shocked")], 4.6, view=CROWD, size=0.9, box="surprise", copies=mlas(ROWS, "shocked", "shocked"), props=[puff(-0.8, 0, "0.15", 1.7, 0.2), puff(0.8, 0, "0.15", 1.7, 0.2), puff(0, 0.3, "0.3", 2.2, 0.9)])
shot(18, "junction", "medium", "mla", [P("mla", "idle", face="surprised", eyes=[0.9, 0])], 2.6, at=0.24, size=0.9, props=[puff(-0.5, 0, "-0.1", 0.8, -0.6), puff(0.5, 0, "-0.1", 0.8, -0.6)])
shot(18, "junction", "group", "shashi", [P("omana", "idle", -0.72, face="surprised", eyes=[0, 0.9]), P("shashi", "idle", 0, 0, 0.1, face="surprised", eyes=[0, 0.9]), P("monu", "point", 0.62, 0, 0.4, face="happy", eyes=[0, 0.9])], 3.6, at=0.6, top=0.43, vanish=T(18, -0.35), box="gold")
numbers = False
# 19 What the story says
shot(19, "yard", "medium", "muthashi", [P("muthashi", "idle", face="happy")], 2.2)
shot(19, "yard", "group", "muthashi", [P("muthashi", "namaste", -0.62, face="happy"), P("shashi", "idle", 0.05, face="happy"), P("monu", "cheer", 0.62, 0, 0.3, face="happy")], 3.4, at=0.5, top=0.4)
# 20-21 And the road
shot(20, "road", "medium", "omana", [P("omana", "hold", holding="spade", face="happy")], 2.5, top=0.36, **ROAD)
shot(20, "road", "group", "omana", [P("omana", "hold", -0.45, holding="spade", face="happy", eyes=[0.9, 0]), P("mla", "shocked", 0.5, face="scared", eyes=[-0.9, 0])], 3.2, at=0.5, top=0.38, **ROAD)
shot(21, "road", "medium", "mla", [P("mla", "whisper", face="scared", eyes=[0.9, 0])], 2.5, top=0.36, **ROAD)
shot(21, "road", "close", "mla", [P("mla", "namaste", face="happy")], 1.9, at=0.42, top=0.44, **ROAD)
shot(21, "road", "group", "mla", [P("omana", "scold", -0.5, face="angry", eyes=[0.9, 0]), P("mla", "hold", 0.45, holding="spade", face="sad")], 3.2, at="end", after=-0.4, top=0.38, **ROAD)
# 22-23 One compliment is enough
shot(22, "yard", "medium", "monu", [P("monu", "cheer", face="happy")], 1.8, top=0.46)
shot(22, "yard", "group", "shashi", [P("shashi", "idle", -0.32, face="happy", eyes=[0.6, -0.6]), P("monu", "cheer", 0.45, 0, 0.2, face="happy")], 2.9, at=0.5, top=0.4)
shot(23, "junction", "medium", "shashi", [P("shashi", "proud", face="proud")], 2.5, top=0.36)
shot(23, "junction", "close", "shashi", [P("shashi", "mustache", face="laughing")], 1.85, at=0.42, top=0.44, box="gold")
shot(23, "junction", "wide", "shashi", [P("shashi", "mustache", -0.4, 0, 0.1, face="proud")], 2.9, at="end", after=-0.4, top=0.38, x=0.05, box="danger", props=[bush(x=0.5, z=-0.6, size=0.95)])
# 24-25 As in episode 2
shot(24, "junction", "close", "omana", [P("omana", "whisper", face="scared", eyes=[0.9, 0])], 1.85, top=0.44)
shot(24, "junction", "close", "shashi", [P("shashi", "idle", face="scared", eyes=[0.9, 0])], 1.85, at=0.6, top=0.44)
shot(25, "junction", "medium", "shashi", [P("shashi", "shocked", face="shocked")], 2.3, top=0.38, box="surprise")
shot(25, "junction", "wide", "shashi", [P("shashi", "run", -0.6, 0, 0.2, turn=1.2, face="scared", to=[1.1, 0, 0.2], moveAt=0, moveFor=1.7)], 3.6, at=0.5, top=0.4, box="speed", props=[bush(x=-0.7, z=-0.9)])
# 26 Only a cat
shot(26, "junction", "close", None, [], view={"from": [0.0, 0.55, 2.6], "look": [0.0, 0.42, 0], "fov": 34, "push": 0.2}, props=[bush(x=0, z=-1.3, size=1.2, text="99"), {"prop": "cat", "x": 0, "z": 0.1, "size": 1.25}])
shot(26, "junction", "wide", "shashi", [P("shashi", "shiver", 0, 1.5, 0, seat=True, face="scared", eyes=[0.3, -0.9])], 5.0, at=0.3, view=see(2.85, 5.0, 0, 0.4), props=[TREE, {"prop": "cat", "x": 0.35, "z": 0.2, "size": 1.3}])
shot(26, "yard", "group", "shashi", [P("omana", "laugh", -0.75, face="laughing"), P("shashi", "headache", 0, 0, 0.1, face="happy"), P("muthashi", "laugh", 0.75, face="laughing")], 3.6, at=0.55, top=0.4)
shot(26, "yard", "wide", "shashi", [P("omana", "wave", -0.8, face="happy"), P("shashi", "wave", 0, 0, 0.1, face="happy"), P("monu", "wave", 0.62, 0, 0.4, face="happy")], 3.8, at=0.78, top=0.4, props=[{"prop": "cat", "x": -0.45, "z": 0.7}], burst={"text": "SUBSCRIBE", "x": 0.5, "y": 0.84, "from": 0.05, "wide": True})

lines = story.read(HERE / "story.json")["lines"]
for s in shots:
    s["text"] = lines[s["line"] - 1]["en"]
plan = {"style": "cartoon", "finish": "painted", "voice": "made/36-aayiram-mla", "format": "tall", "captions": "box", "tail": 0, "speakers": {"": "ravi"},
        "strong": ["സത്യമാകണേ", "പൂജ്യം!", "ഒന്നായി!", "പൂച്ചയായിരുന്നു!"], "shots": shots}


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
