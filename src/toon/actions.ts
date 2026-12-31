import { blinkOf, swingIn } from "../story/life";
import type { Body } from "./body";
import { TOON_MOODS, type ToonMood } from "./face";
import { underHorn } from "./Horn";
import type { V3 } from "./shapes";

/**
 * Everything cartoon people can do. An action says where the hands and feet are, with names such as
 * "cheek" or "hip", so it fits every body. Knees, elbows, the height of the hip and the clothes follow.
 */
export type ToonArm = {
  /** Where the wrist goes, measured from the middle of the hip */
  to: V3;
  /** `to` is measured from the middle of the head, and follows it */
  onHead?: boolean;
  /** Which way the elbow points */
  elbow?: V3;
  fingers?: V3;
  /** Where the palm looks */
  palm?: V3;
  /** 0 is a flat hand, 1 is a fist */
  curl?: number;
  spread?: number;
  /** Points with one finger */
  one?: boolean;
};
/** Sideways from the middle, forward, up, and the tip of the foot down */
export type ToonFoot = { x: number; z: number; lift?: number; pitch?: number };
export type ToonPose = {
  arms: { left: ToonArm; right: ToonArm };
  /** Forward, turn, sideways */
  body?: V3;
  head?: V3;
  /** Lifts the hip */
  bob?: number;
  /** Lifts the whole person off the ground */
  jump?: number;
  feet?: { left: ToonFoot; right: ToonFoot };
  /** Tips the whole stiff person over backward, in radians. 1.57 lies on the back. */
  fall?: number;
};

/** Places for a hand. `s` is 1 for the left hand and -1 for the right hand. */
const HANDS = {
  down: (b, s) => {
    const [x, y] = b.shoulder;
    return {
      to: [s * (x + 0.075), y - (b.arm[0] + b.arm[1]) * 0.955, 0.035],
      elbow: [s * 0.4, 0, -1],
      palm: [-s, 0, -0.2],
      curl: 0.45,
    };
  },
  hip: (b, s) => ({
    to: [s * (b.rings[1][1] + 0.022), b.shoulder[1] * 0.17, 0.06],
    elbow: [s, 0, -0.25],
    fingers: [-s * 0.5, -0.5, 0.75],
    palm: [-s, 0, -0.4],
    curl: 0.35,
    spread: 0.2,
  }),
  belly: (b, s) => ({
    to: [s * b.rings[2][1] * 0.95, b.shoulder[1] * 0.22, b.rings[2][2] + b.rings[2][3]],
    elbow: [s, -0.2, -0.2],
    fingers: [-s, -0.1, 0.12],
    palm: [0, 0, -1],
    curl: 0.3,
    spread: 0.3,
  }),
  chest: (b, s) => ({
    to: [s * 0.1, b.shoulder[1] * 0.68, b.rings[3][2] + b.rings[3][3] + 0.05],
    elbow: [s, -0.6, -0.1],
    fingers: [-s, 0.35, 0.05],
    palm: [0, 0, -1],
    curl: 0.2,
  }),
  /** Palms together before the chest */
  pray: (b, s) => ({
    to: [s * 0.022, b.shoulder[1] * 0.6, b.rings[3][2] + b.rings[3][3] + 0.1],
    elbow: [s, -0.7, -0.2],
    fingers: [0, 1, 0.12],
    palm: [-s, 0, 0],
    curl: 0,
  }),
  cheek: ({ head }, s) => ({
    to: [s * head.w * 0.95, -head.h * 0.95, head.d * 0.8],
    onHead: true,
    elbow: [s * 0.7, -0.8, 0.3],
    fingers: [-s * 0.12, 1, 0.1],
    palm: [-s, 0, -0.3],
    curl: 0.12,
    spread: 0.3,
  }),
  /** A phone at the ear */
  ear: ({ head }, s) => ({
    to: [s * head.w * 1.14, -head.h * 0.82, 0.05],
    onHead: true,
    elbow: [s, -0.9, 0.2],
    fingers: [-s * 0.1, 1, 0.12],
    palm: [-s, 0, 0.1],
    curl: 0.6,
  }),
  nose: ({ head, hand }, s) => ({
    to: [s * 0.045, -head.h * 0.3 - 0.095 * hand, head.d + 0.055],
    onHead: true,
    elbow: [s, -0.7, 0.2],
    fingers: [-s * 0.35, 1, -0.15],
    palm: [-s * 0.2, 0.1, -1],
    curl: 0.62,
  }),
  up: (b, s) => ({
    to: [s * (b.shoulder[0] + 0.1), b.shoulder[1] + (b.arm[0] + b.arm[1]) * 0.8, 0.06],
    elbow: [s, -0.2, 0],
    palm: [0, 0, 1],
    curl: 0.08,
    spread: 0.8,
  }),
  /** Beside the shoulder, open to the front */
  open: (b, s) => ({
    to: [s * (b.shoulder[0] + 0.14), b.shoulder[1] * 0.72, 0.2],
    elbow: [s * 0.5, -1, -0.4],
    fingers: [s * 0.5, 0.8, 0.45],
    palm: [-s * 0.2, 0.3, 1],
    curl: 0.2,
    spread: 0.5,
  }),
  /** Flat on the top of the head */
  crown: ({ head, hand }, s) => ({
    to: [s * (head.w * 0.55 + 0.05), head.h * 0.72, 0.03 + 0.02 * hand],
    onHead: true,
    elbow: [s, 0.1, 0.15],
    fingers: [-s, 0.35, 0.05],
    palm: [-s * 0.3, -1, 0],
    curl: 0.25,
    spread: 0.3,
  }),
  /** Under the chin, thinking */
  chin: ({ head, hand }, s) => ({
    to: [s * 0.05, -head.h * 0.9 - 0.085 * hand, head.d + 0.03],
    onHead: true,
    elbow: [s * 0.6, -1, 0.1],
    fingers: [-s * 0.3, 1, -0.1],
    palm: [-s * 0.3, 0.2, -1],
    curl: 0.8,
  }),
  /** In front of the body, to carry something with both hands */
  carry: (b, s) => ({
    to: [s * 0.13, b.shoulder[1] * 0.5, b.rings[2][2] + b.rings[2][3] + 0.11],
    elbow: [s, -0.6, -0.4],
    fingers: [-s * 0.55, 0.1, 0.8],
    palm: [-s * 0.45, 1, 0],
    curl: 0.35,
    spread: 0.2,
  }),
  /** Under a loudspeaker: one hand closes around the neck, the other lies flat under the bell */
  underHorn: (b, s) => ({
    to: underHorn(b, s === 1 ? 0.5 : 0.24, s === 1 ? 0.04 : 0.026),
    elbow: [s, -0.7, -0.4],
    fingers: [0, 0, 1],
    palm: [0, 1, 0],
    curl: s === 1 ? 0.25 : 0.6,
    spread: 0.1,
  }),
  /** One hand holds something up in front of the chest */
  hold: (b, s) => ({
    to: [s * (b.shoulder[0] * 0.75), b.shoulder[1] * 0.62, b.rings[2][2] + b.rings[2][3] + 0.13],
    elbow: [s * 0.8, -1, -0.3],
    fingers: [-s * 0.35, 0.55, 0.75],
    palm: [-s, 0.1, -0.35],
    curl: 0.75,
  }),
  knee: (b, s) => ({
    to: [s * (b.legX + 0.015), 0.045, b.leg[0] * 0.78],
    elbow: [s, 0, -0.4],
    fingers: [0, -0.25, 1],
    palm: [0, -1, 0],
    curl: 0.35,
  }),
  point: (b, s) => ({
    to: [s * (b.shoulder[0] + (b.arm[0] + b.arm[1]) * 0.7), b.shoulder[1] * 1.04, (b.arm[0] + b.arm[1]) * 0.58],
    elbow: [s * 0.3, -1, -0.4],
    palm: [0, -1, 0.2],
    one: true,
  }),
  /** One finger up, beside the face */
  finger: (b, s) => ({
    to: [s * (b.shoulder[0] + 0.05), b.shoulder[1] * 0.88, 0.26],
    elbow: [s * 0.7, -1, -0.3],
    fingers: [0, 1, 0.12],
    palm: [-s * 0.3, 0, 1],
    one: true,
  }),
} satisfies Record<string, (b: Body, s: 1 | -1) => ToonArm>;
export type HandPlace = keyof typeof HANDS;

/** Puts a hand at a named place, moved a little by `by` (x goes away from the body) */
const at = (b: Body, s: 1 | -1, place: HandPlace, by: V3 = [0, 0, 0]): ToonArm => {
  const arm: ToonArm = HANDS[place](b, s);
  return { ...arm, to: [arm.to[0] + s * by[0], arm.to[1] + by[1], arm.to[2] + by[2]] };
};
const hands = (b: Body, left: HandPlace, right: HandPlace, l?: V3, r?: V3) => ({
  left: at(b, 1, left, l),
  right: at(b, -1, right, r),
});

type Moment = { t: number; b: Body };
type Acted = ToonPose & { mood: ToonMood };
const TAU = Math.PI * 2;

/** Feet that walk on the spot: move the person by `strideOf` for each second to match */
const steps = (b: Body, p: number, size: number, height: number) => {
  const reach = (b.leg[0] + b.leg[1]) * size;
  const one = (q: number): ToonFoot => {
    const c = (((q / TAU) % 1) + 1) % 1;
    // First half: on the ground, sliding back. Second half: through the air to the front.
    if (c < 0.5) return { x: b.legX, z: reach * (1 - c * 4), pitch: c > 0.4 ? (c - 0.4) * 4 : 0 };
    const k = (c - 0.5) * 2;
    return {
      x: b.legX,
      z: -reach * Math.cos(k * Math.PI),
      lift: Math.sin(k * Math.PI) * height,
      pitch: 0.4 * (1 - k) - 0.25 * Math.sin(k * Math.PI),
    };
  };
  return { left: one(p), right: one(p + Math.PI) };
};
const WALK = { size: 0.3, time: 1 };
const RUN = { size: 0.42, time: 0.56 };
const COOL = { size: 0.24, time: 1.25 };
const MOVING: ToonActionName[] = ["walk", "run", "carryWalk", "coolWalk"];
/** Meters for each second, so that the feet do not slide */
export const strideOf = (b: Body, action: ToonActionName) => {
  if (!MOVING.includes(action)) return 0;
  const { size, time } = action === "run" ? RUN : action === "coolWalk" ? COOL : WALK;
  return ((b.leg[0] + b.leg[1]) * size * 4) / time;
};

export const TOON_ACTIONS = {
  idle: ({ t, b }) => ({
    arms: hands(b, "down", "down"),
    bob: Math.sin(t * 2.4) * 0.003,
    head: [0, Math.sin(t * 0.8) * 0.08, Math.sin(t * 1.3) * 0.03],
    mood: TOON_MOODS.calm,
  }),
  walk: ({ t, b }) => {
    const p = (t / WALK.time) * TAU;
    const c = Math.cos(p) * (b.arm[0] + b.arm[1]);
    return {
      feet: steps(b, p, WALK.size, 0.07),
      arms: hands(b, "down", "down", [0.02, 0.015, -c * 0.34], [0.02, 0.015, c * 0.34]),
      body: [0.05, -Math.cos(p) * 0.09, Math.sin(p) * 0.02],
      head: [-0.03, Math.cos(p) * 0.06, 0],
      mood: TOON_MOODS.calm,
    };
  },
  /** Slow, chest out, shoulders that roll: nothing in the world can hurry this man */
  coolWalk: ({ t, b }) => {
    const p = (t / COOL.time) * TAU;
    const c = Math.cos(p) * (b.arm[0] + b.arm[1]);
    return {
      feet: steps(b, p, COOL.size, 0.06),
      arms: hands(b, "down", "down", [0.07, 0.02, -c * 0.24], [0.07, 0.02, c * 0.24]),
      bob: Math.abs(Math.sin(p)) * 0.012,
      body: [-0.07, -Math.cos(p) * 0.15, Math.sin(p) * 0.045],
      head: [-0.05, Math.cos(p) * 0.1, Math.sin(p) * -0.03],
      mood: TOON_MOODS.calm,
    };
  },
  /** Twirls his mustache, the other hand on the hip */
  mustache: ({ t, b }) => {
    const k = Math.sin(t * 7);
    return {
      arms: hands(b, "hip", "nose", undefined, [0.05 + k * 0.012, -0.037 + Math.cos(t * 7) * 0.012, 0.012]),
      feet: { left: { x: 0.15, z: 0.05 }, right: { x: 0.14, z: -0.02 } },
      body: [-0.09, -0.12, 0],
      head: [-0.06, 0.1, 0.05],
      mood: TOON_MOODS.proud,
    };
  },
  /** Throws what is in the glass, 0.25 seconds after the start */
  toss: ({ t, b }) => {
    const back = Math.min(1, t / 0.2);
    const k = Math.min(1, Math.max(0, (t - 0.2) / 0.14));
    const arms = hands(b, "hip", "hold");
    const end = at(b, -1, "point");
    const from: V3 = [arms.right.to[0] + 0.12 * back, arms.right.to[1] - 0.06 * back, arms.right.to[2] - 0.1 * back];
    arms.right.to = from.map((v, i) => v + (end.to[i] - v) * k * 0.92) as V3;
    return { arms, body: [-0.05 + k * 0.1, -0.2 * back + k * 0.4, 0], head: [-0.03, 0, 0], feet: { left: { x: 0.13, z: 0.1 }, right: { x: 0.13, z: -0.08 } }, mood: TOON_MOODS.calm };
  },
  run: ({ t, b }) => {
    const p = (t / RUN.time) * TAU;
    const c = Math.cos(p) * 0.17;
    const up: V3 = [0.03, b.arm[1] * 0.75, 0.1];
    return {
      feet: steps(b, p, RUN.size, 0.2),
      arms: hands(b, "down", "down", [up[0], up[1], up[2] - c], [up[0], up[1], up[2] + c]),
      body: [0.2, -Math.cos(p) * 0.14, 0],
      head: [-0.16, Math.cos(p) * 0.1, 0],
      mood: TOON_MOODS.shocked,
    };
  },
  talk: ({ t, b }) => {
    const beat = Math.sin(t * 5) * 0.025;
    return {
      arms: hands(b, "open", "down", [0, beat, beat]),
      bob: Math.sin(t * 2.4) * 0.003,
      head: [Math.sin(t * 5) * 0.035, Math.sin(t * 1.7) * 0.1, 0.03],
      mood: TOON_MOODS.calm,
    };
  },
  wave: ({ t, b }) => {
    const w = Math.sin(t * 9);
    const arms = hands(b, "down", "up", undefined, [0.03 + w * 0.05, -0.04, 0.05]);
    arms.right.fingers = [-w * 0.45, 1, 0];
    return { arms, head: [0, 0, 0.06], body: [0, 0, 0.02], mood: { ...TOON_MOODS.proud, happyEyes: false } };
  },
  proud: ({ t, b }) => ({
    arms: hands(b, "hip", "hip"),
    feet: { left: { x: 0.13, z: 0.02 }, right: { x: 0.13, z: 0.02 } },
    bob: Math.sin(t * 2.4) * 0.003,
    body: [-0.06, 0, 0],
    head: [-0.04, 0, Math.sin(t * 2.4) * 0.03],
    mood: TOON_MOODS.proud,
  }),
  shocked: ({ t, b }) => ({
    arms: hands(b, "cheek", "cheek"),
    body: [0.04, 0, 0.02],
    head: [0.03 + Math.sin(t * 18) * 0.008, 0.05, -0.05],
    mood: TOON_MOODS.shocked,
  }),
  laugh: ({ t, b }) => {
    const w = Math.sin(t * 15);
    return {
      arms: hands(b, "belly", "belly"),
      bob: w * 0.004,
      body: [-0.06 + w * 0.01, 0, 0],
      head: [-0.12 + w * 0.02, 0, 0.08],
      mood: TOON_MOODS.laughing,
    };
  },
  pointLaugh: ({ t, b }) => {
    const w = Math.sin(t * 15);
    return {
      arms: hands(b, "belly", "point"),
      bob: w * 0.004,
      body: [-0.05 + w * 0.01, 0, 0],
      head: [-0.1 + w * 0.02, 0, 0.08],
      mood: TOON_MOODS.laughing,
    };
  },
  holdNose: ({ t, b }) => ({
    arms: hands(b, "open", "nose", [0.02, Math.sin(t * 8) * 0.03, 0]),
    body: [-0.07, 0, 0.04],
    head: [-0.03, 0.1, 0.06],
    mood: { eyes: 0.6, brows: 0.4, frown: -0.9, mouth: "wavy" },
  }),
  point: ({ t, b }) => ({
    arms: hands(b, "hip", "point"),
    body: [0.04, 0.1, 0],
    head: [Math.sin(t * 5) * 0.03, 0, 0.03],
    mood: TOON_MOODS.serious,
  }),
  think: ({ t, b }) => ({
    arms: hands(b, "belly", "chin"),
    head: [-0.06, 0.12 + Math.sin(t * 0.9) * 0.06, 0.1],
    mood: TOON_MOODS.confused,
  }),
  sad: ({ t, b }) => ({
    arms: hands(b, "down", "down", [-0.02, 0, 0.05], [-0.02, 0, 0.05]),
    bob: Math.sin(t * 1.6) * 0.002,
    body: [0.13, 0, 0],
    head: [0.24, 0, 0.05],
    mood: TOON_MOODS.sad,
  }),
  cheer: ({ t, b }) => {
    const hop = Math.abs(Math.sin(t * 7));
    return {
      arms: hands(b, "up", "up", [0, hop * 0.04, 0], [0, hop * 0.04, 0]),
      jump: hop * 0.12,
      head: [-0.1, 0, 0],
      mood: TOON_MOODS.happy,
    };
  },
  shiver: ({ t, b }) => {
    const w = Math.sin(t * 45) * 0.006;
    return {
      arms: hands(b, "chest", "chest", [w, 0, 0], [w, 0, 0]),
      body: [0.1, w, 0],
      head: [0.05, w * 2, 0],
      mood: TOON_MOODS.scared,
    };
  },
  shrug: ({ t, b }) => ({
    arms: hands(b, "open", "open", [0.05, -0.04, 0], [0.05, -0.04, 0]),
    head: [0, 0, 0.14 + Math.sin(t * 2) * 0.02],
    mood: TOON_MOODS.confused,
  }),
  scold: ({ t, b }) => {
    const w = Math.sin(t * 11);
    return {
      arms: hands(b, "hip", "finger", undefined, [w * 0.03, 0, w * 0.03]),
      body: [0.12, 0, 0],
      head: [0.03 + w * 0.02, 0, 0],
      mood: TOON_MOODS.angry,
    };
  },
  /** The loudspeaker on the face takes over: arms away, leaning back, everything trembles */
  blare: ({ t, b }) => {
    const w = Math.sin(t * 46);
    return {
      arms: hands(b, "open", "open", [0.1, -0.1 + w * 0.006, -0.1], [0.1, -0.1 - w * 0.006, -0.1]),
      feet: { left: { x: 0.14, z: 0.03 }, right: { x: 0.14, z: -0.02 } },
      body: [-0.09 + w * 0.004, 0, 0],
      head: [-0.05 + w * 0.008, 0, 0],
      mood: TOON_MOODS.shocked,
    };
  },
  /** A secret behind the left hand, leaning to that side */
  whisper: ({ t, b }) => {
    const arms = hands(b, "cheek", "down", [0.05, 0.03, 0.05]);
    return {
      arms,
      body: [0.07, 0, -0.07],
      head: [0.06 + Math.sin(t * 5) * 0.015, 0.12, -0.08],
      mood: { ...TOON_MOODS.calm, eyes: 0.8, brows: 0.5, look: [0.8, 0] },
    };
  },
  /** Both hands on the ears: too loud */
  coverEars: ({ t, b }) => ({
    arms: hands(b, "ear", "ear", [0.012, 0.02, 0.02], [0.012, 0.02, 0.02]),
    bob: -0.02,
    body: [0.1, 0, Math.sin(t * 9) * 0.02],
    head: [0.1, 0, Math.sin(t * 9 + 0.5) * 0.03],
    mood: { eyes: 0.45, brows: 0.2, frown: -1, mouth: "teeth" },
  }),
  /** Holds `holding` in one hand and looks at it */
  hold: ({ t, b }) => ({
    arms: hands(b, "down", "hold", undefined, [0, Math.sin(t * 2.4) * 0.004, 0]),
    head: [0.1, -0.14, 0],
    mood: TOON_MOODS.happy,
  }),
  /** On the phone, with `holding: "phone"` */
  call: ({ t, b }) => ({
    arms: hands(b, "hip", "ear"),
    head: [Math.sin(t * 2.2) * 0.03, 0.08, 0.08],
    mood: TOON_MOODS.happy,
  }),
  sip: ({ t, b }) => {
    const up = Math.min(1, Math.max(0, Math.sin(t * 1.5) * 1.8));
    const arms = hands(b, "down", "hold");
    const mouth = b.head.y - b.head.h * 0.62 - 0.03;
    const [x, y, z] = arms.right.to;
    arms.right.to = [x + (-0.05 - x) * up, y + (mouth - y) * up, z + (b.head.d + 0.08 - z) * up];
    return { arms, head: [-0.1 * up, -0.05, 0], mood: { ...TOON_MOODS.calm, eyes: 1 - 0.8 * up } };
  },
  /** Eats with the hand from a leaf on the table: use it with `seat` */
  eat: ({ t, b }) => {
    const up = Math.min(1, Math.max(0, 0.5 - Math.cos(t * 4.2) * 0.8));
    const arms = hands(b, "down", "hold");
    const mouth = b.head.y - b.head.h * 0.6 - 0.04;
    const [low, high]: V3[] = [[-0.08, 0.17, 0.42], [-0.05, mouth, b.head.d + 0.09]];
    arms.right.to = low.map((v, i) => v + (high[i] - v) * up) as V3;
    arms.right.fingers = [0.35, -0.5 + up * 1.1, 0.6 - up * 0.9];
    arms.right.palm = [0.3, -0.6 + up * 0.5, -0.6];
    return { arms, body: [0.09 - up * 0.06, 0, 0], head: [0.13 - up * 0.13, -0.04, 0], mood: { ...TOON_MOODS.happy, mouth: up > 0.75 ? "oh" : "smile" } };
  },
  /** Holds `holding` with both hands */
  carry: ({ t, b }) => ({
    arms: hands(b, "carry", "carry"),
    bob: Math.sin(t * 2.4) * 0.003,
    body: [-0.05, 0, 0],
    head: [0.03, 0, 0],
    mood: TOON_MOODS.happy,
  }),
  /** With `holding: "horn"`: the loudspeaker lies on both hands */
  carryHorn: ({ t, b }) => ({
    arms: hands(b, "underHorn", "underHorn"),
    bob: Math.sin(t * 2.4) * 0.003,
    body: [-0.05, 0, 0],
    head: [0.03, 0, 0],
    mood: TOON_MOODS.sad,
  }),
  carryWalk: ({ t, b }) => {
    const p = (t / WALK.time) * TAU;
    return {
      feet: steps(b, p, WALK.size, 0.07),
      arms: hands(b, "carry", "carry"),
      body: [-0.03, -Math.cos(p) * 0.05, Math.sin(p) * 0.02],
      head: [0, Math.cos(p) * 0.04, 0],
      mood: TOON_MOODS.happy,
    };
  },
  /** On something as high as the knee, such as the prop "chair" */
  sit: ({ t, b }) => ({
    arms: hands(b, "knee", "knee"),
    bob: b.leg[1] + 0.12 - b.hip,
    feet: { left: { x: b.legX + 0.02, z: b.leg[0] * 0.95 }, right: { x: b.legX + 0.02, z: b.leg[0] * 0.9 } },
    head: [0, Math.sin(t * 0.8) * 0.08, 0],
    mood: TOON_MOODS.calm,
  }),
  /** Sits in a car with both hands on the wheel */
  drive: ({ t, b }) => ({
    arms: hands(b, "hold", "hold", [-0.02, -0.06 + Math.sin(t * 5) * 0.012, 0.06], [-0.02, -0.06 - Math.sin(t * 5) * 0.012, 0.06]),
    bob: b.leg[1] + 0.12 - b.hip + Math.sin(t * 23) * 0.004,
    feet: { left: { x: b.legX + 0.02, z: b.leg[0] * 0.95 }, right: { x: b.legX + 0.02, z: b.leg[0] * 0.9 } },
    head: [0, Math.sin(t * 0.9) * 0.08, Math.sin(t * 5) * 0.02],
    mood: TOON_MOODS.happy,
  }),
  /** Pushes something heavy that is in front of the chest. The feet walk on the spot. */
  push: ({ t, b }) => {
    const p = (t / WALK.time) * TAU;
    const push = (s: 1 | -1): ToonArm => ({ ...at(b, s, "hold", [0, b.shoulder[1] * 0.12, 0.17]), fingers: [0, 1, 0.3], palm: [0, 0, 1], curl: 0.1 });
    return {
      feet: steps(b, p, WALK.size, 0.05),
      arms: { left: push(1), right: push(-1) },
      bob: -0.05,
      body: [0.42, 0, Math.sin(p) * 0.03],
      head: [-0.1 + Math.sin(p * 2) * 0.04, 0, 0],
      mood: { eyes: 0.55, brows: 0.3, frown: -0.8, mouth: "teeth" },
    };
  },
  /** Hangs in the air and paddles. Put the person at a height with `at`. */
  float: ({ t, b }) => {
    const w = Math.sin(t * 3.2);
    const p = Math.sin(t * 5.5) * 0.05;
    const l = b.leg[0] + b.leg[1];
    return {
      arms: hands(b, "up", "up", [0.12, -0.13 - w * 0.06, 0.05], [0.12, -0.13 + w * 0.06, 0.05]),
      feet: { left: { x: b.legX + 0.03, z: -l * 0.3 + p, lift: l * 0.24, pitch: 0.7 }, right: { x: b.legX + 0.03, z: -l * 0.18 - p, lift: l * 0.12, pitch: 0.7 } },
      jump: 0.02 + w * 0.045,
      body: [0.12, w * 0.08, w * 0.07],
      head: [-0.1, 0, -w * 0.06],
      mood: TOON_MOODS.happy,
    };
  },
  /** Stiff with shock, then flat on the back with the feet toward the camera */
  faint: ({ t, b }) => {
    const k = Math.min(1, Math.max(0, (t - 0.15) / 0.4));
    const bounce = t > 0.55 ? Math.abs(Math.sin((t - 0.55) * 11)) * Math.exp(-(t - 0.55) * 7) * 0.16 : 0;
    return {
      arms: hands(b, "open", "open", [0.1 * k, 0.02, -0.1 * k], [0.1 * k, 0.02, -0.1 * k]),
      fall: k * k * 1.5 - bounce,
      mood: k < 0.6 ? TOON_MOODS.shocked : { eyes: 0, brows: 0.6, frown: -0.8, mouth: "wavy" },
    };
  },
  /** The feet shoot up and the person lands on the back, with the feet toward the camera */
  slip: ({ t, b }) => {
    const k = Math.min(1, Math.max(0, (t - 0.36) / 0.34));
    const kick = Math.sin(Math.min(1, Math.max(0, t - 0.36) / 0.9) * Math.PI);
    const p = t * 9;
    return {
      arms: hands(b, "open", "open", [0.12, 0.1 * k + Math.sin(p) * 0.05 * kick, 0], [0.12, 0.1 * k - Math.sin(p) * 0.05 * kick, 0]),
      feet: { left: { x: b.legX + 0.04, z: 0.1 * kick, lift: 0.06 * kick, pitch: -0.3 * kick }, right: { x: b.legX + 0.04, z: 0.04 * kick, lift: 0.03 * kick, pitch: -0.3 * kick } },
      fall: k * k * 1.42,
      jump: Math.sin(k * Math.PI) * 0.3,
      mood: TOON_MOODS.shocked,
    };
  },
  /** From lying on the back to standing, in about a second */
  getUp: ({ t, b }) => {
    const k = Math.min(1, Math.max(0, (t - 0.1) / 0.95));
    const s = k * k * (3 - 2 * k);
    return {
      arms: hands(b, "open", "belly", [0.05, -0.12, 0.05]),
      fall: 1.42 * (1 - s),
      body: [0.28 * Math.sin(s * Math.PI), 0, 0],
      head: [0.1 * s, 0, 0.06],
      mood: TOON_MOODS.sad,
    };
  },
  /** Both hands on a sore head */
  headache: ({ t, b }) => ({
    arms: hands(b, "crown", "crown"),
    bob: -0.03,
    body: [0.06, 0, Math.sin(t * 7) * 0.05],
    head: [0.05, 0, Math.sin(t * 7 + 0.6) * 0.07],
    mood: { eyes: 0.5, brows: 0.3, frown: -1, mouth: "teeth" },
  }),
  /** Shakes a fist at the sky */
  shoutUp: ({ t, b }) => {
    const w = Math.sin(t * 13);
    const arms = hands(b, "hip", "up", undefined, [0.06, -0.1 + w * 0.04, 0.1]);
    arms.right.curl = 1;
    return { arms, body: [-0.1, 0, 0], head: [-0.24 + w * 0.02, 0, 0.05], mood: { ...TOON_MOODS.angry, look: [0, 0.8] } };
  },
  /** Hands together, sweet as sugar */
  beg: ({ t, b }) => ({
    arms: hands(b, "chest", "chest", [-0.075, 0.02, 0.05], [-0.075, 0.02, 0.05]),
    bob: Math.sin(t * 5) * 0.008,
    body: [0.08, Math.sin(t * 2.5) * 0.08, 0],
    head: [-0.14, 0, 0.13],
    mood: { ...TOON_MOODS.happy, look: [0, 0.85] },
  }),
  /** Greets with joined hands, and bows a little */
  namaste: ({ t, b }) => ({
    arms: hands(b, "pray", "pray"),
    body: [0.06 + Math.sin(t * 1.8) * 0.03, 0, 0],
    head: [0.08 + Math.sin(t * 1.8) * 0.04, 0, 0.05],
    mood: TOON_MOODS.calm,
  }),
  /** The legs dance by themselves, the rest is shocked */
  puppetDance: ({ t, b }) => {
    const s = Math.sin(t * TAU * 1.5);
    const [l, r] = [Math.max(0, s), Math.max(0, -s)];
    return {
      arms: hands(b, "open", "open", [0.06, l * 0.12, 0], [0.06, r * 0.12, 0]),
      feet: { left: { x: b.legX + 0.05 + l * 0.05, z: 0.02, lift: l * 0.14, pitch: l * 0.5 }, right: { x: b.legX + 0.05 + r * 0.05, z: 0.02, lift: r * 0.14, pitch: r * 0.5 } },
      bob: -0.03 + Math.abs(s) * 0.025,
      body: [0.05, s * 0.16, -s * 0.09],
      head: [0.12, 0, s * 0.1],
      mood: { ...TOON_MOODS.scared, look: [0, -0.8] },
    };
  },
  dance: ({ t, b }) => {
    const p = t * TAU * 1.1;
    const s = Math.sin(p);
    const hop = Math.abs(s);
    return {
      arms: hands(b, "up", "up", [0.13 + s * 0.05, -0.06 - (1 + s) * 0.05, 0.05], [0.13 - s * 0.05, -0.06 - (1 - s) * 0.05, 0.05]),
      feet: {
        left: { x: b.legX + 0.04, z: 0.02, lift: Math.max(0, s) * 0.13, pitch: Math.max(0, s) * 0.4 },
        right: { x: b.legX + 0.04, z: 0.02, lift: Math.max(0, -s) * 0.13, pitch: Math.max(0, -s) * 0.4 },
      },
      bob: -0.03 + hop * 0.02,
      body: [0, s * 0.15, -s * 0.09],
      head: [0, 0, s * 0.14],
      mood: TOON_MOODS.laughing,
    };
  },
} satisfies Record<string, (m: Moment) => Acted>;
export type ToonActionName = keyof typeof TOON_ACTIONS;

/** The lower half of somebody on a chair. It goes with the hands of every action. */
export const seatOf = (b: Body, bob = 0): Partial<ToonPose> => ({
  bob: b.leg[1] + 0.12 - b.hip + Math.max(-0.01, Math.min(0.03, bob)),
  jump: 0,
  feet: { left: { x: b.legX + 0.02, z: b.leg[0] * 0.95 }, right: { x: b.legX + 0.02, z: b.leg[0] * 0.9 } },
});
/** Actions that are already going on when a shot begins. The others begin from standing. */
const GOING_ON: ToonActionName[] = [...MOVING, "idle", "eat", "laugh", "pointLaugh", "dance", "sit", "shiver", "cheer", "carry", "carryHorn", "hold", "sip", "float", "slip", "getUp", "puppetDance", "drive", "push"];

const mix3 = (a: V3 = [0, 0, 0], b: V3 = [0, 0, 0], k: number): V3 => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
  a[2] + (b[2] - a[2]) * k,
];
const mixArm = (a: ToonArm, b: ToonArm, k: number, headY: number): ToonArm => {
  const from: V3 = b.onHead ? [a.to[0], a.to[1] - headY, a.to[2]] : a.to;
  const curl = a.curl ?? 0.35;
  return {
    ...b,
    to: mix3(from, b.to, k),
    elbow: mix3(a.elbow, b.elbow ?? a.elbow, k),
    curl: curl + ((b.curl ?? 0.35) - curl) * Math.min(1, k),
  };
};

/**
 * The pose and the face at a moment. `talk` from 0 to 1 opens the mouth of somebody who speaks.
 * With `begins` the hands swing from hanging down into the gesture.
 */
export const act = (
  action: ToonActionName,
  t: number,
  b: Body,
  seed: string,
  { talk, begins = false, now = t }: { talk?: number; begins?: boolean; now?: number } = {},
): Acted => {
  let acted: Acted = TOON_ACTIONS[action]({ t, b });
  if (begins && t < 0.5 && !GOING_ON.includes(action)) {
    const k = swingIn(t);
    const rest: Acted = TOON_ACTIONS.idle({ t, b });
    acted = {
      ...acted,
      arms: {
        left: mixArm(rest.arms.left, acted.arms.left, k, b.head.y),
        right: mixArm(rest.arms.right, acted.arms.right, k, b.head.y),
      },
      body: mix3(rest.body, acted.body, k),
      head: mix3(rest.head, acted.head, k),
    };
  }
  // A blink of its own for each person, which goes on over the cuts
  return { ...acted, mood: { ...withBlink(acted.mood, now, seed), ...(talk === undefined ? {} : { talk }) } };
};
export const withBlink = (mood: ToonMood, now: number, seed: string): ToonMood =>
  mood.happyEyes ? mood : { ...mood, eyes: mood.eyes * (1 - blinkOf(now, seed)) };
