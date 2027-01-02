import { type ReactNode, useMemo } from "react";
import { random } from "remotion";
import { type BufferGeometry, PlaneGeometry, Vector3 } from "three";
import { ball, box, merge, tube } from "../components/solid";
import { Cat, type CatMood } from "./Cat";
import { Dog, type DogMood } from "./Dog";
import { Tiger, type TigerMood } from "./Tiger";
import { Hen } from "./Hen";
import { HeldHorn } from "./Horn";
import { Splash, Waves } from "./Sea";
import { Rooster, type RoosterMood } from "./Rooster";
import { Frog, Puff, Well, type WellColor, WELLS } from "./Well";
import { blob, join, limb, paint, sheet, type V3 } from "./shapes";
import { Globe } from "./Globe";
import { Toon } from "./ToonStage";

/** Things of the cartoon stories. Lengths are in meters. */
const Made = ({ make }: { make: () => BufferGeometry }) => {
  const g = useMemo(make, [make]);
  return <Toon geometry={g} vertexColors lineColor="#ffffff" />;
};

/** A small plane that comes toward the camera. The pilot sits in it: an actor with `seat` at the same place, 0.31 m higher. */
const plane = () =>
  merge([
    tube([0.43, 0.3, 1.5], "#e5382f", [0, 0.76, 0], [Math.PI / 2, 0, 0], 28),
    tube([0.45, 0.45, 0.14], "#ffd23c", [0, 0.76, 0.72], [Math.PI / 2, 0, 0], 28),
    ball(0.16, "#f4f0e6", [0, 0.76, 0.79]),
    box([2.5, 0.08, 0.5], "#ffd23c", [0, 0.66, 0.2], undefined, 0.03),
    ...[-1, 1].map((s) => box([0.3, 0.085, 0.51], "#e5382f", [s * 1.0, 0.66, 0.2], undefined, 0.03)),
    box([0.9, 0.06, 0.3], "#ffd23c", [0, 0.86, -1.2], undefined, 0.02),
    box([0.07, 0.6, 0.34], "#e5382f", [0, 1.15, -1.2], undefined, 0.02),
    tube([0.16, 0.3, 0.7], "#e5382f", [0, 0.8, -1.05], [Math.PI / 2, 0, 0], 20),
    ...[-1, 1].flatMap((s) => [
      tube([0.025, 0.025, 0.36], "#6b5a4a", [s * 0.27, 0.27, 0.35], [0, 0, s * 0.3], 10),
      tube([0.14, 0.14, 0.09], "#2b2724", [s * 0.34, 0.14, 0.35], [0, 0, Math.PI / 2], 20),
      tube([0.06, 0.06, 0.1], "#f4f0e6", [s * 0.34, 0.14, 0.35], [0, 0, Math.PI / 2], 14),
    ]),
  ]);
const propeller = () => merge([box([1.05, 0.11, 0.03], "#7a4a26", [0, 0, 0], undefined, 0.01), ball(0.07, "#e5382f", [0, 0, 0.03])]);
/** A thick branch that comes from the left. Somebody with `seat` sits on it 0.4 m lower. */
const branch = () =>
  merge([
    tube([0.07, 0.15, 2.6], "#7b5334", [-0.45, 0, 0], [0, 0, -Math.PI / 2 - 0.05], 16),
    tube([0.02, 0.05, 0.6], "#7b5334", [0.55, 0.2, -0.02], [0, 0, -0.7], 10),
    ...Array.from({ length: 16 }, (_, i) => ball(0.07 + random(`b${i}`) * 0.05, ["#4f7f35", "#6b9a3f", "#3b6a2e"][i % 3], [0.72 + random(`bx${i}`) * 0.42, 0.02 + random(`by${i}`) * 0.5, -0.1 + random(`bz${i}`) * 0.14])),
  ]);
/** Many pointed leaves around a dark hole */
const LEAF_GREENS = ["#3f7a35", "#2f6130", "#568f3e", "#27502a"];
const darkBush = () =>
  merge([
    ...[[0, 0.5, 0, 0.42], [-0.36, 0.34, 0, 0.3], [0.36, 0.34, 0, 0.3], [0, 0.86, -0.05, 0.32]].map(([x, y, z, r]) => ball(r, "#1d3d1f", [x, y, z])),
    ball(0.3, "#0d1a0c", [0, 0.78, 0.22]),
    ...Array.from({ length: 190 }, (_, i) => {
      // Three rings of leaves that point away from the hole, the outer ones behind
      const ring = i % 3;
      const a = (i / 190) * Math.PI * 2 * 7 + random(`leaf${i}`) * 0.4;
      const far = 0.33 + ring * 0.13 + random(`far${i}`) * 0.1;
      const [x, y] = [Math.sin(a) * far * 1.15, 0.72 + Math.cos(a) * far * (Math.cos(a) < 0 ? 1.15 : 0.95)];
      return tube([0.004, 0.055, 0.24], LEAF_GREENS[Math.floor(random(`green${i}`) * 4)], [x, Math.max(0.06, y), 0.42 - ring * 0.13], [0.35, 0, -a + (random(`lean${i}`) - 0.5) * 0.9]);
    }),
  ]);

/** Painted words. "|" begins a new line, `height` is the height of one line. With `back` it is a board. */
export const Label = ({ text, position, height, color, back }: { text: string; position: V3; height: number; color: string; back?: string }) => {
  const { map, wide, lines } = useMemo(() => {
    const rows = text.split("|");
    const font = "900 150px 'Nirmala UI', 'Segoe UI', sans-serif";
    const measure = document.createElement("canvas").getContext("2d");
    if (!measure) throw new Error("No canvas");
    measure.font = font;
    const w = Math.ceil(Math.max(...rows.map((r) => measure.measureText(r).width)) + 110);
    const h = rows.length * 230;
    const picture = paint(w, h, (c) => {
      if (back) {
        c.fillStyle = back;
        c.fillRect(0, 0, w, h);
      }
      c.font = font;
      c.textAlign = "center";
      c.textBaseline = "middle";
      rows.forEach((row, i) => {
        if (!back) {
          c.strokeStyle = color === "#ffffff" ? "#1d1413" : "#ffffff";
          c.lineWidth = 26;
          c.strokeText(row, w / 2, (i + 0.5) * 230);
        }
        c.fillStyle = color;
        c.fillText(row, w / 2, (i + 0.5) * 230);
      });
    });
    return { map: picture, wide: w / 230, lines: rows.length };
  }, [text, color, back]);
  const frame = useMemo(() => box([wide * height + 0.08, lines * height + 0.08, 0.04], "#ffffff", [0, 0, -0.03], undefined, 0), [wide, lines, height]);
  return (
    <group position={position}>
      {back ? <Toon geometry={frame} color="#7a4526" /> : null}
      <mesh>
        <planeGeometry args={[wide * height, lines * height]} />
        <meshBasicMaterial map={map} transparent={!back} />
      </mesh>
    </group>
  );
};

const phone = () => merge([box([0.075, 0.15, 0.012], "#23262e", [0, 0.02, 0]), box([0.064, 0.13, 0.002], "#8fd4f5", [0, 0.02, 0.008], undefined, 0)]);
const tea = () =>
  merge([tube([0.034, 0.027, 0.1], "#c98246", [0, 0, 0]), tube([0.036, 0.034, 0.022], "#f4e3c8", [0, 0.055, 0]), tube([0.029, 0.03, 0.012], "#e9f3f6", [0, -0.052, 0])]);
const money = () =>
  merge([0, 1, 2].map((i) => box([0.15, 0.07, 0.003], i % 2 ? "#e8a0c0" : "#9fc6a0", [0, 0.02 + i * 0.012, i * 0.004], [0, 0, i * 0.16 - 0.16], 0)));
const coin = () => merge([tube([0.055, 0.055, 0.014], "#ffd23c", [0, 0.07, 0], [Math.PI / 2, 0, 0]), tube([0.038, 0.038, 0.02], "#f0a91e", [0, 0.07, 0], [Math.PI / 2, 0, 0])]);
/** A Kerala spade (manvetti): the blade at the end of the handle points forward */
const spade = () => merge([tube([0.018, 0.02, 0.84], "#9a6a3a", [0, -0.24, 0]), box([0.05, 0.07, 0.07], "#5b6068", [0, -0.66, 0.01], undefined, 0.01), box([0.22, 0.02, 0.27], "#8d949d", [0, -0.68, 0.14], [0.25, 0, 0], 0.006)]);
/** A rope, 4 m long, from its middle */
const rope = () => merge([tube([0.022, 0.022, 4], "#c9a263", [0, 0, 0]), ...Array.from({ length: 50 }, (_, i) => tube([0.025, 0.025, 0.018], "#a67f45", [0, -1.96 + i * 0.08, 0], [0, 0, 0.5], 10))]);
/** A paper kite that hangs from the hand by its stick, with a broken corner and a tail of bows */
const brokenKite = () =>
  merge([
    box([0.34, 0.34, 0.008], "#e8483c", [0, -0.2, 0], [0, 0, Math.PI / 4], 0),
    box([0.17, 0.17, 0.012], "#ffd23c", [0, -0.08, 0], [0, 0, Math.PI / 4], 0),
    box([0.15, 0.1, 0.012], "#3f8fd6", [0.15, -0.27, 0.015], [0.5, 0.5, 0.5], 0),
    box([0.014, 0.5, 0.014], "#9a6a3a", [0, -0.2, 0.01], undefined, 0),
    box([0.008, 0.26, 0.006], "#6a4a2a", [0, -0.56, 0], undefined, 0),
    ...[0, 1, 2].map((i) => box([0.09, 0.035, 0.008], i % 2 ? "#ffd23c" : "#3f8fd6", [(i % 2 ? 1 : -1) * 0.025, -0.5 - i * 0.07, 0], [0, 0, i % 2 ? 0.5 : -0.5], 0)),
  ]);
const popcorn = () =>
  merge([
    tube([0.075, 0.055, 0.16], "#e2453a", [0, 0.02, 0]),
    ...Array.from({ length: 6 }, (_, i) => box([0.026, 0.15, 0.012], "#fff6e2", [Math.sin(i * 1.047) * 0.066, 0.02, Math.cos(i * 1.047) * 0.066], [-0.12 * Math.cos(i * 1.047), i * 1.047, 0], 0)),
    ...Array.from({ length: 11 }, (_, i) => ball(0.026, i % 3 ? "#fff6d8" : "#ffe08a", [Math.sin(i * 2.4) * 0.05 * (i ? 1 : 0), 0.11 + (i ? 0 : 0.03), Math.cos(i * 2.4) * 0.05 * (i ? 1 : 0)])),
  ]);
const parcel = () =>
  merge([box([0.34, 0.24, 0.24], "#c99058", [0, 0, 0], undefined, 0.012), box([0.05, 0.245, 0.245], "#f0dcb0", [0, 0, 0], undefined, 0)]);
const chair = () =>
  merge([
    box([0.46, 0.04, 0.44], "#d8433c", [0, 0.44, 0], undefined, 0.015),
    box([0.46, 0.44, 0.04], "#d8433c", [0, 0.72, -0.22], [-0.14, 0, 0], 0.015),
    ...[-0.13, 0, 0.13].map((x) => box([0.05, 0.3, 0.05], "#a82f2c", [x, 0.72, -0.21], [-0.14, 0, 0], 0)),
    ...[-0.2, 0.2].flatMap((x) => [-0.19, 0.19].map((z) => box([0.045, 0.44, 0.045], "#a82f2c", [x, 0.22, z], undefined, 0.01))),
  ]);
const table = () =>
  merge([
    box([1.1, 0.05, 0.6], "#a8693a", [0, 0.74, 0], undefined, 0.012),
    box([1, 0.1, 0.5], "#8a5230", [0, 0.67, 0], undefined, 0),
    ...[-0.48, 0.48].flatMap((x) => [-0.23, 0.23].map((z) => box([0.06, 0.72, 0.06], "#8a5230", [x, 0.36, z], undefined, 0.01))),
  ]);

/** Two posts for a board */
const posts = () => merge([-0.42, 0.42].map((x) => box([0.07, 1.5, 0.07], "#7a4526", [x, 0.75, -0.06], undefined, 0.01)));
const arch = () =>
  merge([
    ...[-1.6, 1.6].flatMap((x) => [
      box([0.16, 3.1, 0.16], "#f3bd34", [x, 1.55, 0], undefined, 0.02),
      ...[0.4, 1, 1.6, 2.2].map((y) => box([0.17, 0.22, 0.17], "#d8433c", [x, y, 0], undefined, 0)),
    ]),
    box([3.6, 0.12, 0.14], "#f3bd34", [0, 3.1, 0], undefined, 0.02),
    ...Array.from({ length: 13 }, (_, i) => box([0.16, 0.16, 0.02], ["#ff7d2e", "#ffd23c", "#4fa83a"][i % 3], [-1.5 + i * 0.25, 2.28 - Math.sin((i / 12) * Math.PI) * 0.12, 0.04], [0, 0, 0.78], 0)),
  ]);
const podium = () =>
  merge([
    box([0.62, 1, 0.4], "#a8693a", [0, 0.5, 0], undefined, 0.02),
    box([0.72, 0.06, 0.5], "#7a4526", [0, 1.02, 0], [0.14, 0, 0], 0.01),
    tube([0.012, 0.012, 0.3], "#3a3a42", [0.16, 1.16, 0.02]),
    tube([0.035, 0.028, 0.1], "#23262e", [0.16, 1.34, 0.02], [-0.4, 0, 0]),
  ]);
const scissors = () =>
  merge([
    ...[-1, 1].flatMap((s) => [box([0.016, 0.17, 0.008], "#cfd6de", [s * 0.016, 0.1, 0], [0, 0, s * -0.2], 0), box([0.045, 0.05, 0.014], "#d8332c", [s * 0.028, -0.01, 0], undefined, 0.01)]),
  ]);
const comb = () => merge([box([0.03, 0.2, 0.01], "#23262e", [0, 0.08, 0], undefined, 0), ...[0, 1, 2, 3, 4, 5, 6].map((i) => box([0.04, 0.012, 0.008], "#23262e", [0.03, 0.0 + i * 0.027, 0], undefined, 0))]);
/** Steel pot full of sambar */
const sambar = () =>
  merge([
    tube([0.27, 0.22, 0.24], "#d5dbe2", [0, 0.12, 0]),
    tube([0.29, 0.29, 0.025], "#eef2f6", [0, 0.24, 0]),
    tube([0.25, 0.25, 0.012], "#d9762b", [0, 0.252, 0]),
    ...[[0.1, 0.12, "#f2a23c"], [-0.13, 0.08, "#4fa83a"], [0.02, -0.14, "#d8433c"], [0.15, -0.06, "#4fa83a"]].map(([x, z, c]) => ball(0.032, c as string, [x as number, 0.255, z as number])),
  ]);
/** The bar goes to the right, across the road */
const toll = () =>
  merge([
    box([0.95, 2.2, 0.95], "#3f8fd0", [0, 1.1, 0], undefined, 0.02),
    box([0.7, 0.75, 0.97], "#26394f", [0, 1.42, 0.01], undefined, 0),
    box([0.97, 0.7, 0.66], "#26394f", [0.01, 1.42, 0], undefined, 0),
    box([1.25, 0.12, 1.25], "#d8433c", [0, 2.26, 0], undefined, 0.02),
    box([0.16, 1, 0.16], "#ffd23c", [0.62, 0.5, 0.35], undefined, 0.02),
    ...Array.from({ length: 7 }, (_, i) => box([0.29, 0.1, 0.07], i % 2 ? "#ffffff" : "#d8332c", [0.68 + i * 0.29, 0.95, 0.35], undefined, 0)),
  ]);
/** Front toward the camera */
const auto = () => {
  const black = "#2b2a33";
  const yellow = "#ffc524";
  return merge([
    box([1.25, 0.55, 1.5], black, [0, 0.62, -0.75], undefined, 0.08),
    box([1.27, 0.12, 1.52], yellow, [0, 0.8, -0.75], undefined, 0.03),
    box([0.85, 0.7, 0.5], black, [0, 0.62, 0.15], undefined, 0.14),
    box([0.87, 0.12, 0.52], yellow, [0, 0.82, 0.15], undefined, 0.03),
    box([1.3, 0.14, 2.05], yellow, [0, 1.82, -0.6], undefined, 0.06),
    box([1.22, 0.9, 0.06], black, [0, 1.35, -1.48], undefined, 0.02),
    ...[-0.58, 0.58].map((x) => box([0.06, 0.9, 0.06], black, [x, 1.35, 0.3], undefined, 0)),
    box([1.1, 0.05, 0.05], black, [0, 0.98, 0.32], undefined, 0),
    box([1, 0.4, 0.4], "#8a3b2f", [0, 0.95, -1.1], undefined, 0.05),
    tube([0.13, 0.13, 0.05], "#fff3b8", [0, 0.62, 0.41], [Math.PI / 2, 0, 0]),
    ...([[0, 0.3], [-0.52, -1], [0.52, -1]] as const).map(([x, z]) => tube([0.24, 0.24, 0.14], "#1d1b20", [x, 0.24, z], [0, 0, Math.PI / 2])),
  ]);
};
/** Fishing boat. y is the water. */
const boat = () =>
  merge([
    box([2.6, 0.36, 0.8], "#3f8fd0", [0, 0.14, 0], undefined, 0.14),
    box([2.64, 0.08, 0.84], "#ffd23c", [0, 0.33, 0], undefined, 0.03),
    box([2.2, 0.04, 0.6], "#7a4526", [0, 0.36, 0], undefined, 0),
    ...[-1, 1].map((s) => box([0.5, 0.3, 0.3], "#d8433c", [s * 1.35, 0.36, 0], [0, 0, s * 0.6], 0.06)),
  ]);
const pothole = () =>
  merge([
    tube([0.62, 0.62, 0.012], "#7d3a1e", [0, 0.012, 0], undefined, 11),
    tube([0.5, 0.5, 0.012], "#9a6a4a", [0.02, 0.018, 0], undefined, 13),
    tube([0.2, 0.2, 0.012], "#c9a184", [-0.12, 0.023, 0.05], undefined, 9),
  ]);
/** Cap of a policeman: khaki, dark band, red and gold badge */
const policeCap = () =>
  merge([
    tube([0.205, 0.165, 0.06], "#b98f4e", [0, 0.035, 0]), tube([0.15, 0.205, 0.035], "#c79c58", [0, 0.08, 0]), tube([0.168, 0.165, 0.05], "#3a2620", [0, -0.012, 0]),
    box([0.2, 0.014, 0.11], "#2a1c19", [0, -0.028, 0.185], [0.28, 0, 0], 0.006), ball(0.026, "#f3bd34", [0, 0.03, 0.178]), ball(0.014, "#d6362c", [0, 0.03, 0.2]),
  ]);
/** A clay pot that fell down: the lower half with a broken rim, and pieces around it */
const brokenPot = () => {
  const wall = (r: number) => sheet((u, w) => {
    const a = u * Math.PI * 2;
    const edge = 0.56 + 0.13 * Math.abs(((u * 7) % 1) * 2 - 1) + 0.06 * Math.sin(a * 2);
    const b = w * edge * Math.PI;
    return new Vector3(Math.sin(a) * Math.sin(b) * r, 0.17 - Math.cos(b) * r * 0.92, Math.cos(a) * Math.sin(b) * r);
  }, 84, 22, true);
  const piece = (i: number) => {
    const [x, z, turn, size] = [[-0.3, 0.12, 0.4, 0.13], [0.29, 0.14, 2.2, 0.11], [0.12, 0.33, 4, 0.09], [-0.14, 0.31, 5.2, 0.075], [0.42, -0.02, 1.1, 0.07]][i];
    return sheet((u, w) => new Vector3((u - 0.5) * 2 * (1 - w * 0.75), 0, (w - 0.4) * 1.5).multiplyScalar(size).add(new Vector3(0, (0.3 - (u - 0.5) ** 2) * size * 1.1, 0)).applyAxisAngle(new Vector3(0, 1, 0), turn).add(new Vector3(x, 0.012, z)), 10, 8);
  };
  return join([wall(0.19), wall(0.178), ...[0, 1, 2, 3, 4].map(piece)], ["#c0623a", "#7e3a22", "#c0623a", "#a9512f", "#c0623a", "#b5583a", "#a9512f"]);
};
/** Washing that hangs down from y = 0 */
const washing = (color: string, second: string, shirt: boolean) => () =>
  merge([
    box([0.3, 0.4, 0.014], color, [0, -0.2, 0.03], undefined, 0.006), box([0.3, 0.05, 0.016], second, [0, -0.35, 0.031], undefined, 0.004),
    ...(shirt ? [-1, 1].map((k) => box([0.16, 0.13, 0.014], color, [k * 0.19, -0.09, 0.03], [0, 0, k * -0.5], 0.006)) : []),
    ...[-1, 1].map((k) => box([0.02, 0.07, 0.03], "#f3bd34", [k * 0.1, 0.005, 0.034], undefined, 0.004)),
  ]);
const WASHING = { red: washing("#d8453a", "#ffe08a", true), blue: washing("#4a8fd0", "#ffffff", false), green: washing("#5aa86a", "#fff1c4", true) };
const helmet = () => merge([ball(0.185, "#ffd23c", [0, -0.05, 0], true), tube([0.215, 0.215, 0.02], "#f0b81e", [0, -0.05, 0.02]), box([0.04, 0.03, 0.3], "#f0b81e", [0, 0.13, 0], undefined, 0.01)]);
const file = () => merge([box([0.22, 0.3, 0.03], "#c0452f", [0, 0.05, 0], undefined, 0), box([0.19, 0.27, 0.034], "#fffaf0", [0.012, 0.05, 0.002], undefined, 0)]);

/** Grandmother's old steel box. With `open` the lid stands up. */
const trunk = (open: boolean) => () => {
  const [steel, dark, gold] = ["#5f93a8", "#3e6b80", "#f0b93a"];
  return merge([
    box([0.5, 0.24, 0.3], steel, [0, 0.12, 0], undefined, 0.02),
    ...[-0.17, 0.17].map((x) => box([0.045, 0.245, 0.31], dark, [x, 0.12, 0], undefined, 0)),
    ...(open
      ? [box([0.46, 0.01, 0.26], "#26394f", [0, 0.24, 0], undefined, 0), box([0.52, 0.29, 0.05], steel, [0, 0.38, -0.19], [-0.25, 0, 0], 0.02)]
      : [box([0.53, 0.065, 0.33], steel, [0, 0.265, 0], undefined, 0.025), ...[-0.17, 0.17].map((x) => box([0.045, 0.07, 0.335], dark, [x, 0.267, 0], undefined, 0))]),
    box([0.07, 0.08, 0.02], gold, [0, 0.2, 0.16], undefined, 0.008),
  ]);
};
const closedTrunk = trunk(false);
const openTrunk = trunk(true);

const COVER_COLORS = ["#f7f7f2", "#f27ca8", "#6cc5ee", "#8fd16a", "#ffd24a", "#ef6a4c"];
/** A plastic shopping cover with its two handles */
const cover = (color: string) => () =>
  merge([
    box([0.17, 0.19, 0.035], color, [0, 0, 0], undefined, 0.015),
    ...[-0.062, 0.062].map((x) => box([0.034, 0.1, 0.016], color, [x, 0.13, 0], undefined, 0.006)),
  ]);
const COVERS = COVER_COLORS.map(cover);
const folded = () => merge(Array.from({ length: 6 }, (_, i) => box([0.24, 0.03, 0.17], COVER_COLORS[i], [0, -0.06 + i * 0.03, 0], [0, (i % 3) * 0.12 - 0.12, 0], 0.01)));
/** They shoot out of the box and float down around it */
const flyOf = (i: number, t: number) => {
  const r = (k: string) => random(`cover${k}${i}`);
  const s = Math.max(0, t - i * 0.035);
  const a = r("a") * Math.PI * 2;
  const out = Math.min(1, s / 0.9);
  const high = 0.55 + r("h") * 0.75;
  // Quickly up, then slowly down like paper
  const y = s < 0.4 ? Math.sin((s / 0.4) * (Math.PI / 2)) * high : Math.max(-0.42, high - (s - 0.4) * (0.32 + r("v") * 0.3));
  return {
    show: t >= i * 0.035,
    at: [Math.cos(a) * out * (0.3 + r("d") * 0.75) + Math.sin(s * 3 + i) * 0.05, y, Math.sin(a) * out * 0.35 + 0.1] as V3,
    turn: [Math.sin(s * 2.4 + i) * 0.5, Math.sin(s * 1.9 + i * 2) * 0.7, Math.sin(s * 2.8 + i) * 0.7] as V3,
  };
};
const fan = () => merge([tube([0.13, 0.13, 0.012], "#e8c274", [0, 0.2, 0], [Math.PI / 2, 0, 0]), tube([0.1, 0.1, 0.016], "#d8433c", [0, 0.2, 0], [Math.PI / 2, 0, 0]), tube([0.012, 0.012, 0.2], "#8a5230", [0, 0.02, 0])]);

/** Steel tumbler with shining water */
const magicGlass = (water: string) => () =>
  merge([tube([0.045, 0.036, 0.13], "#dfe8ee", [0, 0, 0]), tube([0.049, 0.049, 0.014], "#a9b8c4", [0, 0.066, 0]), tube([0.042, 0.042, 0.05], water, [0, 0.07, 0]), ball(0.012, "#ffffff", [0.02, 0.12, 0.01]), ball(0.009, water, [-0.02, 0.15, 0])]);
const glasses = (Object.keys(WELLS) as WellColor[]).map((c) => magicGlass(WELLS[c].water));
/** All three powers in one big glass */
const mixGlass = () =>
  merge([
    ...(["blue", "green", "pink"] as const).map((c, i) => tube([0.062 + i * 0.006, 0.056 + i * 0.006, 0.075], WELLS[c].water, [0, -0.06 + i * 0.075, 0])),
    tube([0.08, 0.08, 0.012], "#ffffff", [0, 0.128, 0]),
    ball(0.016, "#ffffff", [0.03, 0.17, 0]),
    ball(0.012, "#ffd23c", [-0.02, 0.2, 0]),
  ]);
const trayOfGlasses = () =>
  merge([tube([0.24, 0.22, 0.025], "#b9c3cc", [0, -0.05, 0]), ...[glasses[0], glasses[1], glasses[2]].map((make, i) => make().translate((i - 1) * 0.14, 0.035, (i % 2) * 0.05))]);

const jackfruitSkin = () =>
  paint(1024, 1024, (c) => {
    c.fillStyle = "#a4b93a";
    c.fillRect(0, 0, 1024, 1024);
    for (let j = 0; j < 26; j++)
      for (let i = 0; i < 24; i++) {
        const x = (i + (j % 2) / 2) * 42.7;
        const y = j * 40 + 14;
        c.fillStyle = random(`jack${i}-${j}`) > 0.3 ? "#5f7a1e" : "#7d962a";
        c.beginPath();
        c.ellipse(x, y, 9, 12, 0, 0, 7);
        c.fill();
      }
  });
const Jackfruit = ({ size = 1 }: { size?: number }) => {
  const g = useMemo(
    () => ({
      fruit: blob([0.15 * size, 0.2 * size, 0.15 * size], [0, 0.19 * size, 0], 30),
      stem: limb([[0, 0.37 * size, 0], [0.01, 0.43 * size, 0], [0.04, 0.47 * size, 0]], [0.018 * size], { steps: 8, around: 8 }),
    }),
    [size],
  );
  const skin = useMemo(jackfruitSkin, []);
  return (
    <>
      <Toon geometry={g.fruit} map={skin} lineColor="#a4b93a" />
      <Toon geometry={g.stem} color="#7a5a34" />
    </>
  );
};

/**
 * Many jackfruits that share one skin, so that a hundred of them fit into the graphics memory. `text` is
 * "count from gap base deep": fruit i falls at second `from` + i * `gap`, `base` of them are side by side at the bottom
 * and `deep` behind each other. With `from` below 0 and `gap` 0 the heap is there already.
 */
const JackfruitPile = ({ text, since }: { text: string; since: number }) => {
  const [count = 9, from = -9, gap = 0, base = 5, deep = 2] = text.split(" ").map(Number);
  const g = useMemo(
    () => ({
      fruit: blob([0.15, 0.2, 0.15], [0, 0.19, 0], 20),
      stem: limb([[0, 0.37, 0], [0.01, 0.43, 0], [0.04, 0.47, 0]], [0.018], { steps: 6, around: 6 }),
    }),
    [],
  );
  const skin = useMemo(jackfruitSkin, []);
  const places = useMemo(() => {
    const all: { at: V3; turn: V3 }[] = [];
    for (let layer = 0; all.length < count; layer++) {
      const wide = Math.max(1, base - layer);
      for (let i = 0; i < wide * deep && all.length < count; i++) {
        const r = (k: string) => random(`pile${k}${layer}-${i}`) - 0.5;
        const row = Math.floor(i / wide);
        all.push({
          at: [((i % wide) - (wide - 1) / 2) * 0.3 + r("x") * 0.06, layer * 0.27, ((deep - 1) / 2 - row) * 0.28 + r("z") * 0.06],
          turn: [r("a") * 0.5, r("b") * 6, r("c") * 0.6],
        });
      }
    }
    return all;
  }, [count, base, deep]);
  return (
    <>
      {places.map(({ at, turn }, i) => {
        const own = since - from - i * gap;
        if (own < 0) return null;
        // Falls 4 m in 0.35 s, then one small jump
        const high = own < 0.35 ? 4 * (1 - (own / 0.35) ** 2) : own < 0.6 ? 0.12 * Math.sin(((own - 0.35) / 0.25) * Math.PI) : 0;
        return (
          <group key={i} position={[at[0], at[1] + high, at[2]]} rotation={turn}>
            <Toon geometry={g.fruit} map={skin} lineColor="#a4b93a" />
            <Toon geometry={g.stem} color="#7a5a34" />
          </group>
        );
      })}
    </>
  );
};

/** Ripe coconut, 0.24 high */
export const coconut = () =>
  merge([ball(0.13, "#9a6231", [0, 0, 0]), tube([0.05, 0.075, 0.05], "#6b7f2e", [0, 0.115, 0]), tube([0.012, 0.016, 0.05], "#7a5a34", [0, 0.155, 0])]);
/** Notes that sail down over the whole picture, from `since` = 0 */
const noteOf = (i: number, s: number) => {
  const r = (k: string) => random(`note${k}${i}`);
  const own = s - r("d") * 1.1;
  const fall = 0.95 + r("v") * 0.5;
  const y = 3.1 - ((Math.max(0, own) * fall) % 3.2);
  return {
    show: own > 0,
    at: [(r("x") - 0.5) * 2.4 + Math.sin(own * 2.4 + i) * 0.12, Math.max(0.02, y), (r("z") - 0.5) * 1.7] as V3,
    turn: [Math.sin(own * 2.6 + i) * 0.9, Math.sin(own * 1.8 + i * 2) * 1.2, Math.sin(own * 3 + i) * 0.8] as V3,
  };
};
const note = (color: string) => () => merge([box([0.2, 0.095, 0.004], color, [0, 0, 0], undefined, 0), box([0.06, 0.06, 0.006], "#fff6dc", [0, 0, 0], undefined, 0)]);
const NOTES = ["#9fc6a0", "#e8a0c0", "#f3c06a"].map(note);
const heap = () =>
  merge(Array.from({ length: 46 }, (_, i) => box([0.2, 0.035, 0.1], ["#9fc6a0", "#e8a0c0", "#f3c06a"][i % 3], [(random(`hx${i}`) - 0.5) * 1.7, 0.02 + random(`hy${i}`) * 0.16, (random(`hz${i}`) - 0.5) * 0.55], [0, random(`ht${i}`) * 3, (random(`hr${i}`) - 0.5) * 0.4], 0.006)));

/** Trolley bag of somebody who comes from the Gulf */
const suitcase = () =>
  merge([
    box([0.46, 0.66, 0.26], "#e0453a", [0, 0.42, 0], undefined, 0.05),
    ...[-0.13, 0, 0.13].map((x) => box([0.025, 0.6, 0.275], "#a82f2c", [x, 0.42, 0], undefined, 0)),
    ...[-0.11, 0.11].map((x) => box([0.022, 0.4, 0.022], "#8a8f99", [x, 0.92, -0.06], undefined, 0)),
    box([0.26, 0.04, 0.045], "#23262e", [0, 1.12, -0.06], undefined, 0.01),
    ...[-0.17, 0.17].map((x) => tube([0.045, 0.045, 0.05], "#23262e", [x, 0.045, 0.05], [0, 0, Math.PI / 2])),
    box([0.17, 0.11, 0.01], "#ffd23c", [0.09, 0.56, 0.138], [0, 0, 0.15], 0),
  ]);
/** Bucket of red paint with a wide brush, half a meter high */
const paintBucket = () =>
  merge([
    tube([0.17, 0.14, 0.3], "#c3ccd4", [0, 0.15, 0]),
    tube([0.155, 0.155, 0.02], "#e8302c", [0, 0.3, 0]),
    box([0.05, 0.13, 0.012], "#e8302c", [0.09, 0.16, 0.16], undefined, 0.005),
    box([0.035, 0.36, 0.03], "#c99058", [0.07, 0.46, 0], [0, 0, -0.35], 0.01),
  ]);
const halo = () =>
  merge(Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2;
    return box([0.05, 0.024, 0.024], "#ffd83a", [Math.cos(a) * 0.15, 0.06, Math.sin(a) * 0.15], [0, -a + Math.PI / 2, 0], 0);
  }));

/** Crown of Mahabali: a wide band and a tall golden cone with red and green stones */
const crown = () =>
  merge([
    tube([0.172, 0.162, 0.075], "#f3b52a", [0, 0.0, 0]),
    tube([0.18, 0.18, 0.018], "#ffe07a", [0, 0.042, 0]),
    tube([0.13, 0.165, 0.1], "#ffcf3f", [0, 0.095, 0]),
    tube([0.138, 0.138, 0.016], "#ffe07a", [0, 0.146, 0]),
    tube([0.075, 0.125, 0.1], "#f3b52a", [0, 0.2, 0]),
    tube([0.025, 0.07, 0.07], "#ffcf3f", [0, 0.28, 0]),
    ball(0.032, "#e02f3a", [0, 0.33, 0]),
    ball(0.034, "#e02f3a", [0, 0.01, 0.165]),
    ...[-0.75, 0.75].map((a) => ball(0.022, "#21a366", [Math.sin(a) * 0.168, 0.005, Math.cos(a) * 0.168])),
    ...[-1.1, -0.55, 0, 0.55, 1.1].map((a) => box([0.07, 0.11, 0.02], "#ffdc5e", [Math.sin(a) * 0.165, 0.085, Math.cos(a) * 0.165], [0, a, 0], 0.01)),
  ]);
/** Umbrella of palm leaf on a long stick, held in the middle of the stick */
const palmUmbrella = () =>
  merge([
    tube([0.011, 0.013, 1.25], "#8a5230", [0, 0.38, 0]),
    tube([0.03, 0.43, 0.13], "#d9b65a", [0, 0.98, 0], undefined, 18),
    ...Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * Math.PI * 2;
      return box([0.41, 0.008, 0.012], "#9c7428", [Math.cos(a) * 0.225, 0.99, Math.sin(a) * 0.225], [0, -a, -0.31], 0);
    }),
    tube([0.435, 0.435, 0.018], "#c4212f", [0, 0.915, 0], undefined, 18),
    ball(0.035, "#c4212f", [0, 1.06, 0]),
  ]);
/** A purse held upside down: nothing falls out but a moth */
const emptyPurse = () =>
  merge([
    box([0.19, 0.12, 0.05], "#8a4a26", [0, 0.045, 0], undefined, 0.03),
    ...[-1, 1].map((q) => box([0.2, 0.075, 0.012], "#a85f33", [0, -0.035, q * 0.034], [q * 0.35, 0, 0], 0.005)),
    ...[-1, 1].map((q) => box([0.21, 0.014, 0.018], "#ffce3a", [0, -0.07, q * 0.048], undefined, 0.004)),
    ball(0.016, "#ffce3a", [0, -0.03, 0.055]),
    // The moth
    ball(0.012, "#5a4a42", [0.05, -0.15, 0.05]),
    box([0.012, 0.045, 0.012], "#5a4a42", [0.05, -0.17, 0.05], undefined, 0.004),
    ...[-1, 1].flatMap((q) => [box([0.055, 0.035, 0.005], "#d8c9b0", [0.05 + q * 0.032, -0.152, 0.048], [0, 0, q * 0.5], 0.002), box([0.036, 0.026, 0.005], "#bfae94", [0.05 + q * 0.024, -0.182, 0.048], [0, 0, -q * 0.4], 0.002)]),
  ]);
/** Treasure chest with nothing in it but a cobweb */
const emptyChest = () =>
  merge([
    box([0.95, 0.42, 0.55], "#8a4a26", [0, 0.21, 0], undefined, 0.03),
    box([0.83, 0.05, 0.43], "#2a1512", [0, 0.415, 0], undefined, 0),
    box([0.95, 0.5, 0.09], "#8a4a26", [0, 0.64, -0.34], [-0.35, 0, 0], 0.03),
    box([0.8, 0.36, 0.1], "#4a241a", [0, 0.64, -0.325], [-0.35, 0, 0], 0),
    ...[-0.36, 0.36].flatMap((x) => [box([0.08, 0.44, 0.57], "#f3b52a", [x, 0.21, 0], undefined, 0.01), box([0.08, 0.52, 0.11], "#f3b52a", [x, 0.64, -0.34], [-0.35, 0, 0], 0.01)]),
    box([0.16, 0.16, 0.04], "#ffdc5e", [0, 0.33, 0.28], undefined, 0.01),
    ...[0, 0.5, 1].map((k) => box([0.012, 0.5, 0.008], "#f4efe6", [-0.1 + k * 0.2, 0.58, -0.12], [-0.75, 0, 0.5 - k], 0)),
    ...[0.12, 0.22].map((r) => box([r * 1.6, 0.01, 0.008], "#f4efe6", [0, 0.44 + r, -0.02 - r * 0.8], undefined, 0)),
    ball(0.035, "#2a2024", [0.05, 0.6, -0.1]),
  ]);
/** Open suitcase full of sand from the desert */
const sandCase = () =>
  merge([
    box([0.72, 0.2, 0.46], "#e0453a", [0, 0.1, 0], undefined, 0.04),
    box([0.72, 0.46, 0.1], "#e0453a", [0, 0.42, -0.27], [-0.2, 0, 0], 0.04),
    box([0.62, 0.37, 0.1], "#7a2422", [0, 0.42, -0.255], [-0.2, 0, 0], 0),
    ...Array.from({ length: 9 }, (_, i) => ball(0.12 + random(`sand${i}`) * 0.05, ["#f0c878", "#e8b95f", "#f6d592"][i % 3], [(i % 3) * 0.2 - 0.2, 0.15 + (i > 5 ? 0.03 : 0) + (i % 3 === 1 ? 0.06 : 0), Math.floor(i / 3) * 0.12 - 0.12])),
    ...Array.from({ length: 8 }, (_, i) => ball(0.05 + random(`sb${i}`) * 0.06, ["#f0c878", "#e8b95f"][i % 2], [(random(`sx${i}`) - 0.5) * 0.7, 0.02, 0.3 + random(`sz${i}`) * 0.2])),
  ]);
/** A ladder that comes from far below. Its top is at the height 0. */
const ladder = () =>
  merge([
    ...[-0.2, 0.2].map((x) => box([0.05, 14, 0.05], "#a8693a", [x, -6.9, 0], undefined, 0)),
    ...Array.from({ length: 42 }, (_, i) => box([0.4, 0.035, 0.04], "#c98a4a", [0, -0.12 - i * 0.33, 0], undefined, 0)),
  ]);

/** Town bus, 7 m long. It drives toward -x, and its door is on the side that we see. */
const bus = () => {
  const [red, cream, dark, glass] = ["#d8332c", "#ffe9b8", "#2b2a33", "#8fd4f5"];
  const n = Array.from({ length: 6 }, (_, i) => i);
  return merge([
    box([7, 1.05, 2.1], red, [0, 0.98, 0], undefined, 0.1),
    box([7.03, 0.2, 2.13], "#ffd23c", [0, 1.4, 0], undefined, 0.03),
    box([6.9, 1.05, 2], cream, [0, 1.95, 0], undefined, 0.08),
    box([7.02, 0.34, 2.12], red, [0, 2.6, 0], undefined, 0.13),
    ...n.map((i) => box([0.78, 0.68, 0.04], dark, [-1.75 + i * 0.93, 1.96, 1.0], undefined, 0)),
    ...n.map((i) => box([0.78, 0.3, 0.05], glass, [-1.75 + i * 0.93, 2.14, 1.0], undefined, 0)),
    ...n.map((i) => box([0.78, 0.03, 0.07], "#dfe6ec", [-1.75 + i * 0.93, 1.82, 1.0], undefined, 0)),
    box([0.72, 1.62, 0.05], dark, [-2.75, 1.45, 1.05], undefined, 0),
    ...[-3.02, -2.48].map((x) => tube([0.022, 0.022, 1.4], "#ffd23c", [x, 1.5, 1.1])),
    box([0.8, 0.08, 0.3], "#8a8f99", [-2.75, 0.55, 1.1], undefined, 0),
    box([0.05, 0.85, 1.75], glass, [-3.47, 1.98, 0], undefined, 0),
    box([0.2, 0.22, 2.12], dark, [-3.5, 0.55, 0], undefined, 0.04),
    box([0.2, 0.22, 2.12], dark, [3.5, 0.55, 0], undefined, 0.04),
    ...[-0.75, 0.75].map((z) => ball(0.13, "#fff3b8", [-3.48, 0.92, z])),
    box([0.05, 0.6, 1.5], dark, [3.48, 2.0, 0], undefined, 0),
    ...[-0.8, 0.8].map((z) => box([0.05, 0.16, 0.22], "#ff8a1f", [3.52, 1.05, z], undefined, 0)),
    ...[-1.75, 2.2].flatMap((x) => [tube([0.46, 0.46, 0.24], "#1d1b20", [x, 0.46, 0.95], [Math.PI / 2, 0, 0]), tube([0.2, 0.2, 0.26], "#c3ccd4", [x, 0.46, 0.96], [Math.PI / 2, 0, 0])]),
  ]);
};
/** Shelter with a bench. People sit or stand in front of it. */
const busStop = () =>
  merge([
    ...[-1.15, 1.15].map((x) => box([0.1, 2.5, 0.1], "#7a4526", [x, 1.25, 0], undefined, 0.02)),
    box([2.4, 1.1, 0.06], "#7fc3b4", [0, 1.15, -0.05], undefined, 0),
    box([2.75, 0.1, 1.15], "#c9502f", [0, 2.5, 0.25], [0.14, 0, 0], 0.03),
    box([2, 0.07, 0.4], "#a8693a", [0, 0.5, 0.25], undefined, 0.02),
    ...[-0.85, 0.85].map((x) => box([0.08, 0.5, 0.34], "#8a5230", [x, 0.25, 0.25], undefined, 0.01)),
  ]);
/** A fire about 1 m high. `k` from 1 to 0 makes it smaller. */
const Fire = ({ t, k }: { t: number; k: number }) => {
  const g = useMemo(() => {
    const tongues = (scale: number, seed: number) =>
      join(
        [-0.3, -0.12, 0.08, 0.27, 0.0].map((x, i) => {
          const high = (0.55 + (i === 4 ? 0.55 : i % 2 ? 0.32 : 0.05) + Math.sin(t * 11 + i * 2 + seed) * 0.1) * scale;
          const lean = Math.sin(t * 8 + i * 1.7 + seed) * 0.1;
          return limb([[x * scale, 0, 0], [x * scale * 1.1 + lean * 0.3, high * 0.4, 0], [x * scale * 0.8 - lean * 0.4, high * 0.75, 0], [x * scale * 0.7 + lean, high, 0]], [0.13 * scale, 0.15 * scale, 0.075 * scale, 0.008], { flat: 0.7, steps: 16, around: 12 });
        }),
      );
    return { out: tongues(1, 0), mid: tongues(0.7, 1), inside: limb([[0.02, 0, 0], [-0.03, 0.12, 0], [0.03 + Math.sin(t * 9) * 0.03, 0.3 + Math.sin(t * 12) * 0.05, 0]], [0.12, 0.1, 0.008], { flat: 0.6, steps: 14, around: 14 }) };
  }, [t]);
  return (
    <group scale={k}>
      <Toon geometry={g.out} color="#ff5a1a" lineColor="#ff5a1a" shadow={false} />
      <group position={[0, -0.01, 0.1]}>
        <Toon geometry={g.mid} color="#ffb01f" lineColor="#ffb01f" shadow={false} />
      </group>
      <group position={[0, 0.11, 0.14]}>
        <Toon geometry={g.inside} color="#fff07a" lineColor="#fff07a" shadow={false} />
      </group>
    </group>
  );
};
const drop = () => merge([ball(0.05, "#c98246", [0, 0, 0])]);
const Heart = ({ color }: { color: string }) => {
  // One shape, so that no line runs through the middle
  const g = useMemo(() => join([-1, 1].map((s) => limb([[0, -0.11, 0], [s * 0.028, -0.045, 0], [s * 0.05, 0.03, 0]], [0.008, 0.045, 0.062], { flat: 0.55, steps: 16, around: 16 }))), []);
  return <Toon geometry={g} color={color} shadow={false} />;
};

/** In a hand, or in both hands with the action "carry". The middle is at the hand. */
const GARLAND = ["#ff8a1f", "#fffbe8", "#ffd23c", "#fffbe8"];
/** Wedding garland, open at the neck. The origin is the back of the neck. */
const garland = () =>
  merge(Array.from({ length: 30 }, (_, i) => {
    const a = (i / 30) * Math.PI * 2;
    const front = (1 - Math.cos(a)) / 2;
    return ball(0.034, GARLAND[i % 4], [Math.sin(a) * (0.13 + 0.05 * Math.sin(front * Math.PI)), 0.02 - front * 0.5, -0.07 + Math.min(1, front * 2.2) * 0.29]);
  }).concat([ball(0.055, "#d8332c", [0, -0.53, 0.22])]));
const pappadam = () =>
  merge([tube([0.12, 0.115, 0.012], "#f6c65a", [0, 0.09, 0], [Math.PI / 2, 0, 0]), ...Array.from({ length: 7 }, (_, i) => ball(0.017, "#ffdf8a", [Math.cos(i * 0.9) * (i ? 0.07 : 0), 0.09 + Math.sin(i * 0.9) * 0.07, 0.004]))]);
const bucket = () =>
  merge([
    tube([0.19, 0.15, 0.27], "#c3d0d8", [0, 0, 0]),
    tube([0.2, 0.2, 0.025], "#e4edf2", [0, 0.135, 0]),
    ball(0.17, "#ffe0ae", [0, 0.1, 0], true),
    ...Array.from({ length: 6 }, (_, i) => box([0.04, 0.02, 0.02], i % 2 ? "#6e2417" : "#e08a2a", [Math.cos(i * 1.3) * 0.1, 0.235, Math.sin(i * 1.3) * 0.1], [0, i, 0.2], 0.006)),
  ]);
const Marks = () => {
  const map = useMemo(
    () =>
      paint(400, 520, (c) => {
        c.fillStyle = "#fffdf2";
        c.fillRect(0, 0, 400, 520);
        c.strokeStyle = "#9cc0dd";
        c.lineWidth = 3;
        for (let y = 210; y < 500; y += 42) {
          c.beginPath();
          c.moveTo(30, y);
          c.lineTo(370, y);
          c.stroke();
        }
        c.strokeStyle = c.fillStyle = "#d8231f";
        c.lineWidth = 9;
        c.beginPath();
        c.ellipse(200, 105, 150, 78, -0.05, 0, 7);
        c.stroke();
        c.font = "bold 118px Arial";
        c.textAlign = "center";
        c.fillText("2/50", 200, 148);
        c.lineWidth = 7;
        for (let y = 250; y < 480; y += 84) {
          c.beginPath();
          c.moveTo(70, y - 22);
          c.lineTo(130, y + 26);
          c.moveTo(130, y - 22);
          c.lineTo(70, y + 26);
          c.stroke();
        }
      }),
    [],
  );
  const g = useMemo(() => new PlaneGeometry(0.4, 0.52), []);
  return (
    <group position={[0.02, 0.06, 0.05]} scale={0.66}>
      <Toon geometry={g} map={map} lineColor="#fffdf2" />
    </group>
  );
};
export const TOON_HELD = {
  scissors: <Made make={scissors} />,
  comb: <Made make={comb} />,
  pappadam: <Made make={pappadam} />,
  /** Steel bucket full of payasam, for "carry" */
  payasam: <Made make={bucket} />,
  /** For `onHead`: hangs around the neck */
  garland: (
    <group position={[0, -0.48, 0]}>
      <Made make={garland} />
    </group>
  ),
  /** For `onHead` of somebody with a belly, such as Shashi: it lies in front of the shirt */
  garlandWide: (
    <group position={[0, -0.48, 0.02]} scale={[1.2, 1, 1.75]}>
      <Made make={garland} />
    </group>
  ),
  /** The same garland in a hand: the hand holds the top of it */
  garlandInHand: <Made make={garland} />,
  phone: <Made make={phone} />,
  tea: <Made make={tea} />,
  money: <Made make={money} />,
  coin: <Made make={coin} />,
  spade: <Made make={spade} />,
  /** Hangs down from the hand */
  brokenKite: <Made make={brokenKite} />,
  parcel: <Made make={parcel} />,
  popcorn: <Made make={popcorn} />,
  /** A loudspeaker that somebody took off, for "carry" */
  horn: <HeldHorn />,
  file: <Made make={file} />,
  /** Answer sheet with a very small mark in red */
  marks: <Marks />,
  /** Grandmother's steel box, for "carry" */
  trunk: (
    <group position={[0, -0.1, 0.03]}>
      <Made make={closedTrunk} />
    </group>
  ),
  glassBlue: <Made make={glasses[0]} />,
  glassGreen: <Made make={glasses[1]} />,
  glassPink: <Made make={glasses[2]} />,
  glassPlain: <Made make={glasses[3]} />,
  mixGlass: <Made make={mixGlass} />,
  /** Three shining glasses on a tray, for "carry" */
  tray: <Made make={trayOfGlasses} />,
  /** Fan of a palm leaf */
  fan: <Made make={fan} />,
  cover: <Made make={COVERS[1]} />,
  /** A neat heap of plastic covers, for "carry" */
  covers: <Made make={folded} />,
  /** For `onHead` */
  helmet: <Made make={helmet} />,
  /** For `onHead` of the look "police" */
  policeCap: (
    <group position={[0, -0.05, 0]}>
      <Made make={policeCap} />
    </group>
  ),
  halo: <Made make={halo} />,
  /** For `onHead` of the look "mahabali" */
  crown: (
    <group position={[0, -0.07, 0]}>
      <Made make={crown} />
    </group>
  ),
  palmUmbrella: <Made make={palmUmbrella} />,
  emptyPurse: <Made make={emptyPurse} />,
  hen: (
    <group position={[0, -0.08, 0]} rotation={[0, 0.9, 0]}>
      <Hen />
    </group>
  ),
  jackfruit: (
    <group position={[0.2, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
      <Jackfruit />
    </group>
  ),
} satisfies Record<string, ReactNode>;
/** These stay upright, whatever the hand does */
export const UPRIGHT: string[] = ["garlandInHand", "coin", "spade", "brokenKite", "palmUmbrella", "emptyPurse", "marks", "popcorn", "pappadam", "tea", "glassBlue", "glassGreen", "glassPink", "glassPlain", "mixGlass"];
export type ToonHeldName = keyof typeof TOON_HELD;

const JACKFRUITS = Array.from({ length: 9 }, (_, i) => ({
  x: [-0.36, 0, 0.36, -0.18, 0.18, 0, -0.2, 0.2, 0][i],
  y: i < 3 ? 0 : i < 5 ? 0.24 : i < 6 ? 0.48 : 0,
  z: i < 6 ? 0 : 0.26,
  turn: random(`heap${i}`) * 6,
}));
/** On the ground. A new thing is a new entry; `t` is in seconds, `since` counts from the start of the shot. */
export const TOON_PROPS = {
  hen: (t: number) => <Hen peck={Math.max(0, Math.sin(t * 3.1)) ** 6} />,
  jackfruit: () => <Jackfruit />,
  jackfruits: () => (
    <>
      {JACKFRUITS.map(({ x, y, z, turn }, i) => (
        <group key={i} position={[x, y, z]} rotation={[0, turn, 0.2 * (i % 3) - 0.2]}>
          <Jackfruit size={0.95} />
        </group>
      ))}
    </>
  ),
  /** Heap or rain of jackfruits, `text` is "count from gap base deep" */
  jackfruitPile: (_, text = "", since = 0) => <JackfruitPile text={text} since={since} />,
  /** A board with `text` on two posts */
  board: (_, text = "") => (
    <>
      <Made make={posts} />
      <Label text={text} position={[0, 1.42, 0]} height={0.24} color="#ffffff" back="#1f6b3a" />
    </>
  ),
  /** Gate over the road with `text` */
  arch: (_, text = "") => (
    <>
      <Made make={arch} />
      <Label text={text} position={[0, 2.7, 0.1]} height={0.5} color="#ffffff" back="#c0302a" />
    </>
  ),
  /** A street dog that looks toward the camera. `text` is run, walk, bark, bow or sit, and "sit bag" gives it the bag of fish. */
  dog: (t, text = "sit") => <Dog t={t} mood={text.split(" ")[0] as DogMood} bag={text.endsWith("bag")} />,
  /** Sits and looks toward the camera. `text` is the second when a finger pokes its nose: the eyes cross. */
  cat: (t, text, since = 0) => <Cat t={t} mood={(text === undefined ? "sit" : since >= Number(text) ? "poked" : "sit") as CatMood} />,
  /** `text` is run, roar, sit or pet */
  tiger: (t, text = "roar") => <Tiger t={t} mood={text as TigerMood} />,
  /** `text` "off": the propeller stands still */
  plane: (t, text) => (
    <>
      <Made make={plane} />
      <group position={[0, 0.76, 0.93]} rotation={[0, 0, text === "off" ? 0.5 : t * 31]}>
        <Made make={propeller} />
      </group>
    </>
  ),
  branch: () => <Made make={branch} />,
  /** Hangs down, or with the text "across" lies from left to right */
  rope: (_, text) => (
    <group rotation={[0, 0, text === "across" ? Math.PI / 2 : 0]}>
      <Made make={rope} />
    </group>
  ),
  note: (t) => (
    <group rotation={[Math.sin(t * 7) * 0.5, Math.sin(t * 5) * 0.7, Math.sin(t * 6) * 0.4]}>
      <Made make={money} />
    </group>
  ),
  brokenPot: () => <Made make={brokenPot} />,
  /** Turns over in the air: move it with `to` */
  policeCap: (_, _text, since = 0) => (
    <group rotation={[since * 5, 0, since * 7]}>
      <Made make={policeCap} />
    </group>
  ),
  /** Hangs down from its place and swings. `text` is red, blue or green. */
  washing: (t, text = "red") => (
    <group rotation={[Math.sin(t * 3 + text.length) * 0.12, 0, Math.sin(t * 2.1 + text.length) * 0.03]}>
      <Made make={WASHING[text as keyof typeof WASHING] ?? WASHING.red} />
    </group>
  ),
  /** The Earth with a radius of 1 m. India looks toward the camera. */
  globe: () => <Globe />,
  /** Drives to the left */
  bus: (t) => (
    <group position={[0, Math.abs(Math.sin(t * 14)) * 0.02, 0]}>
      <Made make={bus} />
      <Label text="ടൗൺ" position={[-1.2, 2.62, 1.08]} height={0.3} color="#ffffff" back="#1f6b3a" />
    </group>
  ),
  busStop: () => (
    <>
      <Made make={busStop} />
      <Label text="ബസ് സ്റ്റോപ്പ്" position={[0, 2.33, 0.84]} height={0.32} color="#ffffff" back="#1f5fa8" />
    </>
  ),
  /** `text` is the second in which it goes out */
  fire: (t, text = "999", since = 0) => {
    const k = Math.min(1, Math.max(0, 1 - (since - Number(text)) / 0.18));
    return k ? <Fire t={t} k={k} /> : null;
  },
  /** Tea that flies from here 1.3 to the right and 0.5 up. `text` is the second it begins. */
  teaSplash: (_, text = "0.3", since = 0) => (
    <>
      {Array.from({ length: 26 }, (_, i) => {
        const k = (since - Number(text) - i * 0.006) / 0.3;
        if (k < 0 || k > 1) return null;
        const r = (n: string) => (random(`tea${n}${i}`) - 0.5) * 2;
        return (
          <group key={i} position={[k * 1.3, k * 0.5 + Math.sin(k * Math.PI) * 0.35 + r("y") * 0.1 * (0.4 + k), r("z") * 0.12 * k]} scale={0.8 + r("s") * 0.5}>
            <Made make={drop} />
          </group>
        );
      })}
    </>
  ),
  /** Hearts that rise from here. `text` is the second they begin. */
  hearts: (_, text = "0", since = 0) => (
    <>
      {Array.from({ length: 7 }, (_, i) => {
        const own = since - Number(text) - i * 0.17;
        if (own < 0) return null;
        const k = (own / 1.5) % 1;
        return (
          <group key={i} position={[(random(`he${i}`) - 0.5) * 0.7 + Math.sin(own * 4 + i) * 0.05, k * 0.75, 0]} scale={Math.sin(k * Math.PI) * (0.8 + random(`hs${i}`) * 0.7)}>
            <Heart color={i % 2 ? "#ff5a7a" : "#ff8fb0"} />
          </group>
        );
      })}
    </>
  ),
  /** Wedding garland. `text` "flat": it lies on the ground. */
  garland: (_, text) => (
    <group rotation={[text === "flat" ? -1.35 : 0, 0, text === "flat" ? 0.5 : 0]}>
      <Made make={garland} />
    </group>
  ),
  payasam: () => <Made make={bucket} />,
  podium: () => <Made make={podium} />,
  /** Open treasure chest with only a cobweb in it */
  emptyChest: () => <Made make={emptyChest} />,
  /** Open suitcase full of sand */
  sandCase: () => <Made make={sandCase} />,
  /** Its top is at the place of the prop, it goes 14 m down */
  ladder: () => <Made make={ladder} />,
  suitcase: () => <Made make={suitcase} />,
  paintBucket: () => <Made make={paintBucket} />,
  tollBooth: () => (
    <>
      <Made make={toll} />
      <Label text="ടോൾ" position={[0, 2.56, 0.5]} height={0.38} color="#1d1413" back="#ffd23c" />
    </>
  ),
  auto: () => <Made make={auto} />,
  boat: (t) => (
    <group position={[0, Math.sin(t * 2) * 0.05, 0]} rotation={[0, 0, Math.sin(t * 1.6) * 0.04]}>
      <Made make={boat} />
    </group>
  ),
  pothole: () => <Made make={pothole} />,
  /** Pot of sambar. On the table it stands at height 0.77. */
  sambar: () => <Made make={sambar} />,
  chair: () => <Made make={chair} />,
  table: () => <Made make={table} />,
  /** A well. `text` is the color of its power: blue, green, pink or plain */
  well: (t, text = "plain") => <Well color={text as WellColor} t={t} />,
  frog: (t) => <Frog t={t} />,
  /** Smoke that hides a change. `text` is the second it begins. */
  /** Water in front of things at the origin, with a splash at the second `text` */
  waves: (t, text, since = 0) => (
    <>
      <Waves t={t} />
      {text ? <Splash s={since - Number(text)} /> : null}
    </>
  ),
  /** A dark bush with two glowing eyes that open at second `text` and blink. Something big sits in there. */
  eyesInBush: (t, text = "0", since = 0) => {
    const open = Math.min(1, Math.max(0, (since - Number(text)) * 5)) * (t % 1.9 > 1.78 ? 0.08 : 1);
    return (
      <>
        <Made make={darkBush} />
        {open > 0.02
          ? [-1, 1].map((s) => (
              <group key={s} position={[s * 0.13, 0.78, 0.54]} rotation={[0, 0, s * 0.28]} scale={[1, open, 1]}>
                <mesh scale={[0.1, 0.075, 0.02]}>
                  <sphereGeometry args={[1, 24, 16]} />
                  <meshBasicMaterial color="#ffd21f" toneMapped={false} />
                </mesh>
                <mesh position={[0, 0, 0.02]} scale={[0.02, 0.062, 0.01]}>
                  <sphereGeometry args={[1, 16, 12]} />
                  <meshBasicMaterial color="#1a1208" toneMapped={false} />
                </mesh>
              </group>
            ))
          : null}
      </>
    );
  },
  puff: (_, text = "0", since = 0) => <Puff since={since - Number(text)} />,
  trunk: () => <Made make={closedTrunk} />,
  trunkOpen: () => <Made make={openTrunk} />,
  /** Plastic covers fly out of the place where this is, from the start of the shot. */
  flyingCovers: (_, _text, since = 0) => (
    <>
      {Array.from({ length: 20 }, (_, i) => {
        const { show, at, turn } = flyOf(i, since);
        return show ? (
          <group key={i} position={at} rotation={turn}>
            <Made make={COVERS[i % COVERS.length]} />
          </group>
        ) : null;
      })}
    </>
  ),
  /** Shashi as a rooster. `text` is the mood: stare, angry, crow or lay. With `"speaks": "shashi"` the beak moves. */
  rooster: (t, text = "stare", since = 0, talk) => <Rooster t={t} since={since} mood={text as RoosterMood} talk={talk} />,
  /** Falls, and hits this place at the second in `text`. Then it jumps off to the right. */
  coconut: (_, text = "0.5", since = 0) => {
    const s = since - Number(text);
    const [x, y] = s < 0 ? [0, 4.9 * s * s * 1.3] : [s * 0.95, 0.9 * s - 3.4 * s * s];
    return (
      <group position={[x, y, 0]} rotation={[0.2, 0, -Math.max(0, s) * 7]}>
        <Made make={coconut} />
      </group>
    );
  },
  /** Notes rain from the sky. `text` is the second it begins. */
  moneyRain: (_, text = "0", since = 0) => (
    <>
      {Array.from({ length: 46 }, (_, i) => {
        const { show, at, turn } = noteOf(i, since - Number(text));
        return show ? (
          <group key={i} position={at} rotation={turn}>
            <Made make={NOTES[i % NOTES.length]} />
          </group>
        ) : null;
      })}
    </>
  ),
  /** Bundles of notes on the ground, 1.8 wide */
  moneyHeap: () => <Made make={heap} />,
  /** Two parcels with the name of a hotel, `text` */
  hotelParcels: (_, text = "") => (
    <>
      {([[0, 0.12, 0, 0], [0.04, 0.36, 0, 0.12]] as const).map(([x, y, z, turn]) => (
        <group key={y} position={[x, y, z]} rotation={[0, turn, 0]}>
          <Made make={parcel} />
          <Label text={text} position={[0, 0, 0.128]} height={0.066} color="#ffffff" back="#c22a35" />
        </group>
      ))}
    </>
  ),
  parcel: () => (
    <group position={[0, 0.12, 0]}>
      <Made make={parcel} />
    </group>
  ),
} satisfies Record<string, (t: number, text?: string, since?: number, talk?: number) => ReactNode>;
export type ToonPropName = keyof typeof TOON_PROPS;
