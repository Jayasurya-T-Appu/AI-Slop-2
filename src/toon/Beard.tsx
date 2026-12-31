import { useMemo } from "react";
import { type BufferGeometry, Euler, Vector3 } from "three";
import type { ToonPose } from "./actions";
import { type Body, headPoint } from "./body";
import { join, limb, sheet, type V3 } from "./shapes";
import { Toon } from "./ToonStage";

/**
 * A beard for anybody (story 25). It covers the jaw, hangs down in front of the clothes and goes on along the
 * ground when it is longer than the person. All lengths are in meters.
 */
export type BeardPlan = {
  /** From the chin down. Below 0.05 there is none. Two numbers let it grow in the shot. */
  long: number | [number, number];
  /** Second of the shot when it begins to grow (0.2), and how long that takes (0.45) */
  growAt?: number;
  growFor?: number;
  color?: string;
  /** 1 is normal */
  wide?: number;
  /** Where it goes after the chin, seen from the feet of the person: x to their left hand, y up, z forward */
  path?: V3[];
};

export const BEARD_TONES: Record<string, string[]> = {
  dark: ["#3b2a27", "#54403a", "#46332f"],
  white: ["#f4efe6", "#ddd5c8", "#e9e2d6"],
  gray: ["#a9a3a3", "#8d8787", "#9b9595"],
};
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** On the jaw, below the mouth and up to the ears. `k` from 0 to 1 is how thick it is. */
const jaw = (h: Body["head"], k: number) =>
  sheet(
    (u, w) => {
      const a = (u - 0.5) * 3.1;
      const side = Math.abs(a);
      const top = -0.7 + 0.72 * smooth(0.3, 1.25, side);
      const y = top + (-0.995 - top) * w;
      const r = Math.sqrt(1 - y * y);
      const thick = (0.1 + 0.1 * smooth(0, 0.6, w) + 0.025 * Math.cos(a * 15)) * smooth(0, 0.2, w) * (1 - smooth(1.3, 1.55, side)) * k;
      return headPoint(h, Math.sin(a) * r, y, Math.cos(a) * r, 0.006 + thick);
    },
    60,
    18,
  );

/** The first `long` meters of a line through points */
const cut = (points: Vector3[], long: number) => {
  const out = [points[0]];
  let left = long;
  for (let i = 1; i < points.length && left > 0.001; i++) {
    const step = points[i].distanceTo(points[i - 1]);
    if (step < 0.001) continue;
    out.push(points[i - 1].clone().lerp(points[i], Math.min(1, left / step)));
    left -= step;
  }
  return out;
};
/** The same line with a point every few centimeters */
const along = (points: Vector3[], n: number) => {
  const steps = points.slice(1).map((p, i) => p.distanceTo(points[i]));
  const all = steps.reduce((a, b) => a + b, 0);
  return Array.from({ length: n + 1 }, (_, k) => {
    let left = (all * k) / n;
    let i = 0;
    while (i < steps.length - 1 && left > steps[i]) left -= steps[i++];
    return points[i].clone().lerp(points[i + 1], steps[i] ? Math.min(1, left / steps[i]) : 0);
  });
};

const LOCKS = [-0.86, -0.58, -0.3, 0, 0.3, 0.58, 0.86];
const hanging = (points: Vector3[], long: number, width: number, wide: number, t: number) =>
  LOCKS.map((lock, i) => {
    // The middle is the longest
    const own = long * (1 - Math.abs(lock) * 0.32 - (i % 2) * 0.05);
    const line = along(cut(points, own), Math.min(26, Math.max(6, Math.round(own * 12))));
    const spread = (s: number) => width * (0.55 + 0.4 * smooth(0, 0.14, s * long) + (wide - 1) * smooth(0.1, 1, s * Math.min(1, long)) - 0.45 * smooth(0.45, 1, s));
    const list = line.map((p, k) => {
      const s = k / (line.length - 1);
      const d = line[Math.min(line.length - 1, k + 1)].clone().sub(line[Math.max(0, k - 1)]);
      const flat = Math.hypot(d.x, d.z);
      const across = new Vector3(1, 0, 0);
      if (flat > 0.0001) across.lerp(new Vector3(d.z / flat, 0, -d.x / flat), smooth(0.35, 0.9, flat / d.length())).normalize();
      const wave = Math.sin(s * long * 9 + i * 1.9 + t * 2.2) * 0.012 * Math.min(1, s * 3) * wide;
      return p.clone().addScaledVector(across, lock * spread(s) + wave).add(new Vector3(0, 0, (1 - Math.abs(lock)) * 0.028 * (1 - 0.5 * s)));
    });
    const thick = width * 0.3 * wide ** 0.8;
    return limb(list, [thick * 0.55, thick, thick, thick * 0.95, thick * 0.9, thick * 0.75, 0.006], { steps: Math.max(12, line.length * 2), around: 10, flat: 0.62 });
  });

export const Beard = ({ body, pose, hipY, long, wide = 1, color = "dark", path, t }: {
  body: Body; pose: ToonPose; hipY: number; long: number; wide?: number; color?: string; path?: V3[]; t: number;
}) => {
  const { head } = body;
  const tones = BEARD_TONES[color] ?? BEARD_TONES.dark;
  const cap = useMemo(() => jaw(head, Math.min(1, 0.35 + long * 3)), [head, long]);
  const headTurn = useMemo(() => new Euler(...(pose.head ?? [0, 0, 0]), "YXZ"), [pose.head]);
  const [lean, twist, sway] = pose.body ?? [0, 0, 0];
  const place = (p: Vector3) => p.applyEuler(new Euler(lean, twist, sway, "YXZ")).add(new Vector3(0, hipY, 0));
  let locks: BufferGeometry | null = null;
  if (long > 0.05) {
    const chin = place(new Vector3(0, -head.h * 0.74, head.d * 0.56).applyEuler(headTurn).add(new Vector3(0, head.y, 0.008)));
    // In front of the widest part of the body
    const front = Math.max(...body.rings.map(([, , z, c]) => z + c)) + 0.075 + Math.max(0, Math.sin(lean)) * 0.3;
    const rest: V3[] = path ?? [[chin.x * 0.6, hipY + 0.3, front], [0, hipY, front + 0.02], [0, 0.22, front + 0.04], [0, 0.05, front + 0.18], [0, 0.045, front + 12]];
    const points = [chin, ...rest.map((p) => new Vector3(...p))];
    const parts = hanging(points, long, head.w * 0.72, wide, t);
    locks = join(parts, parts.map((_, i) => tones[i % tones.length]));
  }
  return (
    <>
      <group position={[0, hipY, 0]} rotation={[lean, twist, sway, "YXZ"]}>
        <group position={[0, head.y, 0.008]} rotation={headTurn}>
          <Toon geometry={cap} color={tones[2]} />
        </group>
      </group>
      {locks ? <Toon geometry={locks} vertexColors lineColor="#ffffff" /> : null}
    </>
  );
};
