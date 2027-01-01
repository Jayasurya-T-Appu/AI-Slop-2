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
# Shashi's number, and the line at whose end it changes
SHASHI, CHANGE = 100, {6: 99, 11: 98, 15: 97}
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
        angry = True
        number = shashi if name == "shashi" else OTHERS[name]
        color = "zero" if angry else "gold" if name == "shashi" and number >= 100 else "plain"
        # The number hangs above the head of somebody standing: lower for somebody who sits
        low = {"y": -0.42} if who.get("seat") else {}
        tag = {"text": str(number), "over": name, **low, "from": -1, "color": color, "size": size}
        if name == "shashi" and (falls or (line in CHANGE and last and at != "end")):
            new = falls or CHANGE[line]
            later = {"text": str(new), "over": name, **low, "color": "zero" if angry else "gold", "size": round(size * 1.15, 2)}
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


G = {"onHead": "garlandWide"}


def tiger(x, mood="roar", z=-0.2, **more):
    return {"prop": "tiger", "x": x, "z": z, "text": mood, **more}


def bush(**more):
    return {"prop": "eyesInBush", "x": 0.42, "z": -0.1, "size": 1.15, "text": "-1", **more}


def flying(y, **more):
    """The plane with Shashi in it"""
    return {"props": [{"prop": "plane", "x": 0, "y": y}], **more}


# 1 Hook: exactly where episode 1 stopped
shot(1, "junction", "medium", "shashi", [P("shashi", "shiver", -0.4, 0, 0.1, face="scared", eyes=[0.9, -0.2], **G)], 2.75, x=0.05, top=0.42, size=0.9, box="danger", props=[bush()])
shot(1, "junction", "close", "omana", [P("omana", "whisper", face="scared")], 1.85, at=0.5, top=0.5, size=0.8)
# 2 A cat? The tiger comes out.
shot(2, "junction", "medium", "shashi", [P("shashi", "mustache", -0.4, 0, 0.1, face="proud", **G)], 2.75, x=0.05, top=0.42, size=0.9, props=[bush()])
shot(2, "junction", "full", "shashi", [P("shashi", "idle", -0.45, 0, 0.1, face="calm", **G)], 3.1, at="end", top=0.42, x=0.02, size=0.9, box="danger", props=[bush(x=0.5, z=-0.9), tiger(0.4, z=0.1)])
# 3 Run!
shot(3, "junction", "close", "shashi", [P("shashi", "shocked", face="shocked", eyes=[0.9, 0], **G)], 1.85, top=0.5, size=0.85, box="surprise")
shot(3, "junction", "wide", "shashi", [P("shashi", "run", -0.2, 0, 0.2, turn=1.2, to=[0.42, 0, 0.2], moveAt=0, moveFor=1.3, **G)], 3.6, at=0.5, top=0.42, box="speed", props=[tiger(-1.5, "run", turn=1.3, to=[-0.62, 0, -0.2], moveAt=0, moveFor=1.3, ease=True)])
# 4 The man who caught a tiger
shot(4, "junction", "medium", "shashi", [P("shashi", "proud", face="happy", **G)], 2.5)
shot(4, "junction", "wide", "shashi", [P("shashi", "shiver", 0, 1.5, 0, seat=True, face="scared", eyes=[0.3, -0.9], **G)], 4.2, at=0.5, view=see(2.85, 4.2, 0, 0.42), props=[{"prop": "branch", "x": 0, "y": 1.8, "z": -0.05}, tiger(0.35, "sit", z=0)])
# 5-6 The tea is paid after all
shot(5, "junction", "medium", "shashi", [P("shashi", "shocked", 0, 1.5, 0, seat=True, face="shocked", eyes=[0.9, 0.7], **G)], 2.7, view=see(2.85, 2.7, 0.1, 0.45),
     props=[{"prop": "branch", "x": 0, "y": 1.8, "z": -0.05}] + [{"prop": "note", "x": 0.25, "y": 2.0, "z": 0.3, "size": 1.3, "shown": 0.25 * k, "moveAt": 0.25 * k, "moveFor": 1.3, "to": [1.2, 2.9 + 0.2 * k, 0.3]} for k in range(4)])
shot(6, "teashop", "medium", "muthashi", [P("muthashi", "hold", holding="money", face="happy")], 2.4, picture="32-teashop")
shot(6, "junction", "close", "shashi", [P("shashi", "shiver", 0, 1.5, 0, seat=True, face="scared", eyes=[0, 1], **G)], 2.0, at="end", view=see(2.85, 2.0, 0, 0.5), size=0.85, falls=99, props=[{"prop": "branch", "x": 0, "y": 1.8, "z": -0.05}])
# 7 The question of the episode
shot(7, "junction", "medium", "monu", [P("monu", "point", turn=-0.2, face="surprised", eyes=[-0.6, 0.9])], 1.7, top=0.48, size=0.75)
shot(7, "junction", "close", "monu", [P("monu", "think", face="confused", eyes=[0.5, 0.8])], 1.5, at=0.55, top=0.5, size=0.7)
# 8-9 The plane
shot(8, "yard", "medium", "omana", [P("omana", "call", face="surprised")], 2.5)
shot(8, "yard", "wide", "omana", [P("omana", "point", 0.72, 0, 0.5, turn=-0.3, face="surprised", eyes=[-0.9, 0])], 3.5, at=0.45, top=0.42, props=[{"prop": "plane", "x": -0.3, "z": -0.4, "text": "off"}], x=0.05)
shot(9, "yard", "medium", "shashi", [P("shashi", "beg", 0, 0.31, 0, seat=True, face="scared", **G)], 2.7, view=see(1.72, 2.7, 0, 0.44), **flying(0))
# 10-11 Up
shot(10, "yard", "wide", "shashi", [P("shashi", "shocked", 0, 0.31, 0, seat=True, to=[0, 1.1, 0], moveAt=0.1, moveFor=1.3, face="shocked", **G)], 4.0, view=see(2.4, 4.0, 0, 0.45),
     props=[{"prop": "plane", "x": 0, "to": [0, 0.79, 0], "moveAt": 0.1, "moveFor": 1.3, "ease": True}, tiger(0.75, "sit", z=0.5, size=0.8)])
shot(10, "sky", "wide", "shashi", [P("shashi", "cheer", 0, 0.31, 0, seat=True, face="scared", to=[0, 0.75, 0], moveAt=0, moveFor=1.6, **G)], 4.4, at=0.5, picture="34-sky", ground=False, view=see(2.1, 4.4, 0, 0.5), box="speed",
     props=[{"prop": "plane", "x": 0, "to": [0, 0.44, 0], "moveAt": 0, "moveFor": 1.6, "ease": True}])
shot(11, "sky", "medium", "shashi", [P("shashi", "headache", 0, 0.31, 0, seat=True, face="scared", eyes=[0, -0.9], **G)], 2.3, picture="34-sky", ground=False, view=see(1.72, 2.3, 0, 0.47), box="danger", size=0.9, **flying(0))
# 12-13 Aha: the lies come true. Monu counts them.
shot(12, "yard", "medium", "monu", [P("monu", "cheer", face="happy")], 1.9, top=0.5, size=0.8, box="gold")
shot(12, "yard", "full", "monu", [P("monu", "point", 0, 0, 0.3, face="happy", eyes=[0, 0.8])], 2.6, at=0.35, view=see(0.92, 2.6, 0, 0.62), size=0.8, bare=("monu",),
     props=[tiger(-0.52, "pet", y=1.1, z=-0.2, size=0.42, shown=0.1), {"prop": "note", "x": 0, "y": 1.45, "z": 0, "size": 2.2, "shown": 0.6}, {"prop": "plane", "x": 0.52, "y": 1.15, "z": -0.2, "size": 0.32, "shown": 1.05}])
shot(13, "yard", "close", "monu", [P("monu", "shocked", face="surprised")], 1.5, top=0.5, size=0.7)
shot(13, "yard", "close", "shashi", [P("shashi", "idle", face="shocked", **G)], 1.85, at=0.5, top=0.5, size=0.85, box="danger")
shot(13, "yard", "group", "omana", [P("omana", "shocked", -0.78), P("shashi", "shocked", 0, 0, 0.1, **G), P("muthashi", "think", 0.78)], 3.8, at="end", top=0.44)
# 14-15 The biggest lie
shot(14, "yard", "close", "muthashi", [P("muthashi", "think", face="serious")], 1.75, top=0.5, size=0.8)
shot(15, "yard", "medium", "shashi", [P("shashi", "sad", face="sad", **G)], 2.5)
shot(15, "yard", "close", "shashi", [P("shashi", "shiver", face="scared", eyes=[0.9, 0], **G)], 1.85, at=0.55, top=0.5, size=0.85)
# Knock, knock: an empty door
shot(15, "door", "wide", None, [], at="end", after=0.15, picture="34-door", box="danger", view={"from": [0, 1.4, 6.0], "look": [0, 1.5, 0], "fov": 34, "push": 0.35})
# 16 The twin
shot(16, "door", "full", "twin", [P("twin", "wave", face="happy")], 3.0, picture="34-door", top=0.44)
shot(16, "door", "close", "twin", [P("twin", "idle", face="laughing")], 1.75, at="end", picture="34-door", top=0.5, size=0.85, box="danger")
# 17 The call
shot(17, "door", "group", "shashi", [P("shashi", "shocked", -0.45, eyes=[0.9, 0], **G), P("twin", "namaste", 0.45, face="happy", eyes=[-0.8, 0])], 3.1, picture="34-door", top=0.44)
shot(17, "door", "medium", "shashi", [P("shashi", "headache", face="scared", **G)], 2.5, at=0.3, picture="34-door", burst={"text": "NEXT", "x": 0.5, "y": 0.76, "from": 0.05})
shot(17, "yard", "group", "shashi", [P("omana", "wave", -0.8), P("shashi", "beg", -0.1, 0, 0.1, face="scared", **G), P("monu", "wave", 0.35, 0, 0.5)], 3.8, at=0.68, top=0.42, props=[tiger(0.8, "pet", z=-0.3, size=0.85)], burst={"text": "SUBSCRIBE", "x": 0.5, "y": 0.84, "from": 0.05, "wide": True})

lines = story.read(HERE / "story.json")["lines"]
for s in shots:
    s["text"] = lines[s["line"] - 1]["en"]
plan = {"style": "cartoon", "finish": "painted", "voice": "made/34-kallam-sathyam", "format": "tall", "captions": "box", "tail": 0, "speakers": {"": "ravi"},
        "strong": ["പുലി!", "സത്യമാകുന്നു!", "സഹോദരനുണ്ടെന്ന്!"], "shots": shots}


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
