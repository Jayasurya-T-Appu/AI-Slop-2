import { useMemo } from "react";
import { random } from "remotion";
import { BackSide, CircleGeometry, Color, Float32BufferAttribute, SphereGeometry, Vector3 } from "three";
import { ball, box, merge, tube } from "../components/solid";
import { blob, join, paint, sheet, type V3 } from "./shapes";
import { range } from "./ToonLane";
import { Dome, Hole, sinkOf, Tower } from "./ToonTower";
import { Toon } from "./ToonStage";

/**
 * Where the house goes when somebody says "no money" (story 30). It stands as in the yard of `ToonTower`: its front wall at
 * z -3.4, its veranda 0.34 high at z -2.2, people around the origin.
 */
export type UnderSpot =
  /** Cut through the ground. `long` is how many meters deep the house is: from about 45 on it is hot. */
  | "soil"
  /** The hall of Mahabali, with a flower carpet and lamps */
  | "pathalam"
  /** A street with skyscrapers. `long` 1 is a house that stands there, 0 and less is one that is still in the ground. */
  | "america";
const BACK = -3.4;

const WALL = -6.7;
const BAND = 3.4;
const COOL = ["#b5673c", "#9a5232", "#7f4430", "#a86a48", "#6e3d33", "#8a5a48"];
const HOT = ["#a83a26", "#d2502a", "#f07a2c", "#c2402a", "#ffa036", "#e2622c"];
const Soil = ({ t, deep }: { t: number; deep: number }) => {
  const g = useMemo(
    () => ({
      // The lower edge of a band is a wave, the next band lies in front of it
      band: sheet((u, w) => new Vector3((u - 0.5) * 44, -w * (BAND + 1.2) + (w < 0.5 ? Math.sin(u * 40) * 0.22 + Math.sin(u * 17) * 0.2 : 0), 0), 90, 2),
      stones: range(4).map((k) => join(range(7).map((i) => {
        const r = 0.16 + random(`st${k}${i}`) * 0.3;
        return blob([r * 1.3, r, 0.16], [(random(`sx${k}${i}`) - 0.5) * 17, -0.5 - random(`sy${k}${i}`) * 2.2, 0], 12);
      }))),
      bone: merge([box([0.9, 0.13, 0.1], "#fff3d6", [0, 0, 0], undefined, 0.04), ...[-1, 1].flatMap((s) => [ball(0.13, "#fff3d6", [s * 0.46, 0.09, 0]), ball(0.13, "#fff3d6", [s * 0.46, -0.09, 0])])]),
      skull: merge([ball(0.42, "#fff3d6", [0, 0, 0]), box([0.5, 0.28, 0.4], "#fff3d6", [0, -0.38, 0.08], undefined, 0.08), ...[-1, 1].map((s) => ball(0.12, "#3a1f1c", [s * 0.17, -0.02, 0.35])), ...range(4).map((i) => box([0.03, 0.16, 0.05], "#3a1f1c", [-0.15 + i * 0.1, -0.44, 0.28], undefined, 0))]),
      pot: merge([ball(0.36, "#c0623a", [0, 0, 0]), tube([0.24, 0.2, 0.16], "#a9512f", [0, 0.38, 0])]),
      roots: join(range(9).map((i) => blob([0.09, 1 + random(`ro${i}`) * 1.3, 0.08], [-8 + i * 2 + random(`rx${i}`), -0.8, 0.1], 10))),
      shaft: box([5.9, 60, 0.05], "#4a251f", [0, 30, 0], undefined, 0),
      well: merge([
        box([2.1, 14, 0.1], "#2f2a38", [0, -7, 0], undefined, 0),
        box([1.9, 4.6, 0.14], "#46b4ea", [0, -11.6, 0.02], undefined, 0),
        box([1.9, 0.14, 0.18], "#c9f0ff", [0, -9.3, 0.03], undefined, 0),
        ...range(28).flatMap((i) => [-1, 1].map((s) => box([0.42, 0.44, 0.3], i % 2 ? "#a9a3a8" : "#8d8790", [s * 1.12, -0.25 - i * 0.5, 0.08], undefined, 0.06))),
      ]),
    }),
    [],
  );
  const first = Math.max(0, Math.floor((deep - 12) / BAND));
  const heat = Math.min(1, Math.max(0, (deep - 34) / 16));
  return (
    <>
      <Dome kind="day" />
      <group position={[0, deep, WALL]}>
        {range(9).map((n) => {
          const i = first + n;
          const color = `#${new Color(COOL[i % 6]).lerp(new Color(HOT[i % 6]), heat).getHexString()}`;
          const extra = i % 4;
          // The well is on the right side, down to band 4
          const x = (i % 2 && i > 5 ? 1 : -1) * (3.7 + random(`ex${i}`) * 0.8);
          return (
            <group key={i} position={[0, -i * BAND, n * 0.012]}>
              <Toon geometry={g.band} color={color} shadow={false} />
              <group position={[0, 0, 0.12]}>
                <Toon geometry={g.stones[i % 4]} color={heat > 0.5 ? "#ffd05a" : "#d9b08c"} shadow={false} />
              </group>
              {i > 0 && heat < 0.5 ? (
                <group position={[x, -1.7, 0.3]} rotation={[0, 0, random(`er${i}`) - 0.5]}>
                  <Toon geometry={extra === 1 ? g.skull : extra === 3 ? g.pot : g.bone} vertexColors lineColor="#ffffff" shadow={false} />
                </group>
              ) : null}
            </group>
          );
        })}
        <group position={[0, 0, 0.16]}>
          <Toon geometry={g.roots} color="#6b3a22" shadow={false} />
        </group>
        <group position={[3.55, 0, 0.3]}>
          <Toon geometry={g.well} vertexColors lineColor="#ffffff" shadow={false} />
        </group>
      </group>
      {/* The way the house came */}
      <group position={[0, 2.6, WALL + 0.26]}>
        <Toon geometry={g.shaft} color={heat > 0.5 ? "#7a2018" : "#4a251f"} shadow={false} />
      </group>
      <group position={[Math.sin(t * 31) * 0.035, Math.sin(t * 43) * 0.03, BACK]} rotation={[0, 0, Math.sin(t * 5) * 0.025]}>
        <Tower floors={1} />
      </group>
    </>
  );
};

/** Flowers in rings, as in Onam */
const paintFlowers = () =>
  paint(1024, 1024, (c) => {
    const ring = (r: number, color: string, petals = 0, second = color) => {
      c.fillStyle = color;
      c.beginPath();
      c.arc(512, 512, r, 0, 7);
      c.fill();
      for (let i = 0; i < petals; i++) {
        const a = (i / petals) * Math.PI * 2;
        c.fillStyle = second;
        c.beginPath();
        c.ellipse(512 + Math.cos(a) * r * 0.82, 512 + Math.sin(a) * r * 0.82, r * 0.17, r * 0.1, a, 0, 7);
        c.fill();
      }
    };
    c.fillStyle = "#7a3f86";
    c.fillRect(0, 0, 1024, 1024);
    ring(500, "#2f9a4a");
    ring(470, "#ffb01f", 28, "#ff7a1a");
    ring(375, "#ffffff", 24, "#ffd9ea");
    ring(300, "#d8324a", 20, "#ff7a90");
    ring(210, "#ffd23c", 14, "#ff9a1f");
    ring(120, "#7a2f9a", 8, "#c98ae8");
    ring(45, "#ffffff");
  });
const Pathalam = ({ t }: { t: number }) => {
  const flowers = useMemo(paintFlowers, []);
  const g = useMemo(() => {
    const sky = new SphereGeometry(40, 32, 24);
    const p = sky.getAttribute("position");
    const [low, mid, top] = ["#ffb45a", "#b8488c", "#46205e"].map((c) => new Color(c));
    const colors: number[] = [];
    for (let i = 0; i < p.count; i++) {
      const y = Math.max(0, p.getY(i) / 40);
      const c = y < 0.16 ? low.clone().lerp(mid, y / 0.16) : mid.clone().lerp(top, Math.min(1, (y - 0.16) / 0.4));
      colors.push(c.r, c.g, c.b);
    }
    sky.setAttribute("color", new Float32BufferAttribute(colors, 3));
    const [gold, deep] = ["#ffcf3f", "#e59a1c"];
    return {
      sky,
      floor: sheet((u, w) => new Vector3((u - 0.5) * 70, 0, 30 - w * 60), 2, 2),
      disc: new CircleGeometry(1.5, 48).rotateX(-Math.PI / 2),
      pillar: merge([
        tube([0.3, 0.34, 5.6], "#c4405a", [0, 2.8, 0]),
        ...range(5).map((i) => tube([0.37, 0.37, 0.16], gold, [0, 0.9 + i * 1.05, 0])),
        box([1, 0.36, 1], gold, [0, 0.18, 0], undefined, 0.05),
        box([0.9, 0.2, 0.9], deep, [0, 0.44, 0], undefined, 0.04),
        tube([0.75, 0.36, 0.5], gold, [0, 5.6, 0]),
        box([1.5, 0.3, 1.1], deep, [0, 5.98, 0], undefined, 0.05),
      ]),
      teeth: join(range(40).map((i) => {
        const r = 0.4 + random(`te${i}`) * 0.6;
        return blob([r, 1.6 + random(`tl${i}`) * 2, r], [(random(`tx${i}`) - 0.5) * 30, 9.6 + random(`ty${i}`) * 1.5, -9 - random(`tz${i}`) * 9], 12);
      })),
      rocks: join(range(26).map((i) => {
        const r = 1.2 + random(`rk${i}`) * 1.8;
        return blob([r * 1.2, r, r], [-22 + i * 1.75, 0, -14 - random(`rz${i}`) * 4], 14);
      })),
      throne: merge([
        box([1.5, 0.5, 1.1], deep, [0, 0.25, 0], undefined, 0.05),
        box([1.15, 0.2, 0.85], "#c4212f", [0, 0.58, 0.04], undefined, 0.08),
        box([1.35, 1.7, 0.2], gold, [0, 1.35, -0.48], undefined, 0.08),
        box([1, 1.2, 0.1], "#c4212f", [0, 1.35, -0.36], undefined, 0.05),
        ...[-0.66, 0.66].flatMap((x) => [box([0.18, 0.5, 0.95], gold, [x, 0.8, 0], undefined, 0.05), ball(0.15, gold, [x, 1.08, 0.45]), ball(0.17, gold, [x, 2.28, -0.48])]),
        ball(0.24, "#e02f3a", [0, 2.28, -0.46]),
      ]),
      lamp: merge([
        tube([0.24, 0.3, 0.08], deep, [0, 0.04, 0]),
        tube([0.035, 0.05, 1.1], gold, [0, 0.6, 0]),
        ...[0.35, 0.62, 0.9].map((y) => ball(0.07, gold, [0, y, 0])),
        tube([0.26, 0.12, 0.08], gold, [0, 1.16, 0]),
        tube([0.02, 0.05, 0.28], gold, [0, 1.34, 0]),
      ]),
    };
  }, []);
  return (
    <>
      <mesh geometry={g.sky}>
        <meshBasicMaterial vertexColors side={BackSide} depthWrite={false} />
      </mesh>
      <Toon geometry={g.floor} color="#a04a78" shadow={false} />
      <Toon geometry={g.rocks} color="#7a3270" shadow={false} />
      <Toon geometry={g.teeth} color="#5e2868" shadow={false} />
      <group position={[0, 0.012, 1.75]}>
        <Toon geometry={g.disc} map={flowers} lineColor="#ffffff" shadow={false} />
      </group>
      {([[-3.9, -4.6], [3.9, -4.6], [-5.2, -8.5], [5.2, -8.5], [-2.2, -10.5], [2.2, -10.5]] as const).map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Toon geometry={g.pillar} vertexColors lineColor="#ffffff" />
        </group>
      ))}
      <group position={[3.15, 0, -1.7]} rotation={[0, -0.75, 0]}>
        <Toon geometry={g.throne} vertexColors lineColor="#ffffff" />
      </group>
      {([[-1.95, -0.7], [1.75, -0.75]] as const).map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Toon geometry={g.lamp} vertexColors lineColor="#ffffff" />
          {range(5).map((k) => {
            const a = (k / 5) * Math.PI * 2;
            const at: V3 = [Math.sin(a) * 0.21, 1.27 + Math.sin(t * 13 + k + i) * 0.008, Math.cos(a) * 0.21];
            return (
              <mesh key={k} position={at} scale={[0.028, 0.075 + Math.sin(t * 11 + k * 2) * 0.01, 0.028]}>
                <sphereGeometry args={[1, 12, 10]} />
                <meshBasicMaterial color="#fff2a0" />
              </mesh>
            );
          })}
        </group>
      ))}
      <group position={[0, 0, BACK]} rotation={[0, 0, -0.035]}>
        <Tower floors={1} />
      </group>
    </>
  );
};

const GLASS = ["#5b7fb8", "#c7664a", "#7a6fb0", "#4fa0a8", "#d09a58", "#5f6f8f"];
/** A tower full of windows. The picture is painted once and used for all. */
const paintWindows = (wall: string) =>
  paint(256, 512, (c) => {
    c.fillStyle = wall;
    c.fillRect(0, 0, 256, 512);
    for (let y = 0; y < 12; y++)
      for (let x = 0; x < 5; x++) {
        c.fillStyle = random(`w${wall}${x}-${y}`) < 0.3 ? "#fff0a8" : "#d6f0ff";
        c.fillRect(14 + x * 48, 12 + y * 42, 34, 26);
      }
  });
const America = ({ long }: { long: number }) => {
  const maps = useMemo(() => GLASS.map(paintWindows), []);
  const g = useMemo(
    () => ({
      ground: sheet((u, w) => new Vector3((u - 0.5) * 200, 0, 40 - w * 160), 2, 2),
      road: sheet((u, w) => new Vector3((u - 0.5) * 9, 0.01, 40 - w * 140), 2, 2),
      lines: merge(range(22).map((i) => box([0.16, 0.02, 1.4], "#ffd23c", [0, 0.02, 8 - i * 2.8], undefined, 0))),
      walks: merge([-1, 1].map((s) => box([2.6, 0.16, 110], "#d9d4cc", [s * 5.8, 0.08, -20], undefined, 0))),
      block: box([1, 1, 1], "#ffffff", [0, 0.5, 0], undefined, 0),
      taxi: merge([
        box([1.7, 0.62, 3.7], "#ffc21f", [0, 0.62, 0], undefined, 0.14),
        box([1.5, 0.6, 1.9], "#ffc21f", [0, 1.15, -0.15], undefined, 0.16),
        box([1.3, 0.42, 1.94], "#8fd4f5", [0, 1.17, -0.15], undefined, 0.05),
        box([1.54, 0.42, 1.4], "#8fd4f5", [0, 1.17, -0.15], undefined, 0.05),
        box([0.6, 0.2, 0.26], "#fff8dc", [0, 1.55, -0.15], undefined, 0.04),
        ...range(9).map((i) => box([0.19, 0.1, 0.02], i % 2 ? "#1d1b20" : "#fffbe8", [-0.76 + i * 0.19, 0.72, 1.86], undefined, 0)),
        ...[-0.6, 0.6].map((x) => ball(0.14, "#fff8c8", [x, 0.62, 1.8])),
        box([1.74, 0.16, 0.2], "#4a4a55", [0, 0.36, 1.8], undefined, 0.04),
        ...[-0.8, 0.8].flatMap((x) => [-1.2, 1.2].map((z) => tube([0.34, 0.34, 0.24], "#1d1b20", [x, 0.34, z], [0, 0, Math.PI / 2]))),
      ]),
      // The statue in the harbor
      statue: merge([
        box([3, 3.4, 3], "#cdbb98", [0, 1.7, 0], undefined, 0.1),
        tube([0.62, 1.25, 4.6], "#7cc7a8", [0, 5.6, 0]),
        ball(0.6, "#7cc7a8", [0, 8.4, 0]),
        ...range(7).map((i) => box([0.12, 0.8, 0.12], "#8fd6b8", [Math.sin((i - 3) * 0.42) * 0.85, 8.75 + Math.cos((i - 3) * 0.42) * 0.55, 0], [0, 0, -(i - 3) * 0.42], 0)),
        tube([0.2, 0.26, 2.6], "#7cc7a8", [0.95, 8.5, 0], [0, 0, -0.28]),
        tube([0.42, 0.18, 0.5], "#8fd6b8", [1.35, 9.95, 0]),
        ball(0.42, "#ffb01f", [1.35, 10.5, 0]),
        box([0.9, 1.2, 0.3], "#8fd6b8", [-0.75, 6.7, 0.7], [0, 0, 0.2], 0.05),
      ]),
    }),
    [],
  );
  const blocks: [number, number, number, number][] = [
    [-9.6, -4, 5, 15], [-9.8, -10.5, 5, 21], [-9.4, -17, 5, 17], [-9.8, -24, 5.4, 26], [-10, -32, 6, 20],
    [9.6, -4, 5, 18], [9.8, -10.5, 5, 14], [9.4, -17, 5, 24], [9.8, -24, 5.4, 18], [10, -32, 6, 27],
  ];
  return (
    <>
      <Dome kind="day" />
      <Toon geometry={g.ground} color="#a9b4a2" shadow={false} />
      <Toon geometry={g.road} color="#77757f" shadow={false} />
      <Toon geometry={g.lines} vertexColors lineColor="#ffffff" shadow={false} />
      <Toon geometry={g.walks} vertexColors lineColor="#ffffff" shadow={false} />
      {blocks.map(([x, z, w, h], i) => (
        <group key={i} position={[x, 0, z]} scale={[w, h, 6]}>
          <Toon geometry={g.block} map={maps[(i * 5 + 1) % 6]} lineColor={GLASS[(i * 5 + 1) % 6]} shadow={false} />
        </group>
      ))}
      <group position={[-2.6, -0.2, -40]} scale={1.65}>
        <Toon geometry={g.statue} vertexColors lineColor="#ffffff" shadow={false} />
      </group>
      <group position={[3.5, 0, -1.4]} rotation={[0, -0.35, 0]}>
        <Toon geometry={g.taxi} vertexColors lineColor="#ffffff" />
      </group>
      <Hole color="#8d8b95" />
      <group position={[0, sinkOf(long), BACK]}>
        <Tower floors={1} />
      </group>
    </>
  );
};

export const ToonUnder = ({ t, spot = "soil", long = 1 }: { t: number; spot?: UnderSpot; long?: number }) =>
  spot === "pathalam" ? <Pathalam t={t} /> : spot === "america" ? <America long={long} /> : <Soil t={t} deep={long} />;
