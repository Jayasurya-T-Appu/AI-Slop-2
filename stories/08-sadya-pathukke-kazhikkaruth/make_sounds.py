"""The sounds of this story. Run from the project folder with the Python in sound/local.json"""
import shutil, sys; sys.path.insert(0, ".claude/skills/voice-and-sound/scripts"); from sound_kit import *
story("08-sadya-pathukke-kazhikkaruth"); folder = sys.modules["sound_kit"].folder; folder.mkdir(exist_ok=True)
own = lambda name: np.array(m.read_audio(Path("public/sfx") / f"{name}.wav"), float)
# Shared with story 02
for name in ("rewind", "town"): shutil.copyfile(f"stories/02-samayam-chodikkaruth/sounds/{name}.wav", folder / f"{name}.wav")
