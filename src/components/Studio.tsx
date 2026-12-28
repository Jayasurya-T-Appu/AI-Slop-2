import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import { PMREMGenerator, Vector3 } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Soft studio reflections and a shadow-casting key light. Needs no downloads. */
export type StudioProps = {
  intensity?: number;
  keyLight?: number;
  /** Light from the opposite side that softens dark faces. Casts no shadow. */
  fillLight?: number;
  fillColor?: string;
  /** Bounce light: skyColor from above, groundColor from below */
  skyLight?: number;
  skyColor?: string;
  groundColor?: string;
  shadowBlur?: number;
  /** Half-width of the region that gets shadows. Raise it for wide scenes. */
  shadowArea?: number;
  /** Where the main light shines from, toward the origin */
  keyPosition?: [number, number, number];
  keyColor?: string;
  /**
   * Radius of the light source. Above 0, shadows are crisp at the feet and get softer
   * with distance, like real sunlight. Renders several shadows, so it is slower.
   */
  sunSize?: number;
};

const SUN_SAMPLES = 8;

/** Spreads points over a disc that faces the origin. */
const sunPositions = ([x, y, z]: [number, number, number], radius: number) => {
  const center = new Vector3(x, y, z);
  if (radius <= 0) return [center];
  const toward = center.clone().normalize();
  const side = new Vector3(0, 1, 0).cross(toward).normalize();
  const up = toward.clone().cross(side);
  return new Array(SUN_SAMPLES).fill(0).map((_, i) => {
    const r = radius * Math.sqrt((i + 0.5) / SUN_SAMPLES);
    const a = i * Math.PI * (3 - Math.sqrt(5));
    return center
      .clone()
      .addScaledVector(side, Math.cos(a) * r)
      .addScaledVector(up, Math.sin(a) * r);
  });
};

export const Studio = ({
  intensity = 0.5,
  keyLight = 2.5,
  fillLight = 0,
  fillColor = "#ffe9d6",
  skyLight = 0,
  skyColor = "#cfe8ff",
  groundColor = "#c9a27a",
  shadowBlur = 1,
  shadowArea = 6,
  keyPosition = [4, 8, 5],
  keyColor = "#ffffff",
  sunSize = 0,
}: StudioProps) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);

  const [x, y, z] = keyPosition;
  const suns = useMemo(() => sunPositions([x, y, z], sunSize), [x, y, z, sunSize]);

  useLayoutEffect(() => {
    const pmrem = new PMREMGenerator(gl);
    const target = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = target.texture;
    scene.environmentIntensity = intensity;
    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, intensity]);

  return (
    <>
      {skyLight > 0 ? <hemisphereLight args={[skyColor, groundColor, skyLight]} /> : null}
      {fillLight > 0 ? (
        <directionalLight position={[-6, 4, 5]} color={fillColor} intensity={fillLight} />
      ) : null}
      {suns.map((position, i) => (
        <directionalLight
          key={i}
          position={position}
          color={keyColor}
          intensity={keyLight / suns.length}
          castShadow
          // Several soft lights need less detail each, and much less memory.
          shadow-mapSize={suns.length > 1 ? [2048, 2048] : [4096, 4096]}
          shadow-bias={-0.0005}
          shadow-camera-left={-shadowArea}
          shadow-camera-right={shadowArea}
          shadow-camera-top={shadowArea}
          shadow-camera-bottom={-shadowArea}
          shadow-normalBias={0.02}
          shadow-radius={shadowBlur}
        />
      ))}
    </>
  );
};
