import { Easing, interpolate } from "remotion";
import type { LegPose, Pose } from "./BlockCharacter";

/** Each move takes the time in seconds and returns the pose for that moment. */
type Move = (t: number) => Pose;

const TAU = Math.PI * 2;

/** Eased value that moves between keyframes and holds at both ends. */
const keys = (t: number, times: number[], values: number[]) =>
  interpolate(t, times, values, {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/** Leg in a walking cycle. The knee bends while the foot travels forward. */
const stride = (phase: number, swing: number, bend: number, forward = 0): LegPose => {
  const hip = -Math.sin(phase) * swing - forward;
  const knee = 0.08 + Math.max(0, Math.cos(phase)) * bend;
  return { hip, knee, ankle: -(hip + knee) * 0.7 };
};

/** Loops every second. */
const walk: Move = (t) => {
  const p = t * TAU;
  const s = Math.sin(p);
  return {
    leftLeg: stride(p, 0.5, 0.75),
    rightLeg: stride(p + Math.PI, 0.5, 0.75),
    leftArm: [s * 0.55, 0, 0.12],
    rightArm: [-s * 0.55, 0, -0.12],
    leftElbow: [-0.25, 0, 0],
    rightElbow: [-0.25, 0, 0],
    lean: 0.04,
    twist: -s * 0.1,
    headTurn: s * 0.08,
    sway: Math.cos(p) * 0.03,
    scarfSwing: Math.sin(p - 0.8) * 0.12,
  };
};

/** Loops every 0.6 seconds. */
const run: Move = (t) => {
  const p = (t / 0.6) * TAU;
  const s = Math.sin(p);
  return {
    expression: "laughing",
    leftLeg: stride(p, 0.85, 1.5, 0.15),
    rightLeg: stride(p + Math.PI, 0.85, 1.5, 0.15),
    leftArm: [s * 0.95, 0, 0.15],
    rightArm: [-s * 0.95, 0, -0.15],
    leftElbow: [-1.5, 0, 0],
    rightElbow: [-1.5, 0, 0],
    lean: 0.24,
    twist: -s * 0.18,
    headTurn: s * 0.15,
    headNod: -0.14,
    hop: s * s * 0.22,
    scarfSwing: Math.sin(p - 0.8) * 0.3,
  };
};

/** Raises his right hand, waves, and lowers it. Lasts 3 seconds. */
const wave: Move = (t) => {
  const up = keys(t, [0.2, 0.65, 2.4, 2.85], [0, 1, 1, 0]);
  const shake = Math.sin((t - 0.65) * TAU * 1.7) * up;
  return {
    rightArm: [0, 0, -0.12 - up * 1.4],
    rightElbow: [0, 0, up * -1.2 + shake * 0.42],
    headTilt: up * -0.08 + shake * 0.02,
    sway: up * -0.03,
    leftArm: [0, 0, 0.12 + up * 0.08],
    scarfSwing: shake * 0.05,
  };
};

/** Drops onto his bottom with his heels planted, then stays seated. */
const sitDown: Move = (t) => {
  const down = interpolate(t, [0.45, 1.1], [0, 1], {
    easing: Easing.in(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const angle = (down * Math.PI) / 2;
  const falling = Math.sin(down * Math.PI);
  const since = Math.max(0, t - 1.1);
  const bounce = Math.abs(Math.sin(since * 11)) * Math.exp(-since * 7) * 0.16;
  const settled = keys(t, [1.5, 1.9], [0, 1]);
  const kick = Math.sin((t - 1.5) * TAU * 1.2) * settled * 0.25;
  const ready = keys(t, [0.1, 0.45, 1.1], [0, 1, 0]);
  return {
    expression: down > 0.25 && t < 1.5 ? "surprised" : "happy",
    leftLeg: { hip: -angle, out: down * 0.18, slide: down * LEG_SLIDE, ankle: Math.min(0, kick) },
    rightLeg: { hip: -angle, out: down * 0.18, slide: down * LEG_SLIDE, ankle: Math.min(0, -kick) },
    // Slide back as the legs swing out, so the heels do not move.
    shiftZ: -(HIP_TO_SOLE * Math.sin(angle) + HEEL_BACK * (1 - Math.cos(angle)) + down * LEG_SLIDE),
    hop: bounce,
    lean: ready * 0.12 + falling * 0.3 - down * 0.06,
    leftArm: [-falling * 1.1 + down * 0.25, 0, 0.12 + down * 0.1],
    rightArm: [-falling * 1.1 + down * 0.25, 0, -0.12 - down * 0.1],
    headTilt: Math.sin((t - 1.5) * TAU * 0.6) * settled * 0.08,
  };
};
const HIP_TO_SOLE = 0.95;
const HEEL_BACK = 0.31;
// His legs are short, so they slide out from under the coat to stay visible.
const LEG_SLIDE = 0.4;

/** Looks back over his left shoulder, finds nothing, and turns forward again. Lasts 3 seconds. */
const lookBehind: Move = (t) => {
  const head = keys(t, [0.3, 0.75, 1.95, 2.45], [0, 1, 1, 0]);
  const body = keys(t, [0.4, 0.95, 2.0, 2.6], [0, 1, 1, 0]);
  const search = Math.sin((t - 0.95) * TAU) * keys(t, [0.95, 1.15, 1.8, 1.95], [0, 1, 1, 0]);
  return {
    expression: t > 0.5 && t < 2.2 ? "confused" : "happy",
    headTurn: head * 1.65 + search * 0.14,
    twist: body * 0.42,
    headTilt: search * 0.05,
    lean: body * 0.03,
    leftArm: [body * 0.35, 0, 0.12 + body * 0.12],
    rightArm: [-body * 0.35, 0, -0.12],
    scarfSwing: body * 0.06,
  };
};

export const MOVES = { walk, run, wave, sitDown, lookBehind };
export type MoveName = keyof typeof MOVES;
