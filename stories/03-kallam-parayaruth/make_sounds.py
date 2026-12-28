"""The sounds of this story. Run from the project folder with the Python in sound/local.json"""
import shutil, sys; sys.path.insert(0, ".claude/skills/voice-and-sound/scripts"); from sound_kit import *
story("03-kallam-parayaruth"); folder = sys.modules["sound_kit"].folder; folder.mkdir(exist_ok=True)
own = lambda name: np.array(m.read_audio(Path("public/sfx") / f"{name}.wav"), float)
# Shared with story 02
for name in ("rewind", "town"): shutil.copyfile(f"stories/02-samayam-chodikkaruth/sounds/{name}.wav", folder / f"{name}.wav")


def stretch(f0, f1, sec, bend):
    """A slide whistle with a rubbery wobble, over something heavy that creaks"""
    t = T(sec); wobble = 1 + 0.05 * np.sin(2 * np.pi * 9 * t); f = (f0 + (f1 - f0) * (t / sec) ** bend) * wobble
    p = 2 * np.pi * np.cumsum(f) / R; return (np.sin(p) + 0.3 * np.sin(2 * p)) * np.minimum(1, (sec - t) * 12) + 0.35 * creak(sec)[:len(t)]


save("grow", fit(stretch(190, 900, 1.05, 1.4), (1.0, 1.1 * thump(50, 0.4))))
save("shrink", fit(stretch(1000, 170, 0.95, 0.7), (0.93, 0.6 * ring([880, 1320], 0.25, 14))))
