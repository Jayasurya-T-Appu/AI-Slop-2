"""The sounds of this story. Run from the project folder with the Python in sound/local.json"""
import shutil, sys; sys.path.insert(0, ".claude/skills/voice-and-sound/scripts"); from sound_kit import *
story("04-onnumilla"); folder = sys.modules["sound_kit"].folder; folder.mkdir(exist_ok=True)
own = lambda name: np.array(m.read_audio(Path("public/sfx") / f"{name}.wav"), float)
# Shared with story 02
for name in ("rewind", "town", "slippers"): shutil.copyfile(f"stories/02-samayam-chodikkaruth/sounds/{name}.wav", folder / f"{name}.wav")

# Everybody runs: many feet, shutters that slam, and then nothing
r = np.random.default_rng(8); sec = 1.9; y = np.zeros(int((sec + 0.6) * R))
for _ in range(75):
    at = sec * r.beta(1.2, 2.0); v = (1 - at / sec) ** 0.6 * r.uniform(0.3, 1)
    foot = v * fit(0.7 * thump(r.uniform(85, 150), 0.12), 0.5 * noise(0.05, 500, 3500) * np.exp(-T(0.05) * 70)); i = int(at * R); y[i:i + len(foot)] += foot
slam = own("locker-slam"); slam = slam / np.abs(slam).max()
save("runaway", fit(y, *[(at, v * slam) for at, v in ((0.55, 0.9), (0.95, 1.2), (1.45, 1.5))]))
wind = own("wind-loop"); wind = wind / np.abs(wind).max(); f = int(0.5 * R); long = np.zeros(int(22 * R) + len(wind)); at = 0
w = wind.copy(); w[:f] *= np.linspace(0, 1, f); w[-f:] *= np.linspace(1, 0, f)
while at < 22 * R: long[at:at + len(w)] += w; at += len(w) - f
save("emptywind", fade(long[:22 * R], 0.4, 1.0))
