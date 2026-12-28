"""The sounds of this story. Run from the project folder with the Python in sound/local.json"""
import sys; sys.path.insert(0, ".claude/skills/voice-and-sound/scripts"); from sound_kit import *
story("02-samayam-chodikkaruth"); folder = sys.modules["sound_kit"].folder; folder.mkdir(exist_ok=True)
own = lambda name: np.array(m.read_audio(Path("public/sfx") / f"{name}.wav"), float)
tock = lambda f, v=1.0: v * fit(ring([f, f * 1.73, f * 2.9], 0.12, 45), 0.5 * noise(0.03, 1500, 7000) * np.exp(-T(0.03) * 160), 0.35 * thump(110, 0.12))

# The busy town in the evening: engines far away, a murmur of people, now and then a horn
sec = 24; t = T(sec); wave = lambda p, f: 0.6 + 0.4 * np.sin(2 * np.pi * f * t + p)
engines = noise(sec, 45, 190) * wave(0, 0.13) + 0.35 * np.tanh(3 * np.sin(2 * np.pi * (43 * t + 0.8 * np.sin(2 * np.pi * 0.09 * t)))) * wave(2, 0.07)
murmur = noise(sec, 280, 1300) * wave(1, 0.31) * wave(3, 1.9)
def horn(f, d): t = T(d); return fade(np.tanh(2 * (np.sin(2 * np.pi * f * t) + 0.7 * np.sin(2 * np.pi * f * 1.26 * t))), 0.02, 0.06)
far = lambda x: m.band(x, 250, 1700)
save("town", fade(fit(0.7 * engines, 0.32 * murmur, *[(at, 0.16 * far(horn(f, d))) for at, f, d in ((1.6, 410, 0.22), (1.95, 410, 0.35), (6.8, 330, 0.5), (11.2, 455, 0.18), (11.5, 455, 0.18), (17.4, 330, 0.6))]), 0.5, 1.2))

# The clock gets slower and heavier, and then there is nothing
save("tickstop", fit(*[(at, tock(f, v)) for at, f, v in ((0, 1500, 0.5), (0.4, 1200, 0.6), (0.85, 1450, 0.75), (1.4, 1100, 0.9), (2.1, 1000, 1.1))], (2.1, 0.8 * thump(48, 0.9))))

# Ice runs over everything: many small cracks, a falling glass tone
r = np.random.default_rng(4); sec = 1.5; ice = np.zeros(int(sec * R))
for _ in range(70):
    at = r.beta(1.3, 2.2) * (sec - 0.1); c = r.uniform(0.2, 1) * noise(0.03, 1800, 9500) * np.exp(-T(0.03) * 190); i = int(at * R); ice[i:i + len(c)] += c
save("ice", fit(ice, 0.4 * slide(2600, 500, sec, 0.6) * np.exp(-T(sec) * 3), 0.7 * thump(52, 0.9)))

# The air of the stopped town: a low hum, thin glass tones that hang, no life at all
sec = 40; t = T(sec); hum = 0.6 * np.sin(2 * np.pi * 48 * t) + 0.4 * np.sin(2 * np.pi * 72.3 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.09 * t))
glass = sum(np.sin(2 * np.pi * f * t) * np.clip(np.sin(2 * np.pi * t / p + k), 0, 1) ** 3 for k, (f, p) in enumerate(((1244.5, 11), (1318.5, 13), (1864.7, 17))))
save("stillair", fade(0.6 * hum + 0.28 * noise(sec, 150, 700) + 0.05 * glass, 0.6, 1.5))

# Slippers of an old man on stone, slowly nearer, with his watch
def slip(v): return v * fit(0.6 * thump(85, 0.25), 0.8 * noise(0.16, 500, 3200) * np.sin(np.pi * T(0.16) / 0.16) ** 2)
save("slippers", fit((0, slip(0.4)), (0.6, slip(0.6)), (1.2, slip(0.8)), (1.8, slip(1.0)), (0.3, 0.25 * tock(1400)), (0.9, 0.3 * tock(1200)), (1.5, 0.35 * tock(1400))))

# Time runs again: the tone climbs, the ice breaks, the clock beats
sec = 1.3; up = slide(120, 900, sec, 2.0) * (T(sec) / sec) ** 2 + 0.6 * noise(sec, 400, 5000) * (T(sec) / sec) ** 3
save("timeback", fit(0.7 * up, (1.28, own("whoosh") * 0.5 / np.abs(own("whoosh")).max()), (1.28, 0.8 * thump(70, 0.5)), (1.28, tock(1500, 0.7))))
save("rewind", fade(m.band(slide(1800, 240, 0.8, 0.7) * np.sign(np.sin(2 * np.pi * 21 * T(0.8))), 200, 5000) + 0.5 * noise(0.8, 700, 5000) * np.linspace(1, 0.1, int(0.8 * R)), 0.02, 0.1))

# The old watch in the hand, alone
save("watch", fit(*[(0.5 * i, tock(1500 if i % 2 else 1200, 0.9)) for i in range(12)]))
