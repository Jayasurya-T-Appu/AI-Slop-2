import { useMemo } from "react";
import { random } from "remotion";
import { Shape, ShapeGeometry } from "three";
import { blob, type V3 } from "./shapes";
import { Toon } from "./ToonStage";

/** One wave as flat scenery, like in an old theater. It is longer than the picture, so it can slide. */
const waveShape = (seed: number, thick?: number) => {
  const top = (x: number) => Math.sin(x * 2.1 + seed) * 0.07 + Math.sin(x * 4.7 + seed * 2.3) * 0.028;
  const s = new Shape();
  const xs = Array.from({ length: 161 }, (_, i) => -8 + i * 0.1);
  s.moveTo(xs[0], top(xs[0]));
  xs.forEach((x) => s.lineTo(x, top(x)));
  if (thick) [...xs].reverse().forEach((x) => s.lineTo(x, top(x) - thick * (0.55 + 0.45 * Math.sin(x * 3.3 + seed))));
  else s.lineTo(8, -5).lineTo(-8, -5);
  return new ShapeGeometry(s);
};
const ROWS: { z: number; y: number; color: string }[] = [
  { z: -1.25, y: 0.16, color: "#2f9db4" },
  { z: 1.05, y: 0, color: "#2389a6" },
  { z: 1.6, y: -0.24, color: "#1b7594" },
  { z: 2.1, y: -0.5, color: "#156381" },
];
/** Water in front of things that swim at the origin, its surface at height 0 */
export const Waves = ({ t }: { t: number }) => {
  const g = useMemo(() => ROWS.map((_, i) => ({ water: waveShape(i * 1.9), foam: waveShape(i * 1.9, 0.045) })), []);
  return (
    <>
      {ROWS.map(({ z, y, color }, i) => (
        <group key={i} position={[Math.sin(t * 0.9 + i * 1.4) * 0.28, y + Math.sin(t * 1.7 + i) * 0.035, z]}>
          {/* With lines, so that the lines of what is under water stay hidden */}
          <Toon geometry={g[i].water} color={color} shadow={false} />
          <mesh geometry={g[i].foam} position={[0, 0.004, 0.01]}>
            <meshBasicMaterial color="#e9fbff" />
          </mesh>
        </group>
      ))}
    </>
  );
};

/** Water flies up from the origin and falls back. `s` is in seconds since the hit. */
export const Splash = ({ s }: { s: number }) => {
  const drop = useMemo(() => blob([0.1, 0.13, 0.1], [0, 0, 0], 14), []);
  if (s < 0 || s > 1.5) return null;
  return (
    <>
      {Array.from({ length: 70 }, (_, i) => {
        const r = (k: string) => random(`splash${k}${i}`);
        const a = r("a") * Math.PI * 2;
        const out = 0.5 + r("o") * 1.9;
        const y = (3.4 + r("u") * 3.6) * s - 4.9 * s * s;
        if (y < -0.4) return null;
        const at: V3 = [Math.cos(a) * out * (0.75 + s), y, 0.7 + Math.sin(a) * 0.5];
        const size = (0.22 + r("s") ** 2 * 0.75) * Math.max(0.15, 1 - s * 0.55);
        return (
          <group key={i} position={at} scale={[size, size * 1.25, size]}>
            <Toon geometry={drop} color={i % 3 ? "#5cc3dc" : "#d8f6fb"} lineColor="#3a9fb8" shadow={false} />
          </group>
        );
      })}
    </>
  );
};
