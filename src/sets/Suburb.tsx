import { useMemo } from "react";
import { random } from "remotion";
import { BackSide, BufferAttribute, Color, SphereGeometry } from "three";
import { ball, box, merge, type Parts, Solid, tube } from "../components/solid";
import type { Wear } from "../components/wear";
import { Built, carBuilder, type Kit, TREES } from "./Town";
import { VILLAGE_STAGES } from "./Village";

/** A street that could be anywhere: colorful wooden houses, gardens, and a city behind them. */
export const SUBURB_STAGE = {
  ...VILLAGE_STAGES.morning,
  background: "#6fc3f5",
  shadowArea: 44,
  haze: { color: "#cfeafc", density: 0.0032 },
  vignette: 0.25,
};

const range = (n: number) => new Array(n).fill(0).map((_, i) => i);
const WALL_WEAR: Wear = { stains: 0.12, ground: 0.12 };
const ROAD_WEAR: Wear = { stains: 0.25, cracks: 0.2 };
const WHITE = "#fbf8f0";

/** Two floors, a pointed roof and a porch. It looks toward +z. */
const house = (wall: string, line: string, roof: [string, string], door: string) => (kit: Kit) => {
  const W = 12;
  const rows = 26;
  kit.add(
    box([W + 0.8, 0.8, 10.6], "#b9b2a6", [0, 0.4, -4]),
    // Boards, which get shorter under the roof
    ...range(rows).map((i) => {
      const y = 0.8 + i * 0.55;
      const w = y < 9.2 ? W : Math.max(0.5, W * (1 - (y - 9.2) / 5.4));
      return box([w, 0.58, 10], i % 2 ? line : wall, [0, y + 0.27, -4], undefined, 0.04);
    }),
    // Roof: overlapping rows of shingles
    ...[-1, 1].flatMap((s) =>
      range(7).map((k) => {
        const u = (k + 0.5) / 7;
        return box(
          [1.5, 0.3, 11.6],
          roof[k % 2],
          [s * u * 7.3, 15.1 - u * 6.5, -4],
          [0, 0, s * -0.73],
          0.08,
        );
      }),
    ),
    ...[-1, 1].map((s) =>
      box([9.8, 0.42, 0.4], WHITE, [s * 3.65, 11.75, 1.7], [0, 0, s * -0.73], 0.08),
    ),
    ...[-1, 1].map((s) => box([0.4, 8.6, 0.4], WHITE, [s * 5.95, 5, 1])),
    box([1.5, 5, 1.5], "#a84e36", [3.6, 13.6, -6]),
    box([1.8, 0.4, 1.8], "#d9cbb0", [3.6, 16.1, -6]),
    // Porch
    box([7, 0.6, 3], "#c9a884", [-1.6, 0.55, 2.4]),
    box([2.6, 0.32, 1], "#b9b2a6", [-1.6, 0.18, 4.3]),
    box([7.6, 0.4, 3.6], roof[0], [-1.6, 5.1, 2.5], [0.12, 0, 0]),
    ...[-4.8, 1.6].map((x) => box([0.36, 4.3, 0.36], WHITE, [x, 2.9, 3.6])),
    ...range(4).flatMap((i) =>
      [-4.4, 0.05].map((x) => box([0.12, 1, 0.12], WHITE, [x + i * 0.4, 1.4, 3.6], undefined, 0)),
    ),
    ...[-3.9, 0.6].map((x) => box([1.8, 0.14, 0.16], WHITE, [x, 1.95, 3.6])),
    box([2.2, 3.9, 0.3], WHITE, [-1.6, 2.75, 1.05]),
    box([1.7, 3.5, 0.34], door, [-1.6, 2.6, 1.1]),
    ball(0.12, "#e9b93c", [-1.05, 2.5, 1.32]),
  );
  for (const [x, y] of [
    [-3.4, 7.2],
    [3.4, 7.2],
    [3.9, 3.2],
    [0, 11],
  ]) {
    kit.add(box([2.3, 2.3, 0.3], WHITE, [x, y, 1.05]));
    kit.glass((c) => box([1.8, 1.8, 0.34], c, [x, y, 1.1]), "#8fd0f0");
    kit.add(
      box([0.12, 1.8, 0.4], WHITE, [x, y, 1.12], undefined, 0),
      box([1.8, 0.12, 0.4], WHITE, [x, y, 1.12], undefined, 0),
    );
    if (y < 10)
      kit.add(
        ...[-1, 1].map((s) => box([0.55, 2.3, 0.2], door, [x + s * 1.5, y, 1.05])),
        box([2.4, 0.4, 0.5], "#8a5a34", [x, y - 1.35, 1.3]),
        ...range(5).map((i) =>
          ball(0.24, ["#ff5f7a", "#ffd23c", "#ffffff"][i % 3], [
            x - 0.9 + i * 0.45,
            y - 1.05,
            1.35,
          ]),
        ),
      );
  }
};
const HOUSES = [
  house("#ffd36b", "#f7c552", ["#4f6f9a", "#5d7fac"], "#e2492f"),
  house("#8fd3f0", "#7cc6e6", ["#8a4a3a", "#9a5744"], "#ffb52e"),
  house("#ff9f8f", "#f78f7f", ["#4a5563", "#586573"], "#2f7f8a"),
  house("#a9e0a4", "#98d493", ["#7a5a8f", "#886a9d"], "#8f5bd6"),
];

const buildFence = (kit: Kit) => {
  kit.add(
    ...range(11).flatMap((i) => [
      box([0.16, 1.5, 0.5], WHITE, [0, 0.85, (i - 5) * 0.8], undefined, 0.05),
      box([0.16, 0.36, 0.36], WHITE, [0, 1.6, (i - 5) * 0.8], [Math.PI / 4, 0, 0], 0.03),
    ]),
    ...[0.55, 1.2].map((y) => box([0.1, 0.18, 8.8], WHITE, [0.1, y, 0], undefined, 0)),
  );
};
const buildLamp = (kit: Kit) => {
  kit.add(
    tube([0.14, 0.2, 8], "#39505c", [0, 4, 0]),
    tube([0.4, 0.46, 0.6], "#39505c", [0, 0.3, 0]),
    box([1.1, 0.24, 1.1], "#39505c", [0, 8.95, 0]),
  );
  kit.glass((c) => box([0.8, 0.9, 0.8], c, [0, 8.4, 0]), "#fff3cf", true, "#ffe2a0");
};
const buildHydrant = (kit: Kit) => {
  const RED = "#e8412f";
  kit.add(
    tube([0.42, 0.46, 0.2], RED, [0, 0.1, 0]),
    tube([0.32, 0.34, 1.2], RED, [0, 0.7, 0]),
    ball(0.36, RED, [0, 1.3, 0], true),
    tube([0.1, 0.1, 0.2], "#ffd23c", [0, 1.7, 0]),
    tube([0.17, 0.17, 1], "#ffd23c", [0, 0.95, 0], [0, 0, Math.PI / 2]),
  );
};
const buildMailbox = (kit: Kit) => {
  kit.add(
    box([0.22, 1.7, 0.22], "#8a5a34", [0, 0.85, 0]),
    box([0.7, 0.75, 1.2], "#2f7fd6", [0, 2, 0], undefined, 0.25),
    box([0.08, 0.6, 0.14], "#e8412f", [0.4, 2.3, 0.2]),
  );
};
const CARS = [carBuilder("#ffc21f"), carBuilder("#35b8a8")];

const SkyDome = () => {
  const geometry = useMemo(() => {
    const g = new SphereGeometry(260, 32, 24);
    const p = g.getAttribute("position");
    const [top, low] = ["#2f9bf0", "#c8ecff"].map((c) => new Color(c));
    const colors = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++)
      low
        .clone()
        .lerp(top, Math.min(1, Math.max(0, p.getY(i) / 120)))
        .toArray(colors, i * 3);
    g.setAttribute("color", new BufferAttribute(colors, 3));
    return g;
  }, []);
  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial vertexColors side={BackSide} fog={false} depthWrite={false} />
    </mesh>
  );
};

/** The street runs along z, away from the camera. Characters stand at the origin, on the road. */
export const Suburb = () => {
  const { ground, city, clouds } = useMemo(() => {
    const r = (k: string) => random(`suburb-${k}`);
    const towers: Parts = range(30).flatMap((i) => {
      const w = 8 + r(`w${i}`) * 7;
      const h = 22 + r(`h${i}`) * 34 * (1 - Math.abs(i - 14.5) / 22);
      const x = -116 + i * 8;
      const z = -158 - (i % 3) * 9;
      return [
        box([w, h, 8], ["#7fb4dc", "#94c3e6", "#6fa4d2", "#a9d0ec"][i % 4], [x, h / 2, z]),
        ...range(Math.floor(h / 4)).map((k) =>
          box([w * 0.76, 1.3, 0.3], "#d8effc", [x, 3 + k * 4, z + 4.1], undefined, 0),
        ),
      ];
    });
    const puffs: Parts = range(9).flatMap((i) => {
      const x = -150 + i * 38 + r(`cx${i}`) * 14;
      const y = 52 + r(`cy${i}`) * 34;
      return range(4).map((k) =>
        box(
          [14 - k * 1.5, 6 + (k % 2) * 3, 5],
          "#ffffff",
          [x + (k - 1.5) * 7, y + (k % 2) * 2, -190],
          undefined,
          1.8,
        ),
      );
    });
    return {
      ground: merge([
        box([280, 1, 320], "#7cc957", [0, -0.62, -70], undefined, 0),
        box([13, 1, 320], "#5d6673", [0, -0.5, -70], undefined, 0),
        ...range(26).map((i) =>
          box([0.34, 0.03, 3], "#ffe07a", [0, 0.01, -8 - i * 6], undefined, 0),
        ),
        // Crossing, under the people
        ...range(9).map((i) =>
          box([0.8, 0.03, 4.6], "#f6f6f2", [-6 + i * 1.5, 0.01, 0.4], undefined, 0),
        ),
        ...[-1, 1].flatMap((s) => [
          box([0.5, 0.5, 320], "#e6e2d8", [s * 6.7, -0.03, -70], undefined, 0),
          box([3.2, 0.4, 320], "#d3cdc0", [s * 8.5, -0.05, -70], undefined, 0),
          ...range(30).map((i) =>
            box([3.2, 0.02, 0.09], "#a9a396", [s * 8.5, 0.16, 8 - i * 3.4], undefined, 0),
          ),
        ]),
      ]),
      city: merge(towers),
      clouds: merge(puffs),
    };
  }, []);
  return (
    <>
      <SkyDome />
      <mesh geometry={clouds}>
        <meshBasicMaterial color="#ffffff" fog={false} />
      </mesh>
      <Solid geometry={ground} roughness={0.95} wear={ROAD_WEAR} />
      <Solid geometry={city} shadow={false} />
      {range(12).map((i) => {
        const s = i % 2 ? 1 : -1;
        return (
          <Built
            key={i}
            build={HOUSES[(i + (i > 3 ? 1 : 0)) % 4]}
            dark={false}
            wear={WALL_WEAR}
            position={[s * 19, 0, -8 - Math.floor(i / 2) * 19]}
            rotation={[0, s * -1.05, 0]}
          />
        );
      })}
      {range(16).map((i) => (
        <Built
          key={i}
          build={buildFence}
          dark={false}
          position={[(i % 2 ? 1 : -1) * 10.5, 0, 1 - Math.floor(i / 2) * 10.5]}
        />
      ))}
      {range(8).map((i) => (
        <Built
          key={i}
          build={TREES[i % 3]}
          dark={false}
          position={[(i % 2 ? 1 : -1) * (12.6 + (i % 3)), -0.2, -17 - Math.floor(i / 2) * 19]}
        />
      ))}
      {range(6).map((i) => (
        <Built
          key={i}
          build={buildLamp}
          dark={false}
          position={[(i % 2 ? 1 : -1) * 7.5, 0.1, -6 - Math.floor(i / 2) * 20 - (i % 2) * 8]}
        />
      ))}
      <Built build={buildHydrant} dark={false} position={[8, 0.1, -3]} />
      <Built build={buildMailbox} dark={false} position={[-9.6, 0.1, -4.5]} />
      <Built
        build={CARS[0]}
        dark={false}
        position={[4.6, 0, -24]}
        rotation={[0, -Math.PI / 2, 0]}
      />
      <Built
        build={CARS[1]}
        dark={false}
        position={[-4.6, 0, -40]}
        rotation={[0, Math.PI / 2, 0]}
      />
    </>
  );
};
