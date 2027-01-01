import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { ReactNode } from "react";
import { AuraScore } from "./AuraScore";
import { Burst } from "./Burst";
import { BOX_EFFECTS, type BoxEffect } from "../components/boxEffects";
import { CameraRig } from "../components/CameraRig";
import type { SOUNDS } from "../components/sounds";
import { strideOf, TOON_ACTIONS, type ToonActionName } from "../toon/actions";
import { bodyOf } from "../toon/body";
import { TOON_MOODS, type ToonFace } from "../toon/face";
import { PEOPLE, type Person, type PersonName } from "../toon/people";
import { PriceTag, TAG_COLORS, type TagColor } from "../toon/PriceTag";
import { TOON_HELD, TOON_PROPS, type ToonHeldName, type ToonPropName } from "../toon/things";
import { type BridgeSpot, bridgeEnd, ToonBridge, ToonTeaShop } from "../toon/ToonBridge";
import { CAR_PARTS, carHeight, type CarPlan, carWay, ToonCar } from "../toon/ToonCar";
import { Aura, auraPulse, type AuraPower } from "../toon/Aura";
import { Backdrop, ShadowGround } from "../toon/Backdrop";
import type { BeardPlan } from "../toon/Beard";
import type { HornPlan } from "../toon/Horn";
import { Finger, type FingerPlan, type LooseFinger } from "../toon/Finger";
import { ToonCinema } from "../toon/ToonCinema";
import { type BeardSpot, ToonBeard } from "../toon/ToonBeard";
import { ToonLane, type ToonSpot } from "../toon/ToonLane";
import { ToonPerson } from "../toon/ToonPerson";
import { Rain, type RoadSign, type RoadSpot, ToonRoad } from "../toon/ToonRoad";
import { type ToonFinish, ToonStage, type ToonTime } from "../toon/ToonStage";
import { type SadyaPlan, ToonWedding, type WeddingSpot } from "../toon/ToonWedding";
import { ToonUnder, type UnderSpot } from "../toon/ToonUnder";
import { ToonTower, towerEnd, type TowerSpot } from "../toon/ToonTower";
import { SOUND_WORDS, SoundWord, type SoundWordPlan } from "./SoundWord";
import { Highlight, type HighlightPlan } from "./Highlight";
import { Vector3 } from "three";
import type { StoryVoice } from "./plan";
import { type Speakers, talkOf } from "./talking";

/**
 * Stories in the cartoon style: `"style": "cartoon"` at the top of shots.json and cover.json. The plan has the
 * same form as for the blocks, with its own people, actions and places. Lengths are in meters.
 */
type V3 = [number, number, number];
export type ToonActor = {
  look: PersonName;
  action: ToonActionName;
  face?: ToonFace;
  /** Where the eyes look, from -1 to 1: to the right of the person's face as we see it, and up */
  eyes?: [number, number];
  /** In radians. 1.5 looks to the right, -1.5 to the left. */
  turn?: number;
  holding?: ToonHeldName;
  /** Sits on the head */
  onHead?: ToonHeldName;
  /** Which way somebody walks. "right" when left out; "front" is toward the camera. */
  way?: "right" | "left" | "front";
  /** Exactly here: [x, height, z] */
  at?: V3;
  /** Moves from `at` to here, from second `moveAt` (0.3), for `moveFor` seconds (0.8) */
  to?: V3;
  moveAt?: number;
  moveFor?: number;
  /** Only there from this second to that second of the shot */
  shown?: [number, number];
  /** Sits on a chair, with the gestures of any action. Put the prop "chair" at the same place. */
  seat?: boolean;
  /** Rides on the end of the bridge, or stands on the highest balcony of the tower: `at` is counted from there */
  end?: boolean;
  /** Grows from the chin, see `BeardPlan` */
  beard?: BeardPlan;
  /** Something lands on the head at this second of the shot: the body is pressed down and swings back */
  hit?: number;
  /**
   * A swollen head. `size` 1 is normal, 2.4 is huge. Two numbers let it swell from second `at` (0.1) for `for` seconds (0.25):
   * first wide, then high, then it wobbles. Keep the hands away from the face, they would be inside it.
   */
  head?: { size: number | [number, number]; at?: number; for?: number };
  /** Goes up and down with the car in the shot */
  inCar?: boolean;
  /** A loudspeaker instead of the mouth, see `HornPlan` */
  horn?: HornPlan;
  /** A pointing finger that grows, see `FingerPlan` */
  finger?: FingerPlan;
};
export type ToonShot = {
  start: number;
  text?: string;
  camera: ToonCameraName;
  focus?: PersonName;
  flip?: boolean;
  /** "lane" when left out */
  place?: ToonPlace;
  spot?: ToonSpot | BridgeSpot | TowerSpot | RoadSpot | WeddingSpot | BeardSpot | UnderSpot | "bridge" | "seats";
  /** Only for the place "painted": the picture public/places/<picture>.jpg */
  picture?: string;
  /** Only for the place "painted": false for sky and sea, where no shadow can fall */
  ground?: boolean;
  /** Only for the place "painted": how strong its colors are, 0.8 when left out */
  rich?: number;
  /** Only for the places "bridge" (how long it is) and "tower" (how many floors). Two numbers let it grow during the shot, after `growAt` seconds (0.25). */
  long?: number | [number, number];
  growAt?: number;
  /** Seconds that the growing takes. 0.7 when left out. */
  growFor?: number;
  /** Only for the tower in heaven: how far the golden gate is open, 0 to 1. Two numbers open it from second 0.2 on. */
  gate?: number | [number, number];
  /** A car in any place. On the place "road" its `speed` moves the road. The driver has the action "drive" and `at` [-0.2, 0.31, 0.27]. */
  car?: CarPlan;
  /** Only for the road: a board behind it that passes the car */
  sign?: RoadSign;
  /** Only for the wedding: what is on the banana leaves, and what disappears */
  sadya?: SadyaPlan;
  /** It rains from this second on. Below 0 it was raining before. */
  rain?: number;
  /** Comic star with words, or with `wide` a comic box for a whole sentence. x and y are parts of the picture, `from` is in seconds. */
  burst?: { text: string; x?: number; y?: number; from?: number; wide?: boolean };
  /** What the caption box does during this shot, with `"captions": "box"` */
  box?: BoxEffect;
  /**
   * An aura moment, about the focus: rays, a flame and flying stars replace the place, the camera shakes on every beat, and
   * the points count up. `from` is where the camera is. `power` 1 to 4 is how hot it is, 4 bursts the meter. The shots of one
   * moment follow each other and all have the same `power`: the first one begins on the hit of the music. With `wait` it is only the
   * trembling meter over a normal shot.
   */
  aura?: { from?: AuraView; power: AuraPower; score?: number; wait?: boolean; /** Without points and meter, for a cover */ plain?: boolean };
  /** An old memory: warm, faded colors */
  memory?: boolean;
  /** Sounds drawn as comic words */
  words?: SoundWordPlan[];
  /** Fingers whose owner is not in the picture, with the skin of the person `of` */
  fingers?: (LooseFinger & { of: PersonName })[];
  /** Prices in the air. `over` puts one above the head of somebody, moved by x, y, z. `from` is in seconds: below 0 it was there before the shot. It is gone at `until`, so that another number can take its place. */
  tags?: { text: string; over?: PersonName; x?: number; y?: number; z?: number; from?: number; until?: number; color?: TagColor; size?: number }[];
  /** The same person many times. They pop up one after another, `gap` seconds apart. With `drift` they fly around their places. */
  copies?: { look: PersonName; action: ToonActionName; face?: ToonFace; at: V3[]; from?: number; gap?: number; drift?: number; size?: number; turn?: number }[];
  time: ToonTime;
  cast: ToonActor[];
  /** On the ground. x is to the right, z toward the camera, y is the height. `speaks` gives the prop the voice of a person, `shown` is the second it appears. */
  props?: { prop: ToonPropName; x: number; y?: number; z?: number; turn?: number; size?: number; text?: string; end?: boolean; speaks?: PersonName; shown?: number; /** The second it disappears */ gone?: number; /** Moves to here, from second `moveAt` (0) for `moveFor` seconds (1), with the same speed all the way */ to?: V3; moveAt?: number; moveFor?: number; /** Begins and ends slowly, exactly as a person with the same `moveAt` and `moveFor` */ ease?: boolean }[];
  view?: { from: V3; look: V3; fov?: number; push?: number };
  highlight?: HighlightPlan;
  sounds?: { sound: keyof typeof SOUNDS; at: number; volume?: number; seconds?: number }[];
};

const gateAt = ({ gate = 0 }: ToonShot, since: number) =>
  Array.isArray(gate) ? interpolate(since, [0.2, 1.3], gate, { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : gate;
/** Every place. A new one is a new entry here, and its set in src/toon/. */
export const TOON_PLACES = {
  lane: { spots: ["lane", "yard"], draw: ({ t, shot }) => <ToonLane t={t} spot={shot.spot as ToonSpot} time={shot.time} /> },
  bridge: {
    spots: ["deck", "side", "sea", "seaSide", "island", "map"],
    draw: ({ t, shot, long, far }) => <ToonBridge t={t} spot={shot.spot as BridgeSpot} time={shot.time} long={long} far={far} />,
  },
  teaShop: { spots: ["lane", "bridge"], draw: ({ t, shot }) => <ToonTeaShop t={t} time={shot.time} spot={shot.spot as "lane" | "bridge"} /> },
  tower: {
    spots: ["yard", "top", "heaven", "space"],
    draw: ({ t, shot, long, since }) => <ToonTower t={t} spot={shot.spot as TowerSpot} floors={long} gate={gateAt(shot, since)} />,
  },
  /** Below the house and on the other side of the Earth (story 30) */
  under: { spots: ["soil", "pathalam", "america"], draw: ({ t, shot, long }) => <ToonUnder t={t} spot={shot.spot as UnderSpot} long={long} /> },
  wedding: {
    spots: ["table", "stage"],
    draw: ({ t, shot, since, length }) => <ToonWedding t={t} spot={shot.spot as WeddingSpot} time={shot.time} plan={shot.sadya} since={since} length={length} />,
  },
  beard: {
    spots: ["home", "school", "tailor", "barber", "road", "river"],
    draw: ({ t, shot, long, far }) => <ToonBeard t={t} spot={shot.spot as BeardSpot} time={shot.time} long={long} far={far} />,
  },
  cinema: { spots: ["seats"], draw: () => <ToonCinema /> },
  road: {
    spots: ["field", "rocks", "hills", "kerala", "train", "yard"],
    draw: ({ t, shot, since }) => (
      <ToonRoad t={t} spot={shot.spot as RoadSpot} time={shot.time} way={carWay(shot.car ?? {}, since)} sign={shot.sign} signWay={carWay(shot.car ?? {}, shot.sign?.at ?? 0.5)} since={since} />
    ),
  },
  /** One painted picture behind the people, see `paintedPlace` */
  painted: { spots: [], draw: () => null },
} satisfies Record<string, { spots: string[]; draw: (now: { t: number; shot: ToonShot; long: number; far: number; since: number; length: number }) => ReactNode }>;

/** Length of the bridge at `t` seconds of the shot. A short stretch goes a little too far and swings back. A long one would run people over. */
const longAt = ({ place, long = place === "tower" || place === "under" ? 1 : place === "beard" ? 0 : 16, growAt = 0.25, growFor = 0.7 }: ToonShot, t: number) =>
  Array.isArray(long)
    ? interpolate(t, [growAt, growAt + growFor], long, { easing: Easing.out(Math.abs(long[1] - long[0]) > 5 ? Easing.cubic : Easing.back(1.4)), extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : long;
/** Length of a beard at `t` seconds of the shot */
const beardAt = ({ long, growAt = 0.2, growFor = 0.45 }: BeardPlan, t: number) =>
  Array.isArray(long) ? interpolate(t, [growAt, growAt + growFor], long, { easing: Easing.out(Easing.back(1.3)), extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : long;
/** Length of a loudspeaker at `t` seconds of the shot. It jumps out and swings back. */
const hornAt = ({ long, growAt = 0.05, growFor = 0.3 }: HornPlan, t: number) =>
  Array.isArray(long) ? Math.max(0, interpolate(t, [growAt, growAt + growFor], long, { easing: Easing.out(Easing.back(long[1] > 1 ? 1.1 : 2)), extrapolateLeft: "clamp", extrapolateRight: "clamp" })) : long;
/** Length of a finger at `t` seconds of the shot, as a part of its way */
const fingerAt = ({ long = 1, growAt = 0.05, growFor = 0.35 }: Omit<FingerPlan, "to">, t: number) =>
  Array.isArray(long) ? Math.max(0, Math.min(1, interpolate(t, [growAt, growAt + growFor], long, { easing: Easing.inOut(Easing.quad), extrapolateLeft: "clamp", extrapolateRight: "clamp" }))) : long;
/** Points of the shot, seen from the feet of a person who stands at `at` and is turned */
const fromFeet = (points: V3[], at: V3, turn: number, tall: number) =>
  points.map(([x, y, z]): V3 => {
    const [dx, dz] = [x - at[0], z - at[2]];
    return [(dx * Math.cos(turn) - dz * Math.sin(turn)) / tall, (y - at[1]) / tall, (dx * Math.sin(turn) + dz * Math.cos(turn)) / tall];
  });
export type ToonPlace = keyof typeof TOON_PLACES;

/** `y` and `h` are the middle and the height of what must be seen, as parts of the height of the person */
type Framing = { y: number; h: number; w?: number; side?: number; up?: number; fov: number; behind?: boolean };
export const TOON_CAMERAS = {
  /** Eyes and mouth: strong feelings */
  close: { y: 0.85, h: 0.42, w: 0.4, side: 0.1, fov: 26 },
  /** Waist up: talking */
  medium: { y: 0.74, h: 0.66, w: 0.5, side: -0.12, fov: 30 },
  /** Head to toe: walking, dancing */
  full: { y: 0.51, h: 1.08, w: 0.6, side: 0.16, fov: 33 },
  /** Everyone, head to toe */
  group: { y: 0.51, h: 1.08, fov: 35 },
  side: { y: 0.72, h: 0.72, w: 0.5, side: 0.6, fov: 30 },
  /** Looking up: brave, big, or threatening */
  low: { y: 0.6, h: 0.95, w: 0.55, side: -0.22, up: -0.24, fov: 40 },
  /** Looking down: small or in trouble */
  high: { y: 0.55, h: 1, w: 0.6, side: 0.2, up: 0.42, fov: 34 },
  /** The whole place */
  wide: { y: 0.9, h: 2.3, w: 1.6, fov: 42 },
  back: { y: 0.55, h: 1.15, side: 0.12, up: 0.06, fov: 38, behind: true },
} satisfies Record<string, Framing>;
export type ToonCameraName = keyof typeof TOON_CAMERAS;

/** Where people stand, by how many there are */
const MARKS: [x: number, z: number][][] = [
  [[0, 0]],
  [
    [-0.42, 0],
    [0.42, 0],
  ],
  [
    [-0.68, 0],
    [0, 0.12],
    [0.68, 0],
  ],
  [
    [-0.98, 0.12],
    [-0.33, -0.12],
    [0.33, -0.12],
    [0.98, 0.12],
  ],
];
const heightOf = (look: PersonName) => {
  const { tall = 1, ...person }: Person = PEOPLE[look];
  const b = bodyOf(person);
  return (b.hip + b.head.y + b.head.h * 1.08) * tall;
};
const speedOf = ({ look, action }: ToonActor) => {
  const person: Person = PEOPLE[look];
  return strideOf(bodyOf(person), action) * (person.tall ?? 1);
};

/** The cheeks swell first, then the rest. It shoots past its size, and stays heavy: it sways on the neck. */
const headAt = ({ size, at = 0.1, for: long = 0.25 }: NonNullable<ToonActor["head"]>, t: number, now: number, own: number): { size: V3; tilt: V3 } => {
  const [from, to] = Array.isArray(size) ? size : [size, size];
  const grown = (s: number) => {
    if (s <= 0) return 0;
    if (s < long) return Math.sin((s / long) * (Math.PI / 2)) * 1.12;
    return 1 + 0.12 * Math.cos((s - long) * 19) * Math.exp(-(s - long) * 6);
  };
  const s = t - at;
  const [wide, high] = [grown(s), grown(s - long * 0.35)].map((k) => from + (to - from) * k);
  const heavy = Math.min(1, Math.max(0, high - 1));
  const kick = from === to || s < 0 ? 0 : Math.sin(s * 11) * Math.exp(-s * 3) * 0.13;
  return { size: [wide, high, wide], tilt: [Math.sin(now * 1.7 + own * 2) * 0.03 * heavy, 0, Math.sin(now * 2.6 + own) * 0.075 * heavy + kick] };
};

/** The body after a hit: 0 is normal, 0.17 is pressed down by that part */
const squashAt = (s: number) => (s < 0 ? 0 : s < 0.085 ? 2 * s : 0.17 * Math.exp((0.085 - s) * 6.5) * Math.cos((s - 0.085) * 21));

/**
 * Where a painted place stands: 6 m behind the people, square to the camera, and as large as the camera needs to never see
 * its edge. The camera of these shots stands still, because people would slide over a picture that comes along.
 */
const paintedPlace = ({ position, lookAt, fov }: { position: V3; lookAt: V3; fov: number }, aspect: number) => {
  const [dx, dz] = [lookAt[0] - position[0], lookAt[2] - position[2]];
  const flat = Math.hypot(dx, dz) || 1;
  const deep = flat + 6;
  const tilt = Math.atan2(lookAt[1] - position[1], flat);
  const half = (fov * Math.PI) / 360;
  const [top, bottom] = [tilt + half, tilt - half].map((a) => position[1] + deep * Math.tan(a));
  const wide = 2 * (deep / Math.cos(Math.abs(tilt) + half)) * Math.tan(half) * aspect;
  // The pictures are 1216 x 2048
  const height = Math.max(7.9, (top - bottom) * 1.03, (wide * 1.03 * 2048) / 1216);
  const middle = Math.min(bottom + height / 2, Math.max(top - height / 2, 1.2));
  return { height, at: [position[0] + (dx / flat) * deep, middle, position[2] + (dz / flat) * deep] as V3, turn: Math.atan2(-dx, -dz) };
};

/** Where the camera is in an aura moment. `turn`: sideways in radians, from and to. `up`: its height, `far`: its distance, `look`: the height it looks at, for a person 1 m tall. */
const AURA_VIEWS = {
  below: { turn: [0.32, 0.12], up: [0.12, 0.16], far: [1.75, 1.42], look: [0.72, 0.76], fov: 50, roll: 0.07 },
  side: { turn: [-1.25, -0.6], up: [0.62, 0.72], far: [1.5, 1.36], look: [0.82, 0.86], fov: 42, roll: -0.08 },
  otherSide: { turn: [1.25, 0.55], up: [0.62, 0.72], far: [1.5, 1.36], look: [0.82, 0.86], fov: 42, roll: 0.08 },
  above: { turn: [-0.35, 0.35], up: [2.0, 1.85], far: [1.15, 1.0], look: [0.72, 0.76], fov: 50, roll: 0.1 },
  face: { turn: [0.1, 0.02], up: [0.84, 0.86], far: [1.35, 0.92], look: [0.94, 0.945], fov: 34, roll: -0.04 },
  whole: { turn: [-0.5, 0.35], up: [0.5, 0.42], far: [2.45, 2.65], look: [0.68, 0.7], fov: 48, roll: 0 },
} satisfies Record<string, { turn: number[]; up: number[]; far: number[]; look: number[]; fov: number; roll: number }>;
export type AuraView = keyof typeof AURA_VIEWS;
const auraCamera = (from: AuraView, [x, y, z]: V3, tall: number, t: number, since: number) => {
  const { fov, roll, ...v } = AURA_VIEWS[from];
  // Quickly in, then slowly on
  const k = 0.75 * (1 - Math.exp(-t * 7)) + Math.min(1, t / 1.2) * 0.25;
  const [turn, up, far, look] = [v.turn, v.up, v.far, v.look].map(([a, b]) => mix(a, b, k));
  const pulse = auraPulse(since);
  const shake = 0.007 + pulse * 0.035;
  const [sx, sy] = [Math.sin(since * 67) * shake, Math.cos(since * 83) * shake];
  const d = far * tall * (1 - pulse * 0.05);
  return {
    position: [x + Math.sin(turn) * d + sx, Math.max(0.12, y + up * tall + sy), z + Math.cos(turn) * d] as V3,
    lookAt: [x + sx * 0.6, y + look * tall + sy * 0.6, z] as V3,
    fov,
    roll: roll * (0.4 + 0.6 * k) + Math.sin(since * 59) * pulse * 0.012,
  };
};

/** What is wrong with the parts of a shot that only cartoon stories have. plan.ts checks the rest. */
export const toonProblems = (shot: ToonShot, length: number) => {
  const wrong: string[] = [];
  const known = (kind: string, value: string | undefined, all: object) => {
    if (value !== undefined && !(value in all)) wrong.push(`unknown ${kind} "${value}". Use: ${Object.keys(all).join(", ")}`);
  };
  known("camera", shot.camera, TOON_CAMERAS);
  known("place", shot.place, TOON_PLACES);
  known("time", shot.time, { morning: 1, evening: 1, night: 1 });
  const place = TOON_PLACES[shot.place ?? "lane"];
  if (place && shot.spot && !(place.spots as string[]).includes(shot.spot))
    wrong.push(`unknown spot "${shot.spot}". Use: ${place.spots.join(", ")}`);
  if (shot.place === "painted" && !shot.picture) wrong.push('the place "painted" needs a "picture", the name of a file in public/places without .jpg');
  if (shot.place !== "painted" && (shot.picture || shot.rich !== undefined)) wrong.push('"picture" and "rich" only work with "place": "painted"');
  if (shot.cast.length > (shot.cast.every((a) => a.at) ? 7 : 4)) wrong.push("needs at most 4 people, or 7 when all have `at`");
  if (!shot.cast.length && shot.camera !== "wide" && !shot.view) wrong.push("only a wide shot, or one with a `view`, may be empty");
  if (new Set(shot.cast.map((a) => a.look)).size < shot.cast.length) wrong.push("the same person is in the cast twice");
  if (shot.cast.length && !shot.cast.some((a) => a.look === shot.focus)) wrong.push(`focus "${shot.focus}" is not in the cast`);
  for (const { prop } of shot.props ?? []) known("prop", prop, TOON_PROPS);
  known("box", shot.box, BOX_EFFECTS);
  known("view of the aura", shot.aura?.from, AURA_VIEWS);
  if (shot.aura && ![1, 2, 3, 4].includes(shot.aura.power)) wrong.push("the power of an aura is 1, 2, 3 or 4");
  for (const part of [...(shot.car?.lost ?? []), shot.car?.falls]) known("part of the car", part, CAR_PARTS);
  for (const { style } of shot.words ?? []) known("style of the sound word", style, SOUND_WORDS);
  for (const { color, over } of shot.tags ?? []) {
    known("tag color", color, TAG_COLORS);
    if (over && !shot.cast.some((a) => a.look === over)) wrong.push(`the tag is over "${over}", who is not in the cast`);
  }
  for (const group of shot.copies ?? []) {
    known("look", group.look, PEOPLE);
    known("action", group.action, TOON_ACTIONS);
    known("face", group.face, TOON_MOODS);
    if (group.at.length > 14) wrong.push("at most 14 copies");
  }
  for (const finger of shot.fingers ?? []) {
    known("owner of the finger", finger.of, PEOPLE);
    if ((finger.path?.length ?? 0) < 2) wrong.push("a loose finger needs a `path` of at least 2 points");
  }
  for (const actor of shot.cast) {
    if (actor.finger && !actor.finger.to?.length) wrong.push(`the finger of ${actor.look} needs points in \`to\``);
    known("look", actor.look, PEOPLE);
    known("action", actor.action, TOON_ACTIONS);
    known("face", actor.face, TOON_MOODS);
    known("holding", actor.holding, TOON_HELD);
    known("onHead", actor.onHead, TOON_HELD);
    known("way", actor.way, { right: 1, left: 1, front: 1 });
    if (!(actor.look in PEOPLE) || !(actor.action in TOON_ACTIONS)) continue;
    const far = speedOf(actor) * length;
    if (far > (actor.way === "front" ? 5 : 20))
      wrong.push(`${actor.look} would ${actor.action} ${far.toFixed(0)} meters. Split the shot, or use another way.`);
  }
  return wrong;
};

/** A chosen face replaces every part of the face of the action */
const PLAIN = { happyEyes: false, frown: 0, look: undefined };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export const ToonPicture = ({
  shots,
  voice,
  speakers,
  finish,
}: {
  finish?: ToonFinish;
  shots: (ToonShot & { index: number; length: number })[];
  voice: StoryVoice;
  speakers?: Speakers;
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const now = frame / fps;
  const shot = shots.filter((s) => Math.round(s.start * fps) <= frame).at(-1) ?? shots[0];
  const t = Math.max(0, now - shot.start);
  const progress = Math.min(1, t / shot.length);
  const word = voice.words.find((w) => w.start <= now && now < w.end);
  const beat = word ? Math.sin(((now - word.start) / (word.end - word.start)) * Math.PI) : 0;
  const framing: Framing = TOON_CAMERAS[shot.camera];
  const marks = MARKS[Math.min(MARKS.length, Math.max(1, shot.cast.length)) - 1];

  const long = longAt(shot, t);
  const end: V3 = shot.place === "bridge" ? bridgeEnd((shot.spot as BridgeSpot) ?? "deck", long) : shot.place === "tower" ? towerEnd((shot.spot as TowerSpot) ?? "yard", long) : shot.place === "under" && shot.spot === "america" ? towerEnd("yard", long) : [0, 0, 0];
  const people = shot.cast.map((actor, i) => {
    const [mark, z] = marks[Math.min(i, marks.length - 1)];
    const at: V3 = actor.at ? [...actor.at] : [mark, 0, z];
    if (actor.to) {
      const k = interpolate(t, [actor.moveAt ?? 0.3, (actor.moveAt ?? 0.3) + (actor.moveFor ?? 0.8)], [0, 1], { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      actor.to.forEach((v, i) => (at[i] = mix(at[i], v, k)));
    }
    if (actor.inCar && shot.car) at[1] += carHeight(shot.car, t);
    if (actor.end) end.forEach((v, k) => (at[k] += v));
    // In a painted place the camera stays where the person is in the middle of the shot
    const still: V3 = actor.at && actor.to ? (actor.at.map((v, k) => mix(v, actor.to![k], 0.5)) as V3) : actor.at ? [...actor.at] : [mark, 0, z];
    const speed = speedOf(actor);
    const way = actor.way ?? "right";
    // Walkers pass their mark in the middle of the shot, or reach it at the end when they come to the front
    if (way === "front") at[2] -= speed * (shot.length - t);
    else at[0] += speed * (t - shot.length / 2) * (way === "left" ? -1 : 1);
    const walking = speed ? (way === "front" ? 0 : way === "left" ? -1.25 : 1.25) : undefined;
    return { ...actor, at, still, speed, turn: actor.turn ?? walking ?? mark * -0.35 };
  });
  const focus = people.find((p) => p.look === shot.focus) ?? people[0];

  // The camera of the shot: the box around the person or the cast fills the picture below the captions
  const whole = framing.w === undefined;
  const painted = shot.place === "painted";
  const seen = people.map((p) => (painted ? p.still : p.at));
  const xs = seen.map((at) => at[0]);
  const tall = whole ? Math.max(1.2, ...people.map((p) => heightOf(p.look))) : focus ? heightOf(focus.look) : 1.6;
  const target: V3 = !focus
    ? [0, 0, 0]
    : whole
      ? [(Math.min(...xs) + Math.max(...xs)) / 2, Math.min(...seen.map((at) => at[1])), Math.max(...seen.map((at) => at[2]))]
      : seen[people.indexOf(focus)];
  const [top, bottom] = width < height ? [0.27, 0.95] : [0.2, 0.94];
  const aspect = width / height;
  const wide = whole ? Math.max(...xs, 0) - Math.min(...xs, 0) + 0.95 : (framing.w ?? 1) * tall;
  const visible = Math.max((framing.h * tall) / (bottom - top), wide / (aspect * 0.94));
  const zoom = shot.index % 2 ? 0.97 + progress * 0.06 : 1.04 - progress * 0.07;
  const { fov, side = 0, up = 0 } = framing;
  const distance = (visible / 2 / Math.tan((fov * Math.PI) / 360) + 0.2) * zoom;
  const lookY = target[1] + framing.y * tall + ((top + bottom) / 2 - 0.5) * visible;
  const around = (shot.flip ? -side : side) + (progress - 0.5) * 0.06 * (shot.index % 3 ? 1 : -1);
  const camY = Math.max(0.25, lookY + Math.sin(up) * distance);
  const flat = Math.sqrt(Math.max(0.5, distance ** 2 - (camY - lookY) ** 2));
  const near = 1 - (shot.view?.push ?? 0.05) * progress;
  const { view } = shot;
  const aura = shot.aura?.wait ? undefined : shot.aura;
  // All shots of one aura moment count from its first shot
  let first = shot.index;
  while (aura && shots[first - 1]?.aura?.power === aura.power && !shots[first - 1].aura?.wait) first--;
  const since = now - shots[first].start;
  const camera = aura && focus && !view ? auraCamera(aura.from ?? "whole", focus.at, heightOf(focus.look), t, since) : view
    ? {
        position: [0, 1, 2].map((i) => mix(view.look[i], view.from[i], near)) as V3,
        lookAt: view.look,
        fov: view.fov ?? 34,
      }
    : {
        position: [target[0] + Math.sin(around) * flat, camY, target[2] + Math.cos(around) * flat] as V3,
        lookAt: [target[0], lookY, target[2]] as V3,
        fov,
      };
  const far = Math.hypot(...camera.position.map((v, i) => v - camera.lookAt[i]));
  const mark = shot.highlight;
  const place = shot.place ?? "lane";
  const backdrop = painted ? paintedPlace(camera, aspect) : undefined;
  return (
    <>
      <ToonStage key={`${place}-${shot.time}${shot.picture ?? ""}`} finish={finish} background="#9fd6f5" time={shot.time}>
        <CameraRig {...camera} far={260} />
        {aura && focus ? <Aura at={focus.at} eye={camera.position} since={since} power={aura.power} tall={heightOf(focus.look)} /> : TOON_PLACES[place].draw({ t: now, shot, long, far, since: t, length: shot.length })}
        {backdrop && !aura ? (
          <>
            <group position={backdrop.at} rotation={[0, backdrop.turn, 0]}>
              <Backdrop src={staticFile(`places/${shot.picture}.jpg`)} t={now} height={backdrop.height} position={[0, 0, 0]} rich={shot.rich} />
            </group>
            {shot.ground === false ? null : <ShadowGround strength={0.55} />}
          </>
        ) : null}
        {shot.car ? <ToonCar plan={shot.car} t={t} now={now} /> : null}
        {shot.rain !== undefined && t >= shot.rain ? <Rain t={now} /> : null}
        {(shot.props ?? []).map(({ prop, x, y = 0, z = 0, turn = 0, size = 1, text, end: rides, speaks, shown = 0, gone = Infinity, to, moveAt = 0, moveFor = 1, ease }, i) => t < shown || t >= gone ? null : (
          <group key={i} position={rides ? [end[0] + x, end[1] + y, end[2] + z] : ([x, y, z].map((v, n) => (to ? mix(v, to[n], (ease ? Easing.inOut(Easing.cubic) : (k: number) => k)(Math.min(1, Math.max(0, (t - moveAt) / moveFor)))) : v)) as V3)} rotation={[0, turn, 0]} scale={size}>
            {(TOON_PROPS[prop] as (t: number, text?: string, since?: number, talk?: number) => ReactNode)(now, text, t, speaks && talkOf(speaks, now, beat, voice, speakers)?.open)}
          </group>
        ))}
        {(shot.fingers ?? []).map(({ of, path, thick, ...plan }, i) => (
          <Finger key={i} points={path.map((p) => new Vector3(...p))} long={fingerAt(plan, t)} thick={thick} skin={PEOPLE[of].face.skin} />
        ))}
        {(shot.tags ?? []).map(({ text, over, x = 0, y = 0, z = 0, from = 0.25, until = Infinity, color, size }, i) => {
          if (t >= until) return null;
          const owner = people.find((p) => p.look === over);
          const base: V3 = owner ? [owner.at[0], owner.at[1] + heightOf(owner.look) + 0.07, owner.at[2]] : [0, 0, 0];
          return <PriceTag key={i} text={text} color={color} size={size} position={[base[0] + x, base[1] + y, base[2] + z]} eye={camera.position} t={t - from} now={now} />;
        })}
        {(shot.copies ?? []).flatMap(({ look, action, face, at, from = 0.2, gap = 0.08, drift = 0, size = 1, turn }, k) =>
          at.map(([x, y, z], i) => {
            const since = t - from - i * gap;
            if (since < 0) return null;
            const pop = interpolate(since, [0, 0.2], [0.1, 1], { easing: Easing.out(Easing.back(2.2)), extrapolateRight: "clamp" });
            const own = now + i * 1.37;
            return (
              <group key={`${k}-${i}`} position={[x + Math.sin(own * 1.1) * drift, y + Math.sin(own * 1.9) * drift * 0.45, z]} scale={pop * size}>
                <ToonPerson who={look} action={action} t={own} now={own} mood={face ? { ...PLAIN, ...TOON_MOODS[face] } : undefined} turn={turn ?? (drift ? Math.cos(own * 1.1) * 0.6 : x * -0.25)} />
              </group>
            );
          }),
        )}
        {people.map((p) => {
          if (p.shown && (t < p.shown[0] || t >= p.shown[1])) return null;
          const before = shots[shot.index - 1]?.cast.find((a) => a.look === p.look);
          const mouth = talkOf(p.look, now, beat, voice, speakers);
          // Listeners look at whoever the shot is about
          const glance =
            focus && p !== focus && !p.eyes ? Math.sign(focus.at[0] - p.at[0]) * 0.6 : 0;
          const eyes = p.eyes ?? (glance && p.face !== "sad" ? ([glance, 0] as [number, number]) : undefined);
          const squash = p.hit === undefined ? 0 : squashAt(t - p.hit);
          return (
            <group key={p.look} position={p.at} scale={[1 + squash * 0.4, 1 - squash, 1 + squash * 0.4]}>
            <ToonPerson
              who={p.look}
              action={p.action}
              // The same action goes on over a cut
              t={before?.action === p.action ? now : t}
              now={now}
              begins={before?.action !== p.action}
              talk={mouth?.open}
              seated={p.seat}
              holding={p.holding}
              mood={p.face || eyes ? { ...(p.face ? { ...PLAIN, ...TOON_MOODS[p.face] } : {}), ...(eyes ? { look: eyes } : {}) } : undefined}
              turn={framing.behind ? p.turn + Math.PI : p.turn}
              beard={p.beard ? { ...p.beard, long: beardAt(p.beard, t) } : undefined}
              horn={p.horn ? { long: hornAt(p.horn, t), side: p.horn.side, up: p.horn.up } : undefined}
              finger={p.finger ? { ...p.finger, to: fromFeet(p.finger.to, p.at, framing.behind ? p.turn + Math.PI : p.turn, (PEOPLE[p.look] as Person).tall ?? 1), long: fingerAt(p.finger, t) } : undefined}
              onHead={p.onHead ? TOON_HELD[p.onHead] : undefined}
              bigHead={p.head ? headAt(p.head, t, now, p.look.length) : undefined}
            />
            </group>
          );
        })}
      </ToonStage>
      {shot.rain !== undefined ? <AbsoluteFill style={{ backgroundColor: "#2a3f78", opacity: 0.26 * Math.min(1, Math.max(0, (t - shot.rain) / 0.5)) }} /> : null}
      {shot.memory ? <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(255,196,110,0.16) 35%, rgba(150,80,20,0.62) 100%)" }} /> : null}
      {shot.aura && !shot.aura.plain ? <AuraScore score={shot.aura.score} power={shot.aura.power} since={aura ? since : t - shot.length} /> : null}
      {shot.burst ? <Burst {...shot.burst} t={t} /> : null}
      {(shot.words ?? []).map((w, i) => (
        <SoundWord key={i} {...w} t={t} />
      ))}
      {mark ? (
        <Highlight at={[mark.x, mark.y, mark.z ?? 0]} size={mark.size ?? 0.25} t={t - (mark.from ?? 0.25)} camera={camera} />
      ) : null}
    </>
  );
};
