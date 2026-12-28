"""The sounds of this story. Run from the project folder with the Python in sound/local.json"""
import sys; sys.path.insert(0, ".claude/skills/voice-and-sound/scripts"); from sound_kit import *
story("14-biscuit-tin"); folder = sys.modules["sound_kit"].folder; folder.mkdir(exist_ok=True)

# The lid of a thin round tin: it scrapes, then pops free and rings a little
scrape = noise(0.55, 1800, 7000) * (0.35 + 0.65 * np.abs(np.sin(2 * np.pi * 7 * T(0.55)))) * np.linspace(0.3, 1, len(T(0.55)))
pop = fit(0.8 * thump(150, 0.2), 0.5 * ring([610, 1370, 2290, 3130], 0.9, 6))
lid = fit(0.22 * scrape, (0.12, 0.16 * creak(0.5)), (0.56, pop / np.abs(pop).max()))
save("lidopen", lid)

# The lid opens, silence, a hand on cloth, and the eyes fill: soft water, two drops
r = np.random.default_rng(8); sec = 1.2; water = np.zeros(int(sec * R) + R)
for _ in range(46):
    d = r.uniform(0.02, 0.055); f = r.uniform(700, 1900); at = int(r.uniform(0, sec) * R); b = r.uniform(0.2, 1) * slide(f, f * r.uniform(1.2, 1.7), d) * np.sin(np.pi * T(d) / d) ** 2; water[at : at + len(b)] += b
water = water[: int(sec * R)] * np.sin(np.pi * T(sec) / sec) ** 0.6
drop = lambda f: slide(f, f * 1.8, 0.07, 0.6) * np.exp(-T(0.07) * 35)
save("lidtears", fit(lid / np.abs(lid).max(), (1.5, 0.1 * swish(0.5, 300, 1800)), (2.3, 0.42 * water / np.abs(water).max()), (3.2, 0.34 * drop(900)), (3.42, 0.26 * drop(1150))))

# The lid goes back on, gently
save("lidclose", fit(0.7 * thump(130, 0.2), 0.3 * ring([540, 1210, 2050], 0.4, 11)))

# A music box, own simple tune in D, under the words of Amma
note = lambda f, v=1: v * ring([f, f * 2.01, f * 3.98], 1.9, 2.6) * np.minimum(1, T(1.9) * 400)
D, E, Fs, A, B, d = 587.3, 659.3, 740.0, 880.0, 987.8, 1174.7
tune = [(0, Fs), (0.5, A), (1, d), (2, B), (2.5, A), (3, Fs), (4, E), (4.5, Fs), (5, A), (6, D), (6.5, Fs), (7, A), (8, d)]
save("musicbox", fit(*[(s, note(f)) for s, f in tune], *[(s, note(f / 4, 0.7)) for s, f in ((0, D), (2, B), (4, A), (6, D), (8, D))]))

# Nothing for a second, then somebody bites into a biscuit, chews, bites again, and a small "wah"
def bite(seed, sec=0.3):
    g = np.random.default_rng(seed); x = np.zeros(int(sec * R) + R)
    for _ in range(38):
        n = int(g.uniform(0.002, 0.009) * R); at = int(sec * g.beta(1.2, 2.6) * R); x[at : at + n] += g.uniform(0.2, 1) * g.normal(size=n) * np.linspace(1, 0, n)
    return m.band(x[: int(sec * R)], 700, 7500)
unit = lambda x: x / np.abs(x).max()
def brass(f0, f1, sec):
    t = T(sec); f = (f0 + (f1 - f0) * (t / sec) ** 2) * (1 + 0.018 * np.sin(2 * np.pi * 6.2 * t) * np.clip(t * 3, 0, 1)); p = 2 * np.pi * np.cumsum(f) / R
    return fade(np.tanh(1.3 * sum(np.sin(k * p) / k ** (1.1 + 0.9 * np.abs(np.cos(np.pi * t / min(sec, 0.45)))) for k in range(1, 9))), 0.03, 0.09)
wah = fit((0, brass(311, 305, 0.24)), (0.27, brass(294, 288, 0.24)), (0.54, brass(277, 236, 0.8)))
chew = lambda s: 0.3 * unit(bite(s, 0.16))
save("crunch", fit((1.0, unit(bite(1))), (1.42, chew(2)), (1.68, chew(3)), (2.05, 0.95 * unit(bite(4))), (2.45, chew(5)), (2.7, chew(6)), (2.75, 0.5 * unit(wah))))
