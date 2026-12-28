import { useMemo } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import {
  type BufferGeometry,
  Color,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  Vector3,
} from "three";
import type { Vec3 } from "./Block";
import { merge, type Parts } from "./solid";

/** Festival lights: strings of tiny lamps, and big shapes of cloth that shine from inside. */

export type Lamp = [at: Vec3, color: string];

const range = (n: number) => new Array(n).fill(0).map((_, i) => i);

/** Lamps along a line. `sag` lets it hang down in the middle. */
export const lampLine = (a: Vec3, b: Vec3, count: number, color: string, sag = 0): Lamp[] =>
  range(count).map((i) => {
    const k = count > 1 ? i / (count - 1) : 0;
    const at = a.map((v, n) => v + (b[n] - v) * k) as Vec3;
    at[1] -= sag * 4 * k * (1 - k);
    return [at, color];
  });

/** Lamps scattered over the outside of a shape, like a wire figure wrapped in lights */
export const lampSkin = (parts: Parts, count: number, colors: string[], seed: string): Lamp[] => {
  const p = merge(parts).getAttribute("position");
  const [a, b, c] = [new Vector3(), new Vector3(), new Vector3()];
  const sums: number[] = [];
  let total = 0;
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i);
    b.fromBufferAttribute(p, i + 1).sub(a);
    c.fromBufferAttribute(p, i + 2).sub(a);
    total += b.cross(c).length();
    sums.push(total);
  }
  return range(count).map((n) => {
    const goal = random(`${seed}-f${n}`) * total;
    let [low, high] = [0, sums.length - 1];
    while (low < high) {
      const mid = (low + high) >> 1;
      if (sums[mid] < goal) low = mid + 1;
      else high = mid;
    }
    let [u, v] = [random(`${seed}-u${n}`), random(`${seed}-v${n}`)];
    if (u + v > 1) [u, v] = [1 - u, 1 - v];
    a.fromBufferAttribute(p, low * 3);
    b.fromBufferAttribute(p, low * 3 + 1).sub(a);
    c.fromBufferAttribute(p, low * 3 + 2).sub(a);
    a.addScaledVector(b, u).addScaledVector(c, v);
    return [[a.x, a.y, a.z], colors[n % colors.length]];
  });
};

/** Draws lamps. Every third of them twinkles at its own time. */
export const Lamps = ({
  lamps,
  size = 0.09,
  power = 1.5,
}: {
  lamps: Lamp[];
  size?: number;
  power?: number;
}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const groups = useMemo(
    () =>
      range(3).map((g) => {
        const mine = lamps.filter((_, i) => i % 3 === g);
        const mesh = new InstancedMesh(
          new IcosahedronGeometry(size, 1),
          new MeshBasicMaterial({ toneMapped: false }),
          Math.max(1, mine.length),
        );
        const place = new Matrix4();
        mine.forEach(([at, color], i) => {
          mesh.setMatrixAt(i, place.makeTranslation(...at));
          mesh.setColorAt(i, new Color(color));
        });
        mesh.count = mine.length;
        mesh.frustumCulled = false;
        return mesh;
      }),
    [lamps, size],
  );
  groups.forEach((mesh, g) => {
    const glow = power * (0.8 + 0.3 * Math.sin(t * 2.6 + g * 2.1));
    (mesh.material as MeshBasicMaterial).color.setScalar(glow);
  });
  return (
    <>
      {groups.map((mesh, g) => (
        <primitive key={g} object={mesh} />
      ))}
    </>
  );
};

/** Colored cloth with a lamp inside, such as the sea animals of the festival */
export const Lantern = ({ geometry, glow = 0.6 }: { geometry: BufferGeometry; glow?: number }) => {
  const shader = useMemo(
    () => ({
      onBeforeCompile: (s: { fragmentShader: string }) => {
        s.fragmentShader = s.fragmentShader.replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          // The middle looks brighter than the edge, as with a lamp inside
          totalEmissiveRadiance += vColor.rgb * ${glow.toFixed(3)} * (0.45 + 0.75 * abs(dot(normalize(vNormal), normalize(vViewPosition))));`,
        );
      },
      customProgramCacheKey: () => `lantern-${glow}`,
    }),
    [glow],
  );
  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial key={glow} vertexColors roughness={0.7} {...shader} />
    </mesh>
  );
};
