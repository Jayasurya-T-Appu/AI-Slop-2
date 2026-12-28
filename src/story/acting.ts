import type { Pose } from "../components/BlockCharacter";
import { MOVES } from "../components/moves";
import { mixPose, startle, swingIn } from "./life";

/** Seconds since the shot began, a number that makes each person different, a 0 to 1 beat on each spoken word, and how much this person speaks (0 to 1). */
type Moment = { t: number; offset: number; beat: number; speech: number };

/** Breathes, and moves the weight from one leg to the other */
const idle = ({ t, offset }: Moment): Pose => ({
  stretch: 1 + Math.sin(t * 2.6 + offset) * 0.008,
  sway: Math.sin(t * 1.3 + offset) * 0.028,
  twist: Math.sin(t * 0.9 + offset * 1.7) * 0.05,
  headTurn: Math.sin(t * 0.8 + offset) * 0.1,
  headTilt: -Math.sin(t * 1.3 + offset - 0.4) * 0.05,
  leftArm: [Math.sin(t * 1.6 + offset) * 0.05, 0, 0.14],
  rightArm: [-Math.sin(t * 1.6 + offset) * 0.05, 0, -0.14],
  scarfSwing: Math.sin(t * 1.6 + offset) * 0.04,
});

const SEATED = { hip: -1.5, knee: 1.4, slide: 0.35 };
const ACTIONS_BENCH = (m: Moment): Pose => ACTIONS.bench(m);

/** What a character can do in a shot. Add new ones here. */
export const ACTIONS = {
  idle,
  /** One hand leads, then the other, with a push on each spoken word. The hands sink when he is silent. */
  talk: (m: Moment): Pose => {
    const turn = Math.sin(m.t * 2.3 + m.offset);
    const right = 0.5 + 0.5 * Math.tanh(turn * 2.2);
    const left = 1 - right;
    const speaking: Pose = {
      ...idle(m),
      headNod: m.beat * 0.09,
      headTilt: (right - 0.5) * 0.12,
      twist: (right - 0.5) * 0.2,
      lean: 0.03 + m.beat * 0.02,
      leftArm: [-0.2 - left * (0.62 + m.beat * 0.14), 0, 0.16 + left * 0.16],
      rightArm: [-0.2 - right * (0.62 + m.beat * 0.14), 0, -0.16 - right * 0.16],
      leftElbow: [-0.4 - left * (0.8 + m.beat * 0.3), 0, 0],
      rightElbow: [-0.4 - right * (0.8 + m.beat * 0.3), 0, 0],
    };
    return mixPose(idle(m), speaking, m.speech);
  },
  walk: ({ t, offset }: Moment): Pose => MOVES.walk(t + (offset % 2) * 0.5),
  run: ({ t }: Moment): Pose => MOVES.run(t),
  wave: ({ t }: Moment): Pose => MOVES.wave(t % 3),
  /** Drops down during the shot */
  sitDown: ({ t }: Moment): Pose => MOVES.sitDown(t),
  /** Already sitting when the shot begins */
  sit: ({ t }: Moment): Pose => MOVES.sitDown(t + 2),
  /** Turns less than the full move, so the camera still sees his face */
  lookBehind: ({ t }: Moment): Pose => {
    const pose = MOVES.lookBehind(t);
    return { ...pose, headTurn: (pose.headTurn ?? 0) * 0.62 };
  },
  cheer: ({ t, offset }: Moment): Pose => {
    const bounce = Math.abs(Math.sin(t * 6 + offset));
    return {
      hop: bounce * 0.32,
      stretch: 0.94 + bounce * 0.1,
      sway: Math.sin(t * 3 + offset) * 0.04,
      headNod: -0.1,
      leftArm: [0, 0, 1.75 + bounce * 0.2],
      rightArm: [0, 0, -1.75 - bounce * 0.2],
      leftElbow: [0, 0, 0.7],
      rightElbow: [0, 0, -0.7],
      scarfSwing: Math.sin(t * 6 + offset) * 0.15,
    };
  },
  /** Holds one arm out toward the camera */
  point: (m: Moment): Pose => ({
    ...idle(m),
    lean: 0.05 + m.beat * 0.03,
    headNod: m.beat * 0.07,
    twist: 0.1,
    rightArm: [-1.35 + Math.sin(m.t * 2) * 0.03 - m.beat * 0.12, 0, -0.25],
  }),
  think: (m: Moment): Pose => ({
    ...idle(m),
    headTilt: 0.13 + Math.sin(m.t * 1.3) * 0.03,
    headNod: -0.06,
    rightArm: [-0.75, 0, 0.1],
    rightElbow: [-1.75, 0, 0],
  }),
  /** Shakes with fear or cold, arms pulled in */
  shiver: ({ t, offset }: Moment): Pose => ({
    sway: Math.sin(t * 38 + offset) * 0.012,
    headTurn: Math.sin(t * 31 + offset) * 0.03,
    headNod: 0.05,
    lean: 0.05,
    leftArm: [-0.65, 0, -0.05],
    rightArm: [-0.65, 0, 0.05],
    leftElbow: [-1.55 + Math.sin(t * 38) * 0.04, 0, 0],
    rightElbow: [-1.55 - Math.sin(t * 38) * 0.04, 0, 0],
  }),
  sad: (m: Moment): Pose => ({
    ...idle(m),
    headTurn: Math.sin(m.t * 0.9 + m.offset) * 0.05,
    headNod: 0.24,
    lean: 0.07,
    leftArm: [0.05, 0, 0.06],
    rightArm: [0.05, 0, -0.06],
  }),
  laugh: ({ t, offset }: Moment): Pose => {
    const shake = Math.sin(t * 15 + offset);
    return {
      headNod: -0.12 + shake * 0.035,
      lean: -0.04 + shake * 0.015,
      hop: Math.max(0, shake) * 0.05,
      leftArm: [-0.5, 0, 0.12],
      rightArm: [-0.5, 0, -0.12],
      leftElbow: [-1.3, 0, 0],
      rightElbow: [-1.3, 0, 0],
      scarfSwing: shake * 0.05,
    };
  },
  /** Bows politely, twice */
  bow: (m: Moment): Pose => {
    const down = Math.max(0, Math.sin(m.t * 3.4 - 0.3)) ** 0.7;
    return { ...idle(m), lean: down * 0.5, headNod: down * 0.3, headTurn: 0 };
  },
  /** Knocks with the right hand. Turn the person toward the door. */
  knock: ({ t }: Moment): Pose => ({
    lean: 0.04,
    rightArm: [-1.5, 0, 0],
    rightElbow: [-0.65 + Math.max(0, Math.sin(t * 11.4)) * 0.6, 0, 0],
    leftArm: [0, 0, 0.14],
  }),
  /** Back against a door or a piano, arms spread, shaken by the pounding */
  brace: ({ t }: Moment): Pose => {
    const jolt = Math.sin(t * 61) * (0.5 + 0.5 * Math.sin(t * 21));
    return {
      lean: -0.06 + Math.abs(jolt) * 0.05,
      sway: jolt * 0.025,
      leftArm: [0.25, 0, 1.15],
      rightArm: [0.25, 0, -1.15],
      leftElbow: [0, 0, 0.35],
      rightElbow: [0, 0, -0.35],
      leftLeg: { hip: -0.35, knee: 0.1, ankle: 0.25 },
      rightLeg: { hip: -0.35, knee: 0.1, ankle: 0.25 },
    };
  },
  /** Thrown toward the camera, lands and wobbles */
  thrown: ({ t }: Moment): Pose => {
    const p = Math.min(1, t / 0.75);
    const wobble = Math.exp(-Math.max(0, t - 0.75) * 2.5) * Math.sin(t * 13);
    const air = Math.sin(p * Math.PI);
    return {
      shiftZ: p * 2.6,
      hop: air * 1.5,
      lean: air * -0.5 + wobble * 0.15,
      sway: wobble * 0.14,
      leftArm: [-air * 2.2, 0, 0.3 + air],
      rightArm: [-air * 2.2, 0, -0.3 - air],
      leftLeg: { hip: -air * 0.9, knee: air * 0.5 },
      rightLeg: { hip: -air * 0.5, knee: air * 0.9 },
    };
  },
  /** Wipes one shoe forward and back */
  wipeShoe: (m: Moment): Pose => ({
    ...idle(m),
    rightLeg: { hip: -0.3 + Math.sin(m.t * 9) * 0.3, knee: 0.1, ankle: 0.15 },
    leftArm: [-0.2, 0, 0.35],
    rightArm: [-0.2, 0, -0.35],
    leftElbow: [-1.2, 0, 0],
    rightElbow: [-1.2, 0, 0],
  }),
  /** Lies on the floor and looks out. For the room spot "bed". */
  hide: ({ t }: Moment): Pose => ({
    headNod: -1.42,
    headTilt: Math.sin(t * 34) * 0.012,
    headTurn: 0,
    leftArm: [-2.75, 0, 0.35],
    rightArm: [-2.75, 0, -0.35],
  }),
  /** Held by the runner in the middle of the cast, legs kicking */
  carried: ({ t, offset }: Moment): Pose => ({
    lean: 0.35,
    leftArm: [-1.1, 0, 0.5],
    rightArm: [-1.1, 0, -0.5],
    leftLeg: { hip: Math.sin(t * 9 + offset) * 0.5, knee: 0.5 },
    rightLeg: { hip: -Math.sin(t * 9 + offset) * 0.5, knee: 0.5 },
  }),
  /** Right hand from the leaf to the mouth, again and again */
  eat: (m: Moment): Pose => {
    const up = (0.5 - 0.5 * Math.cos(m.t * 5.2)) ** 1.5;
    return {
      ...idle(m),
      headNod: 0.16 - up * 0.1,
      rightArm: [-0.75 - up * 0.45, 0, 0.12 + up * 0.1],
      rightElbow: [-0.7 - up * 1.35, 0, 0],
      leftArm: [-0.55, 0, 0.1],
      leftElbow: [-0.7, 0, 0],
    };
  },
  /** Falls asleep on his feet. Use with the face "sleepy". */
  doze: ({ t, offset }: Moment): Pose => ({
    lean: 0.12 + Math.sin(t * 1.5 + offset) * 0.05,
    sway: Math.sin(t * 1.1 + offset) * 0.07,
    headNod: 0.3 + Math.sin(t * 1.5 + offset) * 0.1,
    headTilt: 0.2 * (Math.sin(offset * 9) > 0 ? 1 : -1),
    leftArm: [0.1, 0, 0.05],
    rightArm: [0.1, 0, -0.05],
  }),
  /** Scrubs with both hands in front of him */
  scrub: (m: Moment): Pose => ({
    ...idle(m),
    lean: 0.16,
    headNod: 0.12,
    leftArm: [-0.95, 0, -0.1],
    rightArm: [-0.95 + Math.sin(m.t * 13) * 0.12, 0, 0.15 + Math.cos(m.t * 13) * 0.14],
    leftElbow: [-0.5, 0, 0],
    rightElbow: [-0.5, 0, 0],
  }),
  /** Flaps like a rooster */
  crow: ({ t }: Moment): Pose => {
    const flap = Math.abs(Math.sin(t * 9));
    return {
      headNod: -0.22 - flap * 0.1,
      hop: flap * 0.18,
      stretch: 0.95 + flap * 0.09,
      leftArm: [0.2, 0, 0.7 + flap * 0.75],
      rightArm: [0.2, 0, -0.7 - flap * 0.75],
      leftElbow: [0, 0, -1.5],
      rightElbow: [0, 0, 1.5],
    };
  },
  /** Cannot stop dancing */
  dance: ({ t }: Moment): Pose => {
    const s = Math.sin(t * 8);
    return {
      hop: Math.abs(s) * 0.22,
      stretch: 0.95 + Math.abs(s) * 0.09,
      twist: s * 0.3,
      sway: s * 0.09,
      headTilt: -s * 0.16,
      leftArm: [-0.4, 0, s > 0 ? 2.3 * s + 0.3 : 0.3],
      rightArm: [-0.4, 0, s < 0 ? 2.3 * s - 0.3 : -0.3],
      leftElbow: [-0.5, 0, 0],
      rightElbow: [-0.5, 0, 0],
      leftLeg: { hip: s * 0.25, knee: 0.15 },
      rightLeg: { hip: -s * 0.25, knee: 0.15 },
    };
  },
  /** On the moon everybody is light */
  float: (m: Moment): Pose => ({
    ...idle(m),
    hop: 0.55 + Math.sin(m.t * 1.7 + m.offset) * 0.3,
    sway: Math.sin(m.t * 0.9) * 0.06,
    leftArm: [-0.2, 0, 0.75 + Math.sin(m.t * 1.7) * 0.2],
    rightArm: [-0.75, 0, -0.2],
    rightElbow: [-0.75, 0, 0],
    leftLeg: { hip: -0.35 + Math.sin(m.t * 1.3) * 0.15, knee: 0.45 },
    rightLeg: { hip: 0.1 - Math.sin(m.t * 1.3) * 0.15, knee: 0.35 },
  }),
  /** Jumps on one leg, the other one is broken */
  hopOnOne: (m: Moment): Pose => {
    const up = Math.max(0, Math.sin(m.t * 7 + m.offset));
    return {
      ...idle(m),
      hop: up * 0.16,
      stretch: 0.97 + up * 0.05,
      sway: 0.05 + Math.sin(m.t * 3.5 + m.offset) * 0.06,
      leftLeg: { hip: -0.55, knee: 0.1, ankle: 0.1 },
      leftArm: [-0.2, 0, 0.9 + up * 0.3],
      rightArm: [-0.2, 0, -0.9 - up * 0.3],
    };
  },
  /** Sweeps from side to side. Holds the "broom". */
  sweep: (m: Moment): Pose => {
    const s = Math.sin(m.t * 5.5 + m.offset);
    return {
      ...idle(m),
      twist: s * 0.34,
      lean: 0.1,
      headNod: 0.1,
      headTurn: -s * 0.2,
      rightArm: [-0.75, 0, 0.12],
      rightElbow: [-0.75, 0, 0],
      leftArm: [-0.95, 0, -0.3],
      leftElbow: [-0.75, 0, 0],
    };
  },
  /** Lost in the phone: holds it in front of the face, and the thumb scrolls. Holds the "phone". */
  scroll: (m: Moment): Pose => ({
    ...idle(m),
    headTurn: 0,
    headNod: 0.14 + Math.sin(m.t * 1.1 + m.offset) * 0.03,
    lean: 0.05,
    blink: 0.3,
    rightArm: [-0.95, 0, 0.2],
    rightElbow: [-0.95 + Math.max(0, Math.sin(m.t * 5 + m.offset)) * 0.05, 0, 0.6],
  }),
  /** Lifts the glass to the mouth, and stays there. Holds the "tea". */
  sip: (m: Moment): Pose => {
    const up = Math.min(1, m.t / 0.45);
    const eased = up * up * (3 - 2 * up);
    return {
      ...idle(m),
      headTurn: 0,
      headNod: -0.12 * eased,
      rightArm: [-0.55 - eased * 0.75, 0, -0.1 + eased * 0.4],
      rightElbow: [-1.15 + eased * 0.35, 0, 0.25 + eased * 0.4],
    };
  },
  /** Sits on a bench with a glass in the hand. With the face "laughing" the whole body shakes. */
  bench: (m: Moment): Pose => ({
    ...idle(m),
    sway: Math.sin(m.t * 1.3 + m.offset) * 0.04,
    headNod: -0.04 + m.beat * m.speech * 0.08,
    leftLeg: { ...SEATED, ankle: Math.sin(m.t * 3 + m.offset) * 0.12 },
    rightLeg: { ...SEATED, ankle: -Math.sin(m.t * 3 + m.offset) * 0.12 },
    rightArm: [-0.55 - m.beat * m.speech * 0.12, 0, -0.1],
    rightElbow: [-1.15, 0, 0.25],
  }),
  benchLaugh: (m: Moment): Pose => {
    const shake = Math.sin(m.t * 15 + m.offset);
    return { ...ACTIONS_BENCH(m), headNod: -0.13 + shake * 0.035, lean: shake * 0.015 };
  },
  /** On the bench, with one hand up like in school */
  benchAsk: (m: Moment): Pose => ({
    ...ACTIONS_BENCH(m),
    leftArm: [0, 0, 2.55 + Math.sin(m.t * 5) * 0.06],
    leftElbow: [0, 0, 0.25],
    headTilt: 0.1,
  }),
  /** Both arms around something in front of the chest */
  hug: (m: Moment): Pose => ({
    sway: Math.sin(m.t * 1.6 + m.offset) * 0.02,
    headTilt: 0.14,
    headNod: 0.16 + Math.sin(m.t * 7) * 0.015,
    leftArm: [-0.82, 0, -0.41],
    rightArm: [-0.8, 0, 0.42],
    leftElbow: [-0.27, 0, 0.02],
    rightElbow: [-0.3, 0, -0.04],
  }),
  /** Both hands on a lid, looks down into it */
  peek: (m: Moment): Pose => ({
    sway: Math.sin(m.t * 1.3 + m.offset) * 0.012,
    lean: 0.08,
    headNod: 0.2,
    leftArm: [-0.9, 0, -0.23],
    rightArm: [-0.9, 0, 0.23],
    leftElbow: [-0.59, 0, -0.07],
    rightElbow: [-0.58, 0, 0.07],
  }),
  /** Left hand on the pocket over the heart */
  heart: (m: Moment): Pose => {
    const up = Math.min(1, m.t / 0.5);
    const k = up * up * (3 - 2 * up);
    return {
      ...idle(m),
      headNod: 0.1,
      headTurn: 0.08,
      leftArm: [-0.63 * k, 0, 0.14 - 0.65 * k],
      leftElbow: [-0.38 * k, 0, -0.06 * k],
    };
  },
  /** Holds something wide in front of the chest with both hands, and looks down at it */
  show: (m: Moment): Pose => ({
    sway: Math.sin(m.t * 1.3 + m.offset) * 0.014,
    headNod: 0.13 + m.beat * m.speech * 0.05,
    headTilt: 0.07,
    leftArm: [-0.85, 0, -0.21],
    rightArm: [-0.85, 0, 0.21],
    leftElbow: [-1.05, 0, -0.35],
    rightElbow: [-1.05, 0, 0.35],
  }),
  /** Holds on to the bars of a window */
  bars: (m: Moment): Pose => ({
    ...idle(m),
    lean: 0.04 + m.beat * m.speech * 0.05,
    headTilt: Math.sin(m.t * 3.1) * 0.06,
    headNod: m.beat * m.speech * 0.08,
    leftArm: [-1.57, 0, -0.13],
    rightArm: [-1.55, 0, 0.18],
    leftElbow: [-0.91, 0, -0.17],
    rightElbow: [-0.95, 0, 0.11],
  }),
  /** Sits on the floor and eats with the right hand */
  munch: (m: Moment): Pose => {
    const up = (0.5 - 0.5 * Math.cos(m.t * 6.5)) ** 1.5;
    return {
      ...idle(m),
      headNod: -0.02 + Math.abs(Math.sin(m.t * 9)) * 0.05,
      leftLeg: { ...SEATED, knee: 0.05, out: 0.25 },
      rightLeg: { ...SEATED, knee: 0.05, out: 0.25 },
      rightArm: [-1.15 - up * 0.55, 0, 0.1 + up * 0.4],
      rightElbow: [-0.85 - up * 0.3, 0, 0],
      leftArm: [-0.55, 0, 0.1],
      leftElbow: [-0.8, 0, 0],
    };
  },
  /** Films himself: the right arm reaches to the camera, the left hand talks */
  selfie: (m: Moment): Pose => ({
    ...idle(m),
    lean: 0.06 + m.beat * m.speech * 0.03,
    headTilt: 0.12 + Math.sin(m.t * 2.1) * 0.04,
    headNod: m.beat * m.speech * 0.08,
    twist: 0.22,
    rightArm: [-1.62 + Math.sin(m.t * 2.7) * 0.03, 0, -0.32],
    leftArm: [-0.35 - m.beat * m.speech * 0.5, 0, 0.3],
    leftElbow: [-1.1 - m.beat * m.speech * 0.3, 0, 0],
  }),
  /** Hand beside the mouth, bent forward, for a secret */
  whisper: (m: Moment): Pose => ({
    ...idle(m),
    lean: 0.14,
    headTilt: 0.1 + Math.sin(m.t * 1.6) * 0.04,
    headNod: 0.04 + m.beat * m.speech * 0.05,
    leftArm: [-1.75, 0, -0.12],
    leftElbow: [-1.25, 0, -0.2],
  }),
  /** Legs run, but somebody holds on to him: he stays where he is */
  runHeld: ({ t }: Moment): Pose => ({
    ...MOVES.run(t * 1.25),
    leftArm: [-1.5 + Math.sin(t * 17) * 0.25, 0, 0.35],
    rightArm: [-1.5 - Math.sin(t * 17) * 0.25, 0, -0.35],
  }),
  /** One arm straight forward, holding on to something, the other hand on the hip */
  grab: (m: Moment): Pose => ({
    ...idle(m),
    lean: -0.08 + Math.sin(m.t * 9) * 0.015,
    rightArm: [-1.2, 0, 0.12],
    leftArm: [-0.1, 0, 0.75],
    leftElbow: [0, 0, -1.5],
  }),
  /** Holds something up in the right hand */
  hold: (m: Moment): Pose => ({
    ...idle(m),
    rightArm: [-0.75, 0, -0.12],
    rightElbow: [-0.75, 0, 0],
  }),
} satisfies Record<string, (m: Moment) => Pose>;
export type ActionName = keyof typeof ACTIONS;

/** Gestures that begin from standing. The others are already going on when a shot begins. */
const STARTS_STANDING: ActionName[] = ["talk", "point", "think", "cheer", "sad", "bow"];

/** The pose of one person at this moment. `again`: this person did the same in the shot before, so it just goes on. */
export const act = (action: ActionName, m: Moment, face?: string, again = false): Pose => {
  const pose = ACTIONS[action](m);
  const moved =
    again || !STARTS_STANDING.includes(action) ? pose : mixPose(idle(m), pose, swingIn(m.t));
  if (again || SPEED[action] || (face !== "surprised" && face !== "scared")) return moved;
  return { ...moved, stretch: (moved.stretch ?? 1) * startle(m.t) };
};

/** Units per second at which the feet do not slide. */
export const SPEED: Partial<Record<ActionName, number>> = { walk: 2.17, run: 5.6 };
export const FACE_FROM_ACTION: Partial<Record<ActionName, string>> = {
  shiver: "scared",
  laugh: "laughing",
  run: "laughing",
  runHeld: "scared",
  brace: "scared",
  thrown: "surprised",
  hide: "scared",
  carried: "surprised",
  scroll: "confused",
  benchLaugh: "laughing",
};
