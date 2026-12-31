---
name: voice-and-sound
description: Turns a script into finished audio on the user's PC - Malayalam (or other language) character voices with feeling, natural pauses and even loudness, plus music, sound effects and silences, mixed into one file. Use it whenever the user sends or pastes a script, dialogue or story and wants it spoken, voiced, narrated or dubbed, sends a voice file made in Google AI Studio or ElevenLabs for one of our scripts, or asks for voices, voice-over, sound design, sound effects, background music, another take of a line, or "make the audio", even if they do not say "skill" and even when no video is wanted. For drawing the video afterwards use story-video.
---

# Voice and sound

**For a Power Naadu cartoon story** first read `../story-video/references/house-style.md`: the fixed music, volumes and pauses, and the Style words of every person, so that voices stay the same from video to video. Start `story.json` from `../story-video/templates/story.json`, not from the example below.

**First decide who makes the voice.** For Power Naadu stories the user does it in Google AI Studio (section "The user makes the voice"), because the voices of the local model sounded childish to them. The local model is for everything else, or when the user asks for it.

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

## The user makes the voice

1. **Give the script** in one block to paste, ready for two speakers. The user likes it acted, not read, so it has four parts: one sentence that says to act it and not to speak the words in [brackets]; CHARACTERS (age, voice, how they feel about each other; Unni is a grown man, warm, cheeky, never childish or like a news reader); PACE; SCRIPT. In the script every line has a feeling in English, more exact than one word (`[completely flat, tired of him, slow]`), changes of feeling inside the line, and `[pause]`. Name the two or three lines that matter most.
   **One script, one run, one tab, two voices** (the user's rule, 31 December 2026). Never split a story into several runs.
   - Speaker 1, male: the narrator and the men. The narrator is usually a warm, happy, excited man; his mood may change with the story. Speaker 2, female: the women, grandmothers and small children.
   - Each character gets a fixed sound in Style, repeated in the same words in every turn of theirs, then the feeling: `deep, booming, slow, pompous` (politician), `thin, nasal, clipped` (doctor), `gruff, loud` (Shashi), `shaky, slow, old and sweet` (grandmother), `high-pitched, squeaky` (small boy), `low, slow, dry` (teacher). Pitch, speed and texture make a new person; a feeling alone does not.
   - **AI Studio gives only two voices in a tab, so every script must already contain the tone changes that turn two voices into many people** (asked for by the user, 31 December 2026). Do this unasked, for every person in every script. Change two or three of these for each person, subtly, so that it still sounds like a real human and not like a parody:
     pitch (low, natural, high) · speed (slow, quick, clipped) · texture (gruff, thin, nasal, breathy, shaky, smooth) · energy (sleepy, calm, bouncy) · way of speaking (formal speech, gossiping, whining, bossy, dry) · `<short pause>`, `<sigh>` or `<laugh>` as a habit of one person.
     No two people of the same speaker may share pitch and speed. The narrator stays the most natural one, without a special texture. Before giving the script, list the people of each speaker with their features and compare them. The fixed words of known people are in `../story-video/references/house-style.md`; add new people there.
   - When two characters of one speaker talk directly after each other, make their sounds opposites, or let the line in between go to the other speaker.
   - Write it to `stories/<name>/voice-script.txt` in story order and give it in one block. `stories/27-enikkariyam/voice-script.txt` is the example.
   **Gemini 3.8 TTS** (what the user has now) reads the text exactly as written, so the form is different: no opening instructions and nothing in [square brackets]. Give turns in speaking order, each with Speaker, Style and Text. Style is a short English phrase for the whole turn (`shocked, shouting upward`), about sound and feeling, without naming an age or gender. Momentary sounds stand in the text in English with angle brackets: `<gasp> <laugh> <sigh> <scream> <short pause> <long pause>`; no sound effects. A change of feeling is a new turn. One run takes at most 2 speakers, both with prebuilt voices: all characters share these two, as above. Source: https://aistudio.google.com/docs/speech-generation
2. **Look at the recording.** Copy it to `out/<name>/voice.wav`, then

   ```
   .venv-captions/Scripts/python .claude/skills/voice-and-sound/scripts/cut_voice.py look out/<name>/voice.wav
   ```

   It prints every stretch of speech with its loudness, and the words that were heard. Malayalam is heard badly: use it only for the order and the times. Say which lines are missing, wrong or very quiet, and give these lines again with a feeling. Two lines without a gap between them: look closer with `look <file> 4 10`.
3. **Cut it:** `cut_voice.py cut out/<name>/voice.wav <story> 0.02-3.36 4.00-9.34 ...`, one piece for each line, in order. It writes `stories/<story>/voice/line01.wav` and so on. The mixer uses these as they are, on every PC, and needs no model.
4. **Write `story.json`** as below, without tags in `text`. `"loud"` 1.15 for shouts and 0.65 for a whisper, `"bgm": 0.55` at the top because the user wants the music subtle, `"pause"` about 0.9 after a joke. Then `PY sound <story>`.

These recordings stay on this PC with the story: stories are not in git.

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
- `at`: 0 = start of the line, 1 = its end with the pause, `"end"` = the moment the words stop. When a `pause` changes, sounds at fractions move too: for a riser use `"end"` with `"ends": 1`. In `shots.json` a fraction is a part of the words only.
- Below 0 is before the line: `{"at": -0.8, "sfx": "powerdown"}` falls into the pause before it. Read the printed time and put the picture there with `after`.
- For a Power Naadu story leave `narrator` out.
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

- Posts with the local voice need the credit: `This audio was created with Boson AI's Higgs Audio - https://www.boson.ai/higgs-audio`. With only recordings from Google AI Studio: `AI voices made with Google AI Studio`. Label realistic AI content.
- Copy a real person's voice only with their clear permission. Never put such a recording in the repository: it is public.
- No post, push or large download without a yes.
