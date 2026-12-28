# Directing the voice and the sound

## 1. Feeling for each line

One feeling per line in `tone`, most lines also `prosody:expressive_high`. A tag counts for the whole line, so a line with two feelings becomes two lines.

| The line is | `tone` | Sounds that help |
|---|---|---|
| everyday, cheeky | `emotion:contentment` or `emotion:amusement` | small `pop`, `ding` |
| a question | `emotion:confusion` | nothing, or `scratch` |
| scared | `emotion:fear` | `heart` before it, `gasp` |
| a secret | `emotion:fear` + `style:whispering` | music down (`"bgm": 0.4`), `"around": "night"` |
| angry | `emotion:anger` | `boom` after the last word |
| a giant or a boss | `emotion:anger` + `prosody:pitch_low` + `prosody:speed_slow` | `rumble` under it, low `vol` |
| sad | `emotion:sadness` (leave expressive_high out) | `"bgm": 0`, one quiet sound such as `drip` |
| joy, winning | `emotion:elation` | `cheers` with `len`, `cash`, `bells` |
| a real shout | `style:shouting` | two or three in a minute, not more |

All tags: the `TAGS` list in `sound/app/make_video.py`. Anything else is refused.

**Real reactions** go into `say`, the tag first and the sound as a word directly after it: `"say": "<|sfx:laughter|>ഹഹഹ! എടാ, നമ്മൾ ജയിച്ചു!"`. Also crying, sigh, gasp-like `sniff`, cough. `text` stays clean, it is the caption. One or two in a minute.

**Pauses are punctuation:** comma 0.25 s, full stop, `?` and `!` 0.45 s, `...` 0.5 s, `<|prosody:pause|>` in `say` 0.7 s, long_pause 1.2 s. Write a comma where a person breathes.

**What the user liked and disliked** (story `13-oru-kodi-chaya`, December 2026):

- The first line is played big: the narrator is shocked himself, `"[surprised] [shouts] എന്ത്?! ... രൂപയോ?!"`, not a calm fact.
- A laugh is a line of its own: `"text": "ഹ ഹ ഹ ഹാാാ!"`, `"say": "<|sfx:laughter|>ഹ ഹ ഹ ഹാാാ!"`, `emotion:elation`. The words follow as the next line.
- Tears are a soft sound of water, never a crying voice.
- A question stays one short sentence. A pause of about 1.1 before a new person speaks.

## 2. The curve

Good narration changes over the whole story, not only inside a line: calm, loud, calm, loud, soft. Mark it before choosing tags. Longest pauses (`"pause": 1.2` to `1.7`) sit right before the biggest event and before the last line, about `0.8` to `1` after a joke. All other pauses are automatic: leave `pause` out.

## 3. Characters

- The same person keeps the same `voice` number in every story: Unni 0, Appu -2.5, Ammu 3, Santa -2.5. New people: middle hero 0, friend -2.5, clever one +2 to +3, villain -4. People in one scene at least 4 apart if possible.
- `sound/narrator/<name>.wav` + `.txt` gives one person a real recorded voice. Only with permission.

## 4. Sound design

Go through the script three times:

1. **Place:** where are we? The mixer gives each place its own air and echo, chosen by where people stand (`PLACES` in `sound/app/make_video.py`). For the school hallway put everybody near `[70, 60]` and write `"shots": [{"at": 0, "on": [70, 60]}]` in line 1; without that it sounds like a street. `stories/01-chirikkaruth/make_sounds.py` builds a dark hallway (hum, wind, lamp), footsteps and growing dread. `"around"` on lines: night (crickets, so only outdoors), crowd, party, rain. Long recorded sounds (`rain`, `flames`) with `len` and `vol` 0.3 to 0.5 under words.
2. **Action:** everything that moves, hits, opens or falls. A hit has three layers: the hit, something low (`boom`, `rumble`), a reaction (`gasp`, `crowd`).
3. **Feeling:** `heart`, `riser` (ends on the reveal: `{"at": 0, "sfx": "riser", "ends": 1}`), and silence.

Rules:

- Short sounds sit in the gaps: `"at": "end"` is right after the words. Under words use `vol` 0.3 to 0.5.
- Two to three sounds on a big line, none on many others. If every line has a sound, none is special.
- Four to six music stops a minute, before a joke or a scare: `"hush": ["end", 1]` or `"bgm": 0`.
- Not the same sound twice in a row.
- `trumpet` is an elephant, not a sad trumpet. For a joke that fails: scratch, a second of silence, sad trombone (`kadam` in `stories/13-oru-kodi-chaya/make_sounds.py`; `siptears` there is the gulp with the water).
- `"ends": 1` lets a long sound stop exactly at its `at`, for a silence that hits on the word. Rain under the last lines works this way (`rainbed` there).
- Silence at the start of a sound file is cut off. For "one second of nothing, then the crunch" write `{"at": 1, "sfx": "crunch", "ends": 1}` on the last line and set its `pause` to one second plus the length of the sound.
- Tune by the main feeling: sneaking `tiptoe`, chase `street`, sunny `ukulele`, giant or fight `phonk`, dark leave `tune` out.

**A sound is missing?** Build it with `scripts/sound_kit.py` (metal, wood, creak, swish, thump, moving tones, noise). Say that it is built in code and nobody has heard it yet. Something natural that code cannot do (animals, real voices of a crowd): look for a CC0 recording, name the size and licence, ask before downloading.
