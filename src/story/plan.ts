import { staticFile } from "remotion";
import { type Expression, FACES } from "../components/Faces";
import { type LookName, LOOKS } from "../components/looks";
import { SOUNDS } from "../components/sounds";
import { PEOPLE } from "../toon/people";
import { bare, type Voice, type CaptionStyle } from "../components/Voice";
import { type HeldName, HELD } from "../components/BlockCharacter";
import type { HomePlan } from "../sets/AmmaHouse";
import { FLIGHT_SECONDS } from "../sets/festivalFlight";
import type { FestivalSpot } from "../sets/Kanakakkunnu";
import { VELI_FLIGHT_SECONDS } from "../sets/veliFlight";
import type { TreeTint, VeliSpot } from "../sets/VeliGround";
import type { OutdoorSpot } from "../sets/Outdoors";
import type { RoomSpot } from "../sets/Room";
import type { TownSpot } from "../sets/Town";
import type { VillageHouse, VillageSpot, VillageTime } from "../sets/Village";
import { type ActionName, ACTIONS, SPEED } from "./acting";
import { type CameraName, CAMERAS } from "./cameras";
import type { HighlightPlan } from "./Highlight";
import { type PropName, PROPS } from "./props";
import type { Speakers } from "./talking";
import type { TitleStyle } from "./CoverTitle";
import type { ToonFinish } from "../toon/ToonStage";
import { type ToonShot, toonProblems } from "./toon";

export type Actor = {
  look: LookName;
  action: ActionName;
  face?: Expression;
  /** Turns the person, in radians. 1.3 faces a door on the right, -1.3 someone on the left. */
  turn?: number;
  /** Something in the right hand */
  holding?: HeldName;
  /** Grows or shrinks: 2 is twice as big. Two numbers change it during the shot. Up to 2, or 4 with `far`. */
  grow?: number | [number, number];
  /** Stands this much further back than the others. In the town 12 is on the road: the place for a giant. */
  far?: number;
  /** Stands exactly here, in units of the set: [x, height, z]. For the tea shop, where people are behind a counter or on a bench. */
  at?: [number, number, number];
  /** Turned to ice, in the middle of the action */
  frozen?: boolean;
};
export type Shot = {
  /** Seconds from the start of the voice. The shot lasts until the next one starts. */
  start: number;
  /** The sentence, only as a reminder for whoever edits the plan */
  text?: string;
  camera: CameraName;
  /** Who the camera follows. Leave out only when the cast is empty. */
  focus?: LookName;
  /** Films from the other side */
  flip?: boolean;
  /** Where it happens. "hallway" when left out. */
  place?:
    | "hallway"
    | "village"
    | "room"
    | "town"
    | "outdoors"
    | "moon"
    | "teaShop"
    | "ammaHouse"
    | "kanakakkunnu"
    | "veliGround";
  /** Which part of the village ("street" when left out), room ("bedroom"), town ("station") or outdoors ("lane") */
  spot?: VillageSpot | RoomSpot | TownSpot | OutdoorSpot | FestivalSpot | VeliSpot;
  /** Only for the place "veliGround", whose spot is "front" when left out */
  tree?: {
    /** Light of the big tree, 0 (the default) to 1. Two numbers let it spread or go out during the shot. */
    lit?: number | [number, number];
    /** Light of stalls and strings. 1 when left out, 0 is a power cut. */
    power?: number | [number, number];
    tint?: TreeTint;
    /** The light jumps on and off like an electric shock, for so many seconds */
    flicker?: number;
  };
  /** Kanakakkunnu or Veli Ground, with an empty cast: flies over everything, from second to second of the drone flight */
  drone?: [number, number];
  /** Town at night: time has stopped. People and traffic are ice, the lamps are dim. */
  frozen?: boolean;
  /** Town and outdoors: without people and traffic when false */
  people?: boolean;
  /** An exact camera instead of the calculated one, in units of the set. `camera` still names the kind of shot. */
  view?: {
    from: [number, number, number];
    look: [number, number, number];
    fov?: number;
    /** How far it moves in during the shot, as a part of the distance. Below 0 it moves out. */
    push?: number;
  };
  /** Only for the place "teaShop" */
  shop?: {
    /** 0 is cold and gray, 1 is rain with warm lamps. Two numbers change it during the shot. */
    mood?: number | [number, number];
    front?: "things" | "empty" | "bench";
    /** The famous glass on the counter */
    tea?: boolean;
    phones?: "table" | "bench" | "counter";
    board?: string[];
  };
  /** Only for the place "ammaHouse" */
  home?: HomePlan;
  /** Which door the village spot "door" shows, by its color. "purple" when left out. */
  house?: VillageHouse;
  /** Somebody pounds on the doors: they rattle */
  shake?: boolean;
  /** Things on the floor. x is to the right, z toward the camera. */
  props?: { prop: PropName; x: number; z?: number; turn?: number; size?: number; text?: string }[];
  /** A ring around one object while the rest gets darker, for about a second. x and z as in `props`, y is the height. */
  highlight?: HighlightPlan;
  /** "storm" does not exist in the hallway */
  time: VillageTime;
  /** Village: 0 is dry, 1 is knee-high water in the street. Two numbers change it during the shot. */
  flood?: number | [number, number];
  /** Village door or room door: 0 is closed, 1 is open. Two numbers move it during the shot. */
  door?: number | [number, number];
  /** From left to right. May be empty in a wide shot, to show only the place. */
  cast: Actor[];
  /** `at` is in seconds from the start of the video. Sounds marked loop stop with the shot unless `seconds` is set. */
  sounds?: { sound: keyof typeof SOUNDS; at: number; volume?: number; seconds?: number }[];
};
/**
 * In a plan, a shot has a `start` in seconds, or follows a spoken line: `line` counts from 1, and `at` is 0 (the default)
 * for its first word, 0.5 for its middle, or "end" for the moment its words stop. Shots with `line` still fit when
 * the voices are made again and are a little longer or shorter. `after` waits that many seconds more.
 */
type PlannedShot = Omit<Shot, "start"> & {
  start?: number;
  line?: number;
  at?: number | "end";
  after?: number;
};
export type Plan = {
  /** Already posted: "Enter" in MAKE VIDEO leaves it out */
  finished?: boolean;
  voice: string;
  /** Words that get their own big red caption: one to four in a story, the ones that carry a joke */
  strong?: string[];
  /** The words of the speaker: "big" (when left out), "box" (small comic box, for new stories) or false for none */
  captions?: CaptionStyle;
  /** Seconds that the last picture stays after the sound. 0.6 when left out. */
  tail?: number;
  /** What the rule board in the town says, in one or two lines */
  rule?: string;
  format: "tall" | "wide";
  /** Who has which voice, when the name in story.json is not the look: { "unni": "hero" } */
  speakers?: Speakers;
  style?: undefined;
  shots: Shot[];
};
/** `"style": "cartoon"` at the top of a plan: smooth cartoon people, see toon.tsx */
export type ToonPlan = Omit<Plan, "style" | "shots"> & {
  style: "cartoon";
  /** "painted": soft shadows, paper grain, thin brown lines, a warm morning. Left out: flat. */
  finish?: ToonFinish;
  shots: ToonShot[];
};

/** stories/<name>/cover.json. `shot` is drawn in 3D, and the image model paints it as `paint` says. */
export type CoverPlan = {
  /** One or two short lines, the last one in yellow */
  title: string[];
  /** The title in comic boxes, like the captions. Left out: big letters without a box. */
  titleStyle?: TitleStyle;
  /** Such as "Part 2", small and green near the bottom */
  part?: string;
  shot: Omit<Shot, "start" | "sounds">;
  /** Not used for the cartoon style, whose cover is the drawn picture itself */
  paint: string;
  seed?: number;
  style?: undefined;
};
export type ToonCoverPlan = Omit<CoverPlan, "shot" | "style"> & {
  style: "cartoon";
  finish?: ToonFinish;
  shot: Omit<ToonShot, "start" | "sounds">;
};

type Sentence = { text: string; start: number; end: number; by?: string; en?: string };
export type StoryVoice = Voice & {
  sentences?: Sentence[];
  effects?: { sfx: string; start: number; end: number }[];
};

const getJson = async (path: string) => {
  const response = await fetch(staticFile(path));
  if (!response.ok) throw new Error(`public/${path} does not exist.`);
  return response.json();
};

/**
 * English words that captions show in English letters. In story.json they stay in Malayalam letters,
 * because the voice reads them better that way. Only for words that are hard to read in Malayalam.
 */
const ENGLISH: Record<string, string> = { വൈഫൈ: "WiFi", പാസ്‌വേഡ്: "Password" };
const inEnglish = (voice: StoryVoice): StoryVoice => ({
  ...voice,
  words: voice.words.map((word) => ({
    ...word,
    text: Object.entries(ENGLISH).reduce((text, [from, to]) => text.replace(from, to), word.text),
  })),
});

/** Loads the shots of stories/<name>/ with its voice, and stops with a list of every mistake in it. */
export const loadStory = async (name: string, strict = false) => {
  const planned: Omit<Plan, "shots"> & { shots: PlannedShot[] } = await getJson(
    `stories/${name}.json`,
  );
  const voice = inEnglish(await getJson(`voice/${planned.voice}.json`));
  // The style decides which form the shots have, and findProblems checks it
  const plan = { ...planned, shots: withStarts(planned.shots, voice.sentences ?? []) } as Plan | ToonPlan;
  const { problems, timing } = findProblems(plan, voice);
  // Voices made on another PC can be a little longer or shorter. That must not stop a finished plan.
  if (strict || !planned.shots.some((shot) => shot.line)) problems.push(...timing);
  if (problems.length)
    throw new Error(`Problems in stories/${name}/shots.json:\n- ${problems.join("\n- ")}\n`);
  return { plan, voice };
};

/** Loads a cover, and stops with a list of every mistake in its shot. */
export const loadCover = async (name: string) => {
  const cover: CoverPlan | ToonCoverPlan = await getJson(`stories/${name}.cover.json`);
  const shot = { ...cover.shot, start: 0 };
  const { problems } = findProblems(
    { voice: "", format: "tall", style: cover.style, finish: (cover as Partial<ToonCoverPlan>).finish, shots: [shot] } as Plan | ToonPlan,
    { file: "", seconds: 3, words: [] },
  );
  if (problems.length)
    throw new Error(`Problems in the cover of ${name}:\n- ${problems.join("\n- ")}\n`);
  return cover;
};

/** Works out when each shot starts. scripts/story.py has the same rule in `starts_of`. */
const withStarts = (shots: PlannedShot[], sentences: Sentence[]) => {
  let before = -Infinity;
  return shots.map(({ line, at = 0, after = 0, ...shot }, i): Shot => {
    const said = line === undefined ? undefined : sentences[line - 1];
    if (line !== undefined && !said) throw new Error(`shot ${i + 1}: there is no line ${line}`);
    // The cut comes just before the word, as an editor would do it
    const start = said
      ? after + (at === "end" ? said.end + 0.1 : said.start + at * (said.end - said.start) - 0.12)
      : (shot.start ?? 0);
    before = i === 0 ? 0 : line === undefined ? start : Math.max(start, before + 0.4);
    return { ...shot, start: Math.round(before * 1000) / 1000 };
  });
};

const findProblems = (
  plan: Plan | ToonPlan,
  { seconds, mixed, sentences = [], words = [] }: StoryVoice,
) => {
  const { format, style, shots: planned, speakers = {}, strong = [] } = plan;
  const problems: string[] = [];
  const { finish } = plan as Partial<ToonPlan>;
  // Both forms have the fields that every story needs. The others are checked in checkBlocks and toon.tsx.
  const shots = planned as Shot[];
  const timing: string[] = [];
  const known = (where: string, kind: string, value: string, all: object) => {
    if (!(value in all))
      problems.push(`${where}: unknown ${kind} "${value}". Use: ${Object.keys(all).join(", ")}`);
  };
  if (!["tall", "wide"].includes(format)) problems.push('format must be "tall" or "wide"');
  for (const look of Object.values(speakers).flat()) known("speakers", "look", look, style === "cartoon" ? PEOPLE : LOOKS);
  for (const word of strong)
    if (!words.some(({ text }) => bare(text) === bare(word)))
      problems.push(`strong: nobody says "${word}"`);
  if (style !== undefined && style !== "cartoon") problems.push('style must be "cartoon", or left out');
  if (style === "cartoon" && finish !== "painted" && (plan as ToonPlan).shots.some((s) => s.place === "painted")) problems.push('the place "painted" needs "finish": "painted" at the top');
  if (finish !== undefined && !["flat", "painted"].includes(finish)) problems.push('finish must be "flat" or "painted", or left out');
  if (shots[0]?.start !== 0) problems.push("the first shot must start at 0");

  const checkBlocks = (shot: Shot, where: string, length: number) => {
    known(where, "camera", shot.camera, CAMERAS);
    const place = shot.place ?? "hallway";
    known(where, "place", place, {
      hallway: 1,
      village: 1,
      room: 1,
      town: 1,
      outdoors: 1,
      moon: 1,
      teaShop: 1,
      ammaHouse: 1,
      kanakakkunnu: 1,
      veliGround: 1,
    });
    known(where, "time", shot.time, {
      morning: 1,
      night: 1,
      ...(place !== "hallway" ? { storm: 1 } : {}),
    });
    const spots =
      place === "room"
        ? { bedroom: 1, bed: 1, mayor: 1, kitchen: 1, home: 1, hall: 1, bus: 1 }
        : place === "town"
          ? { station: 1, terminal: 1, board: 1 }
          : place === "outdoors"
            ? { lane: 1, beach: 1 }
            : place === "kanakakkunnu"
              ? { gate: 1, ticket: 1, crab: 1, sea: 1, food: 1, palace: 1, santa: 1 }
              : place === "veliGround"
                ? { gate: 1, front: 1, under: 1, switch: 1, food: 1, cricket: 1 }
                : { street: 1, door: 1, river: 1, castle: 1 };
    if (shot.frozen && (place !== "town" || shot.time !== "night"))
      problems.push(`${where}: "frozen" works only in the town at night`);
    if (shot.spot) known(where, "spot", shot.spot, spots);
    const festival = place === "kanakakkunnu" || place === "veliGround";
    if (shot.drone && (!festival || shot.cast.length))
      problems.push(`${where}: "drone" needs kanakakkunnu or veliGround, and an empty cast`);
    const flight = place === "veliGround" ? VELI_FLIGHT_SECONDS : FLIGHT_SECONDS;
    if (shot.drone?.some((t) => t < 0 || t > flight))
      problems.push(`${where}: the drone flies from 0 to ${flight} seconds`);
    if (shot.tree && place !== "veliGround")
      problems.push(`${where}: "tree" needs the place veliGround`);
    if (shot.house) known(where, "house", shot.house, { purple: 1, blue: 1, green: 1, pink: 1 });
    for (const { prop, text } of shot.props ?? []) {
      known(where, "prop", prop, PROPS);
      if (prop === "comment" && !text) problems.push(`${where}: a comment needs "text"`);
    }
    const room =
      place === "hallway" ||
      festival ||
      (place === "village" && (shot.spot ?? "street") === "street");
    const empty = !shot.cast.length && ["wide", "sign"].includes(shot.camera);
    if ((!shot.cast.length && !empty) || shot.cast.length > (shot.cast.every((a) => a.at) ? 7 : 4))
      problems.push(`${where}: needs 1 to 4 people. Only a wide or sign shot may be empty.`);
    if (new Set(shot.cast.map((a) => a.look)).size < shot.cast.length)
      problems.push(`${where}: the same person is in the cast twice`);
    if (!empty && !shot.cast.some((a) => a.look === shot.focus))
      problems.push(`${where}: focus "${shot.focus}" is not in the cast`);
    for (const { look, action, face, holding } of shot.cast) {
      if (holding) known(where, "holding", holding, HELD);
      known(where, "look", look, LOOKS);
      known(where, "action", action, ACTIONS);
      if (face) known(where, "face", face, FACES);
      if (!room && SPEED[action])
        problems.push(
          `${where}: there is only room to ${action} in the hallway, the village street, Kanakakkunnu or Veli Ground`,
        );
      if (length * (SPEED[action] ?? 0) > 23)
        timing.push(
          `${where}: ${look} would ${action} too far in ${length.toFixed(1)} s. Split the shot.`,
        );
    }
  };

  shots.forEach((shot, i) => {
    const where = `shot ${i + 1} (${shot.start} s)`;
    const length = (shots[i + 1]?.start ?? seconds) - shot.start;
    const before = shots[i - 1];
    if (style === "cartoon")
      problems.push(...toonProblems(planned[i] as ToonShot, length).map((p) => `${where}: ${p}`));
    else checkBlocks(shot, where, length);
    if (mixed && shot.sounds?.length)
      problems.push(
        `${where}: this recording already has its music and effects. Add sounds in story.json instead.`,
      );
    for (const { sound, at } of shot.sounds ?? []) {
      known(where, "sound", sound, SOUNDS);
      if (at < shot.start - 0.5 || at > shot.start + length)
        problems.push(`${where}: ${sound} at ${at} s is outside the shot`);
    }
    if (length < 0.7) timing.push(`${where}: lasts only ${length.toFixed(2)} s, too short to read`);
    if (length > 7)
      timing.push(`${where}: lasts ${length.toFixed(1)} s. Add a second angle in the middle.`);
    if (
      before &&
      before.camera === shot.camera &&
      before.focus === shot.focus &&
      before.place === shot.place &&
      before.spot === shot.spot &&
      JSON.stringify(before.view) === JSON.stringify(shot.view)
    )
      problems.push(
        `${where}: same camera and focus as the shot before, so the cut looks like a glitch`,
      );
  });

  const kept = sentences.filter(
    (s) => !shots.some((shot) => Math.abs(shot.start - s.start) < 0.6),
  ).length;
  if (sentences.length > 4 && kept / sentences.length > 0.2)
    problems.push(
      `${kept} of ${sentences.length} sentences start without a new shot. Change it on almost every one.`,
    );
  return { problems, timing };
};
