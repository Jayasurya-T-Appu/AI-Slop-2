---
name: low-end-pc
description: The way to make a Power Naadu story when this PC has no NVIDIA card - script, AI Studio voice, shots, music and SFX are made here, git carries the story, and a friend's PC renders it with MAKE VIDEO. Covers both styles, classic and painted. Use it for every new video on a PC without an NVIDIA card (nvidia-smi is missing), and when the user says "low end PC", "low-end workflow", "friend will render", "I give you the audio first", "painted background prompts" or "cover prompt", even if they do not name the skill.
---

# Low-end PC: code here, render there

**What goes to GitHub** (the user's rule, 1 January 2027): code, plans, texts, prompts, pictures and the cut recordings in `voice/`. **Never** a video, the mixed sound in `sound/`, or the uncut recording. The recordings are taken out again after the render.

This PC writes and checks. The friend's PC (NVIDIA, 12 GB, setup done) renders. **Never render the full video here**: about 2.4 s for each picture on the CPU, 50 minutes for 50 seconds. Small stills (`PY sheet`) are fine and required.

This file gives the order and who does what. How to do each step well is in the other skills: `../story-video/references/house-style.md` first, then `voice-and-sound` and `story-video`. Where they differ from this file about covers, git or `MAKE VIDEO.bat`, this file wins.

`PY` = `.venv-captions/Scripts/python scripts/story.py`, run from the project folder.

## The flow

| | Step | Who | Classic | Painted |
|---|---|---|---|---|
| 1 | Script | both | yes | yes |
| 2 | Voice script with characters and emotions | Claude | yes | yes |
| 3 | Audio from Google AI Studio | user | yes | yes |
| 4 | Look at the audio, cut it into lines | Claude | yes | yes |
| 5 | Prompts for the backgrounds | Claude | - | yes |
| 6 | Background pictures | user | - | yes |
| 7 | Shots to the real audio, music and SFX | Claude | yes | yes |
| 8 | Post texts, cover prompt and reference | Claude | yes | yes |
| 9 | User listens and looks, changes | both | yes | yes |
| 10 | Push, with the recordings, without video | Claude, after a yes | yes | yes |
| 11 | Pull, open the story, `MAKE VIDEO` | friend | yes | yes |
| 12 | Cover picture from the prompt | user | yes | yes |
| 13 | Take the recordings out of git | Claude, after a yes | yes | yes |

**Stop and wait** after step 1 (yes to the script), 2 (audio), 5 (pictures) and 9 (yes to push). Do not plan shots before the audio is there: the timing comes from it. Ask for the style, classic or painted, with the script.

## 1-2. Script and voice script

- Idea, then Malayalam lines with the English meaning. 45 to 53 s unless the user wants another length.
- Voice script: `voice-and-sound`, "The user makes the voice". One script, one run, one tab, two voices; every turn has Speaker, Style (sound of the person, then the emotion) and Text. Fixed Style words of known people: `house-style.md`.
- `PY new <nn-name>` starts the folder. Save the script as `stories/<nn-name>/voice-script.txt` and give it in one block to paste.

## 4. The audio

1. Copy the file to `out/<nn-name>/voice.wav`. Keep the user's file as it is.
2. `.venv-captions/Scripts/python .claude/skills/voice-and-sound/scripts/cut_voice.py look out/<nn-name>/voice.wav`

   It prints the stretches of speech. Here it may then stop with `No module named 'faster_whisper'`: that only means no words are recognised. The stretches above it are complete. Match them to the script by order and length, and look closer with `look <file> 4 14` (parts under 15 s never need the recogniser).
3. More or fewer stretches than lines: say which lines are unsure, and ask. Claude cannot hear. Never guess silently.
4. `cut_voice.py cut out/<nn-name>/voice.wav <nn-name> 0.02-3.36 4.00-9.34 ...`, one piece for each line. This makes `stories/<nn-name>/voice/line01.wav` and so on. **Every line needs its file**: for a missing one the friend's PC uses the local AI voice.

## 5-6. Backgrounds, only for painted

- 3 to 5 places for a story; use `public/places/` again where it fits. Give all prompts in one message, each ready to paste, all with the same style words:

  > Soft watercolour painting with paper grain, warm natural light, Kerala. Tall picture, 9:16. [PLACE, TIME OF DAY, WHAT IS LEFT AND RIGHT.] Empty open ground in the lower third, calm and simple in the middle. Eye-level view. No people, no animals, no text, no letters, no signs, no border.

- Say the file name for each one: `<nn>-<place>`, such as `32-kitchen`.
- The user puts the pictures in `stories/<nn-name>/paintings/`. Make that folder with `PY new`, and copy `public/places/lane.jpg` into it as `style-reference.jpg`, to attach to every prompt. Leave the originals there unchanged; only the cropped copies in `public/places/` are used and pushed.
- Check each picture that comes: no people, no letters, open ground below, tall. Then crop to the middle and save 1216 x 2048 as `public/places/<nn>-<place>.jpg`, and the prompt as `.txt` beside it. Never stretch it.
- In the shots: `"place": "painted", "picture": "<nn>-<place>"`, with `"finish": "painted"` at the top. Rules: `../story-video/references/animation-styles.md`.

## 7. Shots, music and SFX

1. `story.json` from the template. Music is `"tune"` and `"bgm": 0.55`.
2. SFX go on the lines in `do`, on the thing that happens in the picture: `{"at": "end", "sfx": "bonk", "vol": 0.4}`. Volume 0.3 to 0.45, one or two on a line that needs them, silence before the punchline. List: `PY sound --sounds`. Guide: `voice-and-sound/references/directing.md`.
3. `PY sound <nn-name>` mixes voice, music and SFX in seconds, without a graphics card. Fix what `Check:` names. Put the picture on the printed time of each effect.
4. Shots with `line` and `at`, never `start`. Classic: `shots-classic.json`. Painted: `shots-painted.json`. More than 30 shots: a small `plan.py` that writes the JSON.
5. `PY sheet <nn-name>` and look at every shot. After code changes `npx tsc --noEmit` and `npm run toon-check`.

`sound/local.json` must exist. On this PC it holds only `{"python": "<full path of .venv-captions/Scripts/python.exe>"}`. That Python needs `numpy`, `pillow` and `av`.

## 8. Texts and cover

- `post.txt`: title and description for YouTube, caption for Instagram, tags (`story-video`, "The post texts"). Credit: `AI voices made with Google AI Studio`.
- `cover.json` in cartoon style, then `PY cover <nn-name>` (seconds). Copy `out/cover/<nn-name>-scene.png` to `stories/<nn-name>/cover-reference.png`: the real characters without a title. `cover.jpg` is a finished spare cover, and `MAKE VIDEO` draws it again.
- `cover-prompt.txt`: an English prompt for the user's image AI, which gets `cover-reference.png` with it. Say: keep these exact characters, faces and clothes; the scene and its one strange thing; the strong feeling; light and colors; tall 9:16; faces below the upper third, which stays calm for the title; no text. Below it the title in Malayalam, to put on afterwards, because image models misspell Malayalam.

## 9-10. Show, then push

1. Give the user `stories/<nn-name>/sound/<nn-name>-full.wav` and the sheets. Say that nobody has listened yet. Changes: only what they name.
2. `PY check <nn-name>` must say complete.
3. Stories are ignored by git. Let only this one through: in `.gitignore`, below `!/stories/README.txt`,

   ```
   !/stories/<nn-name>/
   /stories/<nn-name>/sound/
   /stories/<nn-name>/paintings/
   /stories/<nn-name>/*.mp4
   /stories/<nn-name>/*.srt
   /stories/<nn-name>/cover.jpg
   ```

   and for painted, directly below `/public/places/[0-9]*`, the line `!/public/places/<nn>-*`.
4. `git status --short -uall` must list `story.json`, `shots.json`, `post.txt`, `MAKE VIDEO.bat`, one `voice/lineNN.wav` for every line, the cover files, the painted places and changed code, and **no** .mp4. The repository is public: say once for each story that the recordings can be downloaded by anybody.
5. Commit and push only after a yes. Git here may have no name: use the one of the last commits with `git -c user.name=... -c user.email=...`, and change no settings.

## 11. What the friend does

Send this with the push:

> 1. GitHub Desktop: Fetch origin, then Pull.
> 2. Open `stories/<nn-name>` and double-click `MAKE VIDEO`.
> 3. Wait for READY and send back the folder.

Before the push, count `voice/line*.wav` against the lines: for a missing one `MAKE VIDEO` does not complain, it uses the local AI voice.

It mixes the same sound again from the recordings, draws the cover and renders. The story folder then holds `<nn-name>.mp4`, the Malayalam and English `.srt`, `post.txt`, `cover.jpg`, `cover-prompt.txt` and `cover-reference.png`.

A change after the render: change it here, push after a yes, friend pulls and runs `MAKE VIDEO` again.

## 13. After the render

When the user has the finished video and wants no more changes, and says yes: add `/stories/<nn-name>/voice/` to the lines of the story in `.gitignore`, then `git rm -r --cached stories/<nn-name>/voice`, commit, push. `--cached` keeps the files here; the friend's copy disappears with the next pull, so the video must be safe first.

This cleans the folder, not the history: git keeps every pushed file, and old commits still show it. One story is about 3 MB (one minute, 24 kHz, mono), so that is fine for a long time. Only rewriting the history makes the repository smaller. That breaks the friend's clone, so never do it unasked.
