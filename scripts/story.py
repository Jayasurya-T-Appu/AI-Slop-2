"""Turns a script and a voice recording into a video. Run from the project folder with
.venv-captions/Scripts/python scripts/story.py <command>:

  new <name>      Starts stories/<name>/ with MAKE VIDEO.bat, cover.json and post.txt.
                  <name>-en is the English version of <name>, or an English story of its own
  sound <name> [--plan] [--redo 3,7] [--lock]
      Makes voices, music and effects from stories/<name>/story.json and writes a first plan, shots.json.
      "sound --sounds" lists every effect and tune.
  align <name> --voice FILE [--script FILE] [--language en] [--format tall|wide]
      Times every word, using the script for the spelling, and writes a first plan.
  sheet <name> [--shots 4 13]
      One picture per shot, or only of the chosen ones, on one page: out/<name>-shots.png
  render <name>   The finished video: stories/<name>/<name>.mp4, then checks it
  verify <name>   Only the checks on the finished video
  cover <name> [--seed 8] [--keep]
      Paints the cover from stories/<name>/cover.json: stories/<name>/cover.jpg. --keep sends this exact picture along.
  check <name>    Is everything there that the other PC needs, and do the post texts fit?
"""

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unicodedata
from concurrent.futures import ThreadPoolExecutor
from difflib import SequenceMatcher
from pathlib import Path

FPS = 30
BUNDLE = Path("out/.bundle")
VOICES, STORIES = Path("public/voice"), Path("stories")
SENTENCE_END = re.compile(r"[.!?…।]+[\"'”’)]*$")


def read(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def plain(word):
    """Lower case without punctuation, in any language."""
    return "".join(c for c in word.lower() if unicodedata.category(c)[0] not in "PSZC")


def match(script_words, heard):
    """Gives each script word the time at which it was heard. Returns (words, share that matched)."""
    a, b = [plain(w) for w in script_words], [plain(w["text"]) for w in heard]
    times = [None] * len(a)
    for block in SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for i in range(block.size):
            times[block.a + i] = (heard[block.b + i]["start"], heard[block.b + i]["end"])
    share = sum(t is not None for t in times) / len(times)
    # Words heard differently (names, numbers) share the gap between their neighbours.
    i = 0
    while i < len(times):
        if times[i] is None:
            j = i
            while j < len(times) and times[j] is None:
                j += 1
            left = times[i - 1][1] if i else heard[0]["start"]
            right = times[j][0] if j < len(times) else max(heard[-1]["end"], left + 0.1)
            step = max(right - left, 0.02 * (j - i)) / (j - i)
            for k in range(i, j):
                times[k] = (left + (k - i) * step, left + (k - i + 1) * step)
            i = j
        i += 1
    words = [
        {"text": t, "start": round(s, 3), "end": round(e, 3)} for t, (s, e) in zip(script_words, times)
    ]
    return words, share


def sentences_of(words):
    groups = [[]]
    for w, following in zip(words, [*words[1:], None]):
        groups[-1].append(w)
        # "Hurry up!" shouted Lily. is one sentence: the next word has a small letter
        if SENTENCE_END.search(w["text"]) and not (following and following["text"][0].islower()):
            groups.append([])
    for g in groups:
        # The recognizer sometimes stretches a first word over the pause before it
        if g:
            longest = 0.3 + 0.1 * len(plain(g[0]["text"]))
            g[0]["start"] = round(max(g[0]["start"], g[0]["end"] - longest), 3)
    return [
        {"text": " ".join(w["text"] for w in g), "start": g[0]["start"], "end": g[-1]["end"]}
        for g in groups
        if g
    ]


def align(args):
    from captions import transcribe

    source = Path(args.voice)
    if not source.exists():
        sys.exit(f"No recording at {source}")
    target = VOICES / (args.name + source.suffix.lower())
    target.parent.mkdir(parents=True, exist_ok=True)
    if source.resolve() != target.resolve():
        shutil.copyfile(source, target)
    heard, seconds, language = transcribe(target, args.language)
    words, share = heard, 1.0
    if args.script:
        text = Path(args.script).read_text(encoding="utf-8-sig").split()
        # A lone dash is not a word
        words, share = match([w for w in text if plain(w)], heard)
    sentences = sentences_of(words)
    write(
        VOICES / f"{args.name}.json",
        {"file": target.name, "seconds": seconds, "words": words, "sentences": sentences},
    )

    print(f"Language {language}, {seconds:.1f} s, {len(sentences)} sentences, {share:.0%} of the script heard as written.")
    if share < 0.8:
        print("WARNING: the voice does not say this script. Check that the two belong together.")
        print("Heard:", " ".join(w["text"] for w in heard))
    for i, s in enumerate(sentences):
        inside = [w for w in words if s["start"] <= w["start"] < s["end"]]
        print(f"\n{i + 1}. {s['start']:.2f}-{s['end']:.2f}  {s['text']}")
        print("   " + "  ".join(f"{w['text']}@{w['start']:.2f}" for w in inside))

    draft(args.name, args.format, sentences)
    new(args)


def draft(name, format, sentences, voice=None):
    """A plain plan to start from. A plan that is already there is never replaced."""
    plan = STORIES / name / "shots.json"
    people = list(dict.fromkeys(s.get("by", "") for s in sentences))
    looks = ["hero", "spikyBoy", "girl", "curlyBoy", "grandma", "bram", "mayor", "guard", "tallMan"]
    if plan.exists():
        print(f"\nKept the existing plan {plan}. Delete it for a new draft.")
        return
    cameras = ["group", "medium", "close", "side", "low"]
    write(
        plan,
        {
            "voice": voice or name,
            "format": format,
            "shots": [
                {
                    # The cut comes just before the first word, as an editor would do it
                    **({"line": i + 1} if voice else {"start": 0 if i == 0 else round(max(0, s["start"] - 0.12), 2)}),
                    "text": " | ".join(filter(None, (s.get("by"), s["text"], s.get("en")))),
                    "camera": cameras[i % len(cameras)],
                    "focus": looks[people.index(s.get("by", "")) % len(looks)],
                    "time": "morning",
                    "cast": [{"look": looks[people.index(s.get("by", "")) % len(looks)], "action": "idle", "face": "happy"}],
                    "sounds": [],
                }
                for i, s in enumerate(sentences)
            ],
        },
    )
    print(f"\nWrote a plain draft to {plan}. Now direct it.")


MAKE_VIDEO = """@echo off
chcp 65001 >nul
for %%I in ("%~dp0.") do set "STORY=%%~nxI"
title Make video: %STORY%
cd /d "%~dp0..\\.."
if exist "tools\\node\\node.exe" set "PATH=%CD%\\tools\\node;%PATH%"
where node >nul 2>nul
if errorlevel 1 (echo Double-click "1 - SETUP (once)" in the main folder first. & pause & exit /b 1)
node scripts\\make-video.mjs "%STORY%"
pause
"""
COVER = {"title": ["", ""], "part": "", "shot": {"camera": "close", "focus": "hero", "place": "hallway", "time": "night", "cast": [{"look": "hero", "action": "idle", "face": "scared"}]}, "paint": "", "seed": 7}
CREDIT = "This audio was created with Boson AI's Higgs Audio - https://www.boson.ai/higgs-audio"
POST = f"""=== INSTAGRAM: CAPTION ===
...

{CREDIT}

...

=== YOUTUBE SHORTS: TITLE ===
...

=== YOUTUBE SHORTS: DESCRIPTION ===
...

{CREDIT}

...

=== YOUTUBE: TAGS ===
...
"""


def new(args):
    """Everything a story folder needs beside its story. Nothing that is there already is changed."""
    folder = STORIES / args.name
    folder.mkdir(parents=True, exist_ok=True)
    for name, text, newline in (("MAKE VIDEO.bat", MAKE_VIDEO, "\r\n"), ("cover.json", json.dumps(COVER, indent=2) + "\n", "\n"), ("post.txt", POST, "\r\n")):
        if not (folder / name).exists():
            (folder / name).write_text(text, encoding="utf-8", newline=newline)
            print(f"New: {folder / name}")


def check(args):
    """What the other PC would miss. It stops here, not there."""
    folder, wrong = STORIES / args.name, []
    for name in ("story.json", "shots.json", "cover.json", "post.txt", "MAKE VIDEO.bat"):
        if not (folder / name).exists():
            wrong.append(f"{name} is missing")
    if (folder / "cover.json").exists():
        cover = read(folder / "cover.json")
        if not any(cover["title"]):
            wrong.append("cover.json has no title")
        if not cover.get("paint") and cover.get("style") != "cartoon":
            wrong.append('cover.json does not say what to "paint"')
    # The window tells the languages apart by the name of the folder
    english = args.name.endswith("-en")
    letters = re.compile(r"[\u0d00-\u0d7f]")
    if (folder / "story.json").exists() and (read(folder / "story.json").get("language", "ml") == "en") != english:
        wrong.append('an English story needs "language": "en" in story.json and a folder name that ends in -en')
    if english:
        for name in ("story.json", "shots.json", "cover.json", "post.txt"):
            if (folder / name).exists() and letters.search((folder / name).read_text(encoding="utf-8")):
                wrong.append(f"{name} has Malayalam letters in it")
    # Boson AI is named only when its model makes at least one voice. Lines with a recording in voice/ were made elsewhere
    lines = json.loads((folder / "story.json").read_text(encoding="utf-8")).get("lines", []) if (folder / "story.json").exists() else []
    recorded = bool(lines) and all(list((folder / "voice").glob(f"line{i:02d}.*")) for i in range(1, len(lines) + 1))
    if (folder / "post.txt").exists():
        text = (folder / "post.txt").read_text(encoding="utf-8")
        parts = dict(re.findall(r"^=== (.+?) ===\s*\n(.*?)(?=^=== |\Z)", text, re.M | re.S))
        for part, most in (("INSTAGRAM: CAPTION", 2200), ("YOUTUBE SHORTS: TITLE", 100), ("YOUTUBE SHORTS: DESCRIPTION", 5000), ("YOUTUBE: TAGS", 500)):
            body = parts.get(part, "").strip()
            if not body or re.search(r"^\.\.\.$", body, re.M):
                wrong.append(f"post.txt: {part} is not written yet")
            elif len(body) > most:
                wrong.append(f"post.txt: {part} has {len(body)} characters, {most} is the most")
            if "TAGS" not in part and "TITLE" not in part:
                if CREDIT not in body and not (recorded and re.search(r"\bvoices?\b", body, re.I)):
                    wrong.append(f"post.txt: {part} needs the voice credit")
                if len(re.findall(r"#\w", body)) > 5:
                    wrong.append(f"post.txt: {part} has more than 5 hashtags")
    if wrong:
        sys.exit("Not ready:\n- " + "\n- ".join(wrong))
    starts_of(args.name)
    print(f"{args.name} is complete. Stories are not in git: to make it on another PC, copy stories/{args.name} there.")


def cover(args):
    """The same steps as in MAKE VIDEO, so what is seen here is what comes out there."""
    more = [*(["--seed", str(args.seed)] if args.seed is not None else []), *(["--keep"] if args.keep else [])]
    sys.exit(subprocess.run([shutil.which("node"), "scripts/make-video.mjs", args.name, "--cover", *more]).returncode)


def npx(*args):
    npx_path = shutil.which("npx") or sys.exit("npx was not found.")
    return subprocess.run([npx_path, *map(str, args)], capture_output=True, text=True, encoding="utf-8", errors="replace")


def remotion(*args):
    done = npx("remotion", *args)
    if done.returncode:
        sys.exit((done.stdout + done.stderr).strip()[-3500:])
    return done.stdout


def bundle():
    """Bundles only when code or assets changed. Plans and voices are just copied in."""
    subprocess.run([shutil.which("node"), "scripts/sync-stories.mjs"], check=True)
    fresh = [VOICES, Path("public/stories")]
    files = [p for d in ("src", "public") for p in Path(d).rglob("*") if p.is_file() and not any(f in p.parents for f in fresh)]
    index = BUNDLE / "index.html"
    if not index.exists() or max(p.stat().st_mtime for p in files) > index.stat().st_mtime:
        remotion("bundle", "--out-dir", BUNDLE.resolve(), "--log=error")
    for folder in fresh:
        shutil.copytree(folder, BUNDLE / "public" / folder.name, dirs_exist_ok=True)


def props_file(name, folder, strict=False):
    path = Path(folder) / "props.json"
    path.write_text(json.dumps({"name": name, "strict": strict}), encoding="utf-8")
    return path


def starts_of(name):
    """When each shot starts, and the length of the sound. The same rule as `withStarts` in src/story/plan.ts."""
    story = read(STORIES / name / "shots.json")
    voice = read(VOICES / f"{story['voice']}.json")
    starts = []
    for i, shot in enumerate(story["shots"]):
        start = shot.get("start", 0)
        if "line" in shot:
            if not 0 < shot["line"] <= len(voice["sentences"]):
                sys.exit(f"shot {i + 1}: there is no line {shot['line']}")
            said, at = voice["sentences"][shot["line"] - 1], shot.get("at", 0)
            start = said["end"] + 0.1 if at == "end" else said["start"] + at * (said["end"] - said["start"]) - 0.12
            start += shot.get("after", 0)
            start = max(start, starts[-1] + 0.4) if starts else 0
        starts.append(round(start, 3))
    return starts, voice


def sheet(args):
    from PIL import Image

    bundle()
    starts, voice = starts_of(args.name)
    starts.append(voice["seconds"])
    if voice.get("guess"):
        print("The voices are not made yet, so the times are a guess.")
    with tempfile.TemporaryDirectory() as tmp:
        props = props_file(args.name, tmp, strict=True)

        def still(i):
            # A little past the middle, when moves such as waving are at their peak
            frame = round((starts[i] + (starts[i + 1] - starts[i]) * 0.55) * FPS)
            path = Path(tmp) / f"{i}.png"
            remotion("still", BUNDLE, "Story", path, f"--props={props}", f"--frame={frame}", "--scale=0.4", "--log=error")
            return path

        chosen = args.shots or range(1, len(starts))
        chosen = [n - 1 for n in chosen if 0 < n < len(starts)]
        first = still(chosen[0])  # Stops here if the plan has mistakes
        with ThreadPoolExecutor(min(6, max(3, (os.cpu_count() or 4) // 3))) as pool:
            paths = [first, *pool.map(still, chosen[1:])]
        images = [Image.open(p).convert("RGB") for p in paths]
        w, h = images[0].size
        columns = min(len(images), 6 if h > w else 3)
        size = columns * 3
        for old in Path("out").glob(f"{args.name}-shots*.png"):
            old.unlink()
        for number, first in enumerate(range(0, len(images), size), 1):
            part = images[first : first + size]
            page = Image.new("RGB", (columns * w, -(-len(part) // columns) * h))
            for i, image in enumerate(part):
                page.paste(image, (i % columns * w, i // columns * h))
            page.thumbnail((2400, 2400))
            out = Path(f"out/{args.name}-shots{'-' + str(number) if len(images) > size else ''}.png")
            page.save(out)
            print(f"{out}: shots {', '.join(str(n + 1) for n in chosen[first : first + size])}")


def word_times(line, lead=0.0):
    """`lead` is a laugh or a groan before the first word, in seconds. Shares a line's time over its words, by length. The words wait where the speaker breathes."""
    words, start = line["text"].split(), line["start"]
    size = [len(w) + (4 if re.search(r"[.,!?…]$", w) else 2) for w in words]
    stops = [(n, start + a, start + b) for n, a, b in line["breaks"] if 0 < n < len(words) and a >= lead]
    out, first, now = [], 0, start + lead
    for to, end, following in [*stops, (len(words), line["end"], line["end"])]:
        total, begin = sum(size[first:to]) or 1, now
        for w, n in zip(words[first:to], size[first:to]):
            out.append({"text": w, "start": round(now, 3), "end": round(now + (end - begin) * n / total, 3)})
            now += (end - begin) * n / total
        first, now = to, following
    return out


def mouth_moves(path, lines, rate=30):
    """How the mouth moves in the voices-only recording, as one digit per moment. src/story/talking.ts reads it.
    Louder is more open. A brighter sound ("ee") is wider, a darker one ("oo") is rounder. Measured per line, so whispers move too."""
    import wave

    import numpy as np

    with wave.open(str(path)) as file:
        hz, channels = file.getframerate(), file.getnchannels()
        if file.getsampwidth() != 2:
            raise ValueError(f"{path} is not a 16-bit recording")
        sound = np.frombuffer(file.readframes(file.getnframes()), "<i2").reshape(-1, channels).mean(1) / 32768
    size = int(hz * 0.05)
    count = int(len(sound) / hz * rate) + 1
    sound = np.pad(sound, (size // 2, size * 2))
    parts = np.stack([sound[int(i * hz / rate) :][:size] for i in range(count)]) * np.hanning(size)
    loud = np.sqrt((parts**2).mean(1))
    power, pitch = np.abs(np.fft.rfft(parts)) ** 2, np.fft.rfftfreq(size, 1 / hz)
    heard = (pitch > 250) & (pitch < 3500)
    bright = (power[:, heard] * pitch[heard]).sum(1) / (power[:, heard].sum(1) + 1e-9)
    is_open, wide = np.zeros(count), np.full(count, 0.5)
    for line in lines:
        span = slice(int(line["start"] * rate), min(count, int(line["end"] * rate) + 1))
        level = loud[span]
        if not len(level) or level.max() < 1e-4:
            continue
        share = level / np.percentile(level, 92)
        is_open[span] = np.convolve(np.pad(np.clip((share - 0.1) / 0.9, 0, 1) ** 1.2, 1), [0.2, 0.6, 0.2], "valid")
        tone = bright[span]
        low, high = np.percentile(tone[share > 0.2], [12, 88])
        soft = np.convolve(np.pad(tone, 1, "edge"), [0.25, 0.5, 0.25], "valid")
        wide[span] = np.clip((soft - low) / max(high - low, 1), 0, 1)
    digits = lambda track: "".join(str(int(round(v * 9))) for v in track)
    return {"open": digits(is_open), "wide": digits(wide)}


def sound(args):
    """Runs the voice-and-sound skill, then hands its finished sound to the video."""
    settings = Path("sound/local.json")
    if not settings.exists():
        sys.exit("sound/local.json is missing. It says where Python and the voice model are on this PC.")
    maker = [json.loads(settings.read_text(encoding="utf-8"))["python"], "-I", "-u", "-X", "utf8", ".claude/skills/voice-and-sound/scripts/make_audio.py"]
    if subprocess.run([*maker, *([args.name] if args.name else []), *args.more]).returncode:
        sys.exit(1)
    if not args.name or "--sounds" in args.more:
        return
    # "made" is not in git: each PC makes these from the story
    folder, voice = STORIES / args.name / "sound", f"made/{args.name}"
    info, guess = VOICES / f"{voice}.json", "--plan" in args.more
    info.parent.mkdir(parents=True, exist_ok=True)
    timing = read(folder / ("plan.json" if guess else "timing.json"))
    if guess and info.exists():
        old = read(info)
        if not old.get("guess") and [s["text"] for s in old["sentences"]] == [x["text"] for x in timing["lines"]]:
            return  # Real voices of the same words are better than a guess
    if not guess:
        # mp3 keeps the folder small
        remotion("ffmpeg", "-v", "error", "-y", "-i", folder / f"{args.name}-full.wav", "-b:a", "320k", VOICES / f"{voice}.mp3")
    words, sentences = [], []
    leads = [float(x.get("lead", 0)) for x in read(STORIES / args.name / "story.json")["lines"]]
    for line, lead in zip(timing["lines"], leads):
        words += word_times(line, lead)
        by = line["by"] if isinstance(line["by"], str) else "+".join(line["by"])
        sentences.append({"text": line["text"], "start": line["start"], "end": line["end"], "by": by, "en": line["en"]})
    write(
        info,
        {
            "file": f"{voice}.mp3", "seconds": timing["seconds"], "mixed": True, "guess": guess, "title": timing["title"],
            "credit": timing["credit"], "words": words, "sentences": sentences,
            **({} if guess else {"mouth": mouth_moves(folder / f"{args.name}-voices.wav", timing["lines"])}),
            "effects": [e for line in timing["lines"] for e in line["sounds"]],
        },
    )
    print(f"\n{'A guess, for planning' if guess else 'Ready for the video'}: {info}, {timing['seconds']:.1f} s")
    for i, (s, line) in enumerate(zip(sentences, timing["lines"]), 1):
        effects = ", ".join(f"{e['sfx']}@{e['start']:.2f}" for e in line["sounds"])
        print(f"{i:2} {s['start']:6.2f}-{s['end']:.2f}  {s['by']}: {s['text']}  ({s['en']})  {effects}")
    draft(args.name, args.format, sentences, voice)
    new(args)


def tabs():
    """How many browser tabs fit in the free graphics memory. One too many makes a render ten times slower."""
    try:
        query = ["nvidia-smi", "--query-gpu=memory.free", "--format=csv,noheader,nounits"]
        free = int(subprocess.run(query, capture_output=True, text=True, check=True).stdout.split()[0])
    except (OSError, subprocess.CalledProcessError, ValueError, IndexError):
        return 3
    count = max(1, min(5, (free - 400) // 1900))
    print(f"{free} MB graphics memory free: rendering with {count} tabs", flush=True)
    return count


def render(args):
    if starts_of(args.name)[1].get("guess"):
        sys.exit(f"Make the voices first: story.py sound {args.name}")
    bundle()
    out = STORIES / args.name / f"{args.name}.mp4"
    part = STORIES / args.name / "sound" / "unfinished.mp4"  # a render that stops keeps the last good video
    part.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        remotion("render", "--timeout=180000", f"--concurrency={tabs()}", BUNDLE, "Story", part, f"--props={props_file(args.name, tmp)}", "--log=error")
    part.replace(out)
    verify(args)


def verify(args):
    import numpy as np
    from PIL import Image

    out = STORIES / args.name / f"{args.name}.mp4"
    starts, voice = starts_of(args.name)
    seconds = voice["seconds"]
    with tempfile.TemporaryDirectory() as tmp:
        remotion("ffmpeg", "-v", "error", "-i", out, "-vf", "scale=96:-2", f"{tmp}/%05d.png")
        frames = np.stack([np.asarray(Image.open(p).convert("L"), float) for p in sorted(Path(tmp).glob("*.png"))])
    problems = []
    if abs(len(frames) / FPS - seconds) > 1.5:
        problems.append(f"the video lasts {len(frames) / FPS:.1f} s but the voice lasts {seconds:.1f} s")
    black = [i for i, f in enumerate(frames) if (f < 4).mean() > 0.25]
    if black:
        problems.append(f"black areas in frames {black[:10]}")
    change = np.abs(np.diff(frames, axis=0)).mean((1, 2))
    missing = []
    for start in starts[1:]:
        cut = round(start * FPS)
        if change[max(0, cut - 3) : cut + 2].max() < 4:
            missing.append(start)
    if missing:
        problems.append(f"the picture barely changes at the cuts at {missing} s")
    print(f"{out}: {len(frames) / FPS:.1f} s, {len(starts)} shots.")
    print("PROBLEMS: " + "; ".join(problems) if problems else "Checks passed: length, no black areas, every cut visible.")
    if problems:
        sys.exit(1)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    commands = parser.add_subparsers(dest="command", required=True)
    for command in (new, sound, align, sheet, render, verify, cover, check):
        sub = commands.add_parser(command.__name__)
        sub.set_defaults(run=command)
        sub.add_argument("name", nargs="?" if command is sound else None)
        if command is sound:
            sub.add_argument("--format", choices=["tall", "wide"], default="tall")
        if command is cover:
            sub.add_argument("--seed", type=int)
            sub.add_argument("--keep", action="store_true")
        if command is sheet:
            sub.add_argument("--shots", type=int, nargs="+")
        if command is align:
            sub.add_argument("--voice", required=True)
            sub.add_argument("--script")
            sub.add_argument("--language")
            sub.add_argument("--format", choices=["tall", "wide"], default="tall")
    arguments, more = parser.parse_known_args()
    if arguments.command == "sound":
        arguments.more = more  # for make_audio.py
    elif more:
        parser.error(f"unknown: {' '.join(more)}")
    if arguments.command == "sound" and not arguments.name and "--sounds" not in more:
        sys.exit("Which story? Give the folder name inside stories.")
    if arguments.name and not re.fullmatch(r"[a-z0-9-]+", arguments.name):
        sys.exit("Use a name with only small letters, numbers and dashes.")
    arguments.run(arguments)
