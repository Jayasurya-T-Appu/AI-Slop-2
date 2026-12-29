# Two approved styles

Both have the structure of "Holding attention" in `SKILL.md`. Choose by the idea, and tell the user which one you chose.

| | Tea shop | Festival vlog |
|---|---|---|
| Good for | a feeling, a secret, an everyday thing with a strange claim | a real event or place people can visit now |
| Told by | the people themselves, 3 to 4 voices, narrator only for the hook | one adult man, Unni, who tells it to his friends; one line by somebody else for the joke |
| Place | one small room, full of things | a big place with many spots, crowd, police and a drone flight |
| Light | one slow change, cold to warm | dark night and thousands of lamps |
| Pace | 22 shots in 49 s, silences up to 2.9 s | 22 to 25 shots in 46 to 49 s, quick, one long wordless "wow" |
| Ending | a warm answer, then a joke that spoils it | Unni and Appu are caught |
| Example | `13-oru-kodi-chaya` (only on the writer's PC) | `stories/15-varnolsavam/`, `stories/16-kochi-maram/` |

## Tea shop

The user said on 28 December 2026: "i really like the image quality and the style". The set is `src/sets/TeaShop.tsx`; look at its `TeaShop` composition before you build a new small place.

**The place**

- One small place, open to the camera like a stage, deep enough for three layers: something in front (bucket, bench, edge of the counter), the people, a full wall behind.
- Many small real things that belong together: jars with sweets, a bunch of bananas, a brass kettle, glasses, a newspaper, a calendar, a bucket. Every shelf has something on it. Nothing floats, nothing is a plain empty wall.
- Used, not new: `wear` on walls, wood and road (stains 0.4 to 0.5, some dirt near the ground, cracks only on the road). Wood in two browns, one brass, one steel, and one strong color on the counter (blue-green).
- One hero object, small, bright and in the first picture. The story is about it.

**The light: `mood` 0 to 1**

| | Start, `mood` 0 | Answer, `mood` 1 |
|---|---|---|
| Feeling | cold, gray, lamps off, people alone with their phones | rain, warm lamps, people together |
| Main light | pale blue-white, strong (1.9) | night blue, weak (0.85), so that the lamps win |
| Fill | cold white | warm orange `#ffc890` |

- Change it once, during a shot, on the line with the answer (`"mood": [0.15, 1]`), together with `thunder` and then rain. After that it stays warm.
- Same in both: exposure 1.05, vignette 0.42, bloom 0.55, soft shadows, the blur starts just behind the people. Faces get one soft warm light from the front left.

**The camera**

- At eye height (y 3.6 to 4.6), a long lens: `fov` 37 for nearly everything, 34 for tears, 39 to 42 for a wide shot. This is what makes it look like a film; a wide lens (50 and more) makes it look like a vlog.
- Slow move in, `push` 0.05, 0.1 to 0.12 for a big feeling. The first shot moves out (-0.12) from the object.
- A little from the side (x 1 to 3 beside the face), never flat from the front.
- Order: the object alone, the person, the wide surprise (a whole line of people), a thinking face, single faces for the quick jokes, everybody.

**People and jokes**

- A silent feeling gets two shots: the face, then closer.
- Something small happens behind the speaker, for viewers who watch again.
- Everybody does the same sad thing at the start (phones) and the same happy thing at the end (laughing on the bench).

**Sound:** no music under the hook and under feelings (`"bgm": 0`), soft music under the jokes, one laugh as a line of its own, riser and silence before the answer, rain that stops dead on the last joke.

**Cover:** two big faces, one calm and one shocked, the hero object glowing between them, warm shop behind, rain on the dark top.

## Festival vlog

**The story**, about 12 to 13 lines:

1. A claim that sounds like a disaster ("the sea has come up Kanakakkunnu", "a tree got an electric shock"). It is really the event, and the first picture shows it.
2. Appu understood it literally and comes running with the wrong thing (swim ring, flower pot).
3. Unni explains, Appu answers with something sillier. One flat, tired line of Unni.
4. The real facts, short and quick: numbers, name of the place, price, last day.
5. The big sight, 2 seconds without words, then "എന്റമ്മോ...".
6. The two are caught. **A new way each time**: Amma behind them was in 15, the plug in 16. The user refused the same ending twice.

**Facts.** Read at least two articles. Use only what they agree on, leave out what one of them alone says, and tell the user what is not certain (a color, a ticket, a time). Look at a real photo before you build. No names or logos of clubs, sponsors or politicians. In the post: place, last day, "check before you go", and that it is an animated story and not an official video. Say until when the post makes sense.

**The place.** Build it once, with spots, as `Kanakakkunnu.tsx` and `VeliGround.tsx` do. Share their parts: `crowd` and `Crowd`, `officer`, `barrierParts`, `stallBuilder`, `Neon`, `Lamps`, `lampSkin`.

- Hundreds of people, most of them looking at the sight, some filming, in Christmas caps; police with barriers at the entrance, on the path and around the sight; stalls with names; balloons.
- Leave free the place of the characters and the way to the camera. Walkers only where no character stands: they go on walking for the whole video and end up in front of the camera.
- Thousands of small lamps on dark shapes look like the real thing. Big or bright shapes under them hide the lamps.
- Light that can change (`lit`, `power`) gives the story a reveal and a power cut.
- A drone flight, used once or twice for about 2 seconds.

**The camera:** a vlog, `fov` 46 to 62, low and close to Unni with the sight above him; 36 to 40 only for faces.

**Sound:** one recording from Google AI Studio (see `voice-and-sound`), music soft (`"bgm": 0.55`), about a second of silence after a joke.
