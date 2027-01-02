"""Writes shots.json of this story. Run from the project folder, after `story.py sound`:
.venv-captions/Scripts/python stories/34-kallam-sathyam/plan.py"""
import json
import math
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, "scripts")
import story  # noqa: E402

TALL = {"shashi": 1.83, "omana": 1.76, "monu": 0.92, "muthashi": 1.62, "twin": 1.83}
OTHERS = {"omana": 3, "muthashi": 1, "monu": 2, "twin": 1}
shots = []
shashi = 100  # His number. It falls when a truth comes out: 99 tiger, 98 tea money, 97 plane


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
            shashi, when = falls
            tags += [{**tag, "until": when}, {**tag, "text": str(shashi), "from": when, "size": round(size * 1.15, 2)}]
        else:
            tags.append(tag)
    tall = max((TALL[c["look"]] for c in cast), default=1.8) if camera in ("group", "wide") else TALL.get(focus, 1.8)
    shots.append({"line": line, **({"at": at} if at else {}), **({"after": after} if after else {}), "camera": camera, **({"focus": focus} if focus else {}),
                  "place": "painted", "picture": picture or f"33-{place}", "time": "morning", "cast": cast, **({"tags": tags} if tags else {}),
                  "view": more.pop("view", None) or see(tall, metres, x, top), **more})


def puff(x, y, second, size=0.5, z=-0.5):
    return {"prop": "puff", "x": x, "y": y, "z": z, "text": second, "size": size}


G = {"onHead": "garlandWide"}


def tiger(x, mood="roar", z=-0.2, **more):
    return {"prop": "tiger", "x": x, "z": z, "text": mood, **more}


def bush(**more):
    return {"prop": "eyesInBush", "x": 0.42, "z": -0.1, "size": 1.15, "text": "-1", **more}


def flying(y, **more):
    """The plane with Shashi in it"""
    return {"props": [{"prop": "plane", "x": 0, "y": y}], **more}


TREE = {"prop": "branch", "x": 0, "y": 1.8, "z": -0.05}


def up(action, face, **more):
    """Shashi on the branch"""
    return P("shashi", action, 0, 1.5, 0, seat=True, face=face, **G, **more)


def pilot(action, face, **more):
    """Shashi in the plane"""
    return P("shashi", action, 0, 0.31, 0, seat=True, face=face, **G, **more)


# 1 Hook: the growl that ended episode 1
shot(1, "junction", "wide", "omana", [P("omana", "whisper", -0.62, 0, 0.2, face="scared", eyes=[0.9, 0]), P("shashi", "proud", 0.12, 0, 0.1, face="happy", **G)], 3.6, x=0.1, top=0.42, size=0.9, box="danger", props=[bush(x=0.75, z=-0.3)])
shot(1, "junction", "close", "omana", [P("omana", "whisper", face="scared", eyes=[0.9, 0])], 1.85, at=0.55, top=0.5, size=0.8)
# 2 A cat? The bush does not agree.
shot(2, "junction", "medium", "shashi", [P("shashi", "mustache", -0.4, 0, 0.1, face="proud", **G)], 2.75, x=0.05, top=0.42, size=0.9, props=[bush()])
shot(2, "junction", "close", None, [], at="end", after=-0.05, view={"from": [0.0, 0.8, 4.2], "look": [0.0, 0.85, 0], "fov": 34, "push": 0.35}, box="danger", props=[bush(x=0, size=1.1)])
# 3 It is a tiger
shot(3, "junction", "close", "omana", [P("omana", "shocked", face="shocked", eyes=[0.9, 0])], 1.85, top=0.5, size=0.8, box="surprise")
shot(3, "junction", "full", "shashi", [P("shashi", "idle", -0.45, 0, 0.1, face="calm", **G)], 3.1, at=0.7, top=0.42, x=0.02, size=0.9, box="danger", props=[bush(x=0.5, z=-0.9), tiger(0.4, z=0.1)])
# 4 Run!
shot(4, "junction", "close", "shashi", [P("shashi", "shocked", face="shocked", eyes=[0.9, 0], **G)], 1.85, top=0.5, size=0.85, box="surprise")
shot(4, "junction", "wide", "shashi", [P("shashi", "run", -0.35, 0, 0.2, turn=1.2, face="scared", to=[0.45, 0, 0.2], moveAt=0, moveFor=2.4, **G)], 3.6, at=0.4, top=0.42, box="speed", props=[tiger(-1.7, "run", turn=1.3, to=[-0.6, 0, -0.2], moveAt=0, moveFor=2.4, ease=True)])
# 5 Up a tree. The tiger has time.
shot(5, "junction", "medium", "shashi", [P("shashi", "run", turn=0.5, face="scared", **G)], 2.5, box="speed")
shot(5, "junction", "wide", "shashi", [up("shiver", "scared", eyes=[0.3, -0.9])], 5.0, at=0.5, view=see(2.85, 5.0, 0, 0.42), props=[TREE, tiger(0.35, "sit", z=0)])
shot(5, "junction", "close", None, [], at="end", after=0.3, view={"from": [0.0, 1.0, 3.4], "look": [0.0, 0.95, 0], "fov": 34, "push": 0.25}, props=[tiger(0, "sit", z=0)])
# 6 The truth comes out: poof, the tiger is gone, and the number falls
shot(6, "junction", "medium", "shashi", [up("beg", "scared", eyes=[0, -0.5])], 2.3, view=see(2.85, 2.3, 0, 0.47), size=0.9, props=[TREE])
shot(6, "junction", "wide", "shashi", [up("shiver", "scared", eyes=[0.3, -0.9])], 5.0, at=0.6, view=see(2.85, 5.0, 0, 0.42), falls=(99, T(6, 0.7)), size=1.15,
     props=[TREE, tiger(0.35, "sit", z=0, gone=T(6, 0.25)), puff(0.35, 0, T(6, 0.1), 1.1, 0.3)])
# 7 Monu has seen both
shot(7, "junction", "medium", "monu", [P("monu", "point", turn=-0.2, face="surprised", eyes=[-0.6, 0.9])], 1.7, top=0.48, size=0.75)
shot(7, "junction", "medium", "shashi", [up("think", "surprised", eyes=[0, 1])], 2.3, at=0.5, view=see(2.85, 2.3, 0, 0.47), props=[TREE])
# 8-9 The tea is paid after all
shot(8, "junction", "medium", "shashi", [up("shocked", "shocked", eyes=[0.9, 0.7])], 2.7, view=see(2.85, 2.7, 0.1, 0.45),
     props=[TREE] + [{"prop": "note", "x": 0.25, "y": 2.0, "z": 0.3, "size": 1.3, "shown": 0.25 * k, "moveAt": 0.25 * k, "moveFor": 1.5, "to": [1.2, 2.9 + 0.2 * k, 0.3]} for k in range(5)])
shot(9, "teashop", "medium", "muthashi", [P("muthashi", "hold", holding="money", face="happy")], 2.4, picture="32-teashop")
shot(9, "junction", "close", "shashi", [up("shiver", "sad", eyes=[0, 1])], 2.0, at="end", after=-0.25, view=see(2.85, 2.0, 0, 0.5), size=0.85, falls=(98, T(9, 0.2)), props=[TREE])
# Poof: a plane under the tree
shot(9, "junction", "wide", "shashi", [up("shocked", "surprised", eyes=[0, -0.9])], 5.0, at="end", after=0.7, view=see(2.85, 5.0, 0, 0.42), box="surprise",
     props=[TREE, {"prop": "plane", "x": 0, "z": 0.3, "text": "off", "shown": T(9, 1.15)}, puff(0, 0, T(9, 1.0), 1.4, 0.7)])
# 10-11 He has to show it now
shot(10, "junction", "medium", "omana", [P("omana", "call", face="surprised")], 2.5)
shot(10, "junction", "wide", "omana", [P("omana", "point", 0.72, 0, 0.5, turn=-0.3, face="laughing", eyes=[-0.9, 0])], 3.5, at=0.5, top=0.42, props=[{"prop": "plane", "x": -0.3, "z": -0.4, "text": "off"}], x=0.05)
shot(11, "junction", "medium", "shashi", [pilot("mustache", "proud")], 2.7, view=see(1.72, 2.7, 0, 0.44), box="gold", **flying(0))
# 12 Up
shot(12, "junction", "wide", "shashi", [pilot("cheer", "happy", to=[0, 1.1, 0], moveAt=0.1, moveFor=1.3)], 4.0, view=see(2.4, 4.0, 0, 0.45), box="speed",
     props=[{"prop": "plane", "x": 0, "to": [0, 0.79, 0], "moveAt": 0.1, "moveFor": 1.3, "ease": True}])
shot(12, "sky", "wide", "shashi", [pilot("shocked", "scared", to=[0, 0.85, 0], moveAt=0, moveFor=2.6)], 4.4, at=0.48, picture="34-sky", ground=False, view=see(2.1, 4.4, 0, 0.5),
     props=[{"prop": "plane", "x": 0, "to": [0, 0.54, 0], "moveAt": 0, "moveFor": 2.6, "ease": True}])
shot(12, "sky", "close", "shashi", [pilot("shiver", "scared", eyes=[0, -0.9])], 1.9, at="end", after=0.1, picture="34-sky", ground=False, view=see(1.72, 1.9, 0, 0.5), size=0.85, **flying(0))
# 13 The second truth: poof, no plane
shot(13, "sky", "medium", "shashi", [pilot("headache", "shocked", eyes=[0, -0.9])], 2.3, picture="34-sky", ground=False, view=see(1.72, 2.3, 0, 0.47), box="danger", size=0.9, **flying(0))
shot(13, "sky", "wide", "shashi", [pilot("beg", "scared", to=[0, -4.5, 0], moveAt=T(13, 0.65), moveFor=0.45)], 4.2, at=0.5, picture="34-sky", ground=False, view=see(1.72, 4.2, 0, 0.45), falls=(97, T(13, 0.4)), size=1.15,
     props=[{"prop": "plane", "x": 0, "y": 0, "gone": T(13, 0.25)}, puff(0, 0, T(13, 0.1), 1.6, 0.6)])
shot(13, "yard", "full", "shashi", [P("shashi", "headache", 0, -0.42, 0, seat=True, face="scared", hit=0.05, **G)], 3.0, at="end", after=0.95, view=see(1.4, 3.0, 0, 0.45), props=[puff(-0.6, -0.1, "0", 0.6, -0.2), puff(0.6, -0.1, "0", 0.6, -0.2)])
# 14-15 Aha: the lies come true. Monu counts them.
shot(14, "yard", "medium", "monu", [P("monu", "cheer", face="happy")], 1.9, top=0.5, size=0.8, box="gold")
shot(14, "yard", "full", "monu", [P("monu", "point", 0, 0, 0.3, face="happy", eyes=[0, 0.8])], 2.6, at=0.32, view=see(0.92, 2.6, 0, 0.62), size=0.8, bare=("monu",),
     props=[tiger(-0.52, "pet", y=1.1, z=-0.2, size=0.42, shown=0.1), {"prop": "note", "x": 0, "y": 1.45, "z": 0, "size": 2.2, "shown": 0.7}, {"prop": "plane", "x": 0.52, "y": 1.15, "z": -0.2, "size": 0.32, "shown": 1.45}])
shot(15, "yard", "close", "monu", [P("monu", "shocked", face="surprised")], 1.5, top=0.5, size=0.7)
shot(15, "yard", "close", "shashi", [P("shashi", "idle", face="shocked", **G)], 1.85, at=0.5, top=0.5, size=0.85, box="danger")
shot(15, "yard", "group", "omana", [P("omana", "shocked", -0.78), P("shashi", "shocked", 0, 0, 0.1, **G), P("muthashi", "think", 0.78)], 3.8, at="end", top=0.44)
# 16-17 The biggest lie
shot(16, "yard", "close", "muthashi", [P("muthashi", "think", face="serious")], 1.75, top=0.5, size=0.8)
shot(17, "yard", "medium", "shashi", [P("shashi", "sad", face="sad", **G)], 2.5)
shot(17, "yard", "close", "shashi", [P("shashi", "idle", face="scared", eyes=[0.8, 0.2], **G)], 1.85, at=0.5, top=0.5, size=0.85)
# 18 Silence, then knock, knock: an empty door
shot(18, "yard", "medium", "omana", [P("omana", "think", face="surprised")], 2.4)
shot(18, "door", "wide", None, [], at="end", after=0.3, picture="34-door", box="danger", view={"from": [0, 1.4, 6.0], "look": [0, 1.5, 0], "fov": 34, "push": 0.35})
shot(18, "yard", "group", "shashi", [P("omana", "shiver", -0.7, face="scared"), P("shashi", "shiver", 0.05, 0, 0.1, face="scared", **G), P("monu", "shocked", 0.68, 0, 0.3, face="scared")], 3.6, at="end", after=1.5, top=0.43)
# 19 The twin
shot(19, "door", "full", "twin", [P("twin", "wave", face="happy")], 3.0, picture="34-door", top=0.44)
shot(19, "door", "close", "twin", [P("twin", "idle", face="laughing")], 1.75, at="end", picture="34-door", top=0.5, size=0.85, box="danger")
# 20 Two questions, then the call
shot(20, "door", "group", "shashi", [P("shashi", "shocked", -0.45, eyes=[0.9, 0], **G), P("twin", "namaste", 0.45, face="happy", eyes=[-0.8, 0])], 3.1, picture="34-door", top=0.44)
shot(20, "yard", "group", "omana", [P("omana", "think", -0.5, face="scared"), P("monu", "shocked", 0.45, 0, 0.3)], 3.2, at=0.3, top=0.43)
shot(20, "door", "medium", "shashi", [P("shashi", "headache", face="scared", **G)], 2.5, at=0.54, picture="34-door", burst={"text": "NEXT", "x": 0.5, "y": 0.76, "from": 0.05})
shot(20, "yard", "group", "shashi", [P("omana", "wave", -0.75), P("shashi", "beg", 0, 0, 0.1, face="scared", **G), P("monu", "wave", 0.65, 0, 0.4)], 3.8, at=0.8, top=0.42, burst={"text": "SUBSCRIBE", "x": 0.5, "y": 0.84, "from": 0.05, "wide": True})

lines = story.read(HERE / "story.json")["lines"]
for s in shots:
    s["text"] = lines[s["line"] - 1]["en"]
plan = {"style": "cartoon", "finish": "painted", "voice": "made/34-kallam-sathyam", "format": "tall", "captions": "box", "tail": 0, "speakers": {"": "ravi"},
        "strong": ["പുലിയാ!", "പേടിയാ!", "സത്യമാകുന്നു!", "സഹോദരനാണെന്ന്!"], "shots": shots}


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
