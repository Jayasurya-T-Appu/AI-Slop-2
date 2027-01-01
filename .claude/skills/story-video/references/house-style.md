# House style of Power Naadu: what never changes by itself

Read this first for every cartoon story. A new session knows nothing of earlier chats: what is fixed is written here or built into the code. Change a value only when the user asks, and then change it here too.

Look once at `look.jpg` (about 800 tokens). Left three: classic. Right three: painted. A new video must look like one of them.

## Start of a session

1. This file, then `animation-styles.md` (ask: classic or painted?).
2. From `cartoon.md` only what the story needs: search for the look, action, place or prop with grep. The long parts of `SKILL.md` about blocks, tea shop, festival and Amma's house are not needed for cartoons.
3. Copy the templates in `templates/` and fill them: `story.json`, `shots-classic.json` or `shots-painted.json`, `cover.json` (without `"finish"` and with a classic place for a classic video). Do not write the settings at their top from memory, and do not copy them from a story before 21.

## Structure of every script (the user's rule, 1 January 2027)

**Hook, then aha, then final hook.**

1. Hook: the strange thing or the danger in the first 2 to 3 s.
2. Aha: everything before it builds one question, and the answer comes shortly before 76 % of the video, where the channel loses viewers.
3. Final hook, only when another episode follows: a new open question right after the aha, then the call to comment and subscribe. A story without a next episode ends on its last joke.

Cut what belongs to none of the three.

## Picture

| | Value |
|---|---|
| Size | tall, 1080 x 1920, 30 pictures per second |
| Length | 45 to 53 s, about 20 lines, 37 to 43 shots, hook in the first 2 s |
| Captions | `"captions": "box"`, 2 to 4 `strong` words, `"box"` effects on 3 to 6 shots |
| End | `"tail": 0` |
| Narrator on screen | `ravi`, with `"speakers": { "": "ravi" }` |
| Painted colors | `rich` 0.8 (left out); 0.25 night, 0.4 sky and sea |
| Cover | `"titleStyle": "page"`, two or three big faces, the strange thing below the banner |

- The people are drawn by code (`src/toon/people.ts`), never by the image model: that keeps each face the same in every video. The image model paints only empty places.
- Always the same person for the same role: `shashi` the neighbor who boasts, `omana` the mother, `monu` the small boy, `muthashi` the clever grandmother, `mla` the politician, `sarasu` the neighbor, `teacher`, `secretary` (also as doctor or boss), `ravi` the narrator.
- A shared part in `src/toon/` or `src/story/` is changed only by adding something that is off when left out. Afterwards `npx tsc --noEmit`, `npm run toon-check` and a sheet of two shots of an older story (25 and 28), which must look as before.

## Sound

| | Value |
|---|---|
| Music | tune `tiptoe`, `"bgm": 0.55` |
| Voice settings | `talk`, seed 7, tempo 1.0, flow `natural`, breaths 0.5 (0.25 when the recording has loud breaths) |
| Effects | volume 0.3 to 0.45, one or two for each line |
| Pauses | 0.17 to 0.3 between lines, about 0.9 after a joke, silence before the punchline |
| Loudness of a line | 1; shouts 1.1 to 1.15, whisper 0.65 |

Sounds made for story 27 are in the library now and work in every story: `inflate` (something swells), `bonk` (hit on the head), `slideup` (rising whistle).

## Voices

The user makes them in Google AI Studio: one script, one run, two voices (`voice-and-sound`). To keep a person the same from video to video, use the same words for the sound of the voice and add only the feeling of the line behind them:

For the Shashi numbers series (stories 33 to 36) use `voice-sheet-shashi.md` instead of this table.

| Person | Speaker | Style, always in these words |
|---|---|---|
| Narrator | 1, male | by the theme of the story; usually warm, happy, excited storyteller |
| Shashi | 1 | gruff, loud |
| MLA | 1 | deep, booming, slow, pompous |
| Doctor | 1 | thin, nasal, clipped |
| Omana | 2, female | natural pitch, fast |
| Muthashi | 2 | shaky, slow, old and sweet |
| Monu | 2 | high-pitched, squeaky |
| Teacher | 2 | low, slow, dry |
| Sarasu | 2 | high, slow, sugary sing-song |
| Gulf uncle | 1 | high, thin, slow, lazy and stretched |
| Mahabali | 1 | slightly low, soft, round, unhurried, gentle and jolly |

Add a line here for each new speaking person. There are only two voices, so its words must differ in pitch or speed from everybody else of the same speaker, subtly and still human (features to change: `voice-and-sound`, "The user makes the voice").

**The narrator voice changes with the story.** The user chooses the AI Studio voice for each video by its theme (decided 31 December 2026). Do not ask for a fixed name and do not call another voice a mistake. In `voice-script.txt`, suggest in one line the mood that fits the theme (funny: warm, happy, excited; scary: low, slow, whispering; emotional: soft, calm), and use those words in the narrator's Style through the whole script. Speaker 1 also plays the men, so their Style words above matter more when the voice changes.

## Fewer tokens, same quality

1. One session for each story. The files carry the style over, not the chat.
2. Reuse the places in `public/places/`; two or three new ones for a story. Names say what they show: `lane`, `27-home`, `27-classroom`, `27-searoad`, `27-sea`, `27-clinic`, `27-junction`, `27-potholes`, `27-clouds`, `27-moon`. Do not open them to find out.
3. **From 1 January 2027 the user makes the painted places in another AI.** Give one ready prompt for each place, all in one message with the same style words (watercolour, tall 9:16, no people, no writing, open ground in the lower third), and save what they send as `public/places/<number>-<name>.jpg` (1216 x 2048). The local model below is only for when they ask for it.
3. New places: paint all at once with `--places` (three seeds), then
   `.venv-captions/Scripts/python scripts/place_sheet.py out/places out/places-sheet.jpg kitchen shop`
   and look at that one picture. Open a single one only when something looks doubtful, such as letters on a wall.
4. Check all shots on the sheets of `PY sheet <name>`, fix everything at once, and draw only the changed shots again with `--shots`.
5. More than about 30 shots: write the plan with a short Python file, as `stories/27-enikkariyam/plan.py`. Changing one line there is cheaper than editing long JSON.
6. After the render trust its own checks and look at one sheet of the riskiest moments, not at every picture.
7. Ask the user to send all wishes in one message.

Never save on: the look at every shot before the render, `npx tsc --noEmit` and `toon-check` after code changes, and the user listening once.

## No longer done

Google Flow videos, a `MAKE VIDEO.bat` for new stories (`PY sound` creates it: leave it out; `PY check` then names only that file), drawn sound words, several AI Studio runs.
