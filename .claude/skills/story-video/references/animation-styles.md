# Two animation styles for cartoon stories

The user wants both (31 December 2026): some videos in the old one, some in the new one, to see which gets more reach. Before the shots, ask which one this video gets, and suggest the one that was used less lately. Never change an old story to the new style without being asked.

| | **Classic** (old) | **Painted** (new) |
|---|---|---|
| Look | flat colors, strong ink lines, places built from shapes | soft shadows, paper grain, thin brown lines, real noses, people before a watercolour painting |
| Top of `shots.json` and `cover.json` | `"style": "cartoon"` | `"style": "cartoon", "finish": "painted"` |
| Place | every place in `cartoon.md` | `"place": "painted", "picture": "lane"`; the other places work too, but look plainer |
| Used in | stories 17 to 26 and 28 | stories 27 and 29, test clip `src/videos/PaintedLane.tsx` |
| Best for | places that grow or change: bridge, tower, road | faces, reactions, everyday places |

People, actions, faces, cameras, captions and sounds are the same in both.

## Painted: how to make it

1. **Paint the place.** Write a description in English (`public/places/lane.txt` is the one of the lane: light, what is left and right, empty ground in front, no people), then:
   `<python of sound/local.json> scripts/cover_art.py --place out/places/kitchen.png 11 27 42 < kitchen.txt`
   Three pictures in a few minutes. Not during a render. Put them on one sheet with `scripts/place_sheet.py` (see `house-style.md`), save the best as `public/places/kitchen.jpg` (1216 x 2048; cut 3 % off each side when the paper edge shows) and keep its text. For a whole story write all places in one file, as `stories/27-enikkariyam/places.json`, and use `--places`: the model then loads once, about 35 to 60 s for each picture. It needs open ground in the lower third, where people stand, and a calm middle behind their faces.
2. **Shots**: `"place": "painted", "picture": "kitchen"`. It fills the picture for every camera. `"rich"` is the strength of the colors: 0.8 when left out, chosen by the user, who called the pale one washed out; 1.4 competes with the faces.
3. A story needs 3 to 5 pictures. The camera stands still in these shots, so walkers cross the picture: at most about 2 s.
4. **Weight**: `"hit": 1.2` on a person presses the body down at that second and lets it swing back. Let the other person react 0.3 s later. More in `flow-lessons.md`.
5. The picture is always the same angle. For another direction paint another picture.

## New with story 27

`stories/27-enikkariyam/` is the first full story in this style and the example (42 shots, 10 pictures).

- `"head": { "size": [1, 2.5], "at": 0.1, "for": 0.25 }` on a person: the head swells, wide first, then wobbles and stays heavy. One number is a head that is already big. Hands must stay away from the face (`idle` `proud` `float` `run`, not `shocked`). Use a `view` that looks higher, so that the head stays below the caption.
- `"ground": false` on a shot: no shadows, for sky, sea and space.
- Car: `"y": [1.5, -0.75]` with `fallAt` and `fallFor` lets it fall; `"inCar": true` takes a person along. Prop `waves` is the water in front of it, `text` is the second of the splash.
- `"holding": "marks"`: answer sheet with 2/50.
- `"rich"`: about 0.25 for night, 0.4 for sky and sea, which are already strong.
- Look for letters in a painting (calendars, signs): the model writes nonsense. Take the other try.

## Which one reaches more

Add a line for each posted video. Ask the user for the numbers; compare at the same age, about 3 and 7 days. One video proves nothing, because the idea counts more than the look: judge after at least 3 of each, with similar ideas and lengths.

| Story | Style | Length | Posted | Views 3 days | Views 7 days | Stayed to watch |
|---|---|---|---|---|---|---|
| 25 beard | classic | | | | over 1M (total, day unknown) | |
| 27 big heads | painted | 0:53 | | | | |
| 29 growing finger | painted | 0:47 | | | | |
