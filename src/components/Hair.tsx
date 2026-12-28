import { useMemo } from "react";
import { random } from "remotion";
import { Block, COLORS, type Vec3 } from "./Block";
import { useLook } from "./looks";
import { lock, merge, Solid } from "./solid";

type Tuft = { at: Vec3; size: Vec3; tilt?: Vec3; radius?: number };
const SIDES = [-1, 1] as const;

/** Rounded pieces that alternate between the two hair colors. */
const Tufts = ({ list }: { list: Tuft[] }) => {
  const { hair, hairLight } = useLook().colors;
  return (
    <>
      {list.map(({ at, size, tilt, radius = 0.1 }, i) => (
        <Block
          key={i}
          size={size}
          color={i % 2 ? hairLight : hair}
          position={at}
          rotation={tilt}
          radius={radius}
        />
      ))}
    </>
  );
};

const RIBS = new Array(17).fill(0).map((_, i) => i / 8 - 1);

/** Rounded slabs side by side in both directions, so every side shows knitted ribs. */
const Knit = ({
  y,
  h,
  w,
  d,
  dome = 0,
  color,
}: {
  y: number;
  h: number;
  w: number;
  d: number;
  dome?: number;
  color: string;
}) => (
  <>
    {RIBS.map((v) => {
      const drop = dome * v ** 4;
      return (
        <group key={v}>
          <Block
            size={[(w / 17) * 1.02, h - drop, d - drop * 0.5]}
            color={color}
            fabric
            position={[(v * w * 8) / 17, y - drop / 2, 0]}
            radius={0.055}
          />
          <Block
            size={[w - drop * 0.5, h - drop - 0.03, (d / 17) * 1.12]}
            color={color}
            fabric
            // Stops short of the front and back, where the other slabs show their ribs
            position={[0, y - drop / 2, (v * d * 6.6) / 17]}
            radius={0.055}
          />
        </group>
      );
    })}
  </>
);

/** Knitted hat: smooth fold-up cuff, finely ribbed crown and a pom-pom. Sits on the 2-unit-tall head. */
const Beanie = () => (
  <group>
    <Block
      size={[2.42, 0.42, 2.22]}
      color={COLORS.hatCuff}
      fabric
      position={[0, 1.8, 0]}
      radius={0.17}
    />
    <Knit y={2.24} h={0.84} w={2.24} d={2.04} dome={0.3} color={COLORS.hat} />
    <Knit y={2.84} h={0.44} w={0.62} d={0.62} dome={0.14} color={COLORS.pom} />
  </group>
);

/** Separate tufts that show below the hat. The forehead stays mostly clear for the eyebrows. */
const HatHair = () => (
  <group>
    {(
      [
        [-0.92, 1.46, 0.3, 0.4, 0.14],
        [-0.68, 1.61, 0.26, 0.28, -0.1],
        [-0.1, 1.52, 0.3, 0.28, 0.35],
        [0.14, 1.55, 0.26, 0.24, -0.25],
        [0.68, 1.61, 0.26, 0.28, 0.1],
        [0.92, 1.46, 0.3, 0.4, -0.14],
      ] as const
    ).map(([x, y, w, h, tilt], i) => (
      <Block
        key={x}
        size={[w, h, 0.18]}
        color={i % 2 ? COLORS.hairLight : COLORS.hair}
        position={[x, y, 0.93]}
        rotation={[0, 0, tilt]}
        radius={0.08}
      />
    ))}
    {([-1, 1] as const).flatMap((side) =>
      [0.95, 0.85, 0.66, 0.5].map((h, i) => (
        <Block
          key={`${side}-${h}`}
          size={[0.2, h, 0.4]}
          color={i % 2 ? COLORS.hairLight : COLORS.hair}
          position={[side * 1.03, 1.62 - h / 2, -0.72 + i * 0.36]}
          radius={0.09}
        />
      )),
    )}
    {[-0.8, -0.4, 0, 0.4, 0.8].map((x, i) => (
      <Block
        key={x}
        size={[0.44, i % 2 ? 1.12 : 0.98, 0.24]}
        color={i % 2 ? COLORS.hairLight : COLORS.hair}
        position={[x, i % 2 ? 1.06 : 1.13, -0.95]}
        radius={0.1}
      />
    ))}
  </group>
);

/** Smooth cap, side locks and fringe, with a bunch and tie on each side and a bow on top. */
const Pigtails = () => {
  const { hair, hairLight, scarf, scarfDark } = useLook().colors;
  return (
    <>
      <Block size={[2.26, 0.62, 2.08]} color={hair} position={[0, 1.93, 0]} radius={0.24} />
      <Block size={[1.86, 0.3, 1.7]} color={hairLight} position={[0, 2.23, -0.05]} radius={0.14} />
      <Tufts
        list={[
          // Fringe
          ...[-0.82, -0.42, 0, 0.42, 0.82].map((x, i): Tuft => ({
            at: [x, i % 4 === 0 ? 1.56 : 1.66, 0.98],
            size: [0.44, i % 4 === 0 ? 0.5 : 0.36, 0.2],
            tilt: [0, 0, x * -0.12],
          })),
          // Sides
          ...SIDES.flatMap((s): Tuft[] => [
            { at: [s * 1.05, 1.3, 0.68], size: [0.2, 1, 0.34] },
            { at: [s * 1.05, 1.25, 0.28], size: [0.2, 1.1, 0.44] },
            { at: [s * 1.05, 1.15, -0.2], size: [0.2, 1.3, 0.56] },
            { at: [s * 1.05, 1.1, -0.72], size: [0.2, 1.4, 0.52] },
          ]),
          // Back
          ...[-0.84, -0.42, 0, 0.42, 0.84].map((x, i): Tuft => ({
            at: [x, 1.05, -0.97],
            size: [0.46, i % 2 ? 1.6 : 1.48, 0.26],
          })),
        ]}
      />
      {SIDES.map((s) => (
        <group key={s} position={[s * 1.24, 1.86, -0.3]} rotation={[0, 0, s * 0.3]}>
          <Block size={[0.2, 0.32, 0.32]} color={scarf} radius={0.08} />
          <Block
            size={[0.54, 0.56, 0.56]}
            color={hair}
            position={[s * 0.3, -0.12, 0]}
            radius={0.2}
          />
          <Block
            size={[0.46, 0.5, 0.48]}
            color={hairLight}
            position={[s * 0.38, -0.5, 0]}
            radius={0.18}
          />
          <Block
            size={[0.3, 0.34, 0.32]}
            color={hair}
            position={[s * 0.4, -0.8, 0]}
            radius={0.13}
          />
        </group>
      ))}
      <group position={[0.6, 2.3, 0.72]} rotation={[-0.25, 0.1, -0.2]}>
        {SIDES.map((s) => (
          <Block
            key={s}
            size={[0.42, 0.4, 0.2]}
            color={scarf}
            position={[s * 0.27, 0, 0]}
            rotation={[0, 0, s * 0.3]}
            radius={0.09}
          />
        ))}
        <Block size={[0.2, 0.24, 0.26]} color={scarfDark} radius={0.08} />
      </group>
    </>
  );
};

const curl = (x: number, y: number, z: number, scale = 1): Tuft => {
  const id = `${x},${y},${z}`;
  const jitter = (k: string) => random(`curl-${id}-${k}`) - 0.5;
  const size = (0.58 + jitter("size") * 0.12) * scale;
  return {
    at: [x + jitter("x") * 0.1, y + jitter("y") * 0.14, z + jitter("z") * 0.1],
    size: [size, size, size],
    tilt: [jitter("a") * 0.8, jitter("b") * 0.8, jitter("c") * 0.8],
    radius: size * 0.36,
  };
};
const CURLS: Tuft[] = [
  ...[-0.9, -0.45, 0, 0.45, 0.9].flatMap((x) =>
    [-0.8, -0.4, 0, 0.4, 0.8].map((z) => curl(x, 2.12, z)),
  ),
  ...[-0.6, -0.2, 0.2, 0.6].flatMap((x) => [-0.55, -0.1, 0.4].map((z) => curl(x, 2.48, z))),
  ...[-0.8, -0.4, 0, 0.4, 0.8].map((x) => curl(x, 1.82, 0.9, 0.75)),
  ...SIDES.flatMap((s) => [
    ...[-0.75, -0.32, 0.12, 0.55].map((z) => curl(s * 1.05, 1.78, z, 0.85)),
    ...[-0.75, -0.35].map((z) => curl(s * 1.03, 1.38, z, 0.8)),
  ]),
  ...[1.8, 1.4, 1.0].flatMap((y) => [-0.8, -0.4, 0, 0.4, 0.8].map((x) => curl(x, y, -0.95, 0.85))),
];
const Curls = () => (
  <>
    <Block
      size={[2.14, 0.6, 1.94]}
      color={useLook().colors.hair}
      position={[0, 1.95, 0]}
      radius={0.2}
    />
    <Tufts list={CURLS} />
  </>
);

/** Chunky spikes, overlapping and all swept to one side, tallest along the middle. */
const SPIKES: Tuft[] = [
  ...[-0.62, -0.05, 0.52].flatMap((z, row) =>
    [-0.78, -0.26, 0.26, 0.78].map((x, i): Tuft => ({
      at: [x + 0.05, 2.2 + (Math.abs(x) < 0.5 ? 0.14 : 0) + (row === 2 ? 0.06 : 0), z],
      size: [0.6, 0.62 + ((i + row) % 2) * 0.12, 0.68],
      tilt: [row === 2 ? -0.35 : 0.2, 0, -0.5 - x * 0.25],
      radius: 0.17,
    })),
  ),
  // Swept fringe
  ...[-0.8, -0.4, 0, 0.4, 0.8].map((x, i): Tuft => ({
    at: [x, 1.76 - (i % 2) * 0.04, 0.98],
    size: [0.34, 0.5, 0.22],
    tilt: [0, 0, 0.45],
    radius: 0.09,
  })),
  ...SIDES.flatMap((s) =>
    [0.95, 0.82, 0.64, 0.46].map((h, i): Tuft => ({
      at: [s * 1.04, 1.85 - h / 2, -0.72 + i * 0.4],
      size: [0.2, h, 0.44],
      radius: 0.09,
    })),
  ),
  ...[-0.8, -0.4, 0, 0.4, 0.8].map((x, i): Tuft => ({
    at: [x, 1.42, -0.97],
    size: [0.44, i % 2 ? 1.1 : 0.92, 0.26],
  })),
];
const Spikes = () => (
  <>
    <Block
      size={[2.18, 0.5, 2]}
      color={useLook().colors.hair}
      position={[0, 1.93, 0]}
      radius={0.18}
    />
    <Tufts list={SPIKES} />
  </>
);

/** Smooth short hair. With `low` it leaves room for a hat. */
const Crop = ({ low = false }: { low?: boolean }) => {
  const { hair } = useLook().colors;
  return (
    <>
      {low ? null : (
        <>
          <Block size={[2.2, 0.5, 2.02]} color={hair} position={[0, 1.95, 0]} radius={0.2} />
          <Tufts
            list={[-0.8, -0.4, 0, 0.4, 0.8].map((x, i) => ({
              at: [x, 1.8 - (i % 2) * 0.05, 0.97],
              size: [0.44, 0.34, 0.18],
            }))}
          />
        </>
      )}
      <Tufts
        list={[
          ...SIDES.flatMap((s) =>
            [0.9, 0.78, 0.6].map((h, i): Tuft => ({
              at: [s * 1.04, 1.8 - h / 2, -0.7 + i * 0.44],
              size: [0.2, h, 0.48],
            })),
          ),
          ...[-0.8, -0.4, 0, 0.4, 0.8].map((x, i): Tuft => ({
            at: [x, 1.35, -0.97],
            size: [0.44, i % 2 ? 1.1 : 0.96, 0.24],
          })),
        ]}
      />
    </>
  );
};

/** Neat hair of pointed locks, parted on one side and combed over. */
const SidePart = () => {
  const { hair, hairLight } = useLook().colors;
  const locks = useMemo(() => {
    const r = (k: string) => random(`part-${k}`) - 0.5;
    const shade = (i: number) => [hair, hairLight, hair][i % 3];
    const list = [];
    // From the parting over the top, in two layers
    for (const layer of [0, 1])
      for (let i = 0; i < 9; i++) {
        const z = -0.86 + i * 0.22;
        list.push(
          lock(
            [0.34, 1.95 - layer * 0.35 + r(`l${i}${layer}`) * 0.3, 0.42],
            shade(i + layer),
            [0.68 - layer * 0.12, 2.16 + layer * 0.17, z],
            [0, r(`a${i}${layer}`) * 0.2, -1.72 + layer * 0.06 + r(`b${i}${layer}`) * 0.08],
            [0.42 + layer * 0.08, 0],
          ),
        );
      }
    // The short side of the parting
    for (let i = 0; i < 7; i++)
      list.push(
        lock(
          [0.26, 0.95 + r(`s${i}`) * 0.2, 0.42],
          shade(i),
          [0.72, 2.28, -0.8 + i * 0.27],
          [0, 0, 0.75],
          [-0.3, 0],
        ),
      );
    // Fringe, swept to one side
    for (let i = 0; i < 8; i++)
      list.push(
        lock(
          [0.42, 0.72 + r(`f${i}`) * 0.24, 0.26],
          shade(i + 1),
          [0.72 - i * 0.2, 2.16 - (i > 5 ? 0.04 : 0), 0.93],
          [-0.12, 0, -0.62 + r(`t${i}`) * 0.2],
          [0.06, -0.02],
        ),
      );
    // Sides and back
    for (const s of SIDES)
      for (let i = 0; i < 6; i++)
        list.push(
          lock(
            [0.24, 1.15 - i * 0.12 + r(`d${s}${i}`) * 0.16, 0.42],
            shade(i),
            [s * 1.02, 2, -0.82 + i * 0.3],
            [0.08, 0, s * 0.05],
            [s * -0.04, 0],
          ),
        );
    for (let i = 0; i < 9; i++)
      list.push(
        lock(
          [0.38, 1.28 + r(`k${i}`) * 0.26, 0.28],
          shade(i),
          [-0.88 + i * 0.22, 2, -0.94],
          [-0.06, 0, r(`m${i}`) * 0.2],
          [0, 0.06],
        ),
      );
    return merge(list);
  }, [hair, hairLight]);
  return (
    <>
      <Block size={[2.14, 0.5, 1.96]} color={hair} position={[0, 1.95, 0]} radius={0.2} />
      <Solid geometry={locks} roughness={0.42} />
    </>
  );
};

/** Small loose tips that stick out of the curls */
const CurlTips = () => {
  const { hair, hairLight } = useLook().colors;
  const tips = useMemo(
    () =>
      merge(
        new Array(46).fill(0).map((_, i) => {
          const r = (k: string) => random(`tip-${i}-${k}`);
          const a = r("a") * Math.PI * 2;
          const up = 0.15 + r("u") * 1.25;
          const at: Vec3 = [
            Math.cos(a) * Math.cos(up) * 1.12,
            1.86 + Math.sin(up) * 0.86,
            Math.sin(a) * Math.cos(up) * 1.02,
          ];
          // Points outward, with a twist
          return lock(
            [0.24, 0.24 + r("l") * 0.12, 0.2],
            i % 2 ? hairLight : hair,
            at,
            [Math.sin(a) * -(up + 1.2), 0, Math.cos(a) * (up + 1.2)],
            [(r("b") - 0.5) * 0.36, (r("c") - 0.5) * 0.36],
          );
        }),
      ),
    [hair, hairLight],
  );
  return <Solid geometry={tips} roughness={0.42} />;
};

/** Cap of the Kerala police: blue, with a badge */
const PoliceCap = () => {
  const { hat = "#28406a", hatBand = "#f0c040" } = useLook();
  return (
    <>
      <Crop low />
      <Block size={[2.3, 0.34, 2.12]} color={hat} position={[0, 1.94, 0]} radius={0.1} />
      <Block size={[2.6, 0.42, 2.4]} color={hat} position={[0, 2.26, 0]} radius={0.18} />
      <Block
        size={[1.9, 0.1, 0.7]}
        color="#1b2434"
        position={[0, 1.82, 1.2]}
        rotation={[0.2, 0, 0]}
      />
      <Block size={[0.34, 0.34, 0.1]} color={hatBand} position={[0, 2.16, 1.2]} radius={0.05} />
    </>
  );
};

/** Hair parted in the middle, with a bun on top. */
const Bun = () => {
  const { hair, hairLight, scarf } = useLook().colors;
  return (
    <>
      <Crop low />
      <Block size={[2.22, 0.56, 2.04]} color={hair} position={[0, 1.95, 0]} radius={0.24} />
      {SIDES.map((s) => (
        <group key={s}>
          <Block
            size={[1.16, 0.42, 0.24]}
            color={hairLight}
            position={[s * 0.56, 1.74, 0.95]}
            rotation={[0, 0, s * -0.22]}
            radius={0.12}
          />
          <Block
            size={[0.24, 0.8, 0.5]}
            color={hair}
            position={[s * 1.04, 1.35, 0.55]}
            radius={0.1}
          />
        </group>
      ))}
      <Block size={[1.02, 0.24, 1.02]} color={scarf} position={[0, 2.26, -0.25]} radius={0.1} />
      <Block size={[1.1, 0.85, 1.1]} color={hairLight} position={[0, 2.62, -0.25]} radius={0.34} />
      <Block size={[0.7, 0.3, 0.7]} color={hair} position={[0, 3.05, -0.25]} radius={0.14} />
    </>
  );
};

/** Two big round puffs of small curls, with a band around each */
const Puffs = () => {
  const { hair, hairLight, coat } = useLook().colors;
  return (
    <>
      <Crop low />
      <Block size={[2.18, 0.5, 2.02]} color={hair} position={[0, 1.93, 0]} radius={0.22} />
      <Tufts
        list={[-0.8, -0.48, -0.16, 0.16, 0.48, 0.8].map((x, i) => ({
          at: [x, 1.78 - (i % 2) * 0.06, 0.96],
          size: [0.38, 0.34, 0.24],
          radius: 0.14,
        }))}
      />
      {SIDES.map((s) => (
        <group key={s} position={[s * 0.98, 2.42, -0.1]} rotation={[0, 0, s * -0.6]}>
          <Block size={[0.7, 0.2, 0.7]} color={coat} position={[0, -0.26, 0]} radius={0.09} />
          <Block size={[1.05, 0.9, 1.05]} color={hair} position={[0, 0.34, 0]} radius={0.4} />
          {new Array(26).fill(0).map((_, i) => {
            const up = 1 - (i / 25) * 1.6;
            const a = i * 2.4;
            const flat = Math.sqrt(Math.max(0, 1 - up * up));
            return (
              <Block
                key={i}
                size={[0.38, 0.36, 0.38]}
                color={i % 2 ? hairLight : hair}
                position={[Math.cos(a) * flat * 0.55, 0.36 + up * 0.48, Math.sin(a) * flat * 0.55]}
                rotation={[a, i, 0]}
                radius={0.14}
              />
            );
          })}
        </group>
      ))}
    </>
  );
};

/** Straight wet strands stuck to the head. */
const Wet = () => (
  <>
    <Crop low />
    <Block
      size={[2.18, 0.44, 2]}
      color={useLook().colors.hair}
      position={[0, 1.96, 0]}
      radius={0.18}
    />
    <Tufts
      list={[-0.86, -0.5, -0.12, 0.3, 0.66, 0.92].map((x, i) => ({
        at: [x, 1.68 - (i % 3) * 0.05, 0.98],
        size: [0.26, 0.5 + (i % 3) * 0.1, 0.16],
        tilt: [0, 0, 0.12],
      }))}
    />
  </>
);

/** A hat with its brim at y = 0. */
export const Hat = ({ kind }: { kind: "topHat" | "wideHat" }) => {
  const { hat = "#222", hatBand = "#999" } = useLook();
  const top = kind === "topHat";
  return (
    <>
      <Block size={top ? [2.9, 0.2, 2.6] : [3.5, 0.2, 3.1]} color={hat} radius={0.09} />
      <Block
        size={top ? [2.05, 1.75, 1.9] : [2.15, 0.95, 1.95]}
        color={hat}
        position={[0, top ? 0.9 : 0.5, 0]}
        radius={top ? 0.14 : 0.28}
      />
      <Block
        size={top ? [2.1, 0.34, 1.95] : [2.2, 0.26, 2]}
        color={hatBand}
        position={[0, top ? 0.28 : 0.24, 0]}
        radius={0.07}
      />
    </>
  );
};

const Helmet = () => {
  const { hat = "#aaa", hatBand = "#d33" } = useLook();
  return (
    <>
      <Crop low />
      <Block
        size={[2.36, 0.8, 2.16]}
        color={hat}
        roughness={0.35}
        metalness={0.35}
        position={[0, 2.02, 0]}
        radius={0.28}
      />
      <Block
        size={[2.5, 0.24, 2.3]}
        color={hat}
        roughness={0.35}
        metalness={0.35}
        position={[0, 1.72, 0]}
        radius={0.1}
      />
      <Block size={[0.3, 0.6, 1.9]} color={hatBand} position={[0, 2.6, -0.1]} radius={0.12} />
    </>
  );
};

const Mustache = () => {
  const { hair, hairLight } = useLook().colors;
  return (
    <>
      {SIDES.map((s) => (
        <group key={s}>
          <Block
            size={[0.42, 0.2, 0.16]}
            color={hair}
            position={[s * 0.2, 0.76, 1]}
            rotation={[0, 0, s * -0.2]}
            radius={0.07}
          />
          <Block
            size={[0.26, 0.15, 0.14]}
            color={hairLight}
            position={[s * 0.47, 0.73, 0.99]}
            rotation={[0, 0, s * 0.35]}
            radius={0.06}
          />
        </group>
      ))}
    </>
  );
};

/** Everything on top of the 2-unit-tall head. */
export const Hair = () => {
  const { hair, mustache, outfit } = useLook();
  return (
    <>
      {hair === "beanie" ? (
        <>
          <HatHair />
          <Beanie />
        </>
      ) : null}
      {hair === "pigtails" ? <Pigtails /> : null}
      {hair === "curls" ? <Curls /> : null}
      {hair === "curls" && outfit ? <CurlTips /> : null}
      {hair === "spikes" ? <Spikes /> : null}
      {hair === "bun" ? <Bun /> : null}
      {hair === "crop" ? <Crop /> : null}
      {hair === "sidePart" ? <SidePart /> : null}
      {hair === "policeCap" ? <PoliceCap /> : null}
      {outfit === "sari" ? (
        <Block size={[0.15, 0.15, 0.05]} color="#c8242c" position={[0, 1.5, 0.93]} radius={0.06} />
      ) : null}
      {hair === "puffs" ? <Puffs /> : null}
      {hair === "wet" ? <Wet /> : null}
      {hair === "helmet" ? <Helmet /> : null}
      {hair === "topHat" || hair === "wideHat" ? (
        <>
          <Crop low />
          <group position={[0, 1.84, 0]} rotation={[-0.05, 0, 0]}>
            <Hat kind={hair} />
          </group>
        </>
      ) : null}
      {mustache ? <Mustache /> : null}
    </>
  );
};
