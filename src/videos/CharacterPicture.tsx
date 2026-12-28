import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { BlockCharacter } from "../components/BlockCharacter";
import { CameraRig } from "../components/CameraRig";
import { Studio } from "../components/Studio";

const BACKGROUND = "#a9d3e0";

export const CharacterPicture = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BACKGROUND }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={[BACKGROUND]} />
        <CameraRig position={[4.2, 4.6, 15.6]} lookAt={[0, 2.4, 0]} fov={30} />
        <Studio intensity={0.4} keyLight={2.4} />
        <BlockCharacter headTurn={0.08} />
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[60, 60]} />
          <shadowMaterial opacity={0.22} />
        </mesh>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
