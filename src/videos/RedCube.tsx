import { RoundedBox } from "@react-three/drei";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraRig } from "../components/CameraRig";
import { Studio } from "../components/Studio";

const BACKGROUND = "#f1ede8";

export const RedCube = () => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  // Exactly one full turn, so the video loops seamlessly.
  const spin = (frame / durationInFrames) * Math.PI * 2;

  return (
    <AbsoluteFill style={{ backgroundColor: BACKGROUND }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={[BACKGROUND]} />
        <CameraRig position={[0, 4, 10]} lookAt={[0, -0.1, 0]} />
        <Studio />
        <RoundedBox
          args={[2, 2, 2]}
          radius={0.08}
          smoothness={6}
          rotation={[0, spin, 0]}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial color="#d90f1c" roughness={0.3} clearcoat={0.6} />
        </RoundedBox>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.3, 0]}>
          <planeGeometry args={[60, 60]} />
          <shadowMaterial opacity={0.22} />
        </mesh>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
