import { useMemo } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { ball, box, merge, type Parts, Solid, tube } from "../components/solid";
import type { Wear } from "../components/wear";
import { Built, buildPalm, type Kit, TREES } from "./Town";
import { Townsperson } from "./Townsfolk";
import { Rain, Sky, VILLAGE_STAGES, type VillageTime } from "./Village";

/** Places outside the town: a lane between Kerala houses, and a beach with fishing boats. */
export type OutdoorSpot = "lane" | "beach";

/** Pass to <Stage>. */
export const OUTDOOR_STAGES = {
  morning: {
    ...VILLAGE_STAGES.morning,
    shadowArea: 44,
    haze: { color: "#e6ead2", density: 0.004 },
    vignette: 0.35,
  },
  night: { ...VILLAGE_STAGES.night, shadowArea: 44, vignette: 0.5 },
  storm: { ...VILLAGE_STAGES.storm, shadowArea: 44, vignette: 0.5 },
};

const range = (n: number) => new Array(n).fill(0).map((_, i) => i);
const GROUND_WEAR: Wear = { stains: 0.35 };
const WALL_WEAR: Wear = { stains: 0.28, ground: 0.2 };

/** House with a tiled roof and a veranda, which looks toward +z */
const house = (wall: string, door: string) => (kit: Kit) => {
  kit.add(
    box([13, 0.9, 10], "#9c4b38", [0, 0.45, 0]),
    box([12, 6, 7], wall, [0, 3.9, -1.2]),
    // Tiles: sloping rows that get darker and lighter
    ...[-1, 1].flatMap((s) =>
      range(6).map((k) =>
        box(
          [14.6 - k * 0.5, 0.35, 1.7],
          k % 2 ? "#b5533c" : "#c4613f",
          [0, 6.8 + k * 0.72, -0.4 + s * (6.6 - k * 1.2)],
          [s * 0.54, 0, 0],
          0.1,
        ),
      ),
    ),
    ...[-1, 1].map((s) => box([0.5, 4.2, 7], "#efe2c4", [s * 5.7, 8, -0.4], undefined, 0)),
    box([12.4, 0.5, 0.7], "#8f3f2e", [0, 10.9, -0.4]),
    ...[-5.6, -2.2, 2.2, 5.6].map((x) => box([0.5, 5.4, 0.5], "#f6efe0", [x, 3.6, 4.2])),
    box([2.3, 4.4, 0.3], "#5a301a", [0, 3.1, 2.4]),
    box([1.9, 4, 0.36], door, [0, 3, 2.42]),
    box([3.6, 0.45, 1.2], "#b4614a", [0, 0.25, 5.4]),
  );
  for (const x of [-3.9, 3.9]) {
    kit.add(box([2.4, 2.4, 0.3], "#5a301a", [x, 3.9, 2.4]));
    kit.glass((c) => box([1.9, 1.9, 0.36], c, [x, 3.9, 2.42]));
    kit.add(
      ...range(3).map((i) => box([0.09, 1.9, 0.42], "#5a301a", [x - 0.5 + i * 0.5, 3.9, 2.44])),
    );
  }
};
const HOUSES = [
  house("#f3e3c0", "#2f7f8a"),
  house("#bfe0c9", "#8a4a26"),
  house("#f2c9b4", "#3f6f3a"),
  house("#cfdcf0", "#9c3b30"),
];

const buildWall = (kit: Kit) => {
  kit.add(
    ...range(7).flatMap((i) =>
      range(3).map((k) =>
        box(
          [0.7, 0.62, 1.52],
          ["#b5583c", "#a84e36", "#c2664a"][(i * 2 + k) % 3],
          [0, 0.32 + k * 0.64, (i - 3) * 1.56 + (k % 2) * 0.3],
          undefined,
          0.05,
        ),
      ),
    ),
    box([0.95, 0.22, 11.4], "#d9cbb0", [0, 2.05, 0.1]),
  );
};
const buildPole = (kit: Kit) => {
  kit.add(
    tube([0.17, 0.24, 13], "#8b8d92", [0, 6.5, 0]),
    box([3, 0.2, 0.2], "#6f7278", [0, 12, 0]),
    box([1.3, 0.16, 0.16], "#6f7278", [0.7, 9.4, 0]),
  );
  kit.glass((c) => box([0.8, 0.22, 0.5], c, [1.5, 9.25, 0]), "#f5f1e2", true, "#ffe2a0");
};
const buildBoat = (color: string, trim: string) => (kit: Kit) => {
  kit.add(
    ...range(11).flatMap((i) => {
      const p = (i - 5) / 5;
      const w = 2.5 * (1 - p * p * 0.86);
      const y = 1 + p * p * 1.5;
      return [
        box([1.02, 1.3, w], color, [i - 5, y, 0], [0, 0, p * 0.4], 0.12),
        box([1.05, 0.24, w + 0.16], trim, [i - 5, y + 0.66, 0], [0, 0, p * 0.4], 0.05),
      ];
    }),
    ...[-2.2, 0, 2.2].map((x) => box([0.5, 0.18, 2.5], "#8a5a34", [x, 1.75, 0])),
    box([7, 0.16, 0.16], "#c9a06a", [0.6, 2.2, 0.8], [0, 0.12, 0.05]),
  );
};
const BOATS = [buildBoat("#2f8fd0", "#ffd23c"), buildBoat("#d9483b", "#fff6df")];

const Lane = ({ dark, people }: { dark: boolean; people: boolean }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const ground = useMemo(() => {
    const r = (k: string) => random(`lane-${k}`);
    return merge([
      box([260, 1, 300], "#6fae4a", [0, -0.56, -70], undefined, 0),
      box([11, 1, 300], "#c98a5c", [0, -0.5, -70], undefined, 0),
      ...[-1, 1].map((s) => box([0.5, 0.3, 300], "#a56a42", [s * 5.6, 0.02, -70], undefined, 0)),
      // Tyre tracks and stones
      ...[-1.9, 1.9].map((x) => box([0.9, 0.02, 300], "#b87a4e", [x, 0.005, -70], undefined, 0)),
      ...range(40).map((i) =>
        ball(
          0.09 + r(`s${i}`) * 0.16,
          "#b58c6a",
          [(r(`x${i}`) - 0.5) * 10, 0.02, 6 - r(`z${i}`) * 44],
          true,
        ),
      ),
      ...range(90).map((i) => {
        const s = i % 2 ? 1 : -1;
        return box(
          [0.3, 0.5 + r(`g${i}`) * 0.5, 0.3],
          i % 3 ? "#4f9a3f" : "#86c25a",
          [s * (5.9 + r(`gx${i}`) * 0.9), 0.25, 7 - r(`gz${i}`) * 60],
          [0, r(`gt${i}`) * 3, 0.2 * s],
          0.08,
        );
      }),
      // Hills far away
      ...range(9).map((i) =>
        ball(24 + r(`h${i}`) * 14, i % 2 ? "#5f9f62" : "#4f8f5a", [-120 + i * 30, -10, -150], true),
      ),
    ]);
  }, []);
  return (
    <>
      <Solid geometry={ground} roughness={0.95} wear={GROUND_WEAR} />
      {range(5).flatMap((i) =>
        [-1, 1].map((s) => (
          <Built
            key={`${i}${s}`}
            build={buildWall}
            dark={dark}
            wear={WALL_WEAR}
            position={[s * 7.4, 0, 3 - i * 13.5]}
          />
        )),
      )}
      {range(6).map((i) => (
        <Built
          key={i}
          build={HOUSES[i % 4]}
          dark={dark}
          wear={WALL_WEAR}
          position={[i % 2 ? 16.5 : -16.5, 0, -9 - Math.floor(i / 2) * 21 - (i % 2) * 6]}
          rotation={[0, i % 2 ? -1.1 : 1.1, 0]}
        />
      ))}
      {/* A house at the end of the lane, where it turns */}
      <Built build={HOUSES[0]} dark={dark} wear={WALL_WEAR} position={[1, 0, -70]} />
      {(
        [
          [-10.5, -3, 0.4],
          [10.6, -8, 2.7],
          [-11, -24, 1.2],
          [11, -29, 3.6],
          [-12, -46, 0.2],
          [13, -52, 2.2],
          [-24, -34, 5],
          [25, -20, 4],
        ] as const
      ).map(([x, z, turn]) => (
        <Built
          key={x}
          build={buildPalm}
          dark={dark}
          position={[x, -0.2, z]}
          rotation={[0, turn, 0]}
        />
      ))}
      {[-1, 1].flatMap((s) =>
        range(3).map((i) => (
          <Built
            key={`${s}${i}`}
            build={TREES[i]}
            dark={dark}
            position={[s * (24 + i * 5), -0.2, -14 - i * 26]}
          />
        )),
      )}
      {range(3).map((i) => (
        <Built key={i} build={buildPole} dark={dark} position={[-6.3, 0, -7 - i * 22]} />
      ))}
      {people ? (
        <>
          <Townsperson
            person={{
              kind: "sari",
              colors: ["#8f3f9e", "#f0c040", "#b0754a"],
              x: 3.9,
              z: -17,
              turn: -0.6,
              chat: true,
            }}
            index={1}
            t={t}
          />
          <Townsperson
            person={{
              kind: "man",
              colors: ["#7fb0dc", "#f2efe6", "#8f5a38"],
              x: 2.3,
              z: -17.6,
              turn: 0.8,
              chat: true,
            }}
            index={2}
            t={t}
          />
          <Townsperson
            person={{
              kind: "student",
              colors: ["#f2efe6", "#2f4f8a", "#c98f63"],
              x: -3.6,
              z: -25,
              turn: 0.4,
            }}
            index={3}
            t={t}
          />
        </>
      ) : null}
      {dark ? (
        <>
          <pointLight position={[-4.8, 8.6, -6]} color="#ffb964" intensity={260} distance={26} />
          <pointLight position={[-4.8, 8.6, -28]} color="#ffb964" intensity={320} distance={30} />
        </>
      ) : null}
    </>
  );
};

const Beach = ({ dark, people }: { dark: boolean; people: boolean }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const { sand, foam } = useMemo(() => {
    const r = (k: string) => random(`beach-${k}`);
    return {
      sand: merge([
        box([300, 1, 70], "#ecd09a", [0, -0.5, 16], undefined, 0),
        box([300, 1, 10], "#cfa978", [0, -0.62, -22], [0.03, 0, 0], 0),
        ...range(50).map((i) => {
          const s = 0.4 + r(`d${i}`) * 1.1;
          return ball(
            s,
            "#e3c388",
            [(r(`x${i}`) - 0.5) * 50, -s * 0.72, 8 - r(`z${i}`) * 24],
            true,
          );
        }),
        ...range(26).map((i) =>
          ball(
            0.1,
            ["#ffffff", "#f2a48a", "#f7d9b0"][i % 3],
            [(r(`c${i}`) - 0.5) * 22, 0.03, 5 - r(`e${i}`) * 18],
            true,
          ),
        ),
      ]),
      foam: merge(
        range(60).map((i) =>
          box(
            [3.4, 0.24, 0.6 + r(`f${i}`) * 0.7],
            "#ffffff",
            [-88 + i * 3, 0, Math.sin(i * 0.8) * 0.8 + r(`o${i}`) * 0.5],
            [0, Math.cos(i * 0.8) * 0.2, 0],
            0.1,
          ),
        ),
      ),
    };
  }, []);
  return (
    <>
      <Solid geometry={sand} roughness={0.95} wear={GROUND_WEAR} />
      <mesh position={[0, -0.32, -125]} receiveShadow>
        <boxGeometry args={[420, 0.4, 210]} />
        <meshStandardMaterial color={dark ? "#1d4f8f" : "#2fa3c4"} roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.3, -26]}>
        <boxGeometry args={[420, 0.42, 14]} />
        <meshStandardMaterial color={dark ? "#2f6fa8" : "#6fd0d4"} roughness={0.25} />
      </mesh>
      {range(7).map((i) => (
        <group
          key={i}
          position={[
            Math.sin(t * 0.4 + i) * 1.5 - i * 1.7,
            -0.08 + (i ? Math.sin(t * 1.5 + i * 2) * 0.12 : 0),
            -19.5 - i * (4 + i * 1.7) + Math.sin(t * 0.9 + i * 1.9) * 1.1,
          ]}
        >
          <Solid geometry={foam} roughness={0.8} />
        </group>
      ))}
      <Built build={BOATS[0]} dark={dark} position={[-7.2, 0, -11]} rotation={[0, 0.5, 0.06]} />
      <Built build={BOATS[1]} dark={dark} position={[8, 0, -13]} rotation={[0, -0.45, -0.05]} />
      <Built
        build={BOATS[1]}
        dark={dark}
        position={[-14, Math.sin(t) * 0.25 - 0.6, -62]}
        rotation={[Math.sin(t * 1.2) * 0.06, 0.2, 0]}
      />
      {(
        [
          [-11, -4, 0.3],
          [12, -6, 2.9],
          [-17, -12, 0.9],
          [19, -13, 3.4],
          [-26, -7, 0.1],
        ] as const
      ).map(([x, z, turn]) => (
        <Built
          key={x}
          build={buildPalm}
          dark={dark}
          position={[x, -0.3, z]}
          rotation={[0, turn, 0]}
        />
      ))}
      {people
        ? (
            [
              ["tee", "#e2583e", "#3f5f9a", -2.8, -15, 2.8],
              ["churidar", "#f0c040", "#fff0d2", -4.1, -15.4, 2.6],
              ["man", "#6fc0a0", "#f2efe6", 4.2, -9.6, -0.5],
              ["student", "#7f5bc0", "#f2efe6", 2.4, -16, 3.3],
            ] as const
          ).map(([kind, main, second, x, z, turn], i) => (
            <Townsperson
              key={i}
              person={{ kind, colors: [main, second, "#b0754a"], x, z, turn, chat: i !== 3 }}
              index={i}
              t={t}
            />
          ))
        : null}
    </>
  );
};

export const Outdoors = ({
  spot,
  time,
  people = true,
}: {
  spot: OutdoorSpot;
  time: VillageTime;
  people?: boolean;
}) => {
  const dark = time !== "morning";
  return (
    <>
      <Sky time={time} />
      {spot === "beach" ? (
        <Beach dark={dark} people={people} />
      ) : (
        <Lane dark={dark} people={people} />
      )}
      {time === "storm" ? <Rain /> : null}
    </>
  );
};

const SEATED = [
  ["man", "#7fb0dc", "#f2efe6", "#b0754a", -4.5, 0],
  ["sari", "#8f3f9e", "#f0c040", "#c98f63", 4.5, 0],
  ["student", "#f2efe6", "#2f4f8a", "#8f5a38", 2.9, 1],
  ["tee", "#e2583e", "#f4f0e4", "#b0754a", -2.9, 1],
  ["churidar", "#f08a3c", "#fff0d2", "#c98f63", -4.5, 2],
  ["man", "#6fc0a0", "#4a4f63", "#8f5a38", 4.5, 2],
] as const;

/** Inside a town bus, on the way: people stand in the aisle and the lane passes the windows */
export const Bus = ({ dark }: { dark: boolean }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const { body, outside } = useMemo(() => {
    const RED = "#c8322b";
    const side = (s: number): Parts => [
      box([0.4, 3.4, 40], RED, [s * 6.1, 1.7, 4], undefined, 0),
      box([0.5, 0.3, 40], "#f2c230", [s * 6.05, 3.3, 4], undefined, 0),
      box([0.4, 2.4, 40], "#f6e7c4", [s * 6.1, 8.4, 4], undefined, 0),
      ...range(12).map((i) => box([0.42, 4.2, 0.4], "#f2c230", [s * 6.1, 5.4, -14.5 + i * 3.4])),
      ...[4.2, 4.9].map((y) => box([0.12, 0.1, 40], "#c9ccd2", [s * 6, y, 4], undefined, 0)),
      // Bar with handles
      tube([0.09, 0.09, 40], "#d8dbe0", [s * 2, 8.4, 4], [Math.PI / 2, 0, 0]),
      ...range(9).flatMap((i) => [
        box([0.1, 0.8, 0.14], "#3b3f4a", [s * 2, 8, -13 + i * 2.2]),
        box([0.12, 0.42, 0.56], "#f2c230", [s * 2, 7.45, -13 + i * 2.2], undefined, 0.05),
      ]),
      ...range(4).flatMap((i) => {
        const z = -4.2 - i * 3.3;
        return [
          box([2.9, 0.5, 1.6], "#2f5fa8", [s * 4.2, 1.35, z], undefined, 0.14),
          box([2.9, 2.5, 0.45], "#3a6fbe", [s * 4.2, 2.6, z - 0.85], [-0.08, 0, 0], 0.14),
          box([2.9, 0.14, 0.2], "#d8dbe0", [s * 4.2, 4, z - 0.95]),
          ...[-1.1, 1.1].map((x) => box([0.16, 1.2, 1.2], "#5b5f6a", [s * 4.2 + x, 0.6, z])),
        ];
      }),
      box([0.16, 8.4, 0.16], "#f2c230", [s * 2.5, 4.4, -2.9]),
    ];
    return {
      body: merge([
        box([12.6, 0.3, 40], "#6d6f78", [0, -0.15, 4], undefined, 0),
        ...range(7).map((i) =>
          box([0.1, 0.03, 40], "#85878f", [-1.5 + i * 0.5, 0.01, 4], undefined, 0),
        ),
        box([12.6, 0.3, 40], "#f6e7c4", [0, 9.7, 4], undefined, 0),
        ...[-1, 1].flatMap(side),
        // Back of the bus with a window
        box([12.6, 3.6, 0.4], RED, [0, 1.8, -16], undefined, 0),
        box([12.6, 2.6, 0.4], "#f6e7c4", [0, 8.4, -16], undefined, 0),
        ...[-5.2, -1.7, 1.7, 5.2].map((x) => box([0.5, 4, 0.42], "#f2c230", [x, 5.4, -16])),
      ]),
      outside: merge(
        range(14).flatMap((i): Parts => {
          const x = (i % 2 ? 1 : -1) * (13 + random(`bus-x-${i}`) * 9);
          const z = i * 9;
          return i % 4 > 1
            ? [
                box([8, 6, 7], ["#f3e3c0", "#bfe0c9", "#f2c9b4"][i % 3], [x * 1.3, 3, z]),
                box([9.5, 1.3, 8.5], "#b5533c", [x * 1.3, 6.6, z]),
              ]
            : [
                tube([0.4, 0.55, 11], "#8c7257", [x, 5.5, z]),
                ball(3, "#4a9e50", [x, 10.5, z]),
                ball(2.2, "#5fb055", [x + 1.6, 9, z + 1]),
              ];
        }),
      ),
    };
  }, []);
  // 14 pieces with 9 between them: after 126 the row repeats
  const way = (t * 15) % 126;
  const bump = Math.sin(t * 17) * 0.012 + Math.sin(t * 5.3) * 0.02;
  return (
    <>
      <mesh position={[0, 20, -120]}>
        <boxGeometry args={[400, 160, 1]} />
        <meshBasicMaterial color={dark ? "#1d3180" : "#5fbdf0"} fog={false} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 60, 20, 0]}>
          <boxGeometry args={[1, 160, 300]} />
          <meshBasicMaterial color={dark ? "#1d3180" : "#5fbdf0"} fog={false} />
        </mesh>
      ))}
      <mesh position={[0, -1.2, 0]}>
        <boxGeometry args={[120, 1, 300]} />
        <meshStandardMaterial color="#6fae4a" />
      </mesh>
      {[0, 1].map((n) => (
        <group key={n} position={[0, -0.8, 20 - way - n * 126 + 0]}>
          <Solid geometry={outside} />
        </group>
      ))}
      <group position={[0, bump, 0]}>
        <Solid geometry={body} roughness={0.5} />
        {SEATED.map(([kind, main, second, skin, x, row], i) => (
          <group key={i} position={[0, 0.35, 0]}>
            <Townsperson
              person={{
                kind,
                colors: [main, second, skin],
                x,
                z: -4.3 - row * 3.3,
                chat: i % 2 > 0,
              }}
              index={i}
              t={t}
            />
          </group>
        ))}
      </group>
    </>
  );
};
