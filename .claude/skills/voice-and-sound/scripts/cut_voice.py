"""Look at one long voice recording and cut it into the lines of a story.

  python cut_voice.py look voice.wav [from to]          stretches of speech, and the words of a whole recording
  python cut_voice.py cut  voice.wav 16-kochi-maram 0.02-3.36 4.00-9.34 ...

Run it from the project folder with .venv-captions/Scripts/python.
"""

import sys
import tempfile
import wave
from pathlib import Path

import av
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")


def load(path):
    with av.open(str(path)) as file:
        stream = file.streams.audio[0]
        rate = stream.rate
        mono = av.AudioResampler(format="flt", layout="mono", rate=rate)
        parts = [x.to_ndarray().ravel() for frame in file.decode(stream) for x in mono.resample(frame)]
    return np.concatenate(parts), rate


def save(path, x, rate):
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())


def db(x):
    return 20 * np.log10(np.sqrt((x**2).mean()) + 1e-6)


def speech(x, rate, gap):
    """Stretches louder than -42 dB, joined over gaps shorter than `gap` seconds"""
    step = int(rate * 0.02)
    loud = [i * 0.02 for i in range(len(x) // step) if db(x[i * step : (i + 1) * step]) > -42]
    found = []
    for t in loud:
        if found and t - found[-1][1] < gap:
            found[-1][1] = t + 0.02
        else:
            found.append([t, t + 0.02])
    return found


def look(path, start=0.0, end=None):
    x, rate = load(path)
    end = min(float(end or 1e9), len(x) / rate)
    start = float(start)
    x = x[int(start * rate) : int(end * rate)]
    print(f"{len(x) / rate:.2f} s, loudest {abs(x).max():.2f}")
    # A short part is shown in finer pieces, to find a cut between two lines
    short = end - start < 15
    for a, b in speech(x, rate, 0.08 if short else 0.32):
        print(f"{start + a:7.2f}-{start + b:.2f}  {b - a:5.2f} s  {db(x[int(a * rate) : int(b * rate)]):.0f} dB")
    if short:
        return  # words in a short part are heard wrongly
    sys.path.insert(0, "scripts")
    from captions import transcribe

    with tempfile.TemporaryDirectory() as folder:
        part = Path(folder) / "part.wav"
        save(part, x, rate)
        words = transcribe(str(part), "ml")[0]
    print("Heard: " + " ".join(f"{w['text']}@{start + w['start']:.1f}" for w in words))


def cut(path, story, *pieces):
    folder = Path("stories") / story
    if not folder.is_dir():
        sys.exit(f"No folder {folder}. Start it with: story.py new {story}")
    x, rate = load(path)
    times = [tuple(float(v) for v in p.split("-")) for p in pieces]
    for (a, b), later in zip(times, times[1:] + [(1e9, 1e9)]):
        if not a < b <= later[0]:
            sys.exit(f"{a}-{b} is not in order")
        if a * rate >= len(x):
            sys.exit(f"{a}-{b} is after the end of the recording")
    (folder / "voice").mkdir(exist_ok=True)
    for n, (a, b) in enumerate(times, 1):
        y = x[max(0, int((a - 0.04) * rate)) : int((b + 0.08) * rate)].copy()
        # Short fades, so that no cut clicks
        fade_in, fade_out = int(rate * 0.005), int(rate * 0.03)
        y[:fade_in] *= np.linspace(0, 1, fade_in)
        y[-fade_out:] *= np.linspace(1, 0, fade_out)
        save(folder / "voice" / f"line{n:02d}.wav", y, rate)
    old = [f.name for f in sorted((folder / "voice").glob("line*.wav"))[len(times) :]]
    print(f"{len(times)} lines in {folder / 'voice'}" + (f". Left from before: {', '.join(old)}" if old else ""))


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in ("look", "cut") or (sys.argv[1] == "cut" and len(sys.argv) < 5):
        sys.exit(__doc__)
    {"look": look, "cut": cut}[sys.argv[1]](*sys.argv[2:])
