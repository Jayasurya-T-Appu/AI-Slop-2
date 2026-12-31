# AI-Slop-2: from a script to a finished video

A script becomes voices with feeling, music and effects, then a 3D block-character video with big captions, a cover image and the texts for Instagram and YouTube. This repository holds the tools. The stories themselves stay on the writer's PC and are not in git; to make one on another PC, copy its folder there by hand.

| Who | Does | With |
|---|---|---|
| Writer's PC | story, feelings, sounds, camera shots, cover idea, post texts | Claude Code and the two skills |
| Render PC | voices, sound mix, cover, video | `1 - SETUP (once).bat`, then `MAKE VIDEO.bat` in a story, or `3 - MAKE MANY VIDEOS.bat` for a queue |

On the render PC, start with `READ ME FIRST.txt`.

## One story, one folder (not in git)

```
stories/<name>/
  story.json        words, feelings, music, effects          from the writer
  shots.json        camera shots, tied to the spoken lines   from the writer
  cover.json        title and idea of the cover              from the writer
  post.txt          titles and descriptions for posting      from the writer
  MAKE VIDEO.bat    double-click                             made by story.py new
  <name>.mp4        the finished video                       made on the render PC
  cover.jpg         the finished cover                       made on the render PC
  sound/            the sound mix, and log.txt               made on the render PC
```

There are two channels: Power Naadu in Malayalam and BloxTales in English. A folder that ends in `-en` is an English video, so `15-robot` and `15-robot-en` are the same story in both languages. In `3 - MAKE MANY VIDEOS.bat`, tick Malayalam, English or both.

Shots are tied to spoken lines ("line 3", "end of line 3") and not to seconds, so the picture fits the voices of whichever PC makes them.

## Map: what comes from this repository

| Part | Where |
|---|---|
| How to make voices and sound (skill) | `.claude/skills/voice-and-sound/` |
| Feeling tags such as `[scared]`, `[whispers]`, `[laughs]` | `.claude/skills/voice-and-sound/scripts/voice_tags.py` |
| Natural pauses, even loudness, clearer tone, mixing | `sound/app/make_video.py` |
| The voice program for the graphics card | `sound/app/higgs_voice.py` |
| The narrator's voice, the same on every PC | `sound/assets/narrator/` |
| The voices of the English channel, the same on every PC | `sound/assets/voices/bloxtales/` |
| Tunes and recorded effects | `sound/assets/audio/` |
| How to direct shots (skill) | `.claude/skills/story-video/` |
| Characters, faces, clothes, light, captions | `src/components/` |
| Places: hallway, village, rooms | `src/sets/` |
| Acting, cameras, checks of a plan | `src/story/` |
| Setup, with fixed versions and checksums | `setup/`, `package-lock.json` |
| The program behind MAKE VIDEO | `scripts/make-video.mjs`, `scripts/story.py` |
| The window that makes many stories one after another | `scripts/bulk.ps1` |
| Painting the cover | `scripts/cover_art.py`, its title in `src/story/Cover.tsx` |

## Map: what setup downloads on the render PC (not in git)

| Part | Size | Where | From |
|---|---|---|---|
| Audio model Higgs TTS 3, for the voices | 9.3 GB | `models/audio/higgs-tts-3-4b/` | huggingface.co |
| Image model FLUX.2 klein 4B, for the cover | 8.3 GB | `models/image/flux-2-klein-4b/` | huggingface.co |
| No video model: our own 3D code draws the videos | 0 | `models/video/` | |
| Python and its packages, the same versions as on the writer's PC | 3.2 GB | `tools/python/` | python.org, pypi.org, pytorch.org |
| ComfyUI, runs the image model | 14 MB | `tools/comfyui/` | github.com |
| Node.js, if the PC has none | 35 MB | `tools/node/` | nodejs.org |
| Video program and its browser | about 1.1 GB | `node_modules/` | npmjs.com, remotion.dev |
| What this PC uses | tiny | `sound/local.json` | written by setup |

If the old video maker `Roblox-Video-Setup` is on that PC, setup uses its models and Python and downloads only the rest.

## Good to know

- To send exactly the voices that were approved on the writer's PC, run `story.py sound <name> --lock` there before you copy the story folder. The render PC then uses those recordings and makes none.
- This repository is public: no private recordings, names, passwords or keys.
- Every post needs the voice credit in `post.txt`, because the licence of the voice asks for it.
- The image model is Apache 2.0, free also for videos that earn money.
- Sources of the sounds: `public/sfx/CREDITS.md`, `sound/assets/audio/sfx/credits.json`.
