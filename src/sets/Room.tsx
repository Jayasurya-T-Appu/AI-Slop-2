import { useCurrentFrame, useVideoConfig } from "remotion";
import { Block, type Vec3 } from "../components/Block";
import { KeralaRoom, type KeralaRoomSpot } from "./Kerala";
import { Door, Pane, type VillageTime } from "./Village";

/** Rooms inside the village houses. "bed" is the bedroom, seen from the foot of the bed. */
type VillageRoomSpot = "bedroom" | "bed" | "mayor" | "kitchen";
export type RoomSpot = VillageRoomSpot | KeralaRoomSpot;

const DARK_LIGHTING = {
  keyPosition: [-7, 9, 17] as Vec3,
  keyColor: "#ffc48a",
  keyLight: 1.5,
  skyLight: 0.75,
  skyColor: "#8d8fe0",
  groundColor: "#3a2430",
  fillLight: 0.3,
  fillColor: "#8fa2ff",
  intensity: 0.07,
  shadowBlur: 5,
  sunSize: 0,
};
/** Pass to <Stage>. */
export const roomStage = (time: VillageTime) => ({
  background: time === "morning" ? "#f4e3c8" : "#1d1730",
  shadowArea: 22,
  bloom: { intensity: 0.4, threshold: 0.88, radius: 0.7 },
  exposure: time === "morning" ? 1 : 1.15,
  lighting:
    time === "morning"
      ? {
          ...DARK_LIGHTING,
          keyColor: "#ffe2b8",
          keyLight: 2.7,
          skyLight: 1.1,
          skyColor: "#fff4e0",
          groundColor: "#b99a78",
          intensity: 0.2,
        }
      : DARK_LIGHTING,
});

const range = (n: number) => new Array(n).fill(0).map((_, i) => i);
const WOOD = "#8a5a38";
const WOOD_DARK = "#5f3d29";

/** Where things are: x of the door, and where the back wall stands behind the characters. */
const ROOMS: Record<
  VillageRoomSpot,
  { doorX: number; x: number; wallZ: number; wall: string; low: string }
> = {
  bedroom: { doorX: 2.4, x: 0, wallZ: -5, wall: "#7f93c4", low: "#5d6fa3" },
  bed: { doorX: 2.4, x: 5, wallZ: -8.1, wall: "#7f93c4", low: "#5d6fa3" },
  mayor: { doorX: 0, x: 0, wallZ: -4.4, wall: "#a8505a", low: "#6f3440" },
  kitchen: { doorX: 0, x: 0, wallZ: -3, wall: "#d9b26a", low: "#7d9a78" },
};

/** High bed with its head against the wall. Someone can hide underneath. */
const Bed = () => (
  <group>
    {[-2.2, 2.2].flatMap((x) =>
      [0.4, 7].map((z) => (
        <Block
          key={`${x}${z}`}
          size={[0.5, z > 1 ? 5.3 : 6.6, 0.5]}
          color={WOOD_DARK}
          position={[x, z > 1 ? 2.65 : 3.3, z]}
          radius={0.12}
        />
      )),
    )}
    <Block size={[4.6, 0.4, 7]} color={WOOD} position={[0, 3.7, 3.7]} radius={0.1} />
    <Block size={[4.3, 0.7, 6.8]} color="#f3ead9" position={[0, 4.2, 3.7]} radius={0.25} />
    <Block size={[4.6, 0.6, 4.8]} color="#d9483b" fabric position={[0, 4.55, 4.8]} radius={0.25} />
    <Block size={[4.7, 0.8, 0.3]} color="#d9483b" fabric position={[0, 4.15, 7.2]} radius={0.12} />
    <Block size={[4.62, 0.32, 0.34]} color="#ffd35c" fabric position={[0, 4, 7.22]} radius={0.1} />
    <Block size={[2.6, 0.7, 1.4]} color="#ffffff" fabric position={[0, 4.85, 1.2]} radius={0.3} />
    <Block size={[4.4, 1.6, 0.3]} color={WOOD} position={[0, 5.4, 0.35]} radius={0.12} />
  </group>
);

export const Chair = () => (
  <group>
    {[-0.75, 0.75].flatMap((x) =>
      [-0.7, 0.7].map((z) => (
        <Block
          key={`${x}${z}`}
          size={[0.24, 1.7, 0.24]}
          color={WOOD_DARK}
          position={[x, 0.85, z]}
        />
      )),
    )}
    <Block size={[1.9, 0.28, 1.8]} color={WOOD} position={[0, 1.75, 0]} radius={0.1} />
    {[-0.75, 0.75].map((x) => (
      <Block key={x} size={[0.24, 2.3, 0.24]} color={WOOD_DARK} position={[x, 2.9, -0.7]} />
    ))}
    {[2.7, 3.35, 3.95].map((y) => (
      <Block key={y} size={[1.6, 0.36, 0.16]} color={WOOD} position={[0, y, -0.7]} radius={0.06} />
    ))}
  </group>
);

const Piano = () => (
  <group>
    <Block size={[5, 4, 1.2]} color="#4a2b2a" position={[0, 2, 0]} radius={0.12} />
    <Block size={[5.3, 0.25, 1.5]} color="#37201f" position={[0, 4.1, 0]} radius={0.08} />
    <Block size={[5, 0.35, 1.3]} color="#37201f" position={[0, 2.1, 1]} radius={0.08} />
    <Block size={[4.5, 0.12, 0.75]} color="#fff8ea" position={[0, 2.32, 1.15]} radius={0.03} />
    {range(20).map((i) => (
      <group key={i}>
        <Block
          size={[0.02, 0.02, 0.75]}
          color="#8d8478"
          position={[-2.14 + i * 0.225, 2.385, 1.15]}
        />
        {[2, 6].includes(i % 7) ? null : (
          <Block
            size={[0.12, 0.12, 0.42]}
            color="#1d1a22"
            position={[-2.14 + i * 0.225, 2.42, 1]}
            radius={0.02}
          />
        )}
      </group>
    ))}
    {[-2.2, 2.2].map((x) => (
      <Block key={x} size={[0.35, 2, 0.35]} color="#37201f" position={[x, 1, 1.35]} radius={0.08} />
    ))}
  </group>
);

const Kitchen = () => (
  <>
    {/* Stove on the left, table on the right */}
    <group position={[-5, 0, 1.4]}>
      <Block size={[3.2, 3, 2.4]} color="#4a4f5e" position={[0, 1.5, 0]} radius={0.15} />
      <Block size={[1.8, 1.3, 0.1]} color="#23262f" position={[0, 1.3, 1.22]} radius={0.06} />
      <mesh position={[0, 1.2, 1.29]}>
        <planeGeometry args={[1.4, 0.8]} />
        <meshStandardMaterial color="#ff8a3c" emissive="#ff7a22" emissiveIntensity={1.1} />
      </mesh>
      <mesh position={[0, 3.6, 0]} castShadow>
        <cylinderGeometry args={[0.8, 0.8, 1.1, 32]} />
        <meshStandardMaterial color="#c9653d" roughness={0.35} metalness={0.3} />
      </mesh>
    </group>
    <group position={[5.2, 0, 2]}>
      <Block size={[3.6, 0.3, 2.6]} color={WOOD} position={[0, 2.5, 0]} radius={0.1} />
      {[-1.5, 1.5].map((x) => (
        <Block key={x} size={[0.35, 2.4, 2]} color={WOOD_DARK} position={[x, 1.2, 0]} />
      ))}
      <Block size={[0.9, 0.7, 0.9]} color="#ffffff" position={[-0.6, 2.95, 0.4]} radius={0.2} />
      <Block size={[1.3, 0.6, 0.8]} color="#d99a55" position={[0.7, 2.95, 0]} radius={0.25} />
    </group>
    {/* Shelf with jars */}
    {[-4.4, 4.4].map((x) => (
      <group key={x} position={[x, 6.4, 0.6]}>
        <Block size={[3.6, 0.22, 1]} color={WOOD_DARK} radius={0.06} />
        {["#d9483b", "#4fae57", "#ffd35c"].map((c, i) => (
          <Block
            key={c}
            size={[0.7, 0.8 + (i % 2) * 0.3, 0.7]}
            color={c}
            position={[-1.1 + i * 1.1, 0.55 + (i % 2) * 0.15, 0]}
            radius={0.15}
          />
        ))}
      </group>
    ))}
  </>
);

type RoomProps = {
  time: VillageTime;
  /** 0 to 1: opens the door to the outside */
  door?: number;
  /** Somebody pounds on the door */
  shake?: boolean;
};

export const Room = ({ spot, ...props }: RoomProps & { spot: RoomSpot }) =>
  spot === "home" || spot === "hall" || spot === "bus" ? (
    <KeralaRoom spot={spot} dark={props.time !== "morning"} />
  ) : (
    <VillageRoom spot={spot} {...props} />
  );

const VillageRoom = ({
  spot,
  time,
  door = 0,
  shake = false,
}: RoomProps & { spot: VillageRoomSpot }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { doorX, x, wallZ, wall, low } = ROOMS[spot];
  const dark = time !== "morning";
  const jolt = shake ? Math.sin(t * 61) * (0.5 + 0.5 * Math.sin(t * 21)) : 0;
  const bedroom = spot === "bedroom" || spot === "bed";
  return (
    <group position={[x, 0, wallZ]}>
      {/* Shell. The front is open for the camera. */}
      <Block size={[20, 11, 0.5]} color={wall} position={[0, 5.5, -0.25]} radius={0.05} />
      <Block size={[20, 2.6, 0.2]} color={low} position={[0, 1.3, 0.02]} radius={0.05} />
      <Block size={[20, 0.24, 0.34]} color={WOOD_DARK} position={[0, 2.7, 0.06]} radius={0.06} />
      {[-9, 9].map((side) => (
        <group key={side}>
          <Block size={[0.5, 11, 26]} color={wall} position={[side, 5.5, 13]} radius={0.05} />
          <Block
            size={[0.7, 2.6, 26]}
            color={low}
            position={[side - Math.sign(side) * 0.02, 1.3, 13]}
            radius={0.05}
          />
        </group>
      ))}
      {range(19).map((i) => (
        <Block
          key={i}
          size={[0.98, 0.3, 28]}
          color={["#a06c43", "#94623c", "#ab774c"][(i * 2) % 3]}
          position={[-9 + i, -0.15, 13]}
          radius={0.04}
        />
      ))}
      <Block size={[20, 0.4, 26]} color="#c9b08c" position={[0, 10.6, 13]} radius={0.05} />
      {range(6).map((i) => (
        <Block
          key={i}
          size={[18, 0.6, 0.6]}
          color={WOOD_DARK}
          position={[0, 10.1, 1.5 + i * 3.4]}
          radius={0.1}
        />
      ))}

      <group position={[doorX + jolt * 0.05, jolt * 0.03, 0.05]} rotation={[0, 0, jolt * 0.012]}>
        <Door
          color={bedroom ? "#8a55c4" : spot === "mayor" ? "#7a4a2c" : "#3f9a5a"}
          open={door}
          lit
          beyond={dark ? "#24408f" : "#bfe6ff"}
        />
      </group>
      <Pane
        size={[2, 2.4]}
        position={[bedroom ? -1.4 : -5, 5.6, 0.1]}
        glow={dark ? 0 : 0.9}
        sky={dark ? "#2b4796" : "#cfeeff"}
      />
      {bedroom ? (
        <>
          <group position={[-5, 0, 0]}>
            <Bed />
          </group>
          <Block
            size={[5, 0.1, 4]}
            color="#e0962e"
            fabric
            position={[1.6, 0.05, 5]}
            radius={0.05}
          />
          <Block
            size={[4.2, 0.1, 3.2]}
            color="#f3e0b5"
            fabric
            position={[1.6, 0.08, 5]}
            radius={0.05}
          />
          <group position={[6.4, 0, 2]} rotation={[0, -0.5, 0]}>
            <Chair />
          </group>
        </>
      ) : null}
      {spot === "mayor" ? (
        <>
          <group position={[jolt * 0.07, Math.abs(jolt) * 0.06, 1.2]}>
            <Piano />
          </group>
          {[-5.4, 5.4].map((px, i) => (
            <group key={px} position={[px, 7.2, 0.12]}>
              <Block size={[2.6, 3, 0.2]} color="#d8a23a" radius={0.1} />
              <Block
                size={[2, 2.4, 0.1]}
                color={i ? "#4f8a86" : "#5a6fae"}
                position={[0, 0, 0.1]}
                radius={0.04}
              />
              <Block size={[0.9, 1, 0.1]} color="#f0c79a" position={[0, 0.2, 0.18]} radius={0.15} />
              <Block
                size={[1.4, 0.7, 0.1]}
                color="#37201f"
                position={[0, -0.75, 0.17]}
                radius={0.12}
              />
            </group>
          ))}
        </>
      ) : null}
      {spot === "kitchen" ? <Kitchen /> : null}

      {/* Hanging lamp: it swings when the door is pounded */}
      <group
        position={[bedroom ? 5.4 : 3.6, 10, 3.6]}
        rotation={[0, 0, shake ? Math.sin(t * 5) * 0.14 : 0]}
      >
        <mesh position={[0, -1.2, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 2.4, 8]} />
          <meshStandardMaterial color="#2d313c" />
        </mesh>
        <mesh position={[0, -2.6, 0]}>
          <sphereGeometry args={[0.45, 32, 24]} />
          <meshStandardMaterial
            color="#ffe2a8"
            emissive="#ffb350"
            emissiveIntensity={dark ? 1.4 : 0.2}
          />
        </mesh>
        {dark ? (
          <pointLight
            position={[0, -3, 0.6]}
            color="#ffb060"
            intensity={70}
            distance={18}
            decay={2}
          />
        ) : null}
      </group>
    </group>
  );
};
