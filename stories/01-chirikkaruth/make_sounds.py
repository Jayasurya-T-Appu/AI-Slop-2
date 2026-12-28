"""The sounds of this story. Run from the project folder with the Python in sound/local.json"""
import sys; sys.path.insert(0, ".claude/skills/voice-and-sound/scripts"); from sound_kit import *
story("01-chirikkaruth"); folder = sys.modules["sound_kit"].folder; folder.mkdir(exist_ok=True)
own = lambda name: np.array(m.read_audio(Path("public/sfx") / f"{name}.wav"), float)


def belly(sec, seed):
    """A stomach: low bubbles at uneven moments, each sliding in tone, over a soft growl."""
    r = np.random.default_rng(seed); y = np.zeros(int(sec * R)); at = 0.0
    while at < sec - 0.2:
        d = r.uniform(0.07, 0.2); f = r.uniform(65, 150); t = T(d)
        b = slide(f, f * r.uniform(1.2, 1.9), d); b = np.tanh(2.5 * (b + 0.4 * slide(2 * f, 2.9 * f, d))) * np.sin(np.pi * t / d) ** 0.7
        i = int(at * R); n = min(len(b), len(y) - i); y[i:i + n] += b[:n] * r.uniform(0.5, 1) * (0.5 + np.sin(np.pi * at / sec)); at += d * r.uniform(0.45, 0.95)
    t = T(sec); growl = slide(75, 48, sec) * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * t)) + 0.3 * noise(sec, 90, 420)[:len(t)]
    n = min(len(y), len(growl)); return m.band(y[:n] + 0.5 * np.tanh(2 * growl[:n]) * np.sin(np.pi * t[:n] / sec), 45, 1400)


slam = own("locker-slam"); slam = slam / np.abs(slam).max()
save("belly", belly(1.9, 5)); save("bellyshort", belly(1.2, 9))
save("lockers", fit(0.35 * slam, (0.75, 0.6 * slam), (1.35, 1.0 * slam), (1.35, 0.5 * thump(55, 0.7))))
save("schoolbell", own("school-bell")); save("lightsout", own("lights-out"))


def loop(name, sec):
    """A recording repeated without a hole: the ends melt into each other."""
    x = own(name); x = x / np.abs(x).max(); f = int(0.5 * R); y = np.zeros(int(sec * R) + len(x)); at = 0
    x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    while at < sec * R: y[at:at + len(x)] += x; at += len(x) - f
    return y[:int(sec * R)]


# The dark hallway: low hum, faint wind through a window, a lamp that buzzes now and then
sec = 85; t = T(sec)
hum = 0.5 * np.sin(2 * np.pi * 50 * t) + 0.35 * np.sin(2 * np.pi * 75.4 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * t)) + 0.2 * np.sin(2 * np.pi * 100.6 * t)
wind = m.band(loop("wind-loop", sec), 120, 1800); lamp = loop("lamp-buzz-loop", sec) * np.clip(np.sin(2 * np.pi * t / 9.7) * 3 - 1.6, 0, 1)
save("hallway", fade(0.5 * hum + 0.8 * wind / np.abs(wind).max() + 0.22 * lamp, 1.0, 1.5))
# Dread: a low, slightly wrong chord that grows until the tall man speaks
sec = 4.2; t = T(sec); grow = (t / sec) ** 1.8
save("dread", fade((slide(52, 58, sec) + 0.7 * slide(55, 62, sec) + 0.35 * slide(156, 185, sec) + 0.25 * noise(sec, 200, 900)) * grow, 0.1, 0.12))
# His steps: slow, heavy, nearer each time
step = lambda v: v * fit(thump(62, 0.5), 0.35 * noise(0.09, 300, 2200) * np.exp(-T(0.09) * 45))
save("steps", fit(step(0.45), (0.75, step(0.7)), (1.5, step(1.0))))
