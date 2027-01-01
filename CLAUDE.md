# 3D videos with code

Remotion renders React to video; Three.js (via `@remotion/three` and React Three Fiber) draws the 3D.

`README.md` has the map of the whole folder and of what each PC downloads.

## Commands

- `npm run dev`: open Remotion Studio to preview
- `npm run render -- Demo out/demo.mp4`: render a video by composition id
- `npm run still -- Demo out/frame.png --frame=90`: render one frame
- `npm run typecheck`
- `npm run toon-check`: tests the cartoon people in every action, without drawing

## Layout

- `src/Root.tsx`: registers every video (size, fps, length)
- `src/videos/`: one file per video
- `src/components/`: reusable 3D pieces (`Studio` lighting, `CameraRig`)
- `public/`: models, textures, audio, fonts; load with `staticFile("name.glb")`
- `out/`: rendered files (git-ignored)

## Rules

- Drive all motion from `useCurrentFrame()`. Never use `useFrame`, `Clock`, `Date.now()` or CSS animations: they flicker or freeze in renders.
- Never use `Math.random()`; use `random(seed)` from `remotion`.
- Put 3D inside `<ThreeCanvas width height>`, not `<Canvas>`.
- A `<Sequence>` inside `<ThreeCanvas>` needs `layout="none"`.
- Keep assets local in `public/`; avoid drei helpers that fetch from a CDN, such as `<Environment preset>`.
- Keep `remotion` and all `@remotion/*` packages on the same exact version (`npm run upgrade`).
- After changing a scene, render stills at several frames and look at them before a full render.

## Standard look

- Every new video uses `<Stage background="...">` (instead of `<ThreeCanvas>`) with a `<CameraRig>` inside. It bundles the approved lighting, soft shadows, ambient occlusion, neutral tone mapping, MSAA and SMAA High.
- Do not use AgX or ACES tone mapping: they wash out the toy colors.
- `Effects.tsx` is the one allowed `useFrame`: it draws, it does not animate.
- `three` is pinned to 0.187 because `postprocessing` 6.39.6 needs `three < 0.188`. Upgrade them together.

## Characters

- `<BlockCharacter look="hero" expression="happy" {...MOVES.walk(t)} />`. Looks: `hero`, `girl`, `curlyBoy`, `spikyBoy`, `grandma`, `bram`, `mayor`, `guard`, `tallMan`, `tallManNoHat`, `unni`, `appu`, `oldMan`, `amma` (sari), `police`, `uncle`, `shopMan`, `conductor`, `aunty`, `unniMustache` (`looks.ts`). `unni` and `appu` are the main friends of the town series and wear everyday clothes (`outfit`, `chappal`, `watch`). `holding="hat" | "torch" | "package" | "tea" | "phone" | "pot"` puts something in the hand.
- They share one body, so all moves (`moves.ts`) and faces (`Faces.tsx`) work for everyone. Add a person by adding a look, plus a hair style in `Hair.tsx`.
- `talk={{ open, wide }}` (0 to 1) moves the mouth and keeps the feeling of the face. In stories `src/story/talking.ts` fills it from the voice.
- `src/story/life.ts` holds what makes people look alive in every action: uneven blinks, a swing into gestures after a cut, a start of surprise, hands that rest when the person is silent. `stretch` squashes and stretches the whole body. New actions build on `idle` and use `beat` (each word) and `speech` (is this person speaking).
- Style: rounded boxes, layered clothes as separate pieces, hair made of many tufts, flat shoes with soles.

## Cartoon style (beside the block style)

- Code in `src/toon/`: smooth people, flat colors and ink lines. Use `<ToonStage background>` (not `<Stage>`) and `<Toon geometry color>` for every shape, with `<CameraRig>` inside. Lengths are in meters.
- `<ToonPerson who="omana" action="shocked" t={t} talk={0 to 1} position turn />`. A person is one short entry in `people.ts` (body, `top`, `bottom`, hair, skin). An action is one entry in `actions.ts`: it puts hands at named places (`"cheek"`, `"hip"`, `"nose"`) and feet on the ground, and knees, elbows and clothes follow for every body. New cloth: `TOPS` and `BOTTOMS` in `body.ts`; new print: `PATTERNS` in `cloth.ts`.
- After a change of a body, a cloth or an action run `npm run toon-check` (every person in every action: broken shapes, legs through skirts), then look at a still of `ToonPeople`. `ToonTest` is the example scene, with `<ToonLane>` and `<Hen>`.
- `<ToonStage finish="painted">` (in stories `"finish": "painted"`): soft shadows, paper grain and thin brown lines, taken from a Google Flow clip the user liked. Without it the look is `flat`. `ToonPictures` draws people in either finish for other tools.
- **Painted places**, the newer of two looks: `<Backdrop src t height position>` (its `rich`, 0.8, gives the pale paintings strong colours, which the user asked for) and `<ShadowGround />` (`src/toon/Backdrop.tsx`) behind people with `finish="painted"`. `scripts/cover_art.py --place out/places/x.png 11 27 42 < text` paints three to choose from with the local model; the chosen one goes to `public/places/`. `src/videos/PaintedLane.tsx` (24 pictures per second) is the example, also for weight, late reactions and squash. In stories: `"place": "painted", "picture": "lane"`. Both styles, classic and painted, stay in use: `references/animation-styles.md` in the story-video skill. What to aim for: `references/flow-lessons.md` in the story-video skill.
- A shape without `userData.line` (plain `<mesh>`) gets no ink lines: use this for sky and clouds.
- In stories: `"style": "cartoon"` at the top of `shots.json` and `cover.json`. `src/story/toon.tsx` has its form, cameras, checks and places (`TOON_PLACES`); things to hold or put on the ground are in `src/toon/things.tsx`. The cover is the drawn picture with the title, without the image model. The guide is `.claude/skills/story-video/references/cartoon.md`.
- `<ToonLane spot="lane" | "yard" time="morning" | "evening" | "night" />` with `<ToonStage time>`: a lane with a laterite wall, and the yard in front of the house.

## Sets

- `<Hallway />` (`src/sets/Hallway.tsx`): school hallway along z, floor at y = 0, lockers on the left, windows on the right. Walkable area is about x -5 to 5, z -22 to 10. Use it with `<Stage {...HALLWAY_STAGE}>`, which aims the sun through the windows.

- `<Village time="morning" | "night" | "storm" spot="street" | "door" | "river" | "castle" flood door />` (`src/sets/Village.tsx`), with `<Stage {...VILLAGE_STAGES[time]}>` and `<CameraRig far={420}>`. The set moves so that characters always stand at the origin; `villageGround(spot, z)` gives the height of the street. Preview it with the `Village` composition.

- `<Town time="morning" | "night" | "storm" spot="station" | "terminal" | "board" rule="..." />` (`src/sets/Town.tsx`), with `<Stage {...TOWN_STAGES[time]}>` and `<CameraRig far={420}>`: the town of the "one rule in this town" series. Railway station and bus stand of Thiruvananthapuram that face each other over a roundabout. Signs are English, the rule on the board is Malayalam. Buildings are lists of pieces joined with `merge` from `src/components/solid.tsx`. `people` (default on) adds the crowd of `src/sets/Townsfolk.tsx` and moving traffic, `frozen` stops them in mid-step, turns them to ice and dims the lamps (use it with time="night" and `TOWN_STAGES.frozen`). Preview it with the `Town` composition. In `shots.json` it is the place `town`; `stories/02-samayam-chodikkaruth/` is the example.

- `<Room spot="bedroom" | "bed" | "mayor" | "kitchen" time door shake />` (`src/sets/Room.tsx`), with `<Stage {...roomStage(time)}>`: rooms inside the village houses. `Village` also takes `house` (which front door) and `shake`.

- `<Room spot="home" | "hall" | "bus" />` (`src/sets/Kerala.tsx`, the bus in `Outdoors.tsx`): Kerala living room, feast hall, inside of a moving bus.

- `<Outdoors spot="lane" | "beach" time people />` (`src/sets/Outdoors.tsx`), with `OUTDOOR_STAGES[time]`: a lane between Kerala houses, and a beach. `<Moon />` with `MOON_STAGE` is in `Kerala.tsx`. All use `<CameraRig far={420}>`.

- `<TeaShop mood front tea phones board />` (`src/sets/TeaShop.tsx`), with `<Stage {...teaShopStage(mood)}>` and `<CameraRig far={420}>`: Kerala tea shop, from cold and gray (`mood` 0) to rain with warm lamps (1). Preview it with the `TeaShop` and `TeaShopPeople` compositions.

- `<AmmaHouse mood lid tin contents shirt biscuits />` (`src/sets/AmmaHouse.tsx`), with `<Stage {...ammaHouseStage(mood)}>` and `<CameraRig far={420}>`: living room of an old Kerala house, or with `style="cosy"` of the BloxTales family (`CosyHouse.tsx`, window, door and table in the same places), at night, from moonlight (`mood` 0) to warm lamps (1). Preview it with the `AmmaHouse` still (`view`: `room` `tin` `inside` `pot` `person`).

- `<Kanakakkunnu spot="gate" | "ticket" | "crab" | "sea" | "food" | "palace" | "santa" people />` (`src/sets/Kanakakkunnu.tsx`), with `<Stage {...FESTIVAL_STAGE}>` and `<CameraRig far={600}>`: the festival of lights Varnolsavam 2026 in Thiruvananthapuram at night. Its lamps and glowing cloth animals are in `src/components/lights.tsx` (`Lamps`, `lampLine`, `lampSkin`, `Lantern`). Preview it with the `Kanakakkunnu` composition (`spot`, also `world`; `cast`). The look `appuSwim` has a swim ring and goggles. `everybody` is for views from above: it adds hundreds of people (`Crowd` in `Townsfolk.tsx`, drawn together), more stalls and balloons. The drone flight through it all is the composition `KanakakkunnuDrone` (`festivalFlight.ts`). In `shots.json` it is the place `kanakakkunnu`; `stories/15-varnolsavam/` is the example. Police with barriers (`POLICE`, `PATROL`) stand in every spot.

- `<VeliGround spot="gate" | "front" | "under" | "switch" | "food" | "cricket" lit power tint day everybody />` (`src/sets/VeliGround.tsx`), with `<Stage {...veliStage(lit, power, day, tint)}>` and `<CameraRig far={800}>`: the big Christmas rain tree of Fort Kochi. `lit` (0 to 1) spreads the light over the tree, `power` 0 is a power cut, `tint` is `gold` or `blue`, `cricket` is the same ground by day, long ago. Preview it with the `VeliGround` composition, and the drone (`veliFlight.ts`) with `VeliGroundDrone`. In `shots.json` it is the place `veliGround`, with `"tree": { "lit": [0, 1], "power": 0, "tint": "blue", "flicker": 2 }`; `stories/16-kochi-maram/` is the example.

- `<Suburb />` (`src/sets/Suburb.tsx`), with `<Stage {...SUBURB_STAGE}>` and `<CameraRig far={420}>`: street with colorful houses and a city behind it, for BloxTales, the English channel for the whole world. Its people are the looks `hero` (main boy), `zoe`, `leo`, `mom`, `cop`, `robber`, `grandma`: never the Kerala people or places. Banner and profile picture: `ChannelBanner` and `ChannelProfile` (`src/videos/ChannelArt.tsx`).

## Reference look (close shots)

- Template: `src/videos/HallwayPortrait.tsx`. Low camera (y about 3), fov 32 to 38, strong background blur, `<Dust>`, `time="morning" | "night"`.
- Night: `HALLWAY_NIGHT_STAGE` plus a warm `spotLight` on the characters.
- `<Block fabric>` adds felt grain. Use it for clothes, not for skin, shoes or walls.
- Keep `makeCleanPass()` right after `RenderPass` in `Effects.tsx`: without it, one invalid pixel can turn the frame black through the glow.
- `shafts` and `subject`: sunbeams through a row of windows, fainter in front of the characters. They are calculated from the window shapes, so characters do not cast shadows in them.

## Optional looks on `<Stage>`

- `blur={{ from, to, strength }}`: blurs only what is further than `from` units from the camera. Work it out from the characters' positions so faces stay sharp.
- `bloom`, `haze`, `exposure`, `tone`: see `HALLWAY_STAGE` for approved values. ACES was compared again in the hallway and still washes out the colors.
- `lighting.sunSize`: above 0, shadows soften with distance. It uses 8 shadow lights, so it renders slower.

- `vignette`: darker corners, about 0.35 by day and 0.5 at night.
- `<HeroLight>` and `<Beam>` (`src/components/Atmosphere.tsx`): bright edge light plus warm front light for people at the origin, and a visible light beam. See `TownView.tsx` for approved values.
- `wear` on `<Solid>` (`src/components/wear.ts`): stains, grain and cracks without pictures. Pass a constant object.
- `<FrostContext.Provider value>` (`Block.tsx`) turns everything inside to ice.

## Sounds

- `SOUNDS` in `src/components/sounds.ts` lists every effect in `public/sfx`. Play one with `<Audio src={SOUNDS.schoolBell.src} />` inside a `<Sequence>`, outside `<Stage>`. Add `loop` for sounds marked `loop`.
- Record the source and license of each new sound in `public/sfx/CREDITS.md`. Do not fetch audio from bigsoundbank.com or search openverse.org with scripts: both ask AI tools not to.

## Voice and captions

- Put a recording in `public/voice/`, then `npm run captions -- name.mp3 [language]`. It writes `name.json` with the time of each word (runs locally in `.venv-captions`; edit the JSON to fix a wrong word).
- Wrap a video's sounds in `<WithVoice voice={voice}>` and use `<Sfx sound="..." at={seconds} volume={...} />`, both in `src/components/Voice.tsx`. It plays the voice, shows the captions, and lowers every `<Sfx>` while someone speaks. Use `<Sfx>`, not plain `<Audio>`, so that sounds are lowered.
- Cartoon stories use `"captions": "box"`: a small comic box at the top (`BoxCaptions.tsx`), and `"box": "danger"` and others on a shot let the box act (`boxEffects.tsx`). The font is in `public/fonts/`.
- The `Talk` composition is the template: props `voiceName` and `time`. Its length follows the recording.

## From script to post

**On a PC without an NVIDIA card** follow the skill `low-end-pc` (`.claude/skills/low-end-pc/`): everything is made here except the full render, and the one story that a friend renders goes through git by its own lines in `.gitignore`. Its recordings go along and are taken out after the render; videos never go to git.

1. `voice-and-sound`: script to finished sound. Its engine, tunes and effects are in `sound/`. `sound/app` is a copy from `F:\AI-Instagram\Roblox-Video-Setup`; only its sound part is used here.
2. `story-video`: finished sound to shots, cover and post texts.
3. Each story is one folder, `stories/<name>/`. **Stories stay on this PC and are never committed**, nor are their painted places (`public/places/<number>-*`): the repository holds only the tools. To make a story on another PC, copy its folder there by hand. There, double-click its `MAKE VIDEO.bat` (`scripts/make-video.mjs`), which makes the voices, the cover (`scripts/cover_art.py`) and the video in that folder. `public/stories/` is a copy made by `scripts/sync-stories.mjs`: never edit it.
   `3 - MAKE MANY VIDEOS.bat` opens a window (`scripts/bulk.ps1`, WPF in Windows PowerShell, ASCII only) that runs `make-video.mjs <name> --app` for one story after another and reads its `@step`, `@bar` and `@warn` lines. A story is done when its .mp4 exists, or as `sound/marked.txt` says (set by hand in the window, not in git). A later edit of the story does not undo that. A story listed in `stories/made-elsewhere.json` was made on another PC, and the window shows it as done.
   Two channels: `stories/<name>/` is Malayalam (Power Naadu), `stories/<name>-en/` is English (BloxTales), each a complete story folder with its own video and done mark. The window has a tick box for each language.
   A recording `stories/<name>/voice/lineNN.wav` is used as it is instead of the voice model, so the voice is the same on every PC. The user makes it in Google AI Studio from a script with a feeling for each line, and it is cut into lines here. `"bgm": 0.55` at the top of `story.json` makes the music softer, `"loud"` sets one line.
4. Shots of such a story use `line` and `at`, never `start`: voice lengths differ a little between PCs.
5. Models are in `models/audio` (Higgs TTS 3) and `models/image` (FLUX.2 klein), put there by `1 - SETUP (once).bat` and not in git. `sound/local.json` says what this PC uses. Every download in `setup/` has a fixed version and a checksum: keep it so.

The graphics card fits the voices, the cover or a render, never two at once.

## Story videos

- A script plus a voice becomes a video with the `story-video` skill (`.claude/skills/story-video/`). Plans are in `stories/<name>/shots.json`, the engine is in `src/story/`, and the commands are in `scripts/story.py`. The composition is `Story`, with the prop `name`.
- `loadStory` in `src/story/plan.ts` checks each plan and lists all mistakes. Add new actions to `acting.ts` and new angles to `cameras.ts`.
