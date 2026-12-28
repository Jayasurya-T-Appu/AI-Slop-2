import {
  BoxGeometry,
  BufferAttribute,
  type BufferGeometry,
  Color,
  CylinderGeometry,
  Euler,
  ExtrudeGeometry,
  Matrix4,
  Quaternion,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useContext, useMemo } from "react";
import { FrostContext, type Vec3 } from "./Block";
import { type Wear, worn, wornKey } from "./wear";

/**
 * Big sets are made of thousands of pieces. Each piece is a colored shape, and `merge` joins them
 * into one, so a whole building is drawn in one go.
 */
const part = (
  geometry: BufferGeometry,
  color: string,
  position: Vec3,
  rotation: Vec3 = [0, 0, 0],
) => {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  g.applyMatrix4(
    new Matrix4().compose(
      new Vector3(...position),
      new Quaternion().setFromEuler(new Euler(...rotation)),
      new Vector3(1, 1, 1),
    ),
  );
  for (const name of Object.keys(g.attributes))
    if (name !== "position" && name !== "normal") g.deleteAttribute(name);
  g.clearGroups();
  const { r, g: green, b } = new Color(color);
  const count = g.getAttribute("position").count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) colors.set([r, green, b], i * 3);
  g.setAttribute("color", new BufferAttribute(colors, 3));
  return g;
};

export type Parts = BufferGeometry[];

/** `round` 0 gives a plain box: use it for far or tiny pieces */
export const box = (size: Vec3, color: string, position: Vec3, rotation?: Vec3, round = 0.12) =>
  part(
    round
      ? new RoundedBoxGeometry(...size, 2, Math.min(round, Math.min(...size) * 0.45))
      : new BoxGeometry(...size),
    color,
    position,
    rotation,
  );

export const tube = (
  [top, bottom, length]: Vec3,
  color: string,
  position: Vec3,
  rotation?: Vec3,
  sides = 20,
) => part(new CylinderGeometry(top, bottom, length, sides), color, position, rotation);

export const ball = (radius: number, color: string, position: Vec3, half = false) =>
  part(
    new SphereGeometry(radius, 28, 16, 0, Math.PI * 2, 0, half ? Math.PI / 2 : Math.PI),
    color,
    position,
  );

/** Half a ring, standing up like a rainbow */
export const bow = (
  radius: number,
  thick: number,
  color: string,
  position: Vec3,
  rotation?: Vec3,
) => part(new TorusGeometry(radius, thick, 8, 40, Math.PI), color, position, rotation);

/** A flat piece with a round top, such as an arched window. `position` is the middle of its foot. */
export const arch = (
  [width, height, depth]: Vec3,
  color: string,
  position: Vec3,
  rotation?: Vec3,
) => {
  const r = width / 2;
  const shape = new Shape();
  shape.moveTo(-r, 0);
  shape.lineTo(r, 0);
  shape.lineTo(r, height - r);
  shape.absarc(0, height - r, r, 0, Math.PI, false);
  shape.lineTo(-r, 0);
  return part(
    new ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: false,
      curveSegments: 16,
    }),
    color,
    position,
    rotation,
  );
};

/** A thick piece with any outline and round edges. The outline is at z = 0 to both sides. */
export const slab = (outline: Shape, depth: number, round: number, color: string) => {
  const inner = Math.max(0.01, depth - round * 2);
  const g = new ExtrudeGeometry(outline, {
    depth: inner,
    bevelThickness: round,
    bevelSize: round,
    bevelOffset: -round,
    bevelSegments: 7,
    curveSegments: 14,
  });
  g.translate(0, 0, -inner / 2);
  g.deleteAttribute("uv");
  g.deleteAttribute("normal");
  const smooth = mergeVertices(g, 0.001);
  smooth.computeVertexNormals();
  return part(smooth, color, [0, 0, 0]);
};

/**
 * A lock of hair: wide at the root, pointed at the tip. It hangs down from `position`;
 * `bend` moves the tip sideways and forward.
 */
export const lock = (
  [width, length, depth]: Vec3,
  color: string,
  position: Vec3,
  rotation?: Vec3,
  [bx, bz]: [number, number] = [0, 0],
) => {
  const g = new BoxGeometry(width, length, depth, 2, 8, 2);
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    // Rounding can make this a hair below 0, and a power of that is not a number
    const u = Math.min(1, Math.max(0, 0.5 - p.getY(i) / length));
    const thin = Math.max(0.04, (1 - u ** 2.2) * (0.82 + 0.36 * Math.sin(u * Math.PI)));
    // Rounder in the middle than at the edges
    const round = 1 - 0.35 * (Math.abs(p.getX(i)) / (width / 2)) ** 2;
    p.setXYZ(i, p.getX(i) * thin + bx * u * u, -u * length, p.getZ(i) * thin * round + bz * u * u);
  }
  g.deleteAttribute("uv");
  g.deleteAttribute("normal");
  const smooth = mergeVertices(g, 0.001);
  smooth.computeVertexNormals();
  return part(smooth, color, position, rotation);
};

export const merge = (parts: Parts) => {
  const g = mergeGeometries(parts);
  if (!g) throw new Error("These pieces cannot be joined");
  return g;
};

export const Solid = ({
  geometry,
  roughness = 0.8,
  shadow = true,
  wear,
}: {
  geometry: BufferGeometry;
  roughness?: number;
  shadow?: boolean;
  /** Stains, grain and cracks. Pass a constant object. */
  wear?: Wear;
}) => {
  const frost = useContext(FrostContext);
  const shader = useMemo(
    () => (wear ? { onBeforeCompile: worn(wear), customProgramCacheKey: wornKey(wear) } : {}),
    [wear],
  );
  return (
    <mesh geometry={geometry} castShadow={shadow} receiveShadow>
      <meshStandardMaterial
        vertexColors
        color={frost ? "#d4ebff" : "#ffffff"}
        emissive={frost ? "#5fb0ff" : "#000000"}
        emissiveIntensity={frost ? 0.42 : 0}
        roughness={frost ? 0.3 : roughness}
        {...shader}
      />
    </mesh>
  );
};

/** Lamps and lit windows: they shine and need no light */
export const Shining = ({
  geometry,
  power = 1,
}: {
  geometry: BufferGeometry;
  /** Below 1 the lamps are dimmed */
  power?: number;
}) => (
  <mesh geometry={geometry}>
    <meshBasicMaterial vertexColors color={[power, power, power]} />
  </mesh>
);
