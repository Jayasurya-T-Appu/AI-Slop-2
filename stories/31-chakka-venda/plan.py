"""Writes shots.json of this story. Run from the project folder: .venv-captions/Scripts/python stories/31-chakka-venda/plan.py"""
import json
from pathlib import Path

shots = []


def P(look, action, x=None, z=0.0, y=0.0, **more):
    return {"look": look, "action": action, **({} if x is None else {"at": [x, y, z]}), **more}


def heap(count, x=0.0, z=0.0, start=-9, gap=0, base=5, deep=2, **more):
    return {"prop": "jackfruitPile", "x": x, "z": z, "text": f"{count} {start} {gap} {base} {deep}", **more}


def view(z=4.8, look=1.35, x=0.0, y=1.5, fov=36, side=0.0, push=0.05):
    return {"from": [x + side, y, z], "look": [x, look, 0], "fov": fov, "push": push}


def shot(line, camera, focus, cast, at=0, after=None, place="lane", spot=None, time="morning", **more):
    # A reaction begins on the last syllable, so that it has time in the pause
    after = -0.2 if at == "end" and after is None else after
    s = {"line": line, **({"at": at} if at else {}), **({"after": after} if after else {}), "camera": camera, **({"focus": focus} if focus else {}),
         "place": place, **({"spot": spot} if spot else {}), "time": time, "cast": cast, **more}
    shots.append(s)


YARD = {"spot": "yard"}
EVENING = {"time": "evening"}

# 1 Hook: Ravi is stuck in jackfruits, then it rains more
shot(1, "medium", "ravi", [P("ravi", "shocked", 0, -0.45)], view=view(4.0, 1.35), props=[heap(34, 0, 0.35, base=7, deep=2), heap(14, 0, -1.3, 0.3, 0.09, 7, 1)], box="danger")
shot(1, "wide", None, [], at=0.55, view=view(8.5, 1.9, y=3.0), props=[heap(60, -1.5, 0.2, base=8, deep=3), heap(60, 1.5, 0.6, base=8, deep=3), heap(40, 0, 1.6, 0.1, 0.03, 8, 2)])
# 2-3 The offer
shot(2, "medium", "ravi", [P("ravi", "wave", 0)])
shot(3, "group", "shashi", [P("shashi", "carry", -0.45, turn=0.5, holding="jackfruit", face="happy"), P("ravi", "idle", 0.5, turn=-0.5)], view=view(4.8, 1.3))
shot(3, "close", "shashi", [P("shashi", "proud", face="happy")], at=0.55)
# 4 The first no
shot(4, "medium", "ravi", [P("ravi", "shrug", face="disgusted")], flip=True)
shot(4, "group", "shashi", [P("shashi", "shocked", -0.55, turn=0.4), P("ravi", "shocked", 0.55, turn=-0.4)], at="end", view=view(5.5, 1.3), props=[heap(1, -0.15, 0.55, base=1, deep=1), heap(1, 0.2, 0.55, 0.15, 0, 1, 1), {"prop": "puff", "x": 0.2, "z": 0.5, "text": "0.45"}])
shot(5, "high", "ravi", [P("ravi", "headache")], props=[heap(2, 0.45, 0.35, base=2, deep=1)])
# 6-7 Omana says it twice
shot(6, "medium", "omana", [P("omana", "scold")], **YARD)
shot(6, "full", "omana", [P("omana", "shocked", 0, -0.35)], at="end", view=view(5.0, 1.3), props=[heap(2, 0, 0.6, base=2, deep=1), heap(2, -0.65, 0.6, 0.1, 0.06, 2, 1), heap(4, 0.75, 0.6, 0.45, 0.06, 2, 2)], **YARD)
shot(7, "medium", "ravi", [P("ravi", "point", turn=0.4)], **YARD)
shot(7, "wide", None, [], at=0.55, view=view(4.4, 0.95, y=1.7), props=[heap(8, 0, 0.2, base=4, deep=2)], box="surprise", **YARD)
# 8-9 Monu warns her, with the same word
shot(8, "medium", "monu", [P("monu", "beg", face="scared")], **YARD)
shot(8, "group", "monu", [P("omana", "headache", -0.45, -0.2), P("monu", "shocked", 0.45, -0.1)], at="end", view=view(5.0, 1.3), props=[heap(8, -0.55, 0.75, base=4, deep=2), heap(8, 0.65, 0.75, 0.1, 0.05, 4, 2)], **YARD)
shot(9, "group", "ravi", [P("omana", "faint", -0.45, 0.0), P("ravi", "point", 0.55, -0.2, turn=-0.4, face="shocked")], view=view(5.8, 1.35, y=1.9), props=[heap(16, 0.45, 0.8, base=5, deep=2)], **YARD)
# 10 The rule
shot(10, "close", "ravi", [P("ravi", "think", face="scared")], box="danger")
shot(10, "wide", None, [], at=0.5, view=view(7.5, 1.7, y=2.6), props=[heap(20, -1.1, 0.4, base=6, deep=2), heap(40, 0.9, 0.6, 0.15, 0.025, 7, 3)])
# 11-12 Tea without sugar
shot(11, "group", "sarasu", [P("sarasu", "hold", 0.25, 0.15, holding="tea", turn=-0.3, face="happy"), P("teaMan", "idle", -0.6, -1.3)], place="teaShop", view=view(4.9, 1.4))
shot(11, "close", "sarasu", [P("sarasu", "sip", holding="tea")], at=0.5, place="teaShop")
shot(11, "group", "sarasu", [P("sarasu", "shocked", 0.35, -0.1), P("teaMan", "shocked", -0.6, -1.3)], at="end", place="teaShop", view=view(5.2, 1.4), props=[heap(36, 0, 0.75, 0.05, 0.02, 7, 2)], box="surprise")
shot(12, "medium", "ravi", [P("ravi", "headache")], place="teaShop")
# 13 The speech
shot(13, "group", "mla", [P("mla", "wave", 0, -0.2, 0), P("secretary", "idle", 0.75, -0.5)], view=view(5.0, 1.4), props=[{"prop": "podium", "x": 0, "z": 0.3}], **EVENING)
shot(13, "low", "mla", [P("mla", "proud")], at=0.5, **EVENING)
shot(13, "wide", "mla", [P("mla", "shocked", 0, -0.35)], at="end", view=view(5.6, 1.5), props=[heap(90, 0, 0.5, 0, 0.012, 8, 3)], box="danger", **EVENING)
# 14 Everything is gone
shot(14, "wide", None, [], place="beard", spot="road", view=view(9.0, 2.0, y=3.4), props=[heap(70, -1.6, -0.4, base=9, deep=3), heap(70, 1.5, 0.2, base=9, deep=3), heap(50, 0, 1.6, 0, 0.02, 9, 2)], **EVENING)
shot(14, "medium", "mla", [P("mla", "shoutUp", 0, -0.5, face="scared")], at=0.55, view=view(4.2, 1.35), props=[heap(44, 0, 0.35, base=8, deep=2)], **EVENING)
# 15-17 Grandmother
shot(15, "medium", "muthashi", [P("muthashi", "think")], **YARD, **EVENING)
shot(15, "close", "muthashi", [P("muthashi", "point", face="serious")], at=0.5, flip=True, **YARD, **EVENING)
shot(15, "group", "ravi", [P("omana", "sad", -0.7, -0.2, eyes=[0.6, 0]), P("ravi", "think", 0, -0.2), P("shashi", "sad", 0.7, -0.2, eyes=[-0.6, 0])], at="end", view=view(5.6, 1.4), props=[heap(16, 0, 0.7, base=7, deep=2)], **YARD, **EVENING)
shot(16, "close", "ravi", [P("ravi", "sad")], box="sad", **YARD, **EVENING)
shot(17, "medium", "muthashi", [P("muthashi", "proud", face="happy")], **YARD, **EVENING)
shot(17, "low", "muthashi", [P("muthashi", "cheer", face="happy")], at=0.5, **YARD, **EVENING)
# 18-19 It works
shot(17, "wide", "muthashi", [P("muthashi", "cheer", 0, -0.3)], at="end", view=view(6.4, 1.6, y=2.0),
     props=[heap(40, -1.0, 0.4, base=7, deep=2, gone=0.45), heap(40, 1.0, 0.4, base=7, deep=2, gone=0.45), *({"prop": "puff", "x": x, "z": 0.8, "text": "0.4", "size": 0.8} for x in (-1.4, -0.7, 0.7, 1.4))], box="gold", **YARD)
shot(18, "group", "ravi", [P("omana", "cheer", -0.7, -0.1), P("ravi", "cheer", 0, -0.1), P("monu", "dance", 0.65, 0.2)], view=view(5.6, 1.4), **YARD)
shot(18, "high", "muthashi", [P("muthashi", "carry", holding="jackfruit", face="happy")], at=0.5, **YARD)
shot(19, "group", "muthashi", [P("shashi", "namaste", -0.7), P("muthashi", "carry", 0, 0.1, holding="jackfruit", face="happy"), P("ravi", "namaste", 0.7)], view=view(5.4, 1.35), **YARD)
shot(19, "close", "ravi", [P("ravi", "talk", face="happy")], at=0.5, **YARD)
# 20-22 Shashi has an idea
shot(20, "medium", "shashi", [P("shashi", "think")])
shot(20, "low", "shashi", [P("shashi", "cheer", face="laughing")], at=0.45, box="gold")
shot(20, "close", "shashi", [P("shashi", "idle", face="happy", eyes=[0, 1])], at="end")
shot(21, "medium", "ravi", [P("ravi", "shrug", face="calm")])
shot(21, "close", "shashi", [P("shashi", "idle", face="confused")], at=0.6)
shot(21, "full", "shashi", [P("shashi", "headache", 0, 0, hit=0.35)], at="end", view=view(4.8, 1.35),
     props=[{"prop": "jackfruit", "x": 0, "y": 5.0, "z": 0.05, "to": [0, 1.62, 0.05], "moveAt": 0, "moveFor": 0.35, "gone": 0.4}, {"prop": "jackfruit", "x": 0.05, "y": 1.62, "z": 0.2, "to": [0.6, 0, 0.5], "moveAt": 0.4, "moveFor": 0.3, "shown": 0.4}])
shot(22, "close", "shashi", [P("shashi", "headache", face="angry")], flip=True)
shot(22, "low", "shashi", [P("shashi", "shoutUp")], at=0.45)
shot(22, "wide", "shashi", [P("shashi", "shocked", 0, -0.4)], at="end", view=view(5.6, 1.5), props=[heap(110, 0, 0.45, 0.35, 0.012, 8, 3)], box="danger")

lines = json.loads((Path(__file__).parent / "story.json").read_text(encoding="utf-8"))["lines"]
for s in shots:
    s["text"] = lines[s["line"] - 1]["en"]
plan = {"style": "cartoon", "voice": "made/31-chakka-venda", "format": "tall", "captions": "box", "tail": 0, "speakers": {"": "ravi"},
        "strong": ["ഇരട്ടിക്കും!", "വേണം,"], "shots": shots}
(Path(__file__).parent / "shots.json").write_text(json.dumps(plan, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(len(shots), "shots")
