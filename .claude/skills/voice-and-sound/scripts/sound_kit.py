"""Building blocks for sounds that do not exist yet. Write a small script in the story folder (make_sounds.py) and run it from the project folder with the python in sound/local.json:

import sys; sys.path.insert(0, ".claude/skills/voice-and-sound/scripts"); from sound_kit import *
story("34-my-story")
save("doorcreak", creak(1.4)); save("metalhit", ring([420, 1130, 2210, 3480], 1.2) + 0.6 * thump(80))
"""
import sys
from pathlib import Path
sys.dont_write_bytecode = True; sys.path.insert(0, str(Path(__file__).resolve().parents[4] / "sound/app"))
import numpy as np, make_video as m
R = m.RATE; rng = np.random.default_rng(3); folder = None


def story(name):
    global folder; folder = m.ROOT / "stories" / name / "sounds"
    if not folder.parent.is_dir(): raise SystemExit(f"No story called {name}")


def T(sec): return np.arange(int(R * sec)) / R
def noise(sec, low, high): x = m.band(rng.normal(size=int(R * sec)), low, high); return x / np.abs(x).max()
def fit(*parts):
    """Adds sounds of different lengths: fit(a, b) or fit((0.2, b)) = b starts after 0.2 s"""
    parts = [p if isinstance(p, tuple) else (0, p) for p in parts]; y = np.zeros(max(int(s * R) + len(x) for s, x in parts))
    for s, x in parts: y[int(s * R):int(s * R) + len(x)] += x
    return y
def fade(x, start=0.004, end=0.02):
    x = np.array(x, float); a, b = max(1, int(start * R)), max(1, int(end * R)); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b); return x
def slide(f0, f1, sec, bend=1.0): return np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * (T(sec) / sec) ** bend) / R)  # a tone that moves
def thump(f=60, sec=0.5): t = T(sec); return np.sin(2 * np.pi * (f * t + 5 * (1 - np.exp(-t * 30)))) * np.exp(-t * 9)  # low weight for a hit
def ring(freqs, sec=1.0, dull=4): t = T(sec); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * dull * (1 + k * 0.5)) / (k + 1) for k, f in enumerate(freqs))  # metal, glass, bells
def knock(sec=0.18): t = T(sec); return thump(170, sec) * 0.8 + noise(sec, 400, 2600) * np.exp(-t * 60)  # knuckles on wood
def creak(sec=1.2): t = T(sec); f = 60 + 50 * np.sin(2 * np.pi * 0.7 * t) + 25 * np.sin(2 * np.pi * 2.3 * t); p = np.cumsum(f) / R; return m.band((p % 1 < 0.08) * 1.0 - 0.08, 500, 3200) * (0.5 + 0.5 * np.sin(np.pi * t / sec))
def swish(sec=0.35, low=600, high=5000): return noise(sec, low, high) * np.sin(np.pi * T(sec) / sec) ** 2


def save(name, x):
    x = fade(x); x = x / np.abs(x).max() * 0.9; m.write_wav(folder / f"{name}.wav", x.astype(np.float32)); print(f"{name}.wav  {len(x) / R:.2f} s")
