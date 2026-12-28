---
name: voice-and-sound
description: Turns a script into finished audio on the user's PC - Malayalam (or other language) character voices with feeling, natural pauses and even loudness, plus music, sound effects and silences, mixed into one file. Use it whenever the user sends or pastes a script, dialogue or story and wants it spoken, voiced, narrated or dubbed, or asks for voices, voice-over, sound design, sound effects, background music, another take of a line, or "make the audio", even if they do not say "skill" and even when no video is wanted. For drawing the video afterwards use story-video.
---

# Voice and sound

Script in, `stories/<nn-name>/sound/<nn-name>-full.wav` out. The voice is Higgs TTS 3 through `sound/app/make_video.py`. The finished sound is also copied to `public/voice/made/`, where the skill `story-video` draws the picture to it.

The owner approved this sound on 28 December 2026: natural pauses, even loudness, clearer tone, the current manly narrator. Do not change the narrator, the pause lengths or the tone without asking.

`sound/local.json` (not in git) says where Python and the voice model are on this PC. Voices need the NVIDIA card with about 10 GB free, so never make voices while a video is rendering. Without that card, `--plan` still works. A first version of this skill lives in `F:\AI-Instagram\Roblox-Video-Setup`: a change made there does not arrive here by itself.

## 1. Read the script

- **Short.** Stories are 30 to 55 seconds: about 10 to 13 short lines, and at most 49 s with `--plan`, because real voices take about a tenth longer. Too long: cut lines, never raise the tempo.
- **Easy words.** Mainly everyday Malayalam. Where the Malayalam word is hard or bookish, use the English word people really say (password, enjoy). In `story.json` write it in Malayalam letters for the voice; the list `ENGLISH` in `src/story/plan.ts` shows it as English in the captions, and the rule board and the cover title may have English letters directly.
- **Keep the user's words.** Fix nothing silently. If a line is English or Malayalam in English letters, write it in Malayalam script, and show those lines with their English meaning before making voices. The same if a line must be split or shortened. If the script is already in Malayalam, go on without asking.
- **Feeling tags** in the script, as in ElevenLabs, are the user's own directing. Keep them in `text`: `"[scared] [whispers] ആരാ... [pause] അവിടെ?"`. The program turns them into this model's tags and leaves them out of the captions. All words: `scripts/voice_tags.py`. Without tags, you choose the feeling, with `tone` or with a tag.
  - Feelings: `[happy] [excited] [funny] [scared] [angry] [sad] [surprised] [confused] [calm] [serious] [loving] [sarcastic]` and more. A line has one feeling: a tag in the middle that changes it means two lines, so split there and say so.
  - Manner: `[whispers] [shouts] [sings] [deep] [slow] [fast]`. Sounds, at their place: `[laughs] [sighs] [cries] [screams] [coughs] [sniffs]`. Silence: `[pause] [long pause]`.
- Stage directions, `(laughs)`, `[door opens]` are not spoken: they become tags and sounds.
- No speaker names? One narrator. Unclear who speaks? Ask one question.
- A script of the user that is over 55 seconds: say so, and offer a shorter version or two parts.

### English stories, for BloxTales

The folder name ends in `-en`, and `story.json` has `"language": "en"` and `"voice": {"style": "talk", "seed": 7, "tempo": 1.0, "flow": "natural", "cast": "bloxtales"}`, without `narrator`. Every person then has a voice of their own from `sound/assets/voices/bloxtales/`: a line with `"by": "max"` uses `max.wav`, a line without `by` uses `narrator.wav`. Use these names in `characters`, with `"voice": 0`. Write plain, everyday English that people everywhere know, with no Kerala words. Lines need no `en`.

## 2. Direct it

Read `references/directing.md`. Then decide the curve of the story, the feeling of each line, the tune, the sounds and the silences.

## 3. Write `stories/<nn-name>/story.json`

Next free number. Look at the existing folders, never write into one that belongs to another story.

```json
{
 "title": "...", "language": "ml", "tune": "tiptoe", "look": "studio", "sets": true, "sound": "wide", "captions": "word", "captionY": 0.73, "music": {"volume": 0},
 "voice": {"style": "talk", "seed": 7, "tempo": 1.0, "flow": "natural", "narrator": "blox-machan"},
 "characters": {"unni": {"pos": [-2, 5]}, "appu": {"pos": [2, 5], "voice": -2.5}},
 "lines": [
  {"by": "unni", "text": "എടാ, അത് കേട്ടോ?", "en": "Hey, did you hear that?", "tone": ["emotion:fear", "prosody:expressive_high"], "around": "night",
   "do": [{"at": "end", "sfx": "heart", "vol": 0.6}], "pause": 1.2, "hush": ["end", 1]},
  {"by": "appu", "text": "അത് എന്റെ വയറാ!", "en": "That is my stomach!", "tone": ["emotion:amusement", "prosody:expressive_high"], "do": [{"at": "end", "sfx": "ding"}]}
 ]
}
```

- `"flow": "natural"` and **no `gap`**: a `gap` switches the old, rushed sound on.
- `at`: 0 = start of the line, 1 = its end with the pause, `"end"` = the moment the words stop.
- For a Power Naadu story leave `narrator` out: that series is spoken on the friend's PC.
- Every other key: `sound/HOW TO WRITE A STORY.txt`. It also explains `shots`, `pos`, `pose` and `face`: those belong to the old drawing part and do nothing here.

## 4. Make it

`PY` is `.venv-captions/Scripts/python scripts/story.py`, run from the project folder.

```
PY sound --sounds            sounds and tunes that exist
PY sound <story> --plan      check timing and sounds first, seconds
PY sound <story>             voices + mix, then hands the sound to the video
PY sound <story> --redo 3    another take of line 3
```

Voices take about half a minute to a minute for each line, longer when another program uses the graphics card. Run it in the background. Finished lines are kept: changing sounds, music or pauses only mixes again.

**A new line in the middle records all later lines again,** because the file in `sound/work/<story>/voice/` begins with the number of the line. When the user likes a recording, save it: after the new line, copy `line09-<code>.wav` to `line10-<code>.wav` (same code) before `PY sound`. The code also depends on the previous line of the same person; if it comes out different, copy the old file over the new one and mix again. Compare the lengths afterwards.

The script prints a `Check:` list. Fix what it names (a sound too loud under words, a missed pause, a strange length) and run again.

## 5. Hand over

Claude cannot hear. Never call the result "good": say what was measured and ask the user to listen. Give the full path of the `-full.wav`, and the `-voices.wav` next to it, with a short table: line, English meaning, feeling, sounds.

| The user says | Do |
|---|---|
| line 3 sounds wrong | `--redo 3` |
| a word is wrong | write it as it sounds in `say`, then run again |
| more or less feeling | other `tone`, or a comma or `...` in the text |
| sound too loud, too early | `vol`, `at`, then run again (seconds) |
| now make the video | the skill `story-video`, from its step 3 |

## Rules

- Posts need the credit: `This audio was created with Boson AI's Higgs Audio - https://www.boson.ai/higgs-audio`. Label realistic AI content.
- Copy a real person's voice only with their clear permission. Never put such a recording in the repository: it is public.
- No post, push or large download without a yes.
