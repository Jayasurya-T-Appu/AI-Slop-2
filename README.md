# AI-Slop-2: from a script to a finished video

A script becomes voices with feeling, music and effects, and then a 3D block-character video with big captions. Two PCs share the work through this repository.

| Who | Does | With |
|---|---|---|
| Writer's PC | story, feelings, sounds, camera shots | Claude Code and the two skills |
| Render PC | voices, sound mix, pictures, finished video | `1 - SETUP (once).bat`, `2 - MAKE VIDEO.bat` |

On the render PC, start with `READ ME FIRST.txt`.

## The way of one video

```
script -> sound/stories/<name>/story.json    words, feelings, music, effects     in git
       -> public/stories/<name>.json         camera shots, tied to the lines     in git
   git push, git pull
       -> sound/work/<name>/                 each spoken line, kept for reuse    render PC
       -> public/voice/made/<name>.mp3       finished sound, and .json with the times
       -> videos/<name>.mp4                  the finished video
```

Shots are tied to spoken lines ("line 3", "end of line 3") and not to seconds, so the picture fits the voices of whichever PC makes them.

## Map: what comes from this repository

| Part | Where |
|---|---|
| How to make voices and sound (skill) | `.claude/skills/voice-and-sound/` |
| Feeling tags such as `[scared]`, `[whispers]`, `[laughs]` | `.claude/skills/voice-and-sound/scripts/voice_tags.py` |
| Natural pauses, even loudness, clearer tone, mixing | `sound/app/make_video.py` |
| The voice program for the graphics card | `sound/app/higgs_voice.py` |
| The narrator's voice, the same on every PC | `sound/assets/narrator/` |
| Tunes and recorded effects | `sound/assets/audio/` |
| How to direct shots (skill) | `.claude/skills/story-video/` |
| Characters, faces, clothes, light, captions | `src/components/` |
| Places: hallway, village, rooms | `src/sets/` |
| Acting, cameras, checks of a plan | `src/story/` |
| Setup, with fixed versions and checksums | `setup/`, `package-lock.json` |
| The program behind MAKE VIDEO | `scripts/make-video.mjs`, `scripts/story.py` |

## Map: what setup downloads on the render PC (not in git)

| Part | Size | Where | From |
|---|---|---|---|
| Voice model Higgs TTS 3 | 9.3 GB | `tools/models/` | huggingface.co |
| Python and its packages | 3.6 GB | `tools/python/` | python.org, pypi.org, pytorch.org |
| Node.js, if the PC has none | 35 MB | `tools/node/` | nodejs.org |
| Video program and its browser | about 1.1 GB | `node_modules/` | npmjs.com, remotion.dev |
| Where the voice is on this PC | tiny | `sound/local.json` | written by setup |

If the old video maker `Roblox-Video-Setup` is on that PC, setup can use its voice model and Python instead of downloading them. Then that folder must stay.

## Good to know

- To send exactly the voices that were approved on the writer's PC, run `story.py sound <name> --lock` there and push. The render PC then uses those recordings and makes none.
- This repository is public: no private recordings, names, passwords or keys.
- Every post needs the credit in `videos/<name>-post.txt`, because the licence of the voice asks for it.
- Sources of the sounds: `public/sfx/CREDITS.md`, `sound/assets/audio/sfx/credits.json`.
