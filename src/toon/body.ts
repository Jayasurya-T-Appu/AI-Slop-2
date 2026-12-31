import { random } from "remotion";
import { type BufferGeometry, CatmullRomCurve3, Euler, Matrix4, Vector3 } from "three";
import type { BottomKind, HairStyle, Person, TopKind } from "./people";
import type { ToonPose } from "./actions";
import { aim, blob, join, limb, radiusAt, reach, sheet, v, type V3 } from "./shapes";

/**
 * The shapes of cartoon people, without colors. Lengths are in meters. A body is a list of rings,
 * clothes are the same rings a little wider, and arms and legs reach for the points of the pose.
 * Nothing here needs a browser, so it can be tested in Node.
 */

/** height, half width, half depth, how far to the front */
export type Ring = [number, number, number, number];
export type Body = {
  hip: number;
  rings: Ring[];
  shoulder: V3;
  arm: [number, number];
  armR: number[];
  leg: [number, number];
  legR: number[];
  legX: number;
  hand: number;
  foot: number;
  head: { y: number; w: number; h: number; d: number; jaw: number };
};

export const BODIES = {
  woman: {
    hip: 0.87,
    rings: [
      [-0.12, 0.175, 0.135, 0],
      [0, 0.17, 0.13, 0.005],
      [0.12, 0.142, 0.112, 0.005],
      [0.24, 0.147, 0.12, 0.016],
      [0.33, 0.155, 0.118, 0.018],
      [0.4, 0.148, 0.09, 0.004],
      [0.445, 0.112, 0.07, 0],
      [0.48, 0.06, 0.054, 0],
      [0.58, 0.05, 0.05, 0.006],
    ],
    shoulder: [0.15, 0.392, 0],
    arm: [0.25, 0.22],
    armR: [0.05, 0.05, 0.043, 0.04, 0.036, 0.029, 0.025],
    leg: [0.42, 0.4],
    legR: [0.08, 0.07, 0.055, 0.05, 0.035],
    legX: 0.085,
    hand: 0.98,
    foot: 0.98,
    head: { y: 0.7, w: 0.152, h: 0.18, d: 0.155, jaw: 0.36 },
  },
  man: {
    hip: 0.9,
    rings: [
      [-0.12, 0.18, 0.15, 0.01],
      [0, 0.2, 0.185, 0.03],
      [0.12, 0.216, 0.21, 0.05],
      [0.24, 0.206, 0.175, 0.034],
      [0.36, 0.2, 0.13, 0.008],
      [0.43, 0.18, 0.095, -0.008],
      [0.475, 0.125, 0.078, -0.008],
      [0.51, 0.074, 0.066, 0],
      [0.61, 0.063, 0.063, 0.008],
    ],
    shoulder: [0.185, 0.42, -0.002],
    arm: [0.27, 0.24],
    armR: [0.062, 0.062, 0.053, 0.048, 0.044, 0.036, 0.03],
    leg: [0.44, 0.41],
    legR: [0.09, 0.08, 0.06, 0.062, 0.04],
    legX: 0.1,
    hand: 1.16,
    foot: 1.12,
    head: { y: 0.735, w: 0.163, h: 0.182, d: 0.165, jaw: 0.2 },
  },
  boy: {
    hip: 0.5,
    rings: [
      [-0.1, 0.15, 0.13, 0],
      [0, 0.163, 0.15, 0.018],
      [0.1, 0.166, 0.156, 0.026],
      [0.2, 0.15, 0.127, 0.012],
      [0.28, 0.135, 0.096, 0],
      [0.32, 0.1, 0.075, 0],
      [0.345, 0.055, 0.052, 0],
      [0.42, 0.046, 0.046, 0.004],
    ],
    shoulder: [0.135, 0.272, 0],
    arm: [0.165, 0.15],
    armR: [0.046, 0.045, 0.04, 0.037, 0.034, 0.028, 0.025],
    leg: [0.24, 0.23],
    legR: [0.07, 0.062, 0.05, 0.048, 0.034],
    legX: 0.082,
    hand: 0.9,
    foot: 0.82,
    head: { y: 0.55, w: 0.182, h: 0.182, d: 0.172, jaw: 0.06 },
  },
  /** Big head, short arms and legs */
  baby: {
    hip: 0.29,
    rings: [
      [-0.08, 0.15, 0.13, 0],
      [0, 0.165, 0.152, 0.018],
      [0.08, 0.168, 0.16, 0.028],
      [0.16, 0.15, 0.13, 0.014],
      [0.22, 0.132, 0.096, 0],
      [0.25, 0.098, 0.075, 0],
      [0.27, 0.055, 0.052, 0],
      [0.33, 0.046, 0.046, 0.004],
    ],
    shoulder: [0.132, 0.212, 0],
    arm: [0.12, 0.11],
    armR: [0.046, 0.046, 0.042, 0.04, 0.036, 0.03, 0.026],
    leg: [0.14, 0.13],
    legR: [0.072, 0.066, 0.055, 0.052, 0.036],
    legX: 0.082,
    hand: 0.78,
    foot: 0.72,
    head: { y: 0.48, w: 0.205, h: 0.2, d: 0.19, jaw: 0.02 },
  },
} satisfies Record<string, Body>;

export type BodyName = keyof typeof BODIES;

/** The body of a person with their own shape */
export const bodyOf = ({ body, belly = 0, wide = 1 }: Pick<Person, "body" | "belly" | "wide">): Body => {
  const b: Body = BODIES[body];
  const top = b.shoulder[1];
  return {
    ...b,
    shoulder: [b.shoulder[0] * wide, b.shoulder[1], b.shoulder[2]],
    rings: b.rings.map(([y, x, z, c]) => {
      const k = Math.exp(-(((y / top - 0.28) / 0.34) ** 2)) * belly;
      const w = y < top * 1.1 ? wide : 1;
      return [y, x * w + 0.02 * k, z * w + 0.045 * k, c + 0.025 * k];
    }),
  };
};

const TAU = Math.PI * 2;
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** A point on the body. `a` goes around: 0 is the front, positive is the person's left. */
const onBody = (rings: Ring[], a: number, y: number, out = 0) => {
  let i = 0;
  while (i < rings.length - 2 && y > rings[i + 1][0]) i++;
  const [p0, p1, p2, p3] = [rings[Math.max(0, i - 1)], rings[i], rings[i + 1], rings[Math.min(rings.length - 1, i + 2)]];
  const t = Math.min(1, Math.max(0, (y - p1[0]) / (p2[0] - p1[0])));
  const mix = (k: 1 | 2 | 3) => {
    const h = p2[0] - p1[0];
    const m1 = ((p2[k] - p0[k]) / Math.max(0.001, p2[0] - p0[0])) * h;
    const m2 = ((p3[k] - p1[k]) / Math.max(0.001, p3[0] - p1[0])) * h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * p1[k] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * p2[k] + (t3 - t2) * m2;
  };
  return new Vector3(Math.sin(a) * (mix(1) + out), y, mix(3) + Math.cos(a) * (mix(2) + out));
};
/** Cloth around the body. The picture on it has the front in its middle. */
const wrap = (
  rings: Ring[],
  y0: number,
  y1: (a: number) => number,
  out: (a: number, w: number) => number,
) =>
  sheet(
    (u, w) => {
      const a = (u - 0.5) * TAU;
      return onBody(rings, a, y0 + (y1(a) - y0) * w, out(a, w));
    },
    72,
    34,
    true,
  );

const hand = (size: number, bent: number, spread: number, mirror: number, one: boolean) => {
  const parts: BufferGeometry[] = [blob([0.036, 0.05, 0.019], [0, 0.045, 0], 14)];
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.0175;
    const len = [0.055, 0.066, 0.062, 0.047][i];
    const lean = (i - 1.5) * (0.1 + spread * 0.17);
    const pts: V3[] = [[x, 0.065, 0]];
    // With `one` only the finger beside the thumb is straight
    const curl = one ? ((i - 1.5) * mirror > 1 ? 0 : 1.15) : bent;
    let bend = curl * 0.5;
    let [px, py, pz]: V3 = [x, 0.08, 0];
    for (let k = 0; k < 3; k++) {
      px += (Math.sin(lean) * len) / 3;
      py += (Math.cos(bend) * len) / 3;
      pz += (Math.sin(bend) * len) / 3;
      pts.push([px, py, pz]);
      bend += curl * 1.15;
    }
    parts.push(limb(pts, [0.0105, 0.0105, 0.0095, 0.008], { steps: 6, around: 7 }));
  }
  const curl = one ? 0.9 : bent;
  const out = 0.55 + spread * 0.45 - curl * 0.4;
  parts.push(
    limb(
      [
        [mirror * 0.018, 0.02, 0.004],
        [mirror * (0.03 + 0.016 * out), 0.045, 0.012],
        [mirror * (0.034 + 0.036 * out), 0.078, 0.016 + curl * 0.02],
      ],
      [0.015, 0.0125, 0.009],
      { steps: 6, around: 7 },
    ),
  );
  return join(parts).scale(size, size, size);
};

export const headPoint = (h: Body["head"], x: number, y: number, z: number, out = 0) => {
  const low = Math.max(0, -y);
  const narrow = 1 - h.jaw * low ** 1.6;
  const s = 1 + out;
  return new Vector3(x * h.w * narrow * s, y * h.h * s, z * h.d * (1 - h.jaw * 0.4 * low) * s);
};
const headSheet = (h: Body["head"], out: (a: number, y: number) => number, detail = 56) =>
  sheet(
    (u, w) => {
      const a = (u - 0.5) * TAU;
      const b = Math.max(0.002, Math.min(0.998, w)) * Math.PI;
      const y = -Math.cos(b);
      return headPoint(h, Math.sin(a) * Math.sin(b), y, Math.cos(a) * Math.sin(b), out(a, y));
    },
    detail,
    detail,
    true,
  );

const makeHead = (h: Body["head"]) => {
  const g = headSheet(h, () => 0);
  // The face picture is projected from the front. The back only gets skin.
  const p = g.getAttribute("position");
  const uv = g.getAttribute("uv");
  for (let i = 0; i < p.count; i++) {
    const back = p.getZ(i) < 0;
    uv.setXY(
      i,
      back ? 0.01 : 0.5 + (p.getX(i) / h.w) * (480 / 1024),
      back ? 0.01 : 0.5 + (p.getY(i) / h.h) * (480 / 1024),
    );
  }
  return g;
};

const HAIRLINE: Record<HairStyle, (a: number) => number> = {
  bun: (a) => 0.74 - 0.5 * smooth(0, 0.95, a) - 0.45 * smooth(1.15, 1.9, a) - 0.45 * smooth(1.9, 2.6, a),
  short: (a) =>
    0.62 + 0.05 * Math.cos(a * 9) - 0.5 * smooth(0.75, 1.15, a) - 0.12 * smooth(1.2, 1.5, a) - 0.55 * smooth(1.75, 2.4, a),
  curly: (a) => 0.52 - 0.35 * smooth(0.8, 1.3, a) - 0.65 * smooth(1.6, 2.3, a),
  long: (a) => 0.66 - 0.42 * smooth(0.1, 0.9, a) - 0.6 * smooth(1.1, 1.7, a) - 0.4 * smooth(1.7, 2.2, a),
  tails: (a) => 0.5 + 0.03 * Math.cos(a * 12) - 0.3 * smooth(0.7, 1.1, a) - 0.4 * smooth(1.15, 1.8, a) - 0.4 * smooth(1.9, 2.5, a),
  // Only around the back of the head
  bald: (a) => 1.2 - 0.95 * smooth(1.25, 1.5, a) - 0.75 * smooth(1.6, 2.3, a),
};
const makeHair = (style: HairStyle, h: Body["head"]) => {
  const line = HAIRLINE[style];
  const thick = { bun: 0.085, short: 0.08, curly: 0.05, long: 0.1, tails: 0.085, bald: 0.07 }[style];
  const parts = [
    headSheet(
      h,
      (a, y) => {
        const crown = style === "bald" ? smooth(0.3, 0.42, y) : 0;
        return -0.12 + (0.12 + thick) * smooth(-0.02, 0.09, y - line(Math.abs(a))) * (1 - crown);
      },
      72,
    ),
  ];
  if (style === "bun") parts.push(blob([0.085, 0.08, 0.07], [0, -0.02, -h.d - 0.035]));
  if (style === "long")
    parts.push(
      limb([[0, 0.03, -h.d * 0.8], [0, -0.16, -h.d * 1.02], [0, -0.42, -h.d * 0.98]], [h.w * 0.8, h.w * 0.86, h.w * 0.7, 0.03], {
        flat: 0.4,
      }),
    );
  if (style === "tails")
    for (const s of [-1, 1])
      parts.push(
        blob([0.035, 0.035, 0.035], [s * h.w * 1.05, 0.02, -0.05], 12),
        limb([[s * h.w * 1.08, 0.02, -0.05], [s * h.w * 1.5, -0.03, -0.05], [s * h.w * 1.5, -0.2, -0.03]], [0.03, 0.05, 0.045, 0.012], {
          steps: 14,
          around: 12,
          side: [0, 0, 1],
        }),
      );
  if (style === "curly") {
    const n = 150;
    for (let i = 0; i < n; i++) {
      const y = 1 - ((i + 0.5) / n) * 1.5;
      const a = i * 2.39996 + random(`curl${i}`) * 0.3;
      const turn = Math.abs(((a + Math.PI) % TAU) - Math.PI);
      if (y < line(turn) + 0.05) continue;
      const r = Math.sqrt(1 - y * y);
      const p = headPoint(h, Math.sin(a) * r, y, Math.cos(a) * r, 0.1);
      const s = 0.034 + random(`size${i}`) * 0.012;
      parts.push(blob([s, s, s], [p.x, p.y, p.z], 10));
    }
  }
  return join(parts);
};

type Neck = (a: number) => number;
const neckline = (rings: Ring[], deep: number, wide: number): Neck => {
  const top = rings[rings.length - 3][0];
  return (a) => top + 0.012 - deep * Math.exp(-((a / wide) ** 2)) - deep * 0.35 * smooth(2, 3.1, Math.abs(a));
};
const around = (n: number, turn: number) => new Array(n + 1).fill(0).map((_, i) => ((i / n) * 2 - 1) * turn);

/** One entry for each kind of top. A new kind is a new entry. `k` is the size of the body. */
const TOPS: Record<
  TopKind,
  (r: Ring[], k: number) => { cloth: BufferGeometry; trim?: BufferGeometry }
> = {
  blouse: (r, k) => ({ cloth: wrap(r, 0.2 * k, neckline(r, 0.085, 0.75), (_, w) => 0.007 + 0.004 * (1 - w)) }),
  shirt: (r, k) => {
    const neck = neckline(r, 0.05, 0.4);
    const flap = (s: number) =>
      sheet(
        (u, w) => {
          const a = s * (0.06 + u * 2.4);
          const y = neck(a) + 0.018 - w * (0.03 + 0.035 * Math.exp(-(((a * s - 0.3) / 0.3) ** 2)));
          return onBody(r, a, y, 0.013 + w * 0.012);
        },
        24,
        4,
      );
    return {
      cloth: wrap(r, -0.1 * k, neck, (_, w) => 0.012 + 0.052 * (1 - w) ** 1.5),
      trim: join([flap(-1), flap(1)]),
    };
  },
  tee: (r) => {
    const neck = neckline(r, 0.018, 0.7);
    return {
      cloth: wrap(r, r[0][0], neck, (_, w) => 0.01 + 0.03 * (1 - w) ** 2),
      trim: limb(around(16, Math.PI).map((a) => onBody(r, a, neck(a) + 0.002, 0.009)), [0.009], {
        steps: 48,
        around: 7,
        ends: "open",
      }),
    };
  },
  none: () => ({ cloth: join([]) }),
};
const SLEEVES: Record<TopKind, { wide: number; to: number } | null> = {
  blouse: { wide: 1.13, to: 0.4 },
  shirt: { wide: 1.32, to: 0.5 },
  tee: { wide: 1.32, to: 0.5 },
  none: null,
};

/** The parts that never change their shape: made once for each person */
export const buildStill = (person: Person) => {
  const b = bodyOf(person);
  const { rings: r, head } = b;
  const k = b.shoulder[1] / 0.4;
  const { cloth, trim } = TOPS[person.top.kind](r, k);
  const gold: BufferGeometry[] = [];
  if (person.jewels) {
    const neck = neckline(r, 0.085, 0.75);
    gold.push(
      limb(around(12, 1.35).map((a) => onBody(r, a, neck(0.9) + 0.02 - 0.085 * k * Math.cos((a / 1.35) * (Math.PI / 2)), 0.006)), [0.006], {
        steps: 32,
        around: 7,
      }),
      ...[-1, 1].map((s) => blob([0.013, 0.019, 0.013], [s * (head.w + 0.006), head.y - head.h * 0.32, -0.005], 12)),
      // Heavier chains, one below the other
      ...Array.from({ length: person.chains ?? 0 }, (_, i) => {
        const deep = 0.12 + i * 0.045;
        return limb(around(14, 1.3).map((a) => onBody(r, a, neck(0.9) + 0.02 - deep * k * Math.cos((a / 1.3) * (Math.PI / 2)), 0.02 + i * 0.003)), [i % 2 ? 0.013 : 0.009], { steps: 36, around: 8 });
      }),
    );
  }
  let drape: BufferGeometry | null = null;
  let hanging: BufferGeometry | null = null;
  if (person.bottom.kind === "sari") {
    // From the right hip, across the chest, over the left shoulder
    drape = sheet(
      (u, w) => {
        const a = -1.75 + 2.87 * u - (w - 0.5) * 0.55 * u;
        const y = Math.min(0.452 - Math.abs(w - 0.62) * 0.05, 0.06 + 0.36 * u ** 1.15 + (w - 0.5) * 2 * (0.135 - 0.09 * u));
        return onBody(r, a, y * k, 0.019 + Math.sin(w * 15) * 0.0035);
      },
      48,
      18,
    );
    // The end that hangs behind the shoulder
    hanging = sheet(
      (u, w) => {
        const y = 0.445 - w * 0.75;
        const p = onBody(r, 1 + u * 1.25, Math.max(0.1, y) * k, 0.024 + 0.05 * w + Math.sin(u * 14) * 0.005);
        p.y = y * k;
        p.z -= 0.03 * w;
        return p;
      },
      24,
      18,
    );
  }
  let towel: BufferGeometry | null = null;
  if (person.towel) {
    // Over the left shoulder, to the front and to the back
    const x = b.shoulder[0] * 0.62;
    const y = b.shoulder[1];
    const z = onBody(r, 0.5, y * 0.75).z;
    towel = limb(
      [[x + 0.02, y - 0.3, z + 0.05], [x + 0.01, y - 0.06, z + 0.025], [x - 0.01, y + 0.068, -0.005], [x, y - 0.06, -z - 0.02], [x, y - 0.2, -z - 0.04]],
      [0.066],
      { flat: 0.17, steps: 30, around: 14 },
    );
  }
  let glasses: BufferGeometry | null = null;
  if (person.glasses) {
    const eyeX = (person.face.eyeX ?? 0.36) * head.w;
    const eyeY = (person.face.eyeY ?? 0.02) * head.h;
    const z = head.d * 0.985;
    glasses = join([
      ...(person.shades ? [-1, 1].map((s) => blob([0.053, 0.05, 0.007], [s * eyeX, eyeY, z - eyeX * 0.22 + 0.014], 20)) : []),
      ...[-1, 1].map((s) =>
        limb(
          around(24, Math.PI).map((a) => {
            const x = s * eyeX + Math.cos(a) * 0.052;
            return [x, eyeY + Math.sin(a) * 0.052, z - Math.abs(x) * 0.22] as V3;
          }),
          [0.0052],
          { steps: 48, around: 7, side: [0, 0, 1] },
        ),
      ),
      limb([[-0.017, eyeY, z], [0, eyeY + 0.008, z + 0.002], [0.017, eyeY, z]], [0.005], { steps: 6, around: 7 }),
      ...[-1, 1].map((s) =>
        limb(
          [[s * (eyeX + 0.052), eyeY + 0.008, z - 0.026], [s * (head.w + 0.006), eyeY + 0.008, z - 0.075], [s * (head.w + 0.008), eyeY, 0]],
          [0.0045],
          { steps: 12, around: 7, side: [0, 1, 0] },
        ),
      ),
    ]);
  }
  const hair = makeHair(person.hair, head);
  return {
    skin: wrap(r, r[0][0], () => r[r.length - 1][0], () => 0),
    head: makeHead(head),
    // Only drawn in the painted finish: it gives a turned head a profile
    nose: join([
      blob([0.021, 0.02, 0.024], headPoint(head, 0, -0.2, 0.985).toArray() as V3, 16),
      blob([0.013, 0.04, 0.014], headPoint(head, 0, -0.06, 0.985).toArray() as V3, 14),
    ]),
    ears: join([-1, 1].map((s) => blob([0.017, 0.036, 0.026], [s * head.w * 0.99, -head.h * 0.06, -0.012], 14))),
    hair,
    cloth: person.top.kind === "none" ? null : cloth,
    trim: trim ?? null,
    drape,
    hanging,
    towel,
    gold: gold.length ? join(gold) : null,
    glasses,
  };
};

const foot = (s: number) =>
  join([
    limb([[0, 0.012, 0], [0, -0.005, 0.03], [0, -0.028, 0.09], [0, -0.036, 0.135]], [0.034, 0.038, 0.042, 0.044], { flat: 0.62, steps: 10, around: 14 }),
    blob([0.032, 0.034, 0.036], [0, -0.025, -0.012], 12),
    ...[0, 1, 2, 3, 4].map((i) =>
      blob([i ? 0.0095 : 0.0135, 0.011, i ? 0.016 : 0.02], [-s * (0.031 - i * 0.0162), -0.044, 0.176 - i * i * 0.0022 - i * 0.002], 8),
    ),
  ]);
const chappal = (s: number) =>
  join([
    limb([[0, -0.057, -0.05], [0, -0.057, 0.06], [0, -0.057, 0.185]], [0.036, 0.04, 0.05, 0.046], { flat: 0.16, steps: 10, around: 14 }),
    ...[-1, 1].map((q) =>
      limb([[q * 0.046, -0.05, 0.075], [q * 0.036, -0.012, 0.1], [-s * 0.014, -0.026, 0.15]], [0.0075], { steps: 8, around: 6 }),
    ),
  ]);
/** Closed shoes that cover the whole foot */
const sneaker = () =>
  join([
    limb([[0, 0.02, -0.005], [0, 0.004, 0.035], [0, -0.022, 0.1], [0, -0.03, 0.16]], [0.05, 0.053, 0.055, 0.05], { flat: 0.8, steps: 12, around: 18 }),
    blob([0.046, 0.05, 0.05], [0, -0.012, -0.018], 16),
    blob([0.045, 0.045, 0.045], [0, 0.03, -0.005], 16),
  ]);
/** White sole, toe cap and laces */
const soles = () =>
  join([
    limb([[0, -0.052, -0.055], [0, -0.052, 0.06], [0, -0.052, 0.195]], [0.047, 0.053, 0.06, 0.054], { flat: 0.24, steps: 10, around: 16 }),
    ...[0, 1, 2].map((i) => limb([[-0.03, 0.018 - i * 0.009, 0.062 + i * 0.024], [0, 0.033 - i * 0.009, 0.068 + i * 0.024], [0.03, 0.018 - i * 0.009, 0.062 + i * 0.024]], [0.006], { steps: 6, around: 6 })),
  ]);

const UP = new Vector3(0, 1, 0);
/** Hands and feet keep their shape for many frames, so each is made once and copied */
const kept = new Map<string, BufferGeometry>();
const copyOf = (key: string, make: () => BufferGeometry) => {
  let g = kept.get(key);
  if (!g) {
    g = make();
    if (kept.size < 200) kept.set(key, g);
  }
  return g.clone();
};

type Ball = { x: number; y: number; z: number; r: number };
/**
 * A skirt of any kind, from the hip down. Each row of the cloth goes around the hip shape and around
 * whatever part of the legs is at that height, so legs cannot poke through in any pose.
 */
const skirt = (
  rings: Ring[],
  legs: Ball[],
  hipY: number,
  {
    long,
    out,
    from = -Math.PI,
    to = Math.PI,
    slope = 0,
    pleats = 0,
    flare = 0,
    rows = 26,
    sides = 96,
  }: {
    long: number;
    /** Distance from the skin */
    out: number;
    from?: number;
    to?: number;
    /** The lower edge falls by this much from one side to the other */
    slope?: number;
    /** Folds in front, as in a sari */
    pleats?: number;
    flare?: number;
    rows?: number;
    sides?: number;
  },
) => {
  const low = rings[0];
  // Somebody who sits has a lap: the cloth goes flat over the thighs before it hangs down
  const lap = Math.max(0, ...legs.filter((l) => l.z > 0.2).map((l) => l.y + l.r + 0.012 - hipY));
  const grid: Vector3[][] = [];
  for (let j = 0; j <= rows; j++) {
    const w = j / rows;
    const row: Vector3[] = [];
    for (let i = 0; i <= sides; i++) {
      const u = i / sides;
      const a = from + (to - from) * u;
      const dx = Math.sin(a);
      const dz = Math.cos(a);
      const depth = (long + slope * u) * w;
      const y = hipY - depth;
      const hip = onBody(rings, a, Math.max(low[0], -depth), out);
      const spread = 1 + flare * w;
      // Support points: the furthest point of each round shape in this direction
      const rx = (low[1] + out) * spread;
      const rz = (low[2] + out) * spread;
      const n = Math.hypot(rx * dx, rz * dz);
      let best = n + low[3] * dz;
      const points = [{ x: (rx * rx * dx) / n, z: low[3] + (rz * rz * dz) / n, h: best }];
      for (const s of legs) {
        const dy = Math.abs(s.y - y);
        if (dy >= s.r) continue;
        const r = Math.sqrt(s.r * s.r - dy * dy) + out;
        const h = s.x * dx + s.z * dz + r;
        points.push({ x: s.x + dx * r, z: s.z + dz * r, h });
        best = Math.max(best, h);
      }
      let sum = 0;
      let x = 0;
      let z = 0;
      for (const q of points) {
        if (best - q.h > 0.05) continue;
        const k = Math.exp((q.h - best) / 0.006);
        sum += k;
        x += q.x * k;
        z += q.z * k;
      }
      const p = new Vector3(x / sum, y, z / sum);
      const k = smooth(0, lap ? 0.004 : 0.05, depth);
      p.x = hip.x * (1 - k) + p.x * k;
      p.z = hip.z * (1 - k) + p.z * k;
      // Below a knee the cloth hangs down and falls back slowly
      const over = grid[j - 1]?.[i];
      if (over) {
        const miss = over.x * dx + over.z * dz - (p.x * dx + p.z * dz) - (0.28 * long) / rows;
        if (miss > 0) {
          p.x += dx * miss;
          p.z += dz * miss;
        }
      }
      p.y += lap * (1 - w) * smooth(0.02, 0.14, Math.hypot(p.x - hip.x, p.z - hip.z));
      row.push(p);
    }
    grid.push(row);
  }
  // Even steps along the cloth, so that its picture is not stretched where it hangs between the legs
  const even = grid.map((row) => {
    const far = [0];
    for (let i = 1; i <= sides; i++) far.push(far[i - 1] + row[i].distanceTo(row[i - 1]));
    let i = 1;
    return row.map((_, k) => {
      const goal = (far[sides] * k) / sides;
      while (i < sides && far[i] < goal) i++;
      const step = far[i] - far[i - 1];
      return row[i - 1].clone().lerp(row[i], step > 0 ? Math.min(1, (goal - far[i - 1]) / step) : 1);
    });
  });
  // From the bottom up, so that the outside and the picture are the right way round
  return sheet(
    (u, w) => {
      const p = even[rows - Math.round(w * rows)][Math.round(u * sides)].clone();
      const a = from + (to - from) * u;
      const down = 1 - w;
      const front = Math.exp(-(((a - 0.1) / 0.62) ** 2));
      const fold =
        pleats * ((1 + Math.sin(a * 17)) * 0.012 * front * smooth(0.05, 0.5, down) + (1 + Math.sin(a * 6 + 1)) * 0.007 * down);
      p.x += Math.sin(a) * fold;
      p.z += Math.cos(a) * (fold + pleats * 0.02 * down);
      if (pleats && w < 0.001) p.y += 0.02;
      return p;
    },
    sides,
    rows,
    to - from > 6.2,
  );
};

type Legs = { pts: Vector3[]; balls: Ball[] }[];
type Bottom = {
  /** The leg is drawn from here down, because the cloth hides the rest */
  shows: number;
  build: (b: Body, legs: Legs, hipY: number) => { cloth: BufferGeometry; over?: BufferGeometry };
};
/** A short skirt on somebody who sits: its cloth lies along the thighs, so less of it hangs down */
const hangs = (long: number, b: Body, legs: Legs, hipY: number) => {
  const drop = Math.max(...legs.map(({ pts }) => hipY - 0.02 - pts[1].y));
  return Math.max(0.13, long - Math.max(0, b.leg[0] - drop));
};
const all = (legs: Legs) => legs.flatMap((l) => l.balls);
const pelvis = (b: Body, hipY: number) =>
  sheet(
    (u, w) => {
      const p = onBody(b.rings, (u - 0.5) * TAU, b.rings[0][0] - 0.01 + w * (0.03 - b.rings[0][0]), 0.007);
      p.y += hipY;
      return p;
    },
    36,
    8,
    true,
  );
/** One entry for each kind of lower cloth. A new kind is a new entry. */
const BOTTOMS: Record<BottomKind, Bottom> = {
  sari: {
    shows: 0.8,
    build: (b, legs, y) => ({ cloth: skirt(b.rings, all(legs), y, { long: y - 0.045, out: 0.014, pleats: 1, flare: 0.1 }) }),
  },
  mundu: {
    shows: 0.8,
    build: (b, legs, y) => ({
      cloth: skirt(b.rings, all(legs), y, { long: y - 0.07, out: 0.014 }),
      over: skirt(b.rings, all(legs), y, { long: y - 0.13, out: 0.036, from: -0.5, to: 2, sides: 40 }),
    }),
  },
  foldedMundu: {
    shows: 0.5,
    build: (b, legs, y) => ({
      cloth: skirt(b.rings, all(legs), y, { long: hangs(b.leg[0] * 1.14, b, legs, y), out: 0.014 }),
      over: skirt(b.rings, all(legs), y, {
        long: hangs(b.leg[0] * 0.7, b, legs, y) - 0.03,
        out: 0.028,
        from: -1.5,
        to: 1.75,
        slope: Math.min(0.09, hangs(b.leg[0] * 0.7, b, legs, y) - 0.1),
        sides: 56,
      }),
    }),
  },
  skirt: {
    shows: 0.25,
    build: (b, legs, y) => ({ cloth: skirt(b.rings, all(legs), y, { long: hangs(b.leg[0] * 0.98, b, legs, y), out: 0.016, flare: 0.45, pleats: 0.6 }) }),
  },
  shorts: {
    shows: 0.3,
    build: (b, legs, y) => ({
      cloth: join([
        pelvis(b, y),
        ...legs.map(({ pts }) => limb(pts, [b.legR[0] * 1.12, b.legR[0] * 1.2, b.legR[0] * 1.22], { to: 0.47, steps: 16, around: 16 })),
      ]),
    }),
  },
  trousers: {
    shows: 0.9,
    build: (b, legs, y) => ({
      cloth: join([
        pelvis(b, y),
        ...legs.map(({ pts }) =>
          limb(pts, [b.legR[0] * 1.12, b.legR[0] * 1.08, b.legR[0] * 0.9, b.legR[0] * 0.82, b.legR[0] * 0.8], { to: 0.96, steps: 26, around: 16, ends: "open" }),
        ),
      ]),
    }),
  },
};

/** The parts that follow the pose: made again for each new pose */
export const buildMoving = (person: Person, pose: ToonPose) => {
  const b = bodyOf(person);
  const { head } = b;
  const [nod, look, tilt] = pose.head ?? [0, 0, 0];
  const headTurn = new Euler(nod, look, tilt, "YXZ");
  const sleeve = SLEEVES[person.top.kind];
  const arms = ([-1, 1] as const).map((s) => {
    const arm = s === 1 ? pose.arms.left : pose.arms.right;
    const a = v([s * b.shoulder[0], b.shoulder[1], b.shoulder[2]]);
    const goal = v(arm.to);
    // Hands on the face follow the head
    if (arm.onHead) goal.applyEuler(headTurn).add(new Vector3(0, head.y, 0.008));
    const { joint, end } = reach(a, goal, b.arm[0], b.arm[1], v(arm.elbow ?? [s * 0.5, -0.3, -1]));
    const { curl = 0.35, spread = 0, one = false } = arm;
    const root = a.clone().add(new Vector3(-s * 0.045, 0.004, 0));
    const pts = [root, a, a.clone().lerp(joint, 0.55), joint, joint.clone().lerp(end, 0.5), end];
    const y = arm.fingers ? v(arm.fingers).normalize() : end.clone().sub(joint).normalize();
    const z = v(arm.palm ?? [-s, 0, 0]);
    z.addScaledVector(y, -z.dot(y));
    if (z.lengthSq() < 0.0001) z.set(0, 0, 1).addScaledVector(y, -y.z);
    z.normalize();
    const x = y.clone().cross(z);
    return {
      /** Place and direction of the hand, for something it holds */
      grip: new Matrix4().makeBasis(x, y, z).setPosition(end),
      skin: join([
        // Under a sleeve the arm begins below the shoulder, or its round end pokes through the shirt
        limb(pts, b.armR, { steps: 26, around: 14, from: sleeve ? 0.13 : 0 }),
        aim(copyOf(`hand ${b.hand} ${curl} ${spread} ${s} ${one}`, () => hand(b.hand, curl, spread, -s, one)), x, y, z, end),
      ]),
      sleeve: sleeve
        ? join([
            limb(pts, [b.armR[0] * 1.06, b.armR[0] * sleeve.wide, b.armR[1] * sleeve.wide, b.armR[1] * (sleeve.wide + 0.12)], {
              to: sleeve.to,
              ends: "open",
              steps: 16,
              around: 16,
            }),
            // Closes the shoulder
            blob([b.armR[0] * 1.05, b.armR[0] * 1.05, b.armR[0] * 1.05], [root.x, root.y, root.z], 16),
          ])
        : null,
      bangles: person.jewels
        ? join([0.86, 0.9].map((t) => limb(pts, [b.armR[5] * 1.36], { from: t, to: t + 0.022, steps: 3, around: 12 })))
        : null,
    };
  });

  // The hip sinks as far as needed for both feet to reach their places
  const ankle = 0.062 * b.foot;
  const feet = (["right", "left"] as const).map((name, i) => {
    const s = i ? 1 : -1;
    const f = pose.feet?.[name] ?? { x: b.legX + 0.02, z: i ? 0 : 0.03 };
    return { s, x: s * f.x, y: ankle + (f.lift ?? 0), z: f.z, lift: f.lift ?? 0, pitch: f.pitch ?? 0 };
  });
  const long = (b.leg[0] + b.leg[1]) * 0.995;
  let hipY = b.hip + (pose.bob ?? 0);
  if (!pose.jump)
    for (const f of feet)
      hipY = Math.min(hipY, 0.02 + f.y + Math.sqrt(Math.max(0.01, long * long - (f.x - f.s * b.legX) ** 2 - f.z * f.z)));
  const { shows, build } = BOTTOMS[person.bottom.kind];
  const legs = feet.map((f) => {
    const a = v([f.s * b.legX, hipY - 0.02, 0]);
    const goal = v([f.x, f.y, f.z]);
    const { joint, end } = reach(a, goal, b.leg[0], b.leg[1], v([f.s * 0.15, 0, 1]));
    const pts = [a, joint, end];
    const curve = new CatmullRomCurve3(pts, false, "centripetal");
    const balls = new Array(19).fill(0).map((_, i) => {
      const p = curve.getPoint(i / 18);
      return { x: p.x, y: p.y, z: p.z, r: radiusAt(b.legR, i / 18) };
    });
    const k = b.foot;
    // A lifted foot pushes the cloth too
    const lifted = smooth(0, 0.02, f.lift);
    if (lifted > 0)
      for (const [y, z, size] of [
        [-0.035, -0.04, 0.06],
        [-0.03, 0.04, 0.066],
        [-0.035, 0.1, 0.072],
        [-0.045, 0.16, 0.07],
      ]) {
        const p = new Vector3(0, y * k, z * k).applyEuler(new Euler(f.pitch, 0, 0)).applyAxisAngle(UP, f.s * 0.3).add(end);
        balls.push({ x: p.x, y: p.y, z: p.z, r: size * 1.12 * k * lifted });
      }
    const place = (g: BufferGeometry) => g.scale(k, k, k).rotateX(f.pitch).rotateY(f.s * 0.3).translate(end.x, end.y, end.z);
    const shown = [0, 0.25, 0.5, 0.75, 1].map((t) => radiusAt(b.legR, shows + (1 - shows) * t));
    return {
      pts,
      balls,
      skin: join([limb(pts, shown, { from: shows, steps: 16, around: 14 }), place(copyOf(`foot ${f.s}`, () => foot(f.s)))]),
      shoe: person.sneakers ? place(copyOf("sneaker", sneaker)) : place(copyOf(`chappal ${f.s}`, () => chappal(f.s))),
      sole: person.sneakers ? place(copyOf("soles", soles)) : null,
    };
  });
  return { arms, legs, ...build(b, legs, hipY), hipY };
};
