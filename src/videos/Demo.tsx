import { RoundedBox } from "@react-three/drei";
import { ThreeCanvas } from "@remotion/three";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CameraRig } from "../components/CameraRig";
import { Studio } from "../components/Studio";

const BACKGROUND = "#f3c9a5";
const ORBITERS = ["#e4572e", "#17697a", "#f2a541", "#fff6e9", "#17697a", "#e4572e"];

const Scene = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const t = frame / fps;

  const pop = (delay: number) =>
    Math.max(0.0001, spring({ frame: frame - delay, fps, config: { damping: 12 } }));

  const move = interpolate(frame, [0, durationInFrames - 1], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
  });
  const angle = -0.5 + move * 1.1;
  // Narrow frames need the camera further back to fit the same scene.
  const distance = (width < height ? 15.5 : 8.5) - move;

  return (
    <>
      <color attach="background" args={[BACKGROUND]} />
      <CameraRig
        position={[Math.sin(angle) * distance, 3.2, Math.cos(angle) * distance]}
        lookAt={[0, 0.1, 0]}
      />
      <Studio />

      <mesh
        castShadow
        receiveShadow
        scale={pop(5)}
        position={[0, 0.2 + Math.sin(t * 2) * 0.12, 0]}
        rotation={[t * 0.6, t * 0.8, 0]}
      >
        <torusKnotGeometry args={[0.85, 0.3, 256, 48]} />
        <meshPhysicalMaterial color="#e4572e" roughness={0.25} clearcoat={1} />
      </mesh>

      {ORBITERS.map((color, i) => {
        const a = (i / ORBITERS.length) * Math.PI * 2 + t * 0.5;
        return (
          <group
            key={i}
            scale={pop(20 + i * 4)}
            position={[Math.cos(a) * 2.4, Math.sin(t * 1.8 + i) * 0.35, Math.sin(a) * 2.4]}
            rotation={[t + i, t * 0.7 + i, 0]}
          >
            {i % 2 === 0 ? (
              <RoundedBox args={[0.6, 0.6, 0.6]} radius={0.1} castShadow receiveShadow>
                <meshStandardMaterial color={color} roughness={0.35} />
              </RoundedBox>
            ) : (
              <mesh castShadow receiveShadow>
                <sphereGeometry args={[0.36, 48, 48]} />
                <meshStandardMaterial color={color} roughness={0.2} metalness={0.3} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Invisible floor that only shows shadows */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.7, 0]}>
        <planeGeometry args={[60, 60]} />
        <shadowMaterial opacity={0.22} />
      </mesh>
    </>
  );
};

export const Demo = ({ title }: { title: string }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const enter = spring({ frame: frame - 30, fps, config: { damping: 200 } });

  return (
    <AbsoluteFill style={{ backgroundColor: BACKGROUND }}>
      <ThreeCanvas width={width} height={height} shadows>
        <Scene />
      </ThreeCanvas>
      <AbsoluteFill
        style={{
          alignItems: "center",
          paddingTop: height * (width < height ? 0.14 : 0.06),
          color: "#17393f",
          fontFamily: "Segoe UI, Helvetica, Arial, sans-serif",
          fontSize: Math.min(width, height) * 0.12,
          fontWeight: 800,
          letterSpacing: "-0.03em",
          opacity: enter,
          transform: `translateY(${(1 - enter) * 40}px)`,
        }}
      >
        {title}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
