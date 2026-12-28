import { useLayoutEffect, useMemo, useRef } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import {
  BackSide,
  BufferAttribute,
  type BufferGeometry,
  Color,
  ExtrudeGeometry,
  type InstancedMesh,
  Object3D,
  PlaneGeometry,
  Shape,
  SphereGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Block, type Vec3 } from "../components/Block";

/**
 * A village street that climbs from a river to an old castle.
 * The street runs along z: river at z = 24 to 40, flat from 24 to -12, then uphill to the castle.
 */
export type VillageTime = "morning" | "night" | "storm";
export type VillageSpot = "street" | "door" | "river" | "castle";

const range = (n: number) => new Array(n).fill(0).map((_, i) => i);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const BANK = 24;
const HILL_START = -12;
const HILL_END = -64;
const HILL_HEIGHT = 14;
const STREET = 7.6;

const climb = (z: number) => {
  const t = clamp01((HILL_START - z) / (HILL_START - HILL_END));
  return t * t * (3 - 2 * t);
};
/** Height of the street */
const heightAt = (z: number) => climb(z) * HILL_HEIGHT;
/** The street winds a little on the hill */
const bendAt = (z: number) =>
  Math.sin((HILL_START - z) * 0.085) * 3.2 * clamp01((HILL_START - z) / 14);
const slopeAt = (z: number) => Math.atan((heightAt(z - 0.5) - heightAt(z + 0.5)) / 1);

/** Where the characters stand. The set moves, so they always stand at the origin and the camera looks along -z. */
const SPOTS: Record<VillageSpot, { x: number; z: number; turn: number }> = {
  /** In the street, looking up to the castle */
  street: { x: 0, z: 0, turn: 0 },
  /** Beside the door of a house, which is on the right */
  door: { x: -4.4, z: -1.2, turn: -Math.PI / 2 },
  /** On the river bank, looking out over the water */
  river: { x: 0, z: 20, turn: Math.PI },
  /** In front of the castle gate */
  castle: { x: 0, z: -66, turn: 0 },
};

export type Item = { position: Vec3; rotation?: Vec3; scale?: Vec3; color?: string };

/** Many copies of one shape, drawn together so that they stay fast. */
export const Many = ({
  geometry,
  items,
  roughness = 0.8,
  opacity,
}: {
  geometry: BufferGeometry;
  items: Item[];
  roughness?: number;
  /** Set for see-through things such as rain. They cast no shadow. */
  opacity?: number;
}) => {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new Object3D();
    const color = new Color();
    items.forEach(({ position, rotation = [0, 0, 0], scale = [1, 1, 1], color: c = "#fff" }, i) => {
      dummy.position.set(...position);
      dummy.rotation.set(...rotation);
      dummy.scale.set(...scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, color.set(c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items]);
  const solid = opacity === undefined;
  return (
    <instancedMesh
      ref={ref}
      args={[geometry, undefined, items.length]}
      frustumCulled={false}
      castShadow={solid}
      receiveShadow={solid}
    >
      {solid ? (
        <meshStandardMaterial roughness={roughness} />
      ) : (
        <meshBasicMaterial transparent opacity={opacity} depthWrite={false} />
      )}
    </instancedMesh>
  );
};

export const NIGHT_LIGHTING = {
  keyPosition: [-16, 26, 14] as Vec3,
  keyColor: "#86a6ff",
  keyLight: 1.7,
  skyLight: 1,
  skyColor: "#4a6be0",
  groundColor: "#1c2450",
  fillLight: 0.3,
  fillColor: "#6f8bff",
  intensity: 0.07,
  shadowBlur: 5,
  sunSize: 0,
};

/** Pass to <Stage>. */
export const VILLAGE_STAGES = {
  night: {
    background: "#14235f",
    shadowArea: 34,
    haze: { color: "#1d3180", density: 0.0075 },
    bloom: { intensity: 0.5, threshold: 0.85, radius: 0.75 },
    exposure: 1.15,
    lighting: NIGHT_LIGHTING,
  },
  storm: {
    background: "#141c38",
    shadowArea: 34,
    haze: { color: "#26345c", density: 0.013 },
    bloom: { intensity: 0.45, threshold: 0.85, radius: 0.7 },
    exposure: 1.15,
    lighting: {
      ...NIGHT_LIGHTING,
      keyColor: "#8ea4d8",
      keyLight: 1.2,
      skyColor: "#5268a8",
      skyLight: 1.1,
    },
  },
  morning: {
    background: "#bfe2f5",
    shadowArea: 34,
    haze: { color: "#f3dcc0", density: 0.0062 },
    bloom: { intensity: 0.35, threshold: 0.92, radius: 0.7 },
    exposure: 1.02,
    lighting: {
      keyPosition: [18, 20, 16] as Vec3,
      keyColor: "#ffdcae",
      keyLight: 3.4,
      skyLight: 1.1,
      skyColor: "#dff1ff",
      groundColor: "#b9a07c",
      fillLight: 0.7,
      intensity: 0.22,
      shadowBlur: 4,
      sunSize: 0.6,
    },
  },
};

const STONES = ["#8d8f9c", "#a09fa8", "#7e818f", "#aaa39c"];
const COBBLE = new RoundedBoxGeometry(1, 0.34, 1, 3, 0.13);

const Street = ({ wet }: { wet: boolean }) => {
  const stones = useMemo(() => {
    const items: Item[] = [];
    const depth = 1.12;
    for (let row = 0; row < Math.ceil((BANK - HILL_END + 19) / depth); row++) {
      const z = BANK - 0.6 - row * depth;
      for (let col = 0; col < 12; col++) {
        const r = (k: string) => random(`stone-${row}-${col}-${k}`);
        const color = new Color(STONES[Math.floor(r("tone") * STONES.length)]);
        color.offsetHSL(0, 0, (r("light") - 0.5) * 0.06);
        items.push({
          position: [
            bendAt(z) - STREET + 0.7 + col * 1.28 + (row % 2) * 0.6,
            heightAt(z) - 0.11 + (r("y") - 0.5) * 0.05,
            z,
          ],
          rotation: [slopeAt(z) + (r("a") - 0.5) * 0.04, (r("b") - 0.5) * 0.09, 0],
          scale: [1.2 - r("w") * 0.12, 1, 1.03],
          color: `#${color.getHexString()}`,
        });
      }
    }
    return items;
  }, []);
  return <Many geometry={COBBLE} items={stones} roughness={wet ? 0.28 : 0.75} />;
};

const makeGround = () => {
  const length = 230;
  const geometry = new PlaneGeometry(240, length, 60, 115);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, 0, BANK - length / 2);
  const p = geometry.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    // The land beside the street rolls gently
    const away = clamp01((Math.abs(x) - 18) / 40);
    const roll = away * (Math.sin(x * 0.07 + z * 0.05) * 2.5 + 2.5) * clamp01((BANK - 4 - z) / 20);
    p.setY(i, heightAt(z) - 0.2 + roll);
  }
  geometry.computeVertexNormals();
  return geometry;
};
const GROUND = makeGround();

const makeGable = (width: number, rise: number, depth: number) => {
  const shape = new Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(0, rise);
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: false });
};

const HOUSE_W = 9;
const HOUSE_D = 8;
const RISE = 5.4;
const GABLE = makeGable(HOUSE_W, RISE, HOUSE_D);
const ROOF_ANGLE = Math.atan(RISE / (HOUSE_W / 2));
const ROOF_LENGTH = Math.hypot(RISE, HOUSE_W / 2) + 1.1;
const WOOD = "#6b4430";
const WOOD_DARK = "#4a2f24";
const DOOR_W = 3.1;
const DOOR_H = 5.7;

type HouseLook = { wall: string; roof: string; door: string; tall: number; lit: boolean };
const LOOKS: HouseLook[] = [
  { wall: "#f0d9b0", roof: "#c4553d", door: "#2f7fd6", tall: 8.4, lit: true },
  { wall: "#e9b9a0", roof: "#5a6fae", door: "#3f9a5a", tall: 8, lit: true },
  { wall: "#cfdcc0", roof: "#b8694a", door: "#d9483b", tall: 9, lit: false },
  { wall: "#f3e6cf", roof: "#4f8a86", door: "#e0962e", tall: 8.2, lit: true },
  { wall: "#c3cfe4", roof: "#a3485c", door: "#8a55c4", tall: 8.8, lit: true },
  { wall: "#f0cf92", roof: "#6a5a96", door: "#d9527f", tall: 7.9, lit: false },
];

export const Pane = ({
  size,
  position,
  glow,
  sky,
}: {
  size: [number, number];
  position: Vec3;
  glow: number;
  /** Color of the glass when it does not glow orange */ sky?: string;
}) => (
  <group position={position}>
    <Block size={[size[0] + 0.45, size[1] + 0.45, 0.24]} color={WOOD} radius={0.06} />
    <mesh position={[0, 0, 0.13]}>
      <planeGeometry args={size} />
      <meshStandardMaterial
        color={sky ?? (glow ? "#ffcf7a" : "#33456e")}
        emissive={sky ?? "#ffb04a"}
        emissiveIntensity={sky ? Math.max(glow, 0.45) : glow}
        roughness={0.2}
      />
    </mesh>
    <Block size={[0.13, size[1], 0.12]} color={WOOD} position={[0, 0, 0.15]} radius={0.03} />
    <Block size={[size[0], 0.13, 0.12]} color={WOOD} position={[0, 0, 0.15]} radius={0.03} />
    <Block
      size={[size[0] + 0.8, 0.2, 0.55]}
      color={WOOD_DARK}
      position={[0, -size[1] / 2 - 0.25, 0.16]}
      radius={0.06}
    />
  </group>
);

/** Door with an iron knocker. `open` goes from 0 to 1 and shows a warm room behind it. */
export const Door = ({
  color,
  open,
  lit,
  beyond,
}: {
  color: string;
  open: number;
  lit: boolean;
  /** Color seen through the open door. A warm room when left out. */ beyond?: string;
}) => (
  <group>
    {/* Stone frame */}
    {[-1, 1].flatMap((s) =>
      range(5).map((i) => (
        <Block
          key={`${s}-${i}`}
          size={[0.62 + (i % 2) * 0.18, 1.2, 0.5]}
          color={STONES[(i + (s > 0 ? 1 : 0)) % 4]}
          position={[s * (DOOR_W / 2 + 0.3), 0.6 + i * 1.18, 0.16]}
          radius={0.1}
        />
      )),
    )}
    <Block
      size={[DOOR_W + 1.7, 0.75, 0.6]}
      color="#a09fa8"
      position={[0, DOOR_H + 0.42, 0.18]}
      radius={0.14}
    />
    {/* The room behind the door */}
    <mesh position={[0, DOOR_H / 2, 0.03]}>
      <planeGeometry args={[DOOR_W, DOOR_H]} />
      <meshStandardMaterial
        color={beyond ?? "#3a2016"}
        emissive={beyond ?? "#ff9a3c"}
        emissiveIntensity={open > 0 && lit ? 0.9 : 0.05}
      />
    </mesh>
    <group position={[-DOOR_W / 2, 0, 0.2]} rotation={[0, -open * 1.75, 0]}>
      <group position={[DOOR_W / 2, DOOR_H / 2, 0]}>
        {range(4).map((i) => (
          <Block
            key={i}
            size={[DOOR_W / 4 - 0.03, DOOR_H, 0.22]}
            color={color}
            position={[(i - 1.5) * (DOOR_W / 4), 0, 0]}
            radius={0.06}
          />
        ))}
        {[-1.9, 1.9].map((y) => (
          <Block
            key={y}
            size={[DOOR_W - 0.3, 0.3, 0.1]}
            color="#3a3f4c"
            position={[0, y, 0.14]}
            radius={0.03}
          />
        ))}
        {/* Knocker */}
        <Block size={[0.5, 0.5, 0.14]} color="#d8a23a" position={[0, 0.95, 0.16]} radius={0.06} />
        <mesh position={[0, 0.62, 0.27]} rotation={[0.18, 0, 0]} castShadow>
          <torusGeometry args={[0.3, 0.075, 14, 32]} />
          <meshStandardMaterial color="#e6b44a" roughness={0.3} metalness={0.4} />
        </mesh>
        <mesh position={[1.12, -0.35, 0.24]} castShadow>
          <sphereGeometry args={[0.17, 24, 18]} />
          <meshStandardMaterial color="#e6b44a" roughness={0.3} metalness={0.4} />
        </mesh>
      </group>
    </group>
  </group>
);

const Lantern = ({ glow }: { glow: number }) => (
  <group>
    <Block size={[0.14, 0.14, 0.8]} color="#2d313c" position={[0, 0.62, 0.3]} radius={0.04} />
    <Block size={[0.62, 0.16, 0.62]} color="#2d313c" position={[0, 0.42, 0.65]} radius={0.05} />
    <mesh position={[0, 0, 0.65]}>
      <boxGeometry args={[0.42, 0.62, 0.42]} />
      <meshStandardMaterial color="#ffd890" emissive="#ffa53c" emissiveIntensity={glow} />
    </mesh>
    <Block size={[0.54, 0.13, 0.54]} color="#2d313c" position={[0, -0.36, 0.65]} radius={0.04} />
  </group>
);

/** One house: door in the middle of the front, which faces +z. */
const House = ({
  look: { wall, roof, door, tall, lit },
  time,
  open,
  index,
  jolt,
}: {
  /** -1 to 1 while somebody pounds on the door */
  jolt: number;
  look: HouseLook;
  time: VillageTime;
  open: number;
  index: number;
}) => {
  const dark = time !== "morning";
  const glow = dark && lit ? 1.15 : 0;
  const front = 0.02;
  return (
    <group rotation={[0, 0, (random(`lean-${index}`) - 0.5) * 0.035]}>
      <group position={[0, 0, -HOUSE_D]}>
        {/* Stone base, deep enough for the slope */}
        <Block
          size={[HOUSE_W + 0.4, 6.2, HOUSE_D + 0.3]}
          color="#81828e"
          position={[0, -2.1, HOUSE_D / 2]}
          radius={0.15}
        />
        <Block
          size={[HOUSE_W, tall, HOUSE_D]}
          color={wall}
          position={[0, tall / 2, HOUSE_D / 2]}
          radius={0.12}
        />
        <mesh geometry={GABLE} position={[0, tall - 0.05, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={wall} roughness={0.8} />
        </mesh>
        {/* Roof: rows of overlapping planks */}
        {([-1, 1] as const).map((s) => (
          <group
            key={s}
            position={[0, tall + RISE + 0.12, HOUSE_D / 2]}
            rotation={[0, 0, -s * ROOF_ANGLE]}
          >
            {range(6).map((i) => (
              <Block
                key={i}
                size={[ROOF_LENGTH / 6 + 0.32, 0.3, HOUSE_D + 1.3 - (i % 2) * 0.12]}
                color={`#${new Color(roof).offsetHSL(0, 0, (i % 2) * 0.03 - 0.015).getHexString()}`}
                position={[s * (ROOF_LENGTH / 6) * (i + 0.5), 0.03, 0]}
                rotation={[0, 0, s * 0.09]}
                radius={0.1}
              />
            ))}
          </group>
        ))}
        <Block
          size={[0.55, 0.45, HOUSE_D + 1.5]}
          color={roof}
          position={[0, tall + RISE + 0.3, HOUSE_D / 2]}
          radius={0.15}
        />
        <Block
          size={[1.2, 3.4, 1.2]}
          color="#8a6a60"
          position={[2.5, tall + RISE - 0.6, HOUSE_D * 0.35]}
          radius={0.1}
        />
        <Block
          size={[1.5, 0.4, 1.5]}
          color="#6e5650"
          position={[2.5, tall + RISE + 1.15, HOUSE_D * 0.35]}
          radius={0.1}
        />
      </group>

      {/* Timber on the front */}
      <Block
        size={[HOUSE_W + 0.2, 0.45, 0.3]}
        color={WOOD}
        position={[0, tall, front]}
        radius={0.07}
      />
      {[-1, 1].map((s) => (
        <Block
          key={s}
          size={[0.45, tall, 0.3]}
          color={WOOD}
          position={[s * (HOUSE_W / 2 - 0.2), tall / 2, front]}
          radius={0.07}
        />
      ))}
      <Block
        size={[0.4, RISE - 0.8, 0.26]}
        color={WOOD}
        position={[0, tall + 2.2, front]}
        radius={0.07}
      />
      {[-1, 1].map((s) => (
        <Block
          key={s}
          size={[0.36, 3, 0.26]}
          color={WOOD}
          position={[s * 1.55, tall + 1.35, front]}
          rotation={[0, 0, s * 0.62]}
          radius={0.07}
        />
      ))}

      <Pane size={[1.5, 1.9]} position={[-3.1, 3.8, 0.08]} glow={glow} />
      <Pane size={[1.5, 1.9]} position={[3.1, 3.8, 0.08]} glow={glow} />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * HOUSE_W * 0.5, 4.4, -4]} rotation={[0, s * Math.PI * 0.5, 0]}>
          <Pane size={[1.7, 2]} position={[0, 0, 0.08]} glow={glow} />
        </group>
      ))}
      <group position={[jolt * 0.05, 0, Math.abs(jolt) * 0.08]} rotation={[0, 0, jolt * 0.014]}>
        <Door color={door} open={open} lit={lit || open > 0} />
      </group>
      {/* Doorstep: it shines when wet */}
      <Block
        size={[DOOR_W + 1.5, 0.32, 1.7]}
        color="#9a9aa4"
        roughness={0.2}
        position={[0, 0.1, 0.9]}
        radius={0.1}
      />
      <group position={[2.35, 6.3, 0.1]}>
        <Lantern glow={dark ? 1.6 : 0.1} />
      </group>
      {/* Flower box and barrel */}
      {index % 2 ? (
        <group position={[-3.1, 2.45, 0.62]}>
          <Block size={[2.1, 0.45, 0.55]} color={WOOD} radius={0.08} />
          {["#ff8fb8", "#ffd35c", "#ff8fb8"].map((c, i) => (
            <group key={i} position={[(i - 1) * 0.6, 0.38, 0]}>
              <Block size={[0.5, 0.36, 0.45]} color="#4fae57" radius={0.12} />
              <Block size={[0.3, 0.26, 0.3]} color={c} position={[0, 0.25, 0.05]} radius={0.1} />
            </group>
          ))}
        </group>
      ) : (
        <group position={[-3.1, 1, 1]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.72, 0.72, 2, 28]} />
            <meshStandardMaterial color="#a5703f" roughness={0.7} />
          </mesh>
          {[-0.55, 0.55].map((y) => (
            <mesh key={y} position={[0, y, 0]}>
              <cylinderGeometry args={[0.76, 0.76, 0.18, 28]} />
              <meshStandardMaterial color="#3a3f4c" roughness={0.5} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

const HOUSE_SPACING = 11.5;
const HOUSES = range(12).map((i) => {
  const side = i % 2 ? 1 : -1;
  const z = 8 - Math.floor(i / 2) * HOUSE_SPACING - (side > 0 ? 2.5 : 0);
  return { side, z, look: LOOKS[(i * 5 + (side > 0 ? 2 : 0)) % LOOKS.length], index: i };
});
/** Houses for the "door" spot, by the color of their door. */
const DOOR_HOUSES = { purple: 2, blue: 0, green: 1, pink: 3 };
export type VillageHouse = keyof typeof DOOR_HOUSES;

const Tower = ({
  position,
  width,
  height,
  roof,
  glow,
}: {
  position: Vec3;
  width: number;
  height: number;
  roof?: string;
  glow: number;
}) => (
  <group position={position}>
    <Block
      size={[width, height, width]}
      color="#8b90a8"
      position={[0, height / 2, 0]}
      radius={0.2}
    />
    <Block
      size={[width + 1, 1.1, width + 1]}
      color="#767b94"
      position={[0, height, 0]}
      radius={0.2}
    />
    {[-1, 0, 1].flatMap((x) =>
      [-1, 1].map((z) => (
        <Block
          key={`${x}-${z}`}
          size={[width * 0.24, 1.2, 0.8]}
          color="#8b90a8"
          position={[(x * width) / 2.3, height + 1, z * (width / 2 + 0.1)]}
          radius={0.1}
        />
      )),
    )}
    {roof ? (
      <mesh
        position={[0, height + 0.5 + width * 0.75, 0]}
        rotation={[0, Math.PI / 4, 0]}
        castShadow
      >
        <coneGeometry args={[width * 0.72, width * 1.5, 4]} />
        <meshStandardMaterial color={roof} roughness={0.7} flatShading />
      </mesh>
    ) : null}
    {range(Math.max(1, Math.floor(height / 8))).map((i) => (
      <mesh key={i} position={[0, height - 3.5 - i * 6, width / 2 + 0.04]}>
        <planeGeometry args={[1.1, 2.1]} />
        <meshStandardMaterial color="#39406a" emissive="#ffae45" emissiveIntensity={glow} />
      </mesh>
    ))}
  </group>
);

const Castle = ({ time }: { time: VillageTime }) => {
  const glow = time === "morning" ? 0 : 1.3;
  const roof = "#54488c";
  return (
    <group position={[0, HILL_HEIGHT, -86]}>
      <Block size={[30, 10, 3]} color="#8f94ab" position={[0, 5, 0]} radius={0.2} />
      {range(11).map((i) => (
        <Block
          key={i}
          size={[1.5, 1.3, 3.2]}
          color="#7d829a"
          position={[-14 + i * 2.8, 10.5, 0]}
          radius={0.12}
        />
      ))}
      {/* A few darker stones, so that the wall is not flat */}
      {range(64).map((i) => (
        <Block
          key={i}
          size={[1.5, 0.7, 0.2]}
          color={i % 2 ? "#7f849c" : "#9ca1b6"}
          position={[(random(`cx-${i}`) - 0.5) * 24, 0.8 + random(`cy-${i}`) * 8, 1.48]}
          radius={0.08}
        />
      ))}
      <Tower position={[-15, 0, 0]} width={6} height={15} roof={roof} glow={glow} />
      <Tower position={[15, 0, 0]} width={6} height={15} roof={roof} glow={glow} />
      <Tower position={[-6, 0, -11]} width={6.5} height={22} roof={roof} glow={glow} />
      <Tower position={[6.5, 0, -13]} width={7.5} height={28} roof={roof} glow={glow} />
      {/* Gate */}
      <Block size={[9, 9.4, 1.2]} color="#767b94" position={[0, 4.7, 1.4]} radius={0.3} />
      <mesh position={[0, 3.6, 2.03]}>
        <planeGeometry args={[6, 7.2]} />
        <meshStandardMaterial color="#4a2a1c" emissive="#ff9c40" emissiveIntensity={glow * 0.55} />
      </mesh>
      {range(5).map((i) => (
        <Block
          key={i}
          size={[0.24, 7.2, 0.24]}
          color="#2d313c"
          position={[-2.4 + i * 1.2, 3.6, 2.15]}
          radius={0.05}
        />
      ))}
      {[1.6, 3.6, 5.6].map((y) => (
        <Block
          key={y}
          size={[6, 0.24, 0.2]}
          color="#2d313c"
          position={[0, y, 2.15]}
          radius={0.05}
        />
      ))}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Block
            size={[2, 4.6, 0.14]}
            color="#c23b4a"
            position={[s * 7.2, 5.8, 1.66]}
            radius={0.05}
          />
          <Block
            size={[0.9, 0.9, 0.12]}
            color="#ffd35c"
            position={[s * 7.2, 6.3, 1.76]}
            rotation={[0, 0, Math.PI / 4]}
            radius={0.05}
          />
          <group position={[s * 4.9, 6, 2]} scale={1.6}>
            <Lantern glow={glow} />
          </group>
        </group>
      ))}
    </group>
  );
};

const Trees = () => (
  <>
    {range(34).map((i) => {
      const r = (k: string) => random(`tree-${i}-${k}`);
      const side = i % 2 ? 1 : -1;
      const z = 16 - Math.floor(i / 2) * 7.5 + r("z") * 4;
      const x = side * (38 + r("x") * 22);
      const y = heightAt(z) + 0.5;
      return (
        <group key={i} position={[x, y, z]} scale={1.2 + r("s") * 0.7}>
          <Block size={[0.9, 4, 0.9]} color="#6e4a33" position={[0, 1.4, 0]} radius={0.12} />
          <Block size={[4, 2.6, 4]} color="#3a8a52" position={[0, 4.2, 0]} radius={0.5} />
          <Block size={[2.9, 1.9, 2.9]} color="#4da35f" position={[0, 6.1, 0]} radius={0.45} />
        </group>
      );
    })}
  </>
);

const TUFT = new RoundedBoxGeometry(0.5, 0.7, 0.5, 2, 0.12);
const Grass = () => {
  const items = useMemo<Item[]>(
    () =>
      range(420).map((i) => {
        const r = (k: string) => random(`grass-${i}-${k}`);
        const z = BANK - 1.5 - r("z") * 106;
        const x = bendAt(z) + (r("side") > 0.5 ? 1 : -1) * (STREET + 1.2 + r("x") ** 1.6 * 34);
        const flower = r("flower");
        return {
          position: [x, heightAt(z) + 0.02, z],
          rotation: [0, r("a") * 3, 0],
          scale:
            flower > 0.86 ? [0.5, 0.75, 0.5] : [0.8 + r("w"), 0.5 + r("h") * 0.9, 0.8 + r("w")],
          color:
            flower > 0.93
              ? "#ffd35c"
              : flower > 0.86
                ? "#ff9fc0"
                : r("c") > 0.5
                  ? "#4f9a55"
                  : "#5cab5c",
        };
      }),
    [],
  );
  return <Many geometry={TUFT} items={items} />;
};

const RIVER_FAR = 42;

/** The river, its far bank and a wooden bridge. */
const River = () => (
  <>
    {/* Stone edge */}
    {range(24).map((i) => (
      <Block
        key={i}
        size={[2.4, 3.4, 1.5]}
        color={STONES[i % 4]}
        position={[-28.5 + i * 2.5, -1.62 - (i % 3) * 0.06, BANK + 0.5]}
        radius={0.2}
      />
    ))}
    <Block size={[240, 4, 60]} color="#4d8a52" position={[0, -2.1, RIVER_FAR + 30]} radius={0.3} />
    {range(16).map((i) => {
      const x = -48 + i * 6.4 + random(`far-${i}`) * 3;
      if (Math.abs(x - 11) < 5) return null;
      return (
        <group key={i} position={[x, 0, RIVER_FAR + 7 + (i % 3) * 5]} scale={1.3 + (i % 2) * 0.4}>
          <Block size={[0.9, 3.4, 0.9]} color="#6e4a33" position={[0, 1.4, 0]} radius={0.12} />
          <Block size={[4, 2.8, 4]} color="#34804c" position={[0, 4, 0]} radius={0.5} />
          <Block size={[2.8, 1.9, 2.8]} color="#489c5a" position={[0, 6, 0]} radius={0.45} />
        </group>
      );
    })}
    {/* Bridge */}
    <group position={[-11, 0, (BANK + RIVER_FAR) / 2]}>
      {range(17).map((i) => {
        const t = (i - 8) / 8;
        const y = (1 - t * t) * 1.5 + 0.1;
        return (
          <group key={i} position={[0, y, t * 10]} rotation={[t * 0.3, 0, 0]}>
            <Block size={[5, 0.28, 1.14]} color={i % 2 ? "#a5703f" : "#946237"} radius={0.07} />
            {[-2.3, 2.3].map((x) => (
              <group key={x}>
                <Block size={[0.3, 0.3, 1.36]} color={WOOD} position={[x, 1.75, 0]} radius={0.07} />
                {i % 2 ? null : (
                  <Block
                    size={[0.32, 1.8, 0.32]}
                    color={WOOD}
                    position={[x, 0.9, 0]}
                    radius={0.07}
                  />
                )}
              </group>
            ))}
          </group>
        );
      })}
    </group>
  </>
);

/** One sheet of water. At flood 0 it only shows in the river; at 1 it stands knee-high in the street. */
const Water = ({ time, flood }: { time: VillageTime; flood: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const wild = (time === "storm" ? 1 : 0.35) * (1 + Math.max(0, flood - 1) * 1.1);
  const geometry = useMemo(() => {
    const g = new PlaneGeometry(150, 80, 110, 60);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, 8);
    return g;
  }, []);
  useLayoutEffect(() => {
    const p = geometry.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      p.setY(
        i,
        (Math.sin(x * 0.42 + t * 2.6) * 0.16 +
          Math.sin(z * 0.75 - t * 2.1 + x * 0.25) * 0.13 +
          Math.sin((x - z) * 1.1 + t * 3.7) * 0.06) *
          wild,
      );
    }
    p.needsUpdate = true;
    geometry.computeVertexNormals();
  }, [geometry, t, wild]);
  const foam = useMemo<Item[]>(
    () =>
      range(70).map((i) => {
        const r = (k: string) => random(`foam-${i}-${k}`);
        const x = ((((r("x") * 100 + t * (3 + wild * 7)) % 100) + 100) % 100) - 50;
        return {
          position: [
            x,
            0.05 + Math.sin(t * 3 + i) * 0.08,
            BANK + 2 + r("z") * (RIVER_FAR - BANK - 3),
          ],
          rotation: [0, r("a"), 0],
          scale: [0.6 + r("w") * 1.8, 0.2, 0.22 + r("d") * 0.2],
          color: "#d8ecff",
        };
      }),
    [t, wild],
  );
  const color = { morning: "#4fb3d9", night: "#3a72dd", storm: "#4a78b8" }[time];
  return (
    <group position={[0, -0.55 + flood * 1.2, 0]}>
      <mesh geometry={geometry} receiveShadow>
        <meshStandardMaterial
          color={color}
          roughness={0.16}
          metalness={0.1}
          transparent
          opacity={0.9}
        />
      </mesh>
      <Many geometry={COBBLE} items={foam} roughness={0.5} />
    </group>
  );
};

const DROP = new RoundedBoxGeometry(0.022, 1.1, 0.022, 1, 0.008);
export const Rain = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const drops = useMemo<Item[]>(
    () =>
      range(900).map((i) => {
        const r = (k: string) => random(`rain-${i}-${k}`);
        const fall = (r("y") * 26 + t * (30 + r("v") * 9)) % 26;
        return {
          position: [(r("x") - 0.5) * 44 - fall * 0.16 + 2, 24 - fall, 18 - r("z") * 46],
          rotation: [0, 0, -0.16],
          color: "#cfe0ff",
        };
      }),
    [t],
  );
  return <Many geometry={DROP} items={drops} opacity={0.3} />;
};

const SKY: Record<VillageTime, [top: string, low: string]> = {
  night: ["#0a1240", "#3a57b8"],
  storm: ["#0e142c", "#3a4a78"],
  morning: ["#6fb7ea", "#ffe3bd"],
};

export const Sky = ({ time }: { time: VillageTime }) => {
  const geometry = useMemo(() => {
    const g = new SphereGeometry(230, 32, 24);
    const p = g.getAttribute("position");
    const [top, low] = SKY[time].map((c) => new Color(c));
    const colors = new Float32Array(p.count * 3);
    const c = new Color();
    for (let i = 0; i < p.count; i++) {
      c.copy(low).lerp(top, clamp01(p.getY(i) / 130));
      c.toArray(colors, i * 3);
    }
    g.setAttribute("color", new BufferAttribute(colors, 3));
    return g;
  }, [time]);
  return (
    <>
      <mesh geometry={geometry}>
        <meshBasicMaterial vertexColors side={BackSide} fog={false} depthWrite={false} />
      </mesh>
      {time === "night" ? (
        <>
          <mesh position={[34, 78, -165]}>
            <sphereGeometry args={[11, 48, 32]} />
            <meshBasicMaterial color="#fff3cf" fog={false} />
          </mesh>
          {range(110).map((i) => {
            const a = random(`star-a-${i}`) * Math.PI * 2;
            const up = 0.16 + random(`star-u-${i}`) * 1.1;
            const size = 0.32 + random(`star-s-${i}`) * 0.55;
            return (
              <mesh
                key={i}
                position={[
                  Math.cos(a) * Math.cos(up) * 210,
                  Math.sin(up) * 210,
                  Math.sin(a) * Math.cos(up) * 210,
                ]}
              >
                <sphereGeometry args={[size, 8, 6]} />
                <meshBasicMaterial color="#e6edff" fog={false} />
              </mesh>
            );
          })}
        </>
      ) : null}
      {/* Block clouds */}
      {range(time === "storm" ? 20 : 9).map((i) => {
        const r = (k: string) => random(`cloud-${i}-${k}`);
        const a = r("a") * Math.PI * 2;
        const storm = time === "storm";
        const color = { morning: "#ffffff", night: "#4a66bd", storm: "#2a3558" }[time];
        return (
          <group
            key={i}
            position={[Math.cos(a) * 130, (storm ? 48 : 58) + r("y") * 34, Math.sin(a) * 130]}
            rotation={[0, -a + Math.PI / 2, 0]}
            scale={storm ? 2.2 : 1.2}
          >
            {(
              [
                [
                  [22, 5, 7],
                  [0, 0, 0],
                ],
                [
                  [12, 6, 7],
                  [-3, 3.5, 0],
                ],
                [
                  [9, 4.5, 6],
                  [6, 2.6, 0],
                ],
              ] as [Vec3, Vec3][]
            ).map(([size, position], k) => (
              <mesh key={k} position={position}>
                <boxGeometry args={size} />
                <meshBasicMaterial color={color} fog={false} transparent opacity={0.85} />
              </mesh>
            ))}
          </group>
        );
      })}
    </>
  );
};

/** How high the ground is at a distance z from where the characters stand. Only the street climbs. */
export const villageGround = (spot: VillageSpot, z: number) =>
  spot === "street" ? heightAt(z) : 0;

export const Village = ({
  time = "night",
  spot = "street",
  flood = 0,
  door = 0,
  house = "purple",
  shake = false,
}: {
  time?: VillageTime;
  spot?: VillageSpot;
  /** 0: the river stays in its bed. 1: knee-high water in the street. */
  flood?: number;
  /** 0 to 1: opens the door of the "door" spot */
  door?: number;
  /** Which door the "door" spot shows */
  house?: VillageHouse;
  /** Somebody pounds on every door */
  shake?: boolean;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const doorHouse = HOUSES[DOOR_HOUSES[house]];
  const { x, z, turn } =
    spot === "door"
      ? {
          x: doorHouse.side * 4.4,
          z: doorHouse.z - doorHouse.side * 2.3,
          turn: (doorHouse.side * Math.PI) / 2,
        }
      : SPOTS[spot];
  const dark = time !== "morning";
  return (
    <>
      <Sky time={time} />
      <group rotation={[0, turn, 0]}>
        <group position={[-x, -heightAt(z), -z]}>
          <mesh geometry={GROUND} receiveShadow>
            <meshStandardMaterial color={dark ? "#3f7a50" : "#6bb35c"} roughness={0.95} />
          </mesh>
          <Street wet={time === "storm"} />
          {HOUSES.map(({ side, z: hz, look, index }) => {
            // The camera of the "door" spot stands where the opposite houses are
            if (spot === "door" && side !== doorHouse.side && hz > -24) return null;
            return (
              <group
                key={index}
                position={[bendAt(hz) + side * STREET, heightAt(hz), hz]}
                rotation={[0, side * -Math.PI * 0.5, 0]}
              >
                <House
                  look={look}
                  time={time}
                  open={spot === "door" && index === doorHouse.index ? door : 0}
                  jolt={
                    shake ? Math.sin(t * 61 + index) * (0.5 + 0.5 * Math.sin(t * 21 + index)) : 0
                  }
                  index={index}
                />
              </group>
            );
          })}
          {/* Lantern light on the street */}
          {dark
            ? (spot === "door"
                ? [doorHouse, HOUSES[doorHouse.index + 2]]
                : [HOUSES[2], HOUSES[3], HOUSES[5]]
              ).map(({ side, z: hz, index }) => (
                <pointLight
                  key={index}
                  position={[
                    bendAt(hz) + side * (STREET - 2.6),
                    heightAt(hz) + 6,
                    hz + side * 2.35,
                  ]}
                  color="#ffab52"
                  intensity={48}
                  distance={18}
                  decay={2}
                />
              ))
            : null}
          {/* More roofs behind the street */}
          {range(10).map((i) => {
            const side = i % 2 ? 1 : -1;
            const hz = 1 - Math.floor(i / 2) * 15 - side * 3;
            return (
              <group
                key={i}
                position={[bendAt(hz) + side * (25 + (i % 3) * 2), heightAt(hz) + 0.4, hz]}
                rotation={[0, side * -Math.PI * 0.5 + (random(`turn-${i}`) - 0.5) * 0.5, 0]}
              >
                <House
                  look={LOOKS[(i * 5 + 3) % LOOKS.length]}
                  time={time}
                  open={0}
                  jolt={0}
                  index={i + 20}
                />
              </group>
            );
          })}
          <Grass />
          <Castle time={time} />
          <Trees />
          <River />
          <Water time={time} flood={flood} />
        </group>
      </group>
      {time === "storm" ? <Rain /> : null}
    </>
  );
};
