"""Script in, finished audio out: voices, music, effects, silences. No pictures needed. Started by "scripts/story.py sound <story>":
python make_audio.py <story> --plan          timing and sound list, no voices made, no graphics card needed
python make_audio.py <story>                 makes missing voices, mixes everything into stories/<story>/sound/
python make_audio.py <story> --redo 3,7      other takes for these lines (changes their "seed")
python make_audio.py <story> --lock          copies the voices into the story folder, for drawing on another PC
python make_audio.py --sounds                every sound and tune that exists"""
import argparse, copy, hashlib, json, re, sys
from pathlib import Path
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("story", nargs="?"); ap.add_argument("--plan", action="store_true"); ap.add_argument("--redo", default=""); ap.add_argument("--lock", action="store_true"); ap.add_argument("--sounds", action="store_true"); ap.add_argument("--maker", default=str(Path(__file__).resolve().parents[4] / "sound"))
a = ap.parse_args(); home = Path(a.maker).resolve()
if not (home / "app/make_video.py").is_file(): raise SystemExit(f"The sound folder is not complete: {home}")
sys.stdout.reconfigure(encoding="utf-8", errors="replace"); sys.dont_write_bytecode = True; sys.path[:0] = [str(home / "app"), str(Path(__file__).resolve().parent)]
import numpy as np, make_video as m, voice_tags
if (home / "local.json").is_file():  # where the voice model is on this PC
    place = Path(json.loads((home / "local.json").read_text(encoding="utf-8")).get("model", ""))
    if (place / "model.safetensors").is_file(): m.MODEL = place
db = lambda v: 20 * np.log10(max(1e-5, float(v)))

if a.sounds:
    code = (home / "app/make_video.py").read_text(encoding="utf-8"); code = code[code.index("def effect("):code.index("def placed(")]
    names = set(re.findall(r'kind == "(\w+)"', code)) | {n for g in re.findall(r"kind in \(([^)]*)\)", code) for n in re.findall(r'"(\w+)"', g)}; good = []
    for n in sorted(names):
        try: good.append(f"{n} {len(m.effect(n, home)) / m.RATE:.1f}s")
        except (SystemExit, Exception): pass
    print("Made in code:", ", ".join(good)); print("Recorded:", ", ".join(f"{p.stem} {len(m.read_audio(p)) / m.RATE:.0f}s" for p in sorted((home / "assets/audio/sfx").glob("*.wav"))))
    print("Tunes:", ", ".join(sorted(p.stem for p in (home / "assets/audio/tunes").glob("*.*"))), "+ the usual bgm.mp3 (no \"tune\")"); raise SystemExit
if not a.story: raise SystemExit("Which story? Give the folder name inside stories.")

folder = m.STORIES / a.story; file = folder / "story.json"
if not file.is_file(): raise SystemExit(f"Not found: {file}")
if a.story in m.live_stories(): raise SystemExit("This video is LIVE (VIDEO LIST.xlsx), so it is left as it is.")
locked = folder / "voice" / "locked.json"; mine = json.loads(locked.read_text(encoding="utf-8")) if locked.is_file() else {}
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
if a.redo:
    raw = json.loads(file.read_text(encoding="utf-8-sig"))
    for n in sorted({int(q) for q in a.redo.split(",")}):
        if not 1 <= n <= len(raw["lines"]): raise SystemExit(f"There is no line {n}.")
        own = next(iter((folder / "voice").glob(f"line{n:02d}.*")), None)
        if own and mine.get(own.name) != sha(own): raise SystemExit(f"Line {n} is a recording ({own.name}). It is not replaced.")
        if own: own.unlink(); mine.pop(own.name)
        l = raw["lines"][n - 1]; l["seed"] = int(l.get("seed", raw.get("voice", {}).get("seed", 7))) + 1
    if locked.is_file(): locked.write_text(json.dumps(mine), encoding="utf-8")
    file.write_text(json.dumps(raw, ensure_ascii=False, indent=1), encoding="utf-8")

story = m.load(folder); voice_tags.apply(story)
if story.get("parts"): raise SystemExit("This story joins parts. Make the parts one by one.")
if not story["lines"][0].get("shots"): story["lines"][0]["shots"] = [{"at": 0, "on": [0, 5]}]  # no camera yet: everybody is heard from the middle of the square
m.check(story, folder); m.use_huss(story); work = m.WORK / a.story; work.mkdir(parents=True, exist_ok=True)
if not m.natural(story): print('! This story has a "gap": old, quicker timing. New stories use "flow": "natural" and no "gap".')

used, read = {}, m.read_audio; (folder / "sound" / "timing.json").unlink(missing_ok=True) if not a.plan else None
def watch(p, *r, **k):
    hit = re.match(r"line(\d+)-", Path(p).name)
    if hit: used[int(hit[1])] = Path(p)
    return read(p, *r, **k)
m.read_audio = watch
clips = None if a.plan else m.make_voice(story, m.voices(story, folder), m.WORK / m.voices(story, folder).name)
L = story["lines"]; lengths = m.guess_lengths(story) if a.plan else [len(c) / m.RATE for c in clips]
timing = m.timeline(lengths, m.gaps(story))
for l, t in zip(L, timing["lines"]):
    if l.get("chant"): t["hits"] = m.rhythm(l)
levels = None if a.plan else m.voice_levels(story, clips); warn = []

print(f"\n{'PLAN, lengths are a guess' if a.plan else 'MADE'}: {timing['duration']:.1f} s, tune: {story.get('tune', 'bgm.mp3') if story.get('bgm', 1) else 'none'}\n")
for i, (l, t) in enumerate(zip(L, timing["lines"]), 1):
    info = ""
    if clips:
        c = clips[i - 1]; p, move = m.melody(c); want = m.expected(l.get("say") or l["text"]); info = f"  {f'{p:.0f} Hz' if p else 'no tone'}, moves {move:.1f}, {db(m.speech(levels[i - 1])):.0f} dB"
        need, got = len(m.marks(l)), len(l.get("breaks", []))
        if not l.get("chant") and not 0.45 < (t["voiceEnd"] - t["start"]) / (want + sum(b - a_ for _, a_, b in l.get("breaks", [])) * 0.5) < 2: warn.append(f"line {i}: unusual length, words may be missing or added")
        if m.natural(story) and not l.get("chant") and "breaks" in l and got < need: warn.append(f"line {i}: only {got} of {need} pauses found, the speaker ran over a comma")
    print(f"{i:02d} {t['start']:5.1f}-{t['voiceEnd']:5.1f} {str(l.get('by', '-')):10.10} {l['text']}{info}")
    if l.get("en"): print(f"{'':25}{l['en']}")
    for e in l.get("do", []):
        if "sfx" not in e: continue
        x, s = m.placed(e, t, folder); s0, s1 = s / m.RATE, (s + len(x)) / m.RATE; over = min(s1, t["voiceEnd"]) - max(s0, t["start"])
        print(f"{'':15}{s0:5.1f}  * {e['sfx']} ({s1 - s0:.1f} s){' under the words' if over > 0.15 else ''}")
        if clips and over > 0.3 and len(x):
            q = x[max(0, int((t["start"] - s0) * m.RATE)):][: int(over * m.RATE)]
            if len(q) and db(np.sqrt(np.mean(q ** 2))) > db(m.speech(levels[i - 1])) - 5: warn.append(f"line {i}: {e['sfx']} is too loud under the words, use \"vol\": {float(e.get('vol', 1)) * 0.5:.2g} or \"at\": \"end\"")
    for h in ([l["hush"]] if l.get("hush") else []): print(f"{'':22}* music stops {h}")
if timing["duration"] > 90: warn.append("longer than 1:30, take out lines or make two parts")
def save_times():
    # For the video: who speaks when, where the breaths are, and when each effect sounds
    spots = []
    for l, t in zip(L, timing["lines"]):
        heard = []
        for e in l.get("do", []):
            if "sfx" in e: x, s = m.placed(e, t, folder); heard.append({"sfx": e["sfx"], "start": round(s / m.RATE, 3), "end": round((s + len(x)) / m.RATE, 3)})
        spots.append({"by": l.get("by", ""), "text": l["text"], "en": l.get("en", ""), "tone": l.get("tone", []), "start": round(t["start"], 3), "end": round(t["voiceEnd"], 3), "breaks": l.get("breaks", []), "sounds": heard})
    own_voice = all(any((folder / "voice").glob(f"line{n:02d}.*")) for n in range(1, len(L) + 1)) and not mine
    (folder / "sound").mkdir(exist_ok=True)
    (folder / "sound" / ("plan.json" if a.plan else "timing.json")).write_text(json.dumps({"title": story.get("title", a.story), "language": story.get("language", "ml"), "seconds": round(timing["duration"], 3), "guess": a.plan, "credit": "" if own_voice else m.CREDIT, "lines": spots}, ensure_ascii=False, indent=1), encoding="utf-8")


if a.plan:
    save_times(); print("\nCheck:", "; ".join(warn) or "nothing found"); raise SystemExit

out = folder / "sound"; full = m.mix(story, timing, clips, folder); m.write_wav(out / f"{a.story}-full.wav", full)
only = np.zeros(int(timing["duration"] * m.RATE) + m.RATE, np.float32)
for c, t in zip(levels, timing["lines"]): s = int(t["start"] * m.RATE); only[s:s + len(c)] += c
m.write_wav(out / f"{a.story}-voices.wav", np.tanh(only[: int(timing["duration"] * m.RATE)] * 1.25)); m.save_subtitles(story, timing, folder)
save_times()
if a.lock:
    (folder / "voice").mkdir(exist_ok=True)
    for n, p in sorted(used.items()):
        to = folder / "voice" / f"line{n:02d}.wav"
        if not to.exists(): to.write_bytes(p.read_bytes()); mine[to.name] = sha(to)
    locked.write_text(json.dumps(mine), encoding="utf-8"); print(f"\nVoices saved in stories/{a.story}/voice")
print(f"\nLoudest point {np.abs(full).max():.2f} (must stay under 1), whole mix {db(np.sqrt(np.mean(full ** 2))):.0f} dB"); print("Check:", "; ".join(warn) or "nothing found")
print(f"\nREADY: {out / (a.story + '-full.wav')}\n       {out / (a.story + '-voices.wav')}  (voices alone)\nNobody has listened yet: ask the user.")
