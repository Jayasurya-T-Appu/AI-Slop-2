import { interpolate, random } from "remotion";
import type { LegPose, Pose } from "../components/BlockCharacter";
import type { Vec3 } from "../components/Block";

/** Small things that make people look alive in every action. All times are in seconds. */

const BLINK_EVERY = 2.7;
const BLINK = 0.2;

/** 0 is open and 1 is closed. Each person (`seed`) blinks at other moments. */
export const blinkOf = (now: number, seed: string) => {
  const turn = Math.floor(now / BLINK_EVERY);
  const at = 0.2 + random(`${seed}-blink-${turn}`) * (BLINK_EVERY - 0.6);
  const p = (now - turn * BLINK_EVERY - at) / BLINK;
  return p > 0 && p < 1 ? Math.sin(p * Math.PI) : 0;
};

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mixArm = (a: Vec3 = [0, 0, 0], b: Vec3 = [0, 0, 0], k: number): Vec3 => [
  mix(a[0], b[0], k),
  mix(a[1], b[1], k),
  mix(a[2], b[2], k),
];
const mixLeg = (a: LegPose = {}, b: LegPose = {}, k: number): LegPose => ({
  hip: mix(a.hip ?? 0, b.hip ?? 0, k),
  knee: mix(a.knee ?? 0, b.knee ?? 0, k),
  ankle: mix(a.ankle ?? 0, b.ankle ?? 0, k),
  out: mix(a.out ?? 0, b.out ?? 0, k),
  slide: mix(a.slide ?? 0, b.slide ?? 0, k),
});
const NUMBERS = [
  "headTurn",
  "headTilt",
  "headNod",
  "lean",
  "twist",
  "sway",
  "hop",
  "shiftZ",
  "scarfSwing",
] as const;

/** From pose `a` (k = 0) to pose `b` (k = 1). A little above 1 goes past `b`. */
export const mixPose = (a: Pose, b: Pose, k: number): Pose => {
  const pose: Pose = {
    ...b,
    stretch: mix(a.stretch ?? 1, b.stretch ?? 1, k),
    leftArm: mixArm(a.leftArm, b.leftArm, k),
    rightArm: mixArm(a.rightArm, b.rightArm, k),
    leftElbow: mixArm(a.leftElbow, b.leftElbow, k),
    rightElbow: mixArm(a.rightElbow, b.rightElbow, k),
    leftLeg: mixLeg(a.leftLeg, b.leftLeg, k),
    rightLeg: mixLeg(a.rightLeg, b.rightLeg, k),
  };
  for (const key of NUMBERS) pose[key] = mix(a[key] ?? 0, b[key] ?? 0, k);
  return pose;
};

/** 0 to 1 in the first half second of a shot, swinging a little too far on the way */
export const swingIn = (t: number) => {
  const p = Math.min(1, t / 0.5) - 1;
  return 1 + 2.2 * p ** 3 + 1.2 * p ** 2;
};

/** A start of surprise: the body shoots up and wobbles back */
export const startle = (t: number) => 1 + 0.12 * Math.exp(-t * 6) * Math.sin(t * 20);

/** How much this person is speaking, 0 to 1, with soft ends. `lines` are the times of their lines in this shot. */
export const speechOf = (now: number, lines: { start: number; end: number }[]) =>
  Math.max(
    0,
    ...lines.map(({ start, end }) =>
      interpolate(
        now,
        [
          start - 0.15,
          start + 0.15,
          Math.max(end, start + 0.16),
          Math.max(end, start + 0.16) + 0.4,
        ],
        [0, 1, 1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      ),
    ),
  );
