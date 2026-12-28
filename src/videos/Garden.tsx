import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Block } from "../components/Block";
import { BlockCharacter } from "../components/BlockCharacter";
import { CameraRig } from "../components/CameraRig";
import { MOVES } from "../components/moves";
import { Stage } from "../components/Stage";

const SKY = "#9fd3ea";

const Island = () => (
  <>
    <Block size={[6, 0.5, 5.4]} color="#6dbb4a" position={[0, -0.25, 0]} radius={0.12} />
    <Block size={[5.7, 0.9, 5.1]} color="#9a6a42" position={[0, -0.9, 0]} radius={0.12} />
    <Block size={[4.2, 0.7, 3.6]} color="#7d5333" position={[0, -1.6, 0]} radius={0.12} />
    <Block size={[2.2, 0.6, 1.8]} color="#6a452a" position={[0.2, -2.15, 0]} radius={0.12} />
    {/* Stepping stones */}
    <Block size={[1.9, 0.1, 1.5]} color="#e9dfcb" position={[0, 0, 0.1]} />
    <Block size={[1.5, 0.1, 0.8]} color="#ddd2bb" position={[0.15, 0, 1.45]} />
    <Block size={[1.3, 0.1, 0.5]} color="#e9dfcb" position={[-0.05, 0, 2.25]} />
  </>
);

const Tree = () => (
  <group position={[1.95, 0, -1.65]}>
    <Block size={[0.55, 2.4, 0.55]} color="#855632" position={[0, 1.2, 0]} />
    <Block size={[2, 1.2, 1.9]} color="#3f9a4b" position={[0, 2.8, 0]} radius={0.1} />
    <Block size={[1.5, 0.9, 1.4]} color="#4fae57" position={[0.05, 3.75, 0]} radius={0.1} />
    <Block size={[0.85, 0.6, 0.8]} color="#66c169" position={[0, 4.4, 0]} radius={0.1} />
    {[
      [-0.6, 2.7, 1],
      [0.5, 3.0, 1],
      [-0.1, 3.7, 0.75],
    ].map(([x, y, z]) => (
      <Block key={y} size={[0.26, 0.26, 0.2]} color="#e2362f" position={[x, y, z]} />
    ))}
  </group>
);

const Fence = () => (
  <group position={[-1.5, 0, -2.2]}>
    {[-1, 0, 1].map((x) => (
      <Block key={x} size={[0.24, 1.2, 0.24]} color="#f3e9d8" position={[x, 0.6, 0]} />
    ))}
    {[0.45, 0.85].map((y) => (
      <Block key={y} size={[2.6, 0.16, 0.12]} color="#e6d8c0" position={[0, y, 0.12]} />
    ))}
  </group>
);

const Flower = ({
  x,
  z,
  color,
  tall = 0.5,
}: {
  x: number;
  z: number;
  color: string;
  tall?: number;
}) => (
  <group position={[x, 0, z]}>
    <Block size={[0.09, tall, 0.09]} color="#3c8a3c" position={[0, tall / 2, 0]} radius={0.02} />
    <Block size={[0.4, 0.16, 0.4]} color={color} position={[0, tall, 0]} />
    <Block size={[0.17, 0.14, 0.17]} color="#ffd75a" position={[0, tall + 0.1, 0]} radius={0.03} />
  </group>
);

const Cloud = ({ x, y, z, scale = 1 }: { x: number; y: number; z: number; scale?: number }) => (
  <group position={[x, y, z]} scale={scale}>
    <Block size={[2.2, 0.6, 0.9]} color="#ffffff" radius={0.12} />
    <Block size={[1.1, 0.6, 0.8]} color="#ffffff" position={[-0.2, 0.45, 0]} radius={0.12} />
  </group>
);

export const Garden = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const angle = interpolate(frame, [0, durationInFrames - 1], [0.12, 0.42]);
  const drift = interpolate(frame, [0, durationInFrames - 1], [0, 0.5]);

  return (
    <AbsoluteFill style={{ backgroundColor: SKY }}>
      <Stage background={SKY}>
        <CameraRig
          position={[Math.sin(angle) * 25, 9.6, Math.cos(angle) * 25]}
          lookAt={[0.1, 1.7, 0]}
          fov={30}
        />
        <Island />
        <Tree />
        <Fence />
        <Flower x={-2.3} z={1.6} color="#ff7aa8" />
        <Flower x={-1.75} z={2.1} color="#ffffff" tall={0.35} />
        <Flower x={-2.45} z={0.5} color="#b58cff" tall={0.4} />
        <Flower x={2.3} z={1.9} color="#ff9d3c" />
        <Block
          size={[0.8, 0.8, 0.8]}
          color="#c98b4e"
          position={[2.1, 0.4, 0.5]}
          rotation={[0, 0.3, 0]}
        />
        <Cloud x={-2.6 + drift} y={6} z={-4} />
        <Cloud x={2.7 + drift * 0.6} y={7.1} z={-5} scale={0.8} />
        <group position={[0, 0.05, 0.1]}>
          <BlockCharacter {...MOVES.wave(t)} />
        </group>
      </Stage>
    </AbsoluteFill>
  );
};
