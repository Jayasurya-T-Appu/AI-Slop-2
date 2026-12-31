# Stories in the cartoon style

Fixed values and templates: `house-style.md`. This file is the list of what exists: search it, do not read it all.

Two looks, **classic** and **painted**, and which video used which: `animation-styles.md`. Choose one before you plan the shots.

How faces, weight and places should look and move: `flow-lessons.md`, from the Google Flow clips the user liked.

`"style": "cartoon"` at the top of `shots.json`. The plan has the same form as for blocks (`line`, `at`, `after`, `text`, `camera`, `focus`, `flip`, `cast`, `sounds`, `strong`, `speakers`), but all lengths are in **meters** and these lists apply. A mistake in a name stops the drawing and prints the right names.

```json
{
  "style": "cartoon",
  "voice": "made/17-kozhi",
  "format": "tall",
  "speakers": { "amma": "omana" },
  "shots": [
    { "line": 1, "camera": "group", "focus": "kuttan", "place": "lane", "time": "morning",
      "cast": [
        { "look": "omana", "action": "shocked", "turn": 0.4 },
        { "look": "kuttan", "action": "proud", "onHead": "hen" }
      ] }
  ]
}
```

- **finish** (top of `shots.json` and `cover.json`): `"painted"` gives soft shadows, paper grain on skin and cloth, thin brown lines, few lines in the background and a warm morning. Left out: `flat`, as in stories 17 to 26 and 28.
- **look**: `omana` (mother, sari) · `kuttan` (boy, round glasses) · `ammu` (little sister, pigtails) · `shashi` (neighbor, belly, folded mundu) · `muthashi` (grandmother) · `muthachan` (grandfather, towel) · `maya` (college girl) · `ravi` (young man) · `mla` (white shirt and mundu) · `secretary` (bald, glasses) · `engineer` (with `onHead: "helmet"`) · `driver` (auto driver) · `monu` (very small boy) · `babyShashi` `babyMuthashi` (as babies) · `richShashi` (gold shirt) · `sarasu` (neighbor, pink sari) · `ammavan` (Gulf uncle, dark glasses) · `vinayan` (humble man) · `seller` (used cars, purple shirt) · `appuppan` (late grandfather, `onHead: "halo"`) · `raviShoes` (Ravi in red sneakers; others wear chappals). The name in `story.json` must be the look, or use `speakers`.
- **action**: `idle` `talk` `walk` `run` `carryWalk` `wave` `proud` `shocked` `laugh` `pointLaugh` `point` `scold` `think` `shrug` `sad` `cheer` `shiver` `dance` `holdNose` `hold` `sip` `call` (phone at the ear) (one hand) `carry` (both hands) `float` (hangs in the air, give a height with `at`) `faint` (falls flat on the back) `slip` `getUp` `headache` `shoutUp` (fist at the sky) `beg` `namaste` (joined hands) `drive` `push` `puppetDance` (only the legs want to dance) `sit` (with the prop `chair` at the same x, z 0.08 less)
- **face** (optional, replaces the face of the action): `calm` `happy` `proud` `laughing` `surprised` `shocked` `scared` `sad` `angry` `confused` `sleepy` `disgusted` `serious`. **eyes** `[-1 to 1, -1 to 1]`: where they look. Without it, listeners look at the `focus`.
- **holding**, and **onHead**: `phone` `tea` `money` `parcel` `hen` `jackfruit` `file` `helmet` `trunk` (steel box, carry) `glassBlue` `glassGreen` `glassPink` `glassPlain` `mixGlass` (with `sip`) `tray` (three glasses, carry) `fan` `cover` `covers` (heap of plastic covers, carry)
- **way** for `walk`, `run`, `carryWalk`: `right` (default) `left` `front` (toward the camera, at most 5 m). The camera follows the focus. **turn**: 1.5 looks right, -1.5 left. **at** `[x, height, z]`: an exact place; without it people stand side by side.
- **place** `lane` (default), **spot** `lane` or `yard` (in front of the house)
- **place** `painted` with `"picture": "lane"` (a file in `public/places/`) and optional `"rich"`: only with `"finish": "painted"`, see `animation-styles.md`
- **hit** on a person: the second something lands on the head; the body is pressed down and swings back
- **place** `teaShop`: tea stall, people around the origin. **spot** `lane` or `bridge` (on the sea bridge)
- **place** `bridge` (`src/toon/ToonBridge.tsx`), people stand on it at height 0. **spot** `deck` (along the bridge, river) `side` (left to right, river) `sea` `seaSide` `island` (the end arrives at a beach) `map` (Kerala to Africa, 1 m is a degree, Kochi is the origin). `"long": [16, 18]` lets it grow in the shot, with `growAt` and `growFor` in seconds; 16 just reaches the other bank. A person or thing with `"end": true` rides on its end. Example: `stories/17-kalla-paalam/`
- **place** `tower` (`src/toon/ToonTower.tsx`): the house that grows a floor with every brag. `"long": [2, 5]` is the number of floors, with `growAt` and `growFor`. **spot** `yard` (in front of it) `top` (on the highest balcony, the world sinks; Omana at x 1.8 has the open sky beside her) `heaven` (cloud and golden gate, `"gate": [0, 1]` opens it, `long` is the height of the balcony above the cloud, about 0.12) `space` (earth with the house, `long` 14 to 46). `"end": true` puts a person on the highest balcony. Example: `stories/21-pongacham/`
- **place** `road` (`src/toon/ToonRoad.tsx`): **spot** `field` `rocks` `hills` `kerala` (a road that moves with the speed of the car), `train` (somebody at `[0, 1, -0.62]` stands in the open door) and `yard` (used cars for sale, does not move). `"sign": {text, at, color}` is a board that passes the car at second `at`. Example: `stories/22-pakuthi-car/`
- **car** (`src/toon/ToonCar.tsx`), in every place: `{x, z, turn, speed, lost, falls, at, wash, washAt, washFor, named, honk, color}`. It looks to the right. `lost` lists parts that are gone (`bumper` `doors` `roof` `engine`), `falls` is the one that goes now, at second `at`. `"wash": [0, 1]` lets the rain take the paint off, `named` shows "ശശി" under it, `honk` presses the rooster horn. `"speed": [7, 0]` stops after `at`. The driver: action `drive`, `at` `[-0.2, 0.31, 0.27]`, `turn` 1.15. Pushing: action `push`, `at` `[-2.32, 0, 0.05]`, `turn` 1.45, `speed` 1.05.
- **rain**: the second it begins, below 0 it was raining before. It also makes the picture darker.
- **to** `[x, height, z]` on a person: moves there from `at`, from second `moveAt` for `moveFor` seconds. **shown** `[from, to]`: only there between these seconds, for a change behind a `puff`.
- **copies** `[{look, action, face, at: [[x, y, z], ...], from, gap, drift, size, turn}]`: up to 14 of the same person, who pop up `gap` seconds apart; `drift` lets them fly around their places. Example: `stories/19-shakthi-kinar/`
- **tags** `[{text, over, x, y, z, from, color, size}]`: price tags in the air, their tip at the place. `over` is a look: above that head, moved by x, y, z. `from` seconds, below 0 it was there before. **color** `plain` `gold` (with rays) `zero`. Keep the card below the captions. Example: `stories/18-yathartha-vila/`
- `"captions": "box"` at the top of the plan: the look for every new story after 19 (chosen by the user on 29 December 2026). A small comic box at the top, font Manjari, the spoken word is red, a `strong` word gets a red box. Left out means the old big text, `false` means none (story 19).
- **Who speaks**: when a story has more than one voice, the color of the box shows it, without any setting: the narrator (lines without `by`) dark blue and bolder, the first character yellow, then green, pink, light blue. An effect then colors only the rim and what is around the box. Asked for by the user on 29 December 2026.
- `"box"` on a shot lets the caption box act, never the letters: `danger` (red, spikes, trembles) `speed` (shoots in, trailing lines) `gold` (gleam, sparkles) `cold` (ice, shivers) `sad` (gray, sags, drips) `surprise` (yellow burst). Use it on the few shots that carry the feeling, about 3 to 6 in a story, and leave the others plain. The effect belongs to a whole line of text: the shot that covers most of it decides. Code: `src/components/BoxCaptions.tsx`, `boxEffects.tsx`.
- **words** (comic sound words, `src/story/SoundWord.tsx`): the user saw samples on 29 December 2026 and said no. Do not use them unless they ask.
- `"tail": 0` at the top of the plan: no still picture after the sound (0.6 s when left out)
- **aura** `{from, power, score}` (`src/toon/Aura.tsx`, `src/story/AuraScore.tsx`): an aura moment around the focus. Turning rays, a flame and flying stars replace the place, the camera shakes on every beat (126 a minute), the number counts up and the meter fills. **from** `below` `side` `otherSide` `above` `face` `whole`; **power** 1 blue, 2 pink, 3 orange, 4 gold, which bursts the meter and shows ∞ without a `score`. Two to four shots in a row with the same power are one moment; the first begins on the hit of the sound, with no words spoken. `"wait": true` shows only the trembling meter over a normal shot. Example: `stories/23-aura/`
- **memory** `true`: faded, warm colors for long ago. Props can move: `to`, `moveAt`, `moveFor`.
- New with story 23: looks `coolShashi` (dark glasses) `youngShashi` `youngOmana` `teaMan`; actions `coolWalk` `mustache` `toss`; props `dog` (`text`: `run` `walk` `bark` `bow` `sit`, and `sit bag` with the bag of fish) `bus` (drives left) `busStop` `fire` (`text`: when it goes out) `teaSplash` `hearts`.
- **wedding** (`src/toon/ToonWedding.tsx`, story 24): place with the spots `table` (guests at z 0 behind the long table, each with `"seat": true` and the prop `chair` at the same x) and `stage` (people stand on the stage at the origin). `"sadya": { "leaves": [{ "x", "gone": { "sambar": 0.2 }, "back", "payasam": [0.3, 1] }], "roof": 0.15, "noTable": true }`: dishes are `sambar` `curries` `pappadam` `rice` `banana` `leaf`, numbers are seconds of the shot, below 0 it was gone before. `roof` lets the pandal fly away.
- `"seat": true` on a person: sits, with the hands of any action. `"gone"` on a prop: the second it disappears.
- New with story 24: looks `guest` `groom` `bride` `groomMother`; action `eat`; holding `pappadam` `payasam`; `garland` for `onHead` and as a prop (`text` `flat` lies on the ground); prop `payasam` (bucket).
- **beard** on a person (`src/toon/Beard.tsx`, story 25): `{ "long": [0, 1.2], "growAt": 0.2, "growFor": 0.45, "color": "dark" | "white" | "gray", "wide": 1, "path": [[x, y, z], ...] }`, meters from the chin. Without `path` it hangs down and goes on along the ground.
- **place** `beard` (`src/toon/ToonBeard.tsx`): **spot** `home` (dining room) `school` `tailor` `barber` (open shops at the lane) `road` (potholes; `long` is the hair that covers it, 25 or more covers all) `river` (`long` 17 is a finished bridge of hair). Example: `stories/25-nale-thadi/`
- New with story 25: looks `tailor` `barber` `teacher`; holding `scissors` `comb`; prop `sambar`. `"speakers": { "": "ravi" }` lets a person on screen speak the lines of the narrator.
- **burst** `{text, x, y, from}`: comic star with words, with `"wide": true` a comic box for a sentence, x and y as parts of the picture · **time** `morning` `evening` `night`
- **camera**: `close` `medium` `full` `group` `side` `low` `high` `wide` `back`, used as for blocks. `view` `{from, look, fov, push}` is an exact camera in meters: eyes are at about 1.5 for adults and 1.0 for the boy. Keep faces below the captions (upper 27 %).
- **props**: `hen` `jackfruit` `jackfruits` (heap) `chair` `table` `parcel` `podium` `suitcase` `paintBucket` `tollBooth` `auto` `boat` `pothole` `well` (`text`: `blue` `green` `pink` glow, `plain`) `frog` `rooster` (Shashi as a rooster, `text`: `stare` `angry` `crow` `lay`) `coconut` (`text`: the second it hits, put it on the head) `moneyRain` `moneyHeap` `puff` (smoke that hides a change, `text` is the second) `trunk` `trunkOpen` `flyingCovers` (they shoot up from that place at the start of the shot), and `board` and `arch` with `text` ("|" begins a new line), with `x`, `z`, `y` (height), `turn`, `size`, `speaks` (a look whose voice moves the beak) and `shown` (the second it appears). `highlight` is in meters too, `size` about 0.25.

## The cover

`cover.json` with `"style": "cartoon"`, `"titleStyle": "page"` (comic page: frame, yellow dotted banner, title in comic boxes; chosen by the user on 29 December 2026 for every new cover; `boxes` and `burst` also exist, code in `src/story/CoverTitle.tsx`), `title`, and a `shot` as above. `paint` stays empty: the drawn picture is the cover, so it takes seconds and no image model. Two people with a strong feeling and one strange thing. The banner hides the upper 32 % of the picture: keep faces and the strange thing below it.

## Something new

Most stories need one new place or thing. Show the user a picture of it before the shots.

- **Person**: a short entry in `src/toon/people.ts`. **Action**: an entry in `src/toon/actions.ts`, with named places for the hands. **Feeling**: `TOON_MOODS` in `src/toon/face.ts`. **Thing**: `src/toon/things.tsx`.
- **Place**: a set in `src/toon/`, with people around the origin who look toward +z, then an entry in `TOON_PLACES` in `src/story/toon.tsx`. `ToonLane.tsx` is the pattern: `<Toon>` for every shape, pictures painted with `paint`, plain `<mesh>` only for sky and lamps.
- Afterwards `npx tsc --noEmit` and `npm run toon-check`, which tries every person in every action.

## New with story 28

`stories/28-rahasyam/` is the example.

- `"horn": { "long": 0.34 }` on a person: the mouth becomes a loudspeaker (`src/toon/Horn.tsx`). `growAt` and `growFor` (seconds in the shot) let it grow, `side` and `up` turn it; longer than 0.8 m it bends up to the sky. Leave room for it at the right edge of the picture. Not with the action `talk` on a child: the hand goes into it.
- Actions `blare` (with the horn), `whisper`, `coverEars`, `carryHorn` (with `"holding": "horn"`, both hands under it; never `carry`, whose fingers go through it, and not for children: short arms). To hold: `popcorn`, `horn`. Prop `hotelParcels` with `text`.
- Place `cinema`, spot `seats` (`src/toon/ToonCinema.tsx`): first row z 0, x -1.5 to 1.5 in steps of 0.75; second row `[x, 0.3, -1.15]`, x ±0.375 and ±1.125.

## New with story 29

`stories/29-njanalla/` is the example (painted).

- `"finger": { "to": [[x, y, z], ...], "long": [0, 1], "growAt": 0.05, "growFor": 0.35, "thick": 0.026 }` on a person: a pointing finger that grows through these points of the shot (`src/toon/Finger.tsx`). `long` is a part of the way, `[1, 0]` pulls it back. The hand aims at the first point: keep it 0.3 m or more beyond the hand, or the finger bends back sharply. Use the action `proud` for the other hand. No thick finger that stands straight up.
- `"fingers": [{ "of": "mla", "path": [...], "long", "growAt", "growFor", "thick" }]` on a shot: fingers whose owner is outside the picture.
- Look `police` with `"onHead": "policeCap"`. Props: `cat` (`text` is the second when its nose is poked), `brokenPot`, `policeCap` (turns in the air, with `to`), `washing` (`text` red, blue, green), `globe` (radius 1 m).
- Painted places `29-bus` `29-bridgenew` `29-bridgedown` `29-treetops` `29-earth`.

## New with story 30

`stories/30-kaashilla/` is the example (classic, part two of the boasting house; `make_voice.py` joins several recordings and shortens long silences).

- **place** `tower`, spot `yard`: `long` below 1 lets the house go into the ground, with a hole. `[1, 0.7]` half in, `[1, -0.3]` gone. A person with `"end": true` at `[x, 0.34, -2.15]` stands on the veranda and goes down with it. From about 3 floors on, `end` is the highest balcony, as before.
- **place** `under` (`src/toon/ToonUnder.tsx`): **spot** `soil` (cut through the ground, `long` is the depth in meters: well on the right down to 14, hot from about 45, `[52, 100]` falls through the Earth) `pathalam` (hall of Mahabali, flower carpet, lamps) `america` (street, `long` as in the yard).
- Looks `mahabali` (with `"onHead": "crown"`) and `goldSarasu` (`"speakers": { "sarasu": "goldSarasu" }`). `chains` in `people.ts` hangs more gold on anybody with `jewels`; `curled` is a king's mustache.
- To hold: `palmUmbrella` (with the action `proud`, or the stick crosses the face), `emptyPurse` (with a moth). Props `emptyChest`, `sandCase`, `ladder` (its top is at the place).
