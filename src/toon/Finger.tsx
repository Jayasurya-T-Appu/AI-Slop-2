import { useMemo } from "react";
import { CatmullRomCurve3, Euler, type Matrix4, Quaternion, Vector3 } from "three";
import type { ToonArm, ToonPose } from "./actions";
import type { Body } from "./body";
import { aim, blob, limb, type V3 } from "./shapes";
import { Toon } from "./ToonStage";

/**
 * A pointing finger that grows (story 29). It starts at the hand of a person and goes through the points of `to`.
 * All lengths are in meters.
 */
export type FingerPlan = {
  /** Points in the shot, like `at` of a person: the hand aims at the first one, the tip ends at the last one */
  to: V3[];
  /** Part of the way: 0 is a normal finger, 1 (when left out) reaches the last point. Two numbers let it grow or shrink in the shot. */
  long?: number | [number, number];
  /** Second of the shot when it begins (0.05), and how long that takes (0.35) */
  growAt?: number;
  growFor?: number;
  /** Radius, 0.026 when left out */
  thick?: number;
  /** The hand on the side of the first point when left out */
  hand?: "left" | "right";
};
/** The same finger without its person: `path` begins outside the picture, or at a place */
export type LooseFinger = Omit<FingerPlan, "to" | "hand"> & { path: V3[] };

const fromEuler = (turn: V3) => new Quaternion().setFromEuler(new Euler(...turn, "YXZ"));

/** How the arm of the action changes, so that the hand aims at the first point (in meters from the feet of the person) */
export const aimArm = (b: Body, pose: ToonPose, first: V3, hand?: "left" | "right"): { side: "left" | "right"; arm: ToonArm } => {
  const goal = new Vector3(...first).sub(new Vector3(0, b.hip + (pose.bob ?? 0), 0)).applyQuaternion(fromEuler(pose.body ?? [0, 0, 0]).invert());
  const side = hand ?? (goal.x > 0 ? "left" : "right");
  const s = side === "left" ? 1 : -1;
  const shoulder = new Vector3(s * b.shoulder[0], b.shoulder[1], b.shoulder[2]);
  const way = goal.sub(shoulder).normalize();
  const to = shoulder.addScaledVector(way, (b.arm[0] + b.arm[1]) * 0.94);
  return { side, arm: { to: to.toArray() as V3, elbow: [s * 0.3, -1, -0.3], fingers: way.toArray() as V3, palm: [0, -1, 0.2], one: true } };
};

const bump = (s: number, at: number) => Math.exp(-(((s - at) / 0.035) ** 2));
const shapeOf = (points: Vector3[], long: number, thick: number, thin: number) => {
  const curve = new CatmullRomCurve3(points, false, "centripetal");
  curve.arcLengthDivisions = 400;
  const all = curve.getLength();
  const own = all * long;
  if (own < thick * 3) return null;
  const n = Math.min(110, Math.max(14, Math.round(own / (thick * 1.6))));
  const line = Array.from({ length: n + 1 }, (_, i) => curve.getPointAt(Math.min(1, (long * i) / n)));
  // It leaves the hand thin, has the two joints of a finger, and a round tip
  const radii = line.map((_, i) => {
    const s = i / n;
    const start = Math.min(1, (s * own) / (thick * 7));
    return (thin + (thick - thin) * start) * (1 + 0.16 * bump(s, 0.4) + 0.14 * bump(s, 0.72)) * (s > 0.96 ? 0.94 : 1);
  });
  const back = Math.max(0, long - (thick * 0.5) / all);
  const p = curve.getPointAt(Math.min(1, back));
  const y = curve.getTangentAt(Math.min(1, back)).normalize();
  // The nail looks up and a little to the camera
  const z = new Vector3(0, 1, 0.8);
  z.addScaledVector(y, -z.dot(y));
  if (z.lengthSq() < 0.01) z.set(0, 0, 1).addScaledVector(y, -y.z);
  z.normalize();
  return {
    skin: limb(line, radii, { steps: Math.min(170, Math.round(n * 1.5)), around: 18 }),
    nail: aim(blob([thick * 0.6, thick * 0.95, thick * 0.22], [0, 0, 0], 18), y.clone().cross(z), y, z, p.addScaledVector(z, thick * 0.84)),
  };
};

/** The finger through these points. `thin` is its thickness at the start. */
export const Finger = ({ points, long, thick = 0.026, thin = thick, skin }: { points: Vector3[]; long: number; thick?: number; thin?: number; skin: string }) => {
  const key = JSON.stringify([points.map((p) => p.toArray().map((n) => Math.round(n * 2000) / 2000)), Math.round(long * 2000) / 2000, thick, thin]);
  const made = useMemo(() => {
    const [list, part, a, b] = JSON.parse(key) as [V3[], number, number, number];
    return shapeOf(list.map((p) => new Vector3(...p)), part, a, b);
  }, [key]);
  return made ? (
    <>
      <Toon geometry={made.skin} color={skin} />
      <Toon geometry={made.nail} color="#f6c9b4" />
    </>
  ) : null;
};

/** From the hand of a person. `grip` is the place of that hand on the upper body. */
export const HandFinger = ({ body, pose, hipY, grip, side, to, long, thick, skin }: {
  body: Body; pose: ToonPose; hipY: number; grip: Matrix4; side: "left" | "right"; to: V3[]; long: number; thick?: number; skin: string;
}) => {
  const turn = fromEuler(pose.body ?? [0, 0, 0]);
  const mirror = side === "left" ? -1 : 1;
  // The knuckle of the finger beside the thumb, and a point a little further
  const start = [0.06, 0.12].map((y) => new Vector3(mirror * (0.026 + (y - 0.06) * 0.15), y, 0).multiplyScalar(body.hand).applyMatrix4(grip).applyQuaternion(turn).add(new Vector3(0, hipY, 0)));
  return <Finger points={[...start, ...to.map((p) => new Vector3(...p))]} long={long} thick={thick} thin={0.0125 * body.hand} skin={skin} />;
};
