---
name: story-video
description: Turns a script, with or without a voice recording, into a finished 3D block-character video (school hallway or village, acting, sound effects, big word-by-word captions, a new shot on almost every sentence). Use this whenever the user gives a script, story or narration together with a voice or audio file, says "make a video from this", "here is the script and the voice", "new episode", or asks to change shots, acting, sounds or captions in a story video made earlier, even if they do not name the skill.
---

# Story video

The user gives a script and a voice. You return a finished video without asking them to do any step. You are the director: scripts handle timing, framing, captions and volume, and you decide what each sentence looks like.

Run everything from the project folder. `PY` below means `.venv-captions/Scripts/python scripts/story.py`.

## Where the sound comes from

- **Only a script:** use the skill `voice-and-sound` first. It makes voices, music, effects and silences in one file, and writes the plan draft. Then start here at step 3.
- **A finished recording:** start at step 1.

A sound from `voice-and-sound` is marked `"mixed": true` in `public/voice/made/<name>.json`. The video then adds no footsteps, rain or other effects, because they would play twice, and `sounds` in the plan is refused. To add a sound, change `sound/stories/<name>/story.json` and run `PY sound <name>` again: finished voices are kept. Its output lists the time of each effect, so put the picture on it (a door opens when `creak` sounds). In a `storm` shot, each `thunder` flashes lightning by itself.

**Shots follow lines, not seconds.** For these stories write `"line": 3` instead of `"start"`, with an optional `"at"`: `0` is the first word (default), `0.5` the middle, `"end"` the moment the words stop, for a reaction or an effect in the pause. The friend's PC makes the voices again and they can be a little longer or shorter there, so fixed seconds would drift. Leave some room: shots between about 1 and 5 seconds, and no long runs.

**Without voices yet:** `PY sound <name> --plan` writes guessed times, enough for the plan and `PY sheet <name>`. So a story can be finished here without the graphics card doing the voices.

## Steps

1. **Collect the inputs.** Save pasted script text to `public/stories/<name>.txt`, unchanged. Choose a short name such as `late-for-class`. Without a recording, use `voice-and-sound`.
2. **Time the words.** `PY align <name> --voice "<file>" --script public/stories/<name>.txt [--language ta] [--format wide]`. It prints each sentence and the time of each word, and writes a plain draft to `public/stories/<name>.json`. Tall (1080x1920) is the default. If it warns that the voice does not match the script, stop and tell the user. Without a script, leave out `--script`: the heard words are used, so read them for mistakes.
3. **Direct it.** Rewrite the draft plan, as described below. The draft shows the same smiling boy in every shot on purpose.
4. **Look at every shot.** `PY sheet <name>`, then open the picture it names (long stories get several: `out/<name>-shots-1.png`, `-2.png`...). It rejects a plan with mistakes and lists them all. Fix what looks wrong and redo only those shots with `--shots 4 13`.
5. **Render.** `PY render <name>` in the background, since a minute of video takes roughly two to three minutes. It then checks the length, black areas and cuts.
6. **Or let the friend render it.** The friend double-clicks `2 - MAKE VIDEO.bat`, which makes voices, sound and pictures for every plan in `public/stories/` that is new or changed. So finish steps 1 to 4 first, and commit `sound/stories/<name>/` and `public/stories/<name>.json`. To send the exact voices the user has approved, run `PY sound <name> --lock` first: the friend's PC then uses those and makes none. Ask before you push. When a video is posted, add `"finished": true` at the top of its plan, so that it is not made again.
7. **Deliver** `out/<name>.mp4` with one or two lines about it. You cannot hear audio, so say that you only measured it and ask the user to listen once.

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

`public/stories/late-for-class.json` (hallway) and `public/stories/third-knock.json` (village, rooms, storm, 80 shots) are complete examples. All times are seconds from the start of the voice. A shot lasts until the next one starts. `cast` goes from left to right, 1 to 4 people. A `wide` shot may have an empty cast and no focus, to show only the place.

- **camera**: `close` strong feelings · `medium` talking, waving · `full` walking, running, sitting, jumping · `group` everyone · `side` lockers behind · `low` brave or threatening · `high` small or in trouble · `wide` a new place, or alone · `back` from behind. `"flip": true` films from the other side.
- **look**: `hero` (green beanie, yellow coat) · `girl` (red pigtails, purple coat) · `curlyBoy` (glasses, blue coat) · `spikyBoy` (blond, red hoodie, smallest) · `grandma` · `bram` (big boy, green hoodie) · `mayor` (top hat) · `guard` (helmet) · `tallMan` (pale, long dripping coat, wide hat) · `tallManNoHat`
- **action**: `idle` `talk` `walk` `run` `wave` `sitDown` `sit` `lookBehind` `cheer` `point` `think` `shiver` `sad` `laugh` `bow` `knock` `brace` (arms out, holding a door shut) `thrown` `wipeShoe` `hold` `hide` (lying down, only in the room spot `bed`) `carried` (beside someone who runs)
- **turn** (optional, per person, radians): 1.0 to 1.3 faces the door on the right, for `knock`
- **holding** (optional, per person): `hat` `torch` `package`, with the action `hold`
- **face** (optional): `happy` `scared` `surprised` `sad` `angry` `sleepy` `laughing` `winking` `confused` `inLove`
- **place** (optional): `hallway` (school, the default) · `village` (a street from a river up to an old castle) · `room` (inside the houses, with **spot** `bedroom` (default) `bed` `mayor` `kitchen`)
- **time**: `morning` `night`, and in the village and rooms also `storm` (rain; each `thunder` sound also flashes lightning)
- Village only: **spot** `street` (default) `door` `river` `castle` · **flood** 0 to 1, where 1 is knee-high water in the street and 3.4 is a huge wave (empty cast only) · **house** `purple` (default) `blue` `green` `pink` picks the front door in the `door` spot · **door** 0 closed to 1 open, in the `door` spot. Write `[0, 1]` to change flood or door during the shot. Walking and running work only in the street.
- Village and rooms: **door** and **shake** (`true` makes the doors rattle)
- **props** (optional): `[{ "prop": "chair", "x": 2.3, "z": 0.4, "turn": -0.7 }]`, with `chair` or `backpack`
- **sound**: `schoolBell` `lockerSlam` `pageTurn` `lightSwitch` `lightsOut` `lampBuzz` `thunder` `heartbeat` `whoosh` `whip` `knockOne` `knockThree` `knockPounding` `doorOpen` `rain` `river` `waterCrash`. Footsteps, night wind, storm rain and the river at its spot are added automatically. Everything gets quieter under the voice by itself, so volumes of 0.6 to 1 are right.

## Directing

- **Give almost every sentence its own shot.** This is what the user asked for, and it keeps short videos lively. Keep one shot over two sentences only when both are very short. If a sentence lasts over 5 seconds or has a turn in it ("but then..."), cut inside it, at the time of the word where it turns.
- **Make each cut clearly different.** Change the size (close, then wide) or the person, not just the angle. A cut between two similar pictures looks like a mistake.
- **Show the meaning, not only the words.** For each sentence, ask who it is about, what they feel, and what the viewer should notice. Show reactions: when one person shouts, the next shot can be the face of the one who hears it.
- **Cut just before the first word**, about 0.1 seconds earlier. The draft already has these times.
- **Keep the story continuous.** The same name is always the same look. Once the lights go out, stay in `night` until something in the story brings the light back.
- **Put a sound on the word that causes it**, using the printed word times. One or two per shot are enough. Leave quiet moments quiet.
- **Open strongly**, because viewers decide in the first two seconds, and end on the main character or the whole group.

## When the story needs something new

Only the school hallway, the village and its rooms exist. For another place, a prop or an animal, choose the closest honest staging and tell the user what is missing, or build it if the story depends on it. Do not show something that contradicts the words.

- Place: a file in `src/sets/`, then `place` in `src/story/plan.ts` and `Story.tsx`. `src/sets/Village.tsx` is the pattern to follow.
- Action: `src/story/acting.ts` · camera: `src/story/cameras.ts` · person: `src/components/looks.ts` · prop: `src/story/props.tsx` · sound: `src/components/sounds.ts` (and its license in `public/sfx/CREDITS.md`)
- Follow the rules in `CLAUDE.md`: motion only from the frame number, no `Math.random()`, local assets. Run `npx tsc --noEmit` afterwards, then look at a sheet.

## Checking the sheet

Look for: faces hidden or cut off, captions over a face, the wrong person or feeling, two neighbouring shots that look alike, people overlapping, and edges of the set. Sheet pictures are from slightly past the middle of each shot. Mouths do not move with the words yet, so do not promise that.
