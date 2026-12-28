import { random } from "remotion";
import { Block } from "../components/Block";
import { Chair } from "../sets/Room";

/** Things that stand on the floor in a shot. Add new ones here. */
export const PROPS = {
  /** Washing on a line between two posts */
  clothesline: () => (
    <group>
      {[-3.3, 3.3].map((x) => (
        <Block
          key={x}
          size={[0.22, 5.4, 0.22]}
          color="#8a5a32"
          position={[x, 2.7, 0]}
          radius={0.06}
        />
      ))}
      <Block size={[6.6, 0.06, 0.06]} color="#f4efe6" position={[0, 5.1, 0]} radius={0.02} />
      {(
        [
          [-2.35, 1.3, 1.7, "#f2efe6"],
          [-0.85, 1.35, 2.2, "#d9527f"],
          [0.75, 1.4, 1.5, "#ffc21f"],
          [2.3, 1.25, 2, "#3f7fb8"],
        ] as const
      ).map(([x, w, h, color], i) => (
        <group key={x} position={[x, 5.1, 0]} rotation={[i % 2 ? 0.05 : -0.04, 0, 0]}>
          <Block size={[w, h, 0.1]} color={color} fabric position={[0, -h / 2, 0]} />
          <Block
            size={[w + 0.02, 0.14, 0.12]}
            color="#fff6df"
            fabric
            position={[0, -h + 0.25, 0]}
          />
          {[-0.42, 0.42].map((p) => (
            <Block key={p} size={[0.1, 0.3, 0.2]} color="#d9343a" position={[p, 0.02, 0]} />
          ))}
        </group>
      ))}
    </group>
  ),
  chair: Chair,
  backpack: () => (
    <group rotation={[-1.25, 0, 0]} position={[0, 0.4, 0.4]}>
      <Block size={[1.5, 1.7, 0.7]} color="#ff8a1f" fabric position={[0, 0.8, 0]} radius={0.25} />
      <Block
        size={[1.1, 0.8, 0.3]}
        color="#d96a08"
        fabric
        position={[0, 0.55, 0.42]}
        radius={0.1}
      />
      <Block size={[0.5, 0.18, 0.12]} color="#ffd35c" position={[0, 0.85, 0.58]} radius={0.05} />
      <Block size={[0.5, 0.3, 0.16]} color="#d96a08" position={[0, 1.7, 0]} radius={0.07} />
    </group>
  ),
};
export type PropName = keyof typeof PROPS;

/** Drops that fall from a soaked coat, and the puddle around the shoes. */
export const Drips = ({ t, puddle }: { t: number; puddle: boolean }) => (
  <>
    {new Array(22).fill(0).map((_, i) => {
      const r = (k: string) => random(`drip-${i}-${k}`);
      const fall = (t * (1.1 + r("v") * 0.5) + r("p")) % 1;
      const a = r("a") * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 1.05, 2 - fall * fall * 1.95, Math.sin(a) * 0.85]}>
          <boxGeometry args={[0.07, 0.17, 0.07]} />
          <meshStandardMaterial color="#a8dcff" emissive="#5aa8e8" emissiveIntensity={0.35} />
        </mesh>
      );
    })}
    {puddle ? (
      <mesh position={[0, 0.07, 0.15]} scale={[1, 0.03, 0.75]}>
        <sphereGeometry args={[1.75, 48, 16]} />
        <meshStandardMaterial color="#3d74b8" roughness={0.08} transparent opacity={0.7} />
      </mesh>
    ) : null}
  </>
);
