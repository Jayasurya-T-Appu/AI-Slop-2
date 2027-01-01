"""Writes shots.json of this story. Run from the project folder: .venv-captions/Scripts/python stories/32-daa-ethi/plan.py"""
import json
from pathlib import Path

shots = []


def P(look, action, x=0.0, y=0.0, z=0.0, **more):
    return {"look": look, "action": action, "at": [x, y, z], **({"holding": "phone"} if action == "call" else {}), **more}


def view(z=6.4, look=1.62, x=0.0, y=1.55, fov=36, push=0.03):
    return {"from": [x, y, z], "look": [x, look, 0], "fov": fov, "push": push}


def shot(line, place, camera, focus, cast, at=0, after=None, **more):
    # A reaction begins just after the words, a little early so that it has time in the pause
    after = -0.1 if at == "end" and after is None else after
    shots.append({"line": line, **({"at": at} if at else {}), **({"after": after} if after else {}), "camera": camera, "focus": focus,
                  "place": "painted", "picture": f"32-{place}", **({"ground": False} if place == "space" else {}), "time": "morning", "cast": cast, **more})


def puff(x=0.0, z=0.3, second=0.0, y=0.0, size=1.0):
    return {"prop": "puff", "x": x, "y": y, "z": z, "text": str(second), "size": size}


def throw(line, place):
    """The lie throws him out of the picture"""
    shot(line, place, "full", "ravi", [P("ravi", "shocked", to=[0.25, 5.2, 0], moveAt=0.22, moveFor=0.42)], at="end", view=view(), props=[puff(second=0.15)])


def land(line, place, **more):
    """He falls into the next place on the word "ഠിം" """
    shot(line, place, "low", "ravi", [P("ravi", "shocked", y=4.6, to=[0, 0, 0], moveAt=0, moveFor=0.24, hit=0.24)], view=view(), props=[puff(second=0.22, size=0.6)], box="surprise", **more)


# 1 Hook: he floats in space with the wedding garland
shot(1, "space", "medium", "ravi", [P("ravi", "float", -0.1, 0.1, 0, to=[0.1, 0.3, 0], moveAt=0, moveFor=2.4, holding="garlandInHand")], view=view(4.6, 1.5), box="speed")
shot(1, "space", "wide", "ravi", [P("ravi", "float", -0.8, 0.5, 0, to=[0.7, 1.3, 0], moveAt=0, moveFor=2.2, holding="garlandInHand")], at=0.62, view=view(8.5, 2.1))
# 2 The wedding waits
shot(2, "wedding", "medium", "omana", [P("omana", "call", face="scared")])
shot(2, "wedding", "group", "omana", [P("omana", "call", -0.75, 0, 0.1, face="angry"), P("muthashi", "think", 0, 0, -0.15), P("shashi", "idle", 0.75, 0, 0.1, face="confused")], at=0.5, view=view(6.3, 1.55))
# 3-4 The lie and the truth
shot(3, "home", "full", "ravi", [P("ravi", "call", 0.1, face="proud")], view=view(6.0, 1.55))
shot(4, "home", "close", "ravi", [P("ravi", "idle", face="confused", eyes=[0.7, 0])])
shot(4, "home", "medium", "ravi", [P("ravi", "shrug", face="sad")], at=0.45)
throw(4, "home")
# 5-7 Tea shop
land(5, "teashop")
shot(5, "teashop", "medium", "ravi", [P("ravi", "headache", face="confused")], at=0.56)
shot(6, "wedding", "close", "omana", [P("omana", "call", face="angry")])
shot(7, "teashop", "medium", "ravi", [P("ravi", "call", face="scared", eyes=[0.8, 0.2])])
throw(7, "teashop")
# 8-9 Sea bridge and the rule
land(8, "seabridge")
shot(8, "seabridge", "wide", "ravi", [P("ravi", "shocked")], at=0.5, view=view(9.5, 2.2, y=1.9))
shot(9, "seabridge", "close", "ravi", [P("ravi", "think", face="scared")], box="danger")
shot(9, "seabridge", "high", "ravi", [P("ravi", "headache", face="scared")], at=0.5)
# 10-11 Shashi eats
shot(10, "wedding", "medium", "shashi", [P("shashi", "hold", holding="payasam", face="happy")])
shot(11, "seabridge", "medium", "ravi", [P("ravi", "call", face="scared")])
throw(11, "seabridge")
# 12 America
land(12, "america")
shot(12, "america", "medium", "ravi", [P("ravi", "idle", face="calm", eyes=[0, 0])], at="end", after=-0.25)
# 13-14 Three lies
shot(13, "wedding", "medium", "omana", [P("omana", "call", face="serious")])
shot(13, "wedding", "close", "omana", [P("omana", "call", face="angry")], at=0.62)
shot(13, "america", "close", "ravi", [P("ravi", "shiver", face="scared")], at="end")
shot(14, "america", "close", "ravi", [P("ravi", "call", face="shocked")], view=view(3.4, 1.55, y=1.6, fov=32, push=0.45), box="speed")
throw(14, "america")
# 15 Space
shot(15, "space", "low", "ravi", [P("ravi", "run", 0.3, -2.6, 0, to=[-0.1, 1.2, 0], moveAt=0, moveFor=0.9, face="shocked", turn=0.2)], view=view(), box="danger")
shot(15, "space", "medium", "ravi", [P("ravi", "float", 0, 0.1, 0, face="scared")], at=0.5, view=view(4.4, 1.5))
shot(15, "space", "wide", "ravi", [P("ravi", "float", 0.3, 1.1, 0, to=[-0.3, 1.3, 0], moveAt=0, moveFor=1.3, face="sad")], at="end", view=view(11.5, 2.6, push=-0.06))
# 16-17 Grandmother asks, he tells the truth
shot(16, "wedding", "close", "muthashi", [P("muthashi", "call", face="calm")])
shot(16, "space", "close", "ravi", [P("ravi", "call", 0, 0.05, 0, face="sad")], at=0.55, view=view(2.7, 1.58, y=1.6, fov=34))
shot(17, "space", "medium", "ravi", [P("ravi", "call", 0, 0.1, 0, face="sad", eyes=[0, -0.8])], view=view(3.9, 1.5), box="sad")
shot(17, "wedding", "medium", "muthashi", [P("muthashi", "call", face="happy")], at=0.45)
shot(17, "space", "close", "ravi", [P("ravi", "call", 0, 0.05, 0, face="sad")], at=0.75, view=view(2.7, 1.7, y=1.62, fov=34, push=0.06))
shot(17, "space", "wide", "ravi", [P("ravi", "float", 0, 0.9, 0, face="surprised", shown=[0, 0.55])], at="end", view=view(7.5, 1.9), props=[puff(0, 0.3, 0.45, 0.9, 1.3)], box="gold")
# 18-19 Home at last
shot(18, "wedding", "group", "ravi", [P("omana", "shocked", -0.85, 0, -0.1, turn=0.4), P("ravi", "shocked", 0, 4.6, 0.15, to=[0, 0, 0.15], moveAt=0, moveFor=0.24, hit=0.24), P("shashi", "shocked", 0.85, 0, -0.1, turn=-0.4)],
     view=view(6.9, 1.65), props=[puff(0, 0.45, 0.22, size=0.6)], box="surprise")
shot(18, "wedding", "medium", "ravi", [P("ravi", "hold", holding="garlandInHand", face="happy")], at=0.56)
shot(18, "wedding", "group", "ravi", [P("omana", "cheer", -0.85), P("ravi", "hold", -0.22, 0, 0.1, holding="garlandInHand", face="happy"), P("monu", "dance", 0.35, 0, 0.35), P("shashi", "cheer", 0.85)], at="end", after=0.0001, view=view(6.9, 1.65))
shot(19, "wedding", "medium", "muthashi", [P("muthashi", "talk", face="happy")])
shot(19, "wedding", "group", "muthashi", [P("muthashi", "point", -0.42, turn=0.5, face="happy"), P("ravi", "namaste", 0.42, turn=-0.5, face="happy")], at=0.5, view=view(4.9, 1.35))
# 20-22 The last joke
shot(20, "wedding", "close", "omana", [P("omana", "think", face="confused")])
shot(20, "wedding", "group", "omana", [P("shashi", "shrug", -0.85), P("omana", "think", -0.3, 0, 0.1), P("ravi", "shrug", 0.35), P("muthashi", "think", 0.85, 0, 0.1)], at=0.55, view=view(7.0, 1.65))
shot(21, "office", "medium", "mla", [P("mla", "call", face="proud")])
shot(21, "office", "close", "mla", [P("mla", "call", face="laughing")], at=0.55)
shot(21, "office", "full", "mla", [P("mla", "shocked", to=[0.25, 5.2, 0], moveAt=0.3, moveFor=0.45)], at="end", view=view(), props=[puff(second=0.22)])
shot(22, "wedding", "medium", "ravi", [P("ravi", "shoutUp", face="shocked")])
shot(22, "space", "wide", "mla", [P("mla", "float", -1.3, 0.3, 0, to=[1.0, 1.1, 0], moveAt=0, moveFor=2.6, face="shocked", holding="phone")], at="end", view=view(6.6, 1.9), box="danger")

lines = json.loads((Path(__file__).parent / "story.json").read_text(encoding="utf-8"))["lines"]
for s in shots:
    s["text"] = lines[s["line"] - 1]["en"]
plan = {"style": "cartoon", "finish": "painted", "voice": "made/32-daa-ethi", "format": "tall", "captions": "box", "tail": 0, "speakers": {"": "ravi"},
        "strong": ["അമേരിക്ക!", "സോറി."], "shots": shots}
(Path(__file__).parent / "shots.json").write_text(json.dumps(plan, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(len(shots), "shots")
