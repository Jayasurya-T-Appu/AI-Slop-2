import { useMemo } from "react";
import { AdditiveBlending, Color, CylinderGeometry, DoubleSide } from "three";
import type { Vec3 } from "./Block";

/** A visible beam of light, wide at the bottom. `position` is where it lands. */
export const Beam = ({
  position,
  height = 18,
  top = 0.4,
  bottom = 4,
  tilt = [0, 0, 0],
  color = "#ffd9a0",
  strength = 0.25,
}: {
  position: Vec3;
  height?: number;
  top?: number;
  bottom?: number;
  tilt?: Vec3;
  color?: string;
  strength?: number;
}) => {
  const geometry = useMemo(() => {
    const g = new CylinderGeometry(top, bottom, height, 40, 1, true);
    g.translate(0, height / 2, 0);
    return g;
  }, [top, bottom, height]);
  const uniforms = useMemo(
    () => ({ color: { value: new Color(color) }, strength: { value: strength } }),
    [color, strength],
  );
  return (
    <mesh geometry={geometry} position={position} rotation={tilt} renderOrder={5}>
      <shaderMaterial
        key={`${color}${strength}`}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={DoubleSide}
        blending={AdditiveBlending}
        vertexShader={
          "varying vec3 vN; varying vec3 vV; varying float vUp; void main(){ vec4 p = modelViewMatrix * vec4(position,1.0); vN = normalMatrix * normal; vV = -p.xyz; vUp = uv.y; gl_Position = projectionMatrix * p; }"
        }
        fragmentShader={
          "uniform vec3 color; uniform float strength; varying vec3 vN; varying vec3 vV; varying float vUp; void main(){ float edge = abs(dot(normalize(vN), normalize(vV))); float a = pow(edge, 2.5) * smoothstep(0.0, 0.45, vUp) * (0.35 + 0.65 * vUp) * strength; gl_FragColor = vec4(color * a, a); }"
        }
      />
    </mesh>
  );
};

/** Lights that make the people at the origin stand out: a bright edge from behind on both sides, and a warm light in front. */
export const HeroLight = ({
  edge = "#a9c8ff",
  edgePower = 700,
  warm = "#ffc58a",
  warmPower = 620,
}: {
  edge?: string;
  edgePower?: number;
  warm?: string;
  warmPower?: number;
}) => (
  <group>
    {([-1, 1] as const).map((s) => (
      <spotLight
        key={s}
        position={[s * 5.5, 9.5, -7]}
        color={edge}
        intensity={edgePower * (s > 0 ? 1 : 0.7)}
        angle={0.5}
        penumbra={1}
        distance={22}
      />
    ))}
    {warmPower > 0 ? (
      <spotLight
        position={[-6, 9, 13]}
        color={warm}
        intensity={warmPower}
        angle={0.42}
        penumbra={1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-normalBias={0.03}
        shadow-radius={6}
      />
    ) : null}
  </group>
);
