import { useMemo } from "react";
import { CatmullRomCurve3, Quaternion, TorusGeometry, Vector3 } from "three";
import { type Body, headPoint } from "./body";
import { blob, join, limb, radiusAt, type V3 } from "./shapes";
import { Toon } from "./ToonStage";

/**
 * A temple loudspeaker (kolambi) instead of a mouth, for anybody (story 28). It sits on the mouth, points forward
 * and a little to the side so that the eyes stay visible, and a very long one bends up into the sky.
 * All lengths are in meters.
 */
export type HornPlan = {
  /** From the lips to the rim: 0.3 is normal. Two numbers let it grow in the shot. */
  long: number | [number, number];
  /** Second of the shot when it begins to grow (0.05), and how long that takes (0.3) */
  growAt?: number;
  growFor?: number;
  /** Sideways in radians: 0.8 to the left hand of the person, below 0 to the right hand */
  side?: number;
  /** Up in radians, for a normal one */
  up?: number;
};

const NORMAL = 0.3;
/** Longer than this it bends up into the sky */
const BENDS = 0.8;
const bellOf = (long: number) => 0.125 * (long / NORMAL) ** 0.72;

/** The middle line in the head of the person, and the thickness along it */
export const hornLine = (h: Body["head"], long: number, side = 0.8, up = -0.22) => {
  const lips = headPoint(h, 0, -0.47, 0.88, -0.03);
  const dir = new Vector3(Math.sin(side) * Math.cos(up), Math.sin(up), Math.cos(side) * Math.cos(up));
  const bell = bellOf(long);
  if (long <= BENDS) {
    const points = [0, 0.25, 0.5, 0.75, 1].map((k) => {
      // It leaves the face straight and then turns to its side
      const d = new Vector3(0, 0, 1).lerp(dir, Math.min(1, k * 2.4)).normalize();
      return lips.clone().addScaledVector(d, long * k);
    });
    return { points, radii: [0.034, 0.034, 0.042, 0.066, bell * 0.72, bell].map((r) => Math.min(r, bell)) };
  }
  const s = Math.sign(side) || 1;
  const reach = 0.42;
  const points = [
    lips,
    lips.clone().add(new Vector3(s * 0.05, -0.01, 0.16)),
    lips.clone().add(new Vector3(s * 0.17, 0.05, 0.33)),
    lips.clone().add(new Vector3(s * 0.27, 0.32, reach)),
    ...[0.35, 0.65, 1].map((k) => lips.clone().add(new Vector3(s * (0.27 + long * 0.05 * k), 0.32 + (long - 0.7) * k, reach + long * 0.07 * k))),
  ];
  return { points, radii: [0.034, 0.045, 0.06, 0.08, bell * 0.2, bell * 0.34, bell * 0.6, bell] };
};

const OUT = "#c9d4de";
const IN = "#7f8ea0";
const RIM = "#e2453a";
const shapeOf = (points: Vector3[], radii: number[]) => {
  const curve = new CatmullRomCurve3(points, false, "centripetal");
  const bell = radii[radii.length - 1];
  const end = curve.getPoint(1);
  const along = curve.getTangent(1).normalize();
  const turn = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), along);
  const ring = (r: number, thick: number, at: Vector3) => {
    const g = new TorusGeometry(r, thick, 10, 40).applyQuaternion(turn);
    return g.translate(at.x, at.y, at.z);
  };
  const inner = radii.map((r) => r * 0.93);
  const cone = [0.6, 0.7, 0.86].map((t) => curve.getPoint(t));
  const wall = radiusAt(radii, 0.6);
  return {
    end,
    turn,
    bell,
    geometry: join(
      [
        limb(points, radii, { ends: "open", steps: 44, around: 32 }),
        limb(points, inner, { ends: "open", steps: 30, around: 32, from: 0.5, to: 0.995 }),
        ring(bell, bell * 0.075, end),
        limb(cone, [wall * 0.3, wall * 0.42, wall * 0.62], { steps: 8, around: 20 }),
        // Closes the throat, or the light outside shows through
        blob([1, 1, 1].map(() => radiusAt(radii, 0.52) * 0.74) as V3, curve.getPoint(0.54).toArray() as V3, 18),
        // The ring on the lips
        blob([0.046, 0.046, 0.014], points[0].clone().add(new Vector3(0, 0, 0.014)).toArray() as V3, 20),
      ],
      [OUT, IN, RIM, OUT, IN, "#5b6675"],
    ),
  };
};

/** Rings of sound that fly out of the horn */
const Waves = ({ end, turn, bell, now, loud }: { end: Vector3; turn: Quaternion; bell: number; now: number; loud: number }) => {
  const g = useMemo(() => new TorusGeometry(1, 0.035, 8, 40), []);
  const along = useMemo(() => new Vector3(0, 0, 1).applyQuaternion(turn), [turn]);
  return (
    <>
      {[0, 1, 2].map((i) => {
        const k = (now * 1.9 + i / 3) % 1;
        const fade = Math.sin(k * Math.PI) * Math.min(1, loud * 2.2);
        if (fade < 0.08) return null;
        const r = bell * (1.15 + k * 0.95);
        return (
          <group key={i} position={end.clone().addScaledVector(along, bell * (0.25 + k * 1.7))} quaternion={turn} scale={[r, r, r * fade]}>
            <Toon geometry={g} color="#fff1a8" shadow={false} />
          </group>
        );
      })}
    </>
  );
};

/** Put it into the head of the person. `loud` from 0 to 1 is the voice. */
export const Horn = ({ head, long, side, up, loud = 0, now }: { head: Body["head"]; long: number; side?: number; up?: number; loud?: number; now: number }) => {
  const size = Math.round(long * 200) / 200;
  const made = useMemo(() => {
    const { points, radii } = hornLine(head, size, side, up);
    return shapeOf(points, radii);
  }, [head, size, side, up]);
  // The voice makes the whole horn swell, from the lips on
  const lips = headPoint(head, 0, -0.47, 0.88, -0.03);
  const swell = size > BENDS ? 1 + loud * 0.012 * Math.sin(now * 60) : 1 + loud * 0.09;
  return (
    <group position={lips} scale={swell}>
      <group position={[-lips.x, -lips.y, -lips.z]}>
        <Toon geometry={made.geometry} vertexColors lineColor="#ffffff" />
        {loud > 0.05 ? <Waves {...made} now={now} loud={loud} /> : null}
      </group>
    </group>
  );
};

/** The same horn in two hands, for the action "carryHorn": its middle line and the thickness along it */
export const HELD_HORN = {
  points: ([[-0.2, -0.01, 0], [-0.1, -0.01, 0], [0, 0, 0.005], [0.1, 0.01, 0.02], [0.19, 0.02, 0.045]] as V3[]).map((p) => new Vector3(...p)),
  radii: [0.034, 0.034, 0.042, 0.066, 0.1, 0.135],
};
/** Where the held horn is, measured from the middle of the hip */
export const heldHornAt = (b: Body): V3 => [0, b.shoulder[1] * 0.5 + 0.05, b.rings[2][2] + b.rings[2][3] + 0.12];
/** The wrist of a hand that carries the horn from below, `drop` under it, at `k` (0 to 1) along it */
export const underHorn = (b: Body, k: number, drop: number): V3 => {
  const p = new CatmullRomCurve3(HELD_HORN.points, false, "centripetal").getPoint(k);
  const [x, y, z] = heldHornAt(b);
  return [x + p.x, y + p.y - radiusAt(HELD_HORN.radii, k) - drop * b.hand, z + p.z - 0.05 * b.hand];
};
export const HeldHorn = () => {
  const g = useMemo(() => shapeOf(HELD_HORN.points, HELD_HORN.radii).geometry, []);
  return <Toon geometry={g} vertexColors lineColor="#ffffff" />;
};
