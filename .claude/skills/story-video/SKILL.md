---
name: story-video
description: Turns a script, with or without a voice recording, into a finished 3D block-character video (Kerala places, school hallway, village, festivals; acting, sound effects, big word-by-word captions, a new shot on almost every sentence), with a painted cover image and the titles and descriptions for Instagram and YouTube. Use this whenever the user gives a script, story or narration together with a voice or audio file, says "make a video from this", "here is the script and the voice", "new episode", wants a cover, thumbnail, caption, title or hashtags for a story, asks for a story "like the tea shop one" or about a festival or event, or asks to change shots, acting, sounds or captions in a story video made earlier, even if they do not name the skill.
---

# Story video

The user gives a script and a voice. You return a finished video without asking them to do any step. You are the director: scripts handle timing, framing, captions and volume, and you decide what each sentence looks like.

Run everything from the project folder. `PY` below means `.venv-captions/Scripts/python scripts/story.py`.

## Start here for a cartoon story

Every new Power Naadu story is a cartoon. Read `references/house-style.md` first: fixed look, sound and voices, templates to copy, and how to work with few tokens. Where it differs from the text below, it wins.

## Which animation style

Cartoon stories have two, and the user is comparing their reach: **classic** (flat colors, ink lines) and **painted** (watercolour places, soft shadows). Read `references/animation-styles.md`, agree with the user on one before planning the shots, and fill in its table when a video is posted.

## Where the sound comes from

- **Only a script:** use the skill `voice-and-sound` first. It makes voices, music, effects and silences in one file, and writes the plan draft. Then start here at step 3.
- **A recording of a script that Claude wrote** (the usual way now, made by the user in Google AI Studio): the skill `voice-and-sound`, section "The user makes the voice", then step 3 here.
- **Any other finished recording:** start at step 1.

A sound from `voice-and-sound` is marked `"mixed": true` in `public/voice/made/<name>.json`. The video then adds no footsteps, rain or other effects, because they would play twice, and `sounds` in the plan is refused. To add a sound, change `stories/<name>/story.json` and run `PY sound <name>` again: finished voices are kept. Its output lists the time of each effect, so put the picture on it (a door opens when `creak` sounds). In a `storm` shot, each `thunder` flashes lightning by itself.

**Shots follow lines, not seconds.** For these stories write `"line": 3` instead of `"start"`, with an optional `"at"`: `0` is the first word (default), `0.5` the middle, `"end"` the moment the words stop, for a reaction or an effect in the pause. The friend's PC makes the voices again and they can be a little longer or shorter there, so fixed seconds would drift. Leave some room: shots between about 1 and 5 seconds, and no long runs.

**Without voices yet:** `PY sound <name> --plan` writes guessed times, enough for the plan and `PY sheet <name>`. So a story can be finished here without the graphics card doing the voices.

## Steps

1. **Collect the inputs.** Save pasted script text to `stories/<name>/script.txt`, unchanged. Choose a short name such as `late-for-class`. Without a recording, use `voice-and-sound`.
2. **Time the words.** `PY align <name> --voice "<file>" --script stories/<name>/script.txt [--language ta] [--format wide]`. It prints each sentence and the time of each word, and writes a plain draft to `stories/<name>/shots.json`. Tall (1080x1920) is the default. If it warns that the voice does not match the script, stop and tell the user. Without a script, leave out `--script`: the heard words are used, so read them for mistakes.
3. **Direct it.** Rewrite the draft plan, as described below. The draft shows the same smiling boy in every shot on purpose.
4. **Look at every shot.** `PY sheet <name>`, then open the picture it names (long stories get several: `out/<name>-shots-1.png`, `-2.png`...). It rejects a plan with mistakes and lists them all. Fix what looks wrong and redo only those shots with `--shots 4 13`.
5. **Render.** `PY render <name>` in the background, since a minute of video takes roughly two to three minutes. It then checks the length, black areas and cuts.
6. **Cover and post texts**, as described below. Every story gets both.
7. **If the friend makes the video,** `PY check <name>` lists what is still missing. Stories are never committed. The user copies `stories/<name>/` to the friend's PC by hand, with any `public/places/` pictures it uses. The friend opens it and double-clicks `MAKE VIDEO`: voices, cover and video come out in that folder. To send the exact voices the user has approved, run `PY sound <name> --lock` first: the friend's PC then uses those and makes none. When a video is posted, add `"finished": true` at the top of `shots.json`.
8. **Or deliver it here:** `stories/<name>/<name>.mp4` (where `PY render` saves it; `out/` is only for test pictures) with one or two lines about it. You cannot hear audio, so say that you only measured it and ask the user to listen once.

## Two channels

| | Power Naadu | BloxTales |
|---|---|---|
| Language | Malayalam, `"language": "ml"` | English for the whole world, `"language": "en"` |
| Folder | `stories/<name>/` | `stories/<name>-en/` |
| People | `unni` `appu` `amma` `police` `thief` and the other Kerala people | `hero` `zoe` `leo` `mom` `cop` `robber` `grandma` |
| Places | Kerala town, houses, tea shop | `ammaHouse` with `"home": {"style": "cosy"}`, school hallway |

The end of the folder name decides the language: `15-robot` and `15-robot-en` are two videos of one story, and the window shows them together. A story may also exist in one language only. Each folder is complete by itself: own lines, shots, cover and post texts, because spoken lengths and jokes differ. Never translate word for word: a joke about a Kerala habit needs another joke in English, or stays Malayalam only.

## One folder for each story

`PY new <name>` starts `stories/<name>/`; `PY sound` and `PY align` do it too. Nothing of a story is in git. Its parts: `story.json` (voices and sound, from `voice-and-sound`), `shots.json` (the plan), `cover.json`, `post.txt`, `MAKE VIDEO.bat`, and `script.txt`, `sounds/`, `voice/` when there are any. Made on each PC: `<name>.mp4`, `cover.jpg`, subtitles and `sound/`. `public/stories/` is only a copy that `scripts/sync-stories.mjs` makes: never edit it.

## The cover

`cover.json`: our 3D scene is drawn with the real characters, FLUX.2 klein paints it, and the title goes on top as real text.

```json
{
  "title": ["പവറുള്ളവരെ", "കാണാനില്ല!"],
  "part": "ഭാഗം 4",
  "shot": { "camera": "group", "focus": "hero", "place": "village", "time": "storm",
            "cast": [{ "look": "hero", "action": "idle", "face": "scared" }] },
  "paint": "A giant lightning bolt splits the sky behind the boy. Wet shining stones, warm window light.",
  "seed": 7
}
```

- Two big faces at most, one strange thing, the threat behind them. Use `close` or `medium` for one person and `group` for two, because the other cameras cut off the second one.
- `title`: 2 to 4 words on one or two short lines, white then yellow. `part` may be empty.
- `paint`, in English: only what is added or changed (light, weather, the strange thing). With two people, describe each one ("the scared boy with the green hat, and the laughing blond boy with the red hoodie"), or the painter may draw the same one twice. The program itself already says to keep the characters, to leave the top calm for the title, and to write no letters.
- Everybody must be visible down to the chest, with nothing touching the head: from a head behind a counter the painter makes a second person, and from a lamp above it a hat. A winking face can lose its eyes, open eyes stay.
- `PY cover <name>` paints it here in about two minutes; then look at `stories/<name>/cover.jpg`, also as small as a thumbnail. Not good: `--seed 8`, then write the best number into `cover.json`. Another PC can paint it slightly differently, so once the user likes one, run it with `--keep`: that sends this exact picture along.
- The voices, the cover and a render each need the graphics card: one at a time.

## The post texts

`post.txt` has four parts, in the language of the video. `PY check` measures them.

- **INSTAGRAM: CAPTION**: the joke in one line, a question for the comments, "tag a friend", the voice credit, hashtags.
- **YOUTUBE SHORTS: TITLE**: the surprise first, at most 100 characters.
- **YOUTUBE SHORTS: DESCRIPTION**: two lines, a line in English, the voice credit, hashtags.
- **YOUTUBE: TAGS**: separated by commas, at most 500 characters.
- At most 5 hashtags: two that trend now, one for the language, one for the kind of video, one for the channel. Trends pass, so ask the user when the list is more than a few weeks old. The credit names what really made the voice: the line of Boson AI exactly as in the template for the local voice (its licence asks for it), or `AI voices made with Google AI Studio`.
- Does another part follow? Say so in the caption.

## The plan

```json
{
  "voice": "late-for-class",
  "format": "tall",
  "shots": [
    {
      "start": 22.56,
      "text": "Suddenly, all the lights went out!",
      "camera": "wide",
      "focus": "hero",
      "time": "night",
      "cast": [
        { "look": "hero", "action": "idle", "face": "surprised" },
        { "look": "curlyBoy", "action": "idle", "face": "scared" }
      ],
      "sounds": [{ "sound": "lightsOut", "at": 22.5, "volume": 1 }]
    }
  ]
}
```

`stories/late-for-class/shots.json` (hallway) and `stories/third-knock/shots.json` (village, rooms, storm, 80 shots) are complete examples. All times are seconds from the start of the voice. A shot lasts until the next one starts. `cast` goes from left to right, 1 to 4 people. A `wide` shot may have an empty cast and no focus, to show only the place.

- **camera**: `close` strong feelings · `medium` talking, waving · `full` walking, running, sitting, jumping · `group` everyone · `side` lockers behind · `low` brave or threatening · `high` small or in trouble · `wide` a new place, or alone · `back` from behind. `"flip": true` films from the other side.
- **look**: `hero` (green beanie, yellow coat) · `girl` (red pigtails, purple coat) · `curlyBoy` (glasses, blue coat) · `spikyBoy` (blond, red hoodie, smallest) · `grandma` · `bram` (big boy, green hoodie) · `mayor` (top hat) · `guard` (helmet) · `tallMan` (pale, long dripping coat, wide hat) · `tallManNoHat`
- **action**: `idle` `talk` `walk` `run` `wave` `sitDown` `sit` `lookBehind` `cheer` `point` `think` `shiver` `sad` `laugh` `bow` `knock` `brace` (arms out, holding a door shut) `thrown` `wipeShoe` `hold` `hide` (lying down, only in the room spot `bed`) `carried` (beside someone who runs)
- **turn** (optional, per person, radians): 1.0 to 1.3 faces the door on the right, for `knock`
- **holding** (optional, per person): `hat` `torch` `package`, with the action `hold`
- **face** (optional): `happy` `scared` `surprised` `sad` `angry` `sleepy` `laughing` `winking` `confused` `inLove`
- **place** (optional): `hallway` (school, the default) · `village` (a street from a river up to an old castle) · `room` (inside the houses, with **spot** `bedroom` (default) `bed` `mayor` `kitchen`)
- **place** `town` (the series town, Thiruvananthapuram): **spot** `station` (default) `terminal` `board`; camera `sign` with an empty cast reads the rule board, whose words are `rule` at the top of the plan; `"frozen": true` (night only) stops time: everybody turns to ice. A person with `"frozen": true` is ice too. `"people": false` empties the streets. No walking or running there. Looks `unni`, `appu`, `oldMan`, `amma` (sari), `police`; holding `watch`. Giants: `"grow": 4, "far": 12` on a person plus the camera `giant` puts them on the road, with a normal person (`"turn": 2.7`, looking up) in front to show the size; `"grow": [1, 4]` grows during the shot. Without `far`, or in any other camera, the picture zooms out and the size is lost. `stories/03-kallam-parayaruth/` is the example. `group` at the spot `board` hides the writing under the caption: use `sign`. `lookBehind` hides the face in close shots.
- **place** `outdoors`: **spot** `lane` (default: Kerala houses, red walls, palms) or `beach` (boats, sea) · **place** `room`, spots `home` (Kerala living room with a WiFi router), `hall` (wedding feast) and `bus` (inside a moving bus) · **place** `moon`. `"people": false` empties the lane and the beach. Change the place within a story and between stories: the user does not want every story on the town square. The rule board stays the link.
- **place** `kanakakkunnu` (festival of lights at night, always `"time": "night"`): **spot** `gate` (default) `ticket` `crab` `sea` `food` `palace` `santa`. Use a `view` and `at` for everybody, as in the tea shop; without `at` people may walk and run. `"drone": [0.6, 8.6]` with an empty cast and the camera `wide` flies over everything, from second to second of a flight of 10 seconds. A stranger in front of the camera: `"people": false` (the police stay). Look `appuSwim` (swim ring, goggles; add `"speakers": { "appu": "appuSwim" }`), actions `selfie` `whisper` `runHeld` (runs, but somebody holds him) `grab`. Example: `stories/15-varnolsavam/`
- **place** `veliGround` (Fort Kochi with the giant Christmas tree): **spot** `gate` `front` (default) `under` `switch` (board with the plugs) `food` `cricket` (long ago, use `"time": "morning"`), otherwise `"time": "night"`. `"tree": { "lit": [0, 1], "power": 0, "tint": "blue", "flicker": 2.2 }`: `lit` is 0 when left out, so the tree is dark; `power` 0 is a power cut, in which somebody holding the `phone` gets light from it; `flicker` is an electric shock for so many seconds. `"drone": [5.4, 7.6]` as in kanakakkunnu, flight of 9 seconds. Holding `pot` (flower pot, action `hold`). Example: `stories/16-kochi-maram/`
- More looks: `uncle` (glasses, mundu), `shopMan` (lungi), `conductor` (khaki, bag), `aunty` (pink sari), `unniMustache`. More actions: `eat` `doze` (with the face `sleepy`; not in `close`) `scrub` `crow` (rooster) `dance` `float` (moon). Holding: `tea` `phone` `sock` `broom`. Looks `thief` (mask) and `appuPlaster` (broken leg), actions `sweep` (with the broom) and `hopOnOne`.
- **time**: `morning` `night`, and everywhere but in the hallway also `storm` (rain; each `thunder` sound also flashes lightning)
- Village only: **spot** `street` (default) `door` `river` `castle` · **flood** 0 to 1, where 1 is knee-high water in the street and 3.4 is a huge wave (empty cast only) · **house** `purple` (default) `blue` `green` `pink` picks the front door in the `door` spot · **door** 0 closed to 1 open, in the `door` spot. Write `[0, 1]` to change flood or door during the shot. Walking and running work only in the street.
- Village and rooms: **door** and **shake** (`true` makes the doors rattle)
- **props** (optional): `[{ "prop": "chair", "x": 2.3, "z": 0.4, "turn": -0.7 }]`, with `chair`, `backpack`, `clothesline` (washing between two posts, about `"z": -1.6`), `feast` (table with banana leaves, `"z": 1.35`, the person stands behind it), `sweets` `money` `dishes` (heaps, `"z": 1.5`), `teaStall` (`"z": -1.9`), `busStop`, `laundry` (heap, `"z": 1.7`), `podium` (stand with microphones, `"z": 1.25, "size": 0.72`), `pothole` (with a duck, `"z": 2`), `policeLine` (nine policemen, `"z": -3.4`), or `comment` (a card, needs `"text"`, `"z": 1.7`, use the camera `full`). `"size"` makes one bigger or smaller. Stories 06 to 12 show them all (11 and 13 are only on the PC of the writer)
- **sound**: `schoolBell` `lockerSlam` `pageTurn` `lightSwitch` `lightsOut` `lampBuzz` `thunder` `heartbeat` `whoosh` `whip` `knockOne` `knockThree` `knockPounding` `doorOpen` `rain` `river` `waterCrash`. Footsteps, night wind, storm rain and the river at its spot are added automatically. Everything gets quieter under the voice by itself, so volumes of 0.6 to 1 are right.

## Directing

- **Give almost every sentence its own shot.** This is what the user asked for, and it keeps short videos lively. Keep one shot over two sentences only when both are very short. If a sentence lasts over 5 seconds or has a turn in it ("but then..."), cut inside it, at the time of the word where it turns.
- **Make each cut clearly different.** Change the size (close, then wide) or the person, not just the angle. A cut between two similar pictures looks like a mistake.
- **Show the meaning, not only the words.** For each sentence, ask who it is about, what they feel, and what the viewer should notice. Show reactions: when one person shouts, the next shot can be the face of the one who hears it.
- **Cut just before the first word**, about 0.1 seconds earlier. The draft already has these times.
- **Keep the story continuous.** The same name is always the same look. Once the lights go out, stay in `night` until something in the story brings the light back.
- **Put a sound on the word that causes it**, using the printed word times. One or two per shot are enough. Leave quiet moments quiet.
- **Open strongly**, because viewers decide in the first two seconds, and end on the main character or the whole group.

## The cartoon style

Smooth people with ink lines instead of blocks, for Power Naadu. Use it when the user says "cartoon", "the new style" or "like the hen picture": put `"style": "cartoon"` at the top of `shots.json` and `cover.json`, and read `references/cartoon.md` for its own people, actions, places and cameras. The steps, lines, captions, sounds and rules for attention are the same. The lists of looks, actions and places below are only for blocks.

## Two styles

Before planning a new story or building a new place, read `references/styles.md`. It has the two looks the user approved, with places, light, cameras, jokes and sound: the **tea shop** (one small warm place, film-like, a feeling) and the **festival vlog** (a real event, crowd, thousands of lamps, Unni and Appu).

## Holding attention

The user approved this style on 28 December 2026 with `13-oru-kodi-chaya` (49 s, 13 lines, 22 shots). Use it for every new story. Its files are only on the PC of the writer, so the pattern is written out here. No views have been counted yet: when the user has numbers from a post, change these rules by them. The studies named below measured brains, eyes and ads in a lab, not Reels.

| Part | Seconds in the example | What happens |
|---|---|---|
| Hook | 0 to 3 | The narrator cannot believe the claim himself: "What?! One crore for this tea?!" The object fills the first picture. |
| Proof | 3.5 to 6 | A second line makes it stranger ("And still there is a line!") and stops there, with about a second of silence. |
| Question | 6 to 8.5 | A person thinks for half a second, then asks what the viewer asks, in one short sentence. |
| Small jokes | 9 to 22 | Wrong guesses, then a test: gulp, silence, one tear, a big laugh. |
| Question again | 22.5 to 26 | The same question, riser, silence. |
| Answer | 26 to 40 | A warm answer that is true to the hook. The place changes with it: gray to rain and warm lamps. |
| Last joke | 41 to 49 | Somebody spoils the warm moment and returns to the claim ("I owe you the ten rupees"), scratch, silence, sad trombone, everybody's faces. |

- **Bold claim about an everyday thing, then pay it back.** Length 30 to 55 seconds. A smaller payoff or joke every 5 to 8 seconds, the answer in the last quarter to third. Suspense went with more viewing on Twitch (Kaplan) and tense scenes narrow the attention (Bezdek 2015); curiosity goes with activity in the reward areas of the brain (Gruber 2014).
- **Keep the promise.** The first picture must really happen in the story. No fake endings.
- **Let people react before they speak.** Give the line before a `pause` of about 1.1 and start the shot early with `"after": -0.65`: the face thinks, then the voice comes.
- **Give a silent feeling its own shot.** A face on `"at": "end"`, then a closer one with `"after": 1.2`, says more than a line about it.
- **Riser, then silence, then the big moment.** In `story.json`: `{"at": "end", "sfx": "riser", "vol": 0.45, "ends": 1}` on the line before, with `"hush": ["end", 1]` and a `"pause"` of 0.8 to 1.2. At most two risers in a story. The longest silences belong to the big reaction and the last joke. A rising sound makes people alert (Bach 2008).
- **The light tells the story.** Start cold and empty, let color, rain and lamps come with the answer.
- **Something in the background to discover,** such as the seller who plays with the policeman's phone while the policeman is busy.
- **Highlight one object.** `"highlight": { "x": 0.5, "y": 0.7, "z": 2.3, "size": 0.85 }` on a shot: a ring closes around it while the rest gets darker for about a second. x and z as in `props`, y is the height, `from` the second it begins. Once or twice per story, on the thing that carries the answer. Check it on the sheet.
- **Strong words.** `"strong": ["കോടി"]` at the top of `shots.json`: these words get their own big red caption. Two to four per story, exactly as they are spoken.
- **A real surprise every 3 to 5 seconds,** not only a new angle: eyes go to what they did not expect (Itti and Baldi 2009). Calm steps between the jokes: a rise in joy kept viewers of ads better than constant joy (Teixeira 2012).
- **Known, but new.** Keep the people, the voice and the kind of story, and change the place, the object and the kind of joke. Never the same joke twice in a row (Redden 2008).

## Making a new story with the user

This order worked, because each step is cheap to change and the next one is not:

1. Idea and hook, then the Malayalam lines with feelings, ready to paste. Not the same ending as the last story. Wait for a yes.
2. A new place: one picture of it first. Few or no people, then the people in it.
3. `--plan` and a storyboard of every shot (`PY sheet`). Fix, show, wait for a yes.
4. The user makes the voice from the script with a feeling on every line, in Google AI Studio. Build the place meanwhile. Then sound, video, cover and post texts here.
5. Change only what the user names and keep everything else as it is, also the recordings (see `voice-and-sound`).

Push only when the user says so.

## The tea shop, exact places and free cameras

`"place": "teaShop"` (`src/sets/TeaShop.tsx`) is the level of detail the user wants for new places. `stories/13-oru-kodi-chaya/shots.json` on the PC of the writer is the example. What makes it work: many small real things, wear and stains, warm lamps against cold light, a camera at eye height, a blurred background.

- `"shop"`: `mood` 0 (cold, gray, lamps off) to 1 (rain, warm lamps), or `[0, 1]` to change it in the shot; `front` `things` `empty` `bench`; `tea` false when somebody holds the famous glass; `phones` `table` `bench` `counter`; `board` the words on the black board, `[]` takes it down when it would be behind the captions.
- `"at": [x, height, z]` on a person: an exact place. Behind the counter `[-2.05, 0.5, -2.55]`, on the bench `[-2.75 | -0.95 | 1.2 | 2.95, 0.8, 0.45]`. With `at` for everybody a shot may have 7 people.
- `"view": { "from", "look", "fov", "push" }`: an exact camera, for sets where the calculated one does not fit. Keep faces below the captions (upper 27 % of the picture).
- `"after": 1` next to `line` and `at`: so many seconds later.
- Actions: `scroll` (lost in the `phone`), `sip`, `bench`, `benchLaugh`, `benchAsk` (hand up), all with `tea`.

## Amma's house

`"place": "ammaHouse"` (`src/sets/AmmaHouse.tsx`), `"time": "night"`, always with `view` and `at`. `stories/14-biscuit-tin/shots.json` is the example, on the PC of the writer.

- `"home"`: `mood` 0 (moonlight) to 1 (warm lamp), or `[0, 1]`; `lid` of the tin 0 to 1, or `[0, 1]`: it opens toward the camera, hides what is inside and lights up the face behind it; `contents: true` shows needles and thread, for a camera from above; `tin` false or `[x, y, z]` in somebody's arms, with `tilt`; `shirt` `[x, y, z]`, the little mended shirt; `biscuits: true` opens the rice pot.
- People: behind the table `[0, 0.35, -1.55]`, in front of it z 1 to 2, outside the window `[-3.4, 1.15, -6.2]`, at the rice pot `[3.6, 0, -1.9]`.
- Actions: `hug` `peek` (hands on the lid) `heart` (hand on the pocket) `show` (the shirt) `bars` (at the window) `munch` (sits and eats, with `biscuit`). Look `policeMended`: red stitches on the pocket.
- Eyes of the `thief` need a face with round eyes (`happy`, `sad`, `angry`): his mask covers laughing eyes and hearts.

## When the story needs something new

For a place that is not in the lists above, a prop or an animal, choose the closest honest staging and tell the user what is missing, or build it if the story depends on it. Do not show something that contradicts the words.

- Place: a file in `src/sets/`, then `place` in `src/story/plan.ts` and `Story.tsx`. `src/sets/Village.tsx` is the pattern to follow.
- Action: `src/story/acting.ts` · camera: `src/story/cameras.ts` · person: `src/components/looks.ts` · prop: `src/story/props.tsx` · sound: `src/components/sounds.ts` (and its license in `public/sfx/CREDITS.md`)
- Follow the rules in `CLAUDE.md`: motion only from the frame number, no `Math.random()`, local assets. Run `npx tsc --noEmit` afterwards, then look at a sheet.

## Checking the sheet

Look for: faces hidden or cut off, captions over a face, the wrong person or feeling, two neighbouring shots that look alike, people overlapping, and edges of the set. Sheet pictures are from slightly past the middle of each shot.

## Mouths

The mouth of the person who speaks moves with the sound: `PY sound` measures the voice 30 times a second and writes it as `mouth` into `public/voice/made/<name>.json`. The name in `story.json` must be the look (`unni`, `shopman` for `shopMan`); otherwise add `"speakers": { "unni": "hero" }` at the top of `shots.json`. A list means that one voice belongs to several looks. Without voices (`--plan`) mouths only follow the words. Somebody who speaks must be in the shot, or nobody's mouth moves.
