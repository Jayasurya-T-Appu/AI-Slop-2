import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  Matrix4,
  RepeatWrapping,
  SRGBColorSpace,
  Vector3,
} from "three";

/** Color of every drawn line, also of the lines painted in pictures */
export const INK = "#1d1413";

export type V3 = [number, number, number];
export const v = (p: V3 | Vector3) => (Array.isArray(p) ? new Vector3(...p) : p.clone());

/** A bent sheet: `at(u, w)` gives the point for u and w from 0 to 1. `closed` joins u = 0 and 1. */
export const sheet = (
  at: (u: number, w: number) => Vector3,
  nu: number,
  nw: number,
  closed = false,
) => {
  const pos = new Float32Array((nu + 1) * (nw + 1) * 3);
  const uv = new Float32Array((nu + 1) * (nw + 1) * 2);
  const index: number[] = [];
  const id = (i: number, j: number) => j * (nu + 1) + i;
  for (let j = 0; j <= nw; j++)
    for (let i = 0; i <= nu; i++) {
      at(i / nu, j / nw).toArray(pos, id(i, j) * 3);
      uv.set([i / nu, j / nw], id(i, j) * 2);
      if (i < nu && j < nw)
        index.push(id(i, j), id(i + 1, j), id(i, j + 1), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1));
    }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(pos, 3));
  g.setAttribute("uv", new BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  if (closed) {
    const n = g.getAttribute("normal");
    const a = new Vector3();
    const b = new Vector3();
    for (let j = 0; j <= nw; j++) {
      a.fromBufferAttribute(n, id(0, j)).add(b.fromBufferAttribute(n, id(nu, j))).normalize();
      n.setXYZ(id(0, j), a.x, a.y, a.z);
      n.setXYZ(id(nu, j), a.x, a.y, a.z);
    }
  }
  return g;
};

/** The thickness at `t` from 0 to 1, from a list that is spread evenly */
export const radiusAt = (list: number[], t: number) => {
  const x = Math.min(1, Math.max(0, t)) * (list.length - 1);
  const i = Math.min(list.length - 2, Math.floor(x));
  const f = x - i;
  const s = f * f * (3 - 2 * f);
  return list.length === 1 ? list[0] : list[i] * (1 - s) + list[i + 1] * s;
};

/** A smooth tube through points: arms, legs, fingers, trunks. */
export const limb = (
  points: (V3 | Vector3)[],
  radii: number[],
  {
    flat = 1,
    side = [1, 0, 0.01],
    ends = "round",
    steps = 26,
    around = 20,
    from = 0,
    to = 1,
  }: {
    /** Thickness across `side`: below 1 is a flat band */
    flat?: number;
    /** Direction of the wide side */
    side?: V3 | Vector3;
    ends?: "round" | "open";
    steps?: number;
    around?: number;
    /** Use only this part of the curve, for example for a sleeve */
    from?: number;
    to?: number;
  } = {},
) => {
  const curve = new CatmullRomCurve3(points.map(v), false, "centripetal");
  const rings: { p: Vector3; a: Vector3; b: Vector3; r: number }[] = [];
  const wide = v(side);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const s = from + (to - from) * t;
    const p = curve.getPoint(s);
    const along = curve.getTangent(s).normalize();
    wide.addScaledVector(along, -wide.dot(along)).normalize();
    const b = along.clone().cross(wide).normalize();
    const r = radiusAt(radii, t);
    const ring = (move: number, size: number) =>
      rings.push({ p: p.clone().addScaledVector(along, move * r), a: wide.clone(), b, r: r * size });
    const cap = [0.02, 0.5, 0.8, 0.95];
    if (i === 0 && ends === "round") for (const c of cap) ring(-Math.sqrt(1 - c * c), c);
    ring(0, 1);
    if (i === steps && ends === "round")
      for (const c of [...cap].reverse()) ring(Math.sqrt(1 - c * c), c);
  }
  const n = rings.length - 1;
  return sheet(
    (u, w) => {
      const { p, a, b, r } = rings[Math.round(w * n)];
      const q = u * Math.PI * 2;
      return p
        .clone()
        .addScaledVector(a, Math.cos(q) * r)
        .addScaledVector(b, Math.sin(q) * r * flat);
    },
    around,
    n,
    true,
  );
};

/** A squashed ball */
export const blob = (r: V3, p: V3 = [0, 0, 0], detail = 24) =>
  sheet(
    (u, w) => {
      const a = u * Math.PI * 2;
      const b = Math.max(0.0001, Math.min(0.9999, w)) * Math.PI;
      return new Vector3(
        p[0] + Math.sin(a) * Math.sin(b) * r[0],
        p[1] - Math.cos(b) * r[1],
        p[2] + Math.cos(a) * Math.sin(b) * r[2],
      );
    },
    detail,
    Math.round(detail * 0.7),
    true,
  );

/** Joins shapes into one. With `colors`, one color for each shape. */
export const join = (parts: BufferGeometry[], colors?: string[]) => {
  const total = parts.reduce((n, g) => n + g.getAttribute("position").count, 0);
  const pos = new Float32Array(total * 3);
  const nor = new Float32Array(total * 3);
  const uv = new Float32Array(total * 2);
  const col = new Float32Array(total * 3);
  const index: number[] = [];
  let at = 0;
  parts.forEach((g, k) => {
    const n = g.getAttribute("position").count;
    pos.set(g.getAttribute("position").array, at * 3);
    nor.set(g.getAttribute("normal").array, at * 3);
    if (g.getAttribute("uv")) uv.set(g.getAttribute("uv").array, at * 2);
    const c = new Color(colors?.[k] ?? "#ffffff");
    for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], (at + i) * 3);
    const list = g.index ? g.index.array : new Array(n).fill(0).map((_, i) => i);
    for (let i = 0; i < list.length; i++) index.push(list[i] + at);
    at += n;
    g.dispose();
  });
  const out = new BufferGeometry();
  out.setAttribute("position", new BufferAttribute(pos, 3));
  out.setAttribute("normal", new BufferAttribute(nor, 3));
  out.setAttribute("uv", new BufferAttribute(uv, 2));
  if (colors) out.setAttribute("color", new BufferAttribute(col, 3));
  out.setIndex(index);
  return out;
};

/** Moves a shape so that its own x, y and z point along the given directions */
export const aim = (g: BufferGeometry, x: Vector3, y: Vector3, z: Vector3, p: Vector3) =>
  g.applyMatrix4(new Matrix4().makeBasis(x, y, z).setPosition(p));

/** Paints a picture. The painter works in units from 0 to `w` and 0 to `h`. */
export const paint = (
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
  repeat: [number, number] = [1, 1],
) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d");
  if (!c) throw new Error("No canvas");
  c.lineCap = "round";
  c.lineJoin = "round";
  draw(c);
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 16;
  return t;
};

/** Two bones that reach from `a` to `b`. The joint bends toward `pole`. */
export const reach = (a: Vector3, b: Vector3, l1: number, l2: number, pole: Vector3) => {
  const line = b.clone().sub(a);
  const d = Math.min(line.length(), (l1 + l2) * 0.998);
  line.normalize();
  const end = a.clone().addScaledVector(line, d);
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const out = pole.clone().addScaledVector(line, -pole.dot(line)).normalize();
  const joint = a
    .clone()
    .addScaledVector(line, x)
    .addScaledVector(out, Math.sqrt(Math.max(0, l1 * l1 - x * x)));
  return { joint, end };
};
