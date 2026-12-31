import { useEffect, useMemo, useState } from "react";
import { cancelRender, continueRender, delayRender } from "remotion";
import { ShaderMaterial, SRGBColorSpace, type Texture, TextureLoader } from "three";
import type { V3 } from "./shapes";

/**
 * A place as one painted picture behind the people. `scripts/cover_art.py --place` paints them.
 * `rich` gives the pale watercolours of the model more colour and deeper shadows (0 is the picture as it is).
 * It has no ink lines. The palms in its upper part move a little in the wind.
 */
export const Backdrop = ({ src, t, height, position, wind = 1, rich = 0.8 }: { src: string; t: number; height: number; position: V3; wind?: number; rich?: number }) => {
  const [map, setMap] = useState<Texture | null>(null);
  const [handle] = useState(() => delayRender(`Loading ${src}`));
  useEffect(() => {
    new TextureLoader().load(
      src,
      (picture) => {
        picture.colorSpace = SRGBColorSpace;
        picture.anisotropy = 8;
        setMap(picture);
      },
      undefined,
      () => cancelRender(new Error(`${src} could not be loaded`)),
    );
  }, [src]);
  useEffect(() => {
    if (map) continueRender(handle);
    return () => map?.dispose();
  }, [map, handle]);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: { map: { value: map }, t: { value: 0 }, wind: { value: wind }, rich: { value: rich } },
        vertexShader: "varying vec2 vAt; void main() { vAt = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: /* glsl */ `
uniform sampler2D map; uniform float t; uniform float wind; uniform float rich; varying vec2 vAt;
void main() {
  float high = smoothstep(0.52, 0.95, vAt.y) * wind;
  vec2 at = vAt + high * vec2(
    sin(t * 1.7 + vAt.y * 5.0 + vAt.x * 3.0) * 0.0042 + sin(t * 4.3 + vAt.y * 31.0 + vAt.x * 17.0) * 0.0009,
    sin(t * 2.3 + vAt.x * 9.0) * 0.0016);
  // Graded as the eye sees it, not in linear light
  vec3 c = pow(texture2D(map, clamp(at, 0.002, 0.998)).rgb, vec3(1.0 / 2.2));
  c = pow(c, vec3(1.0 + 0.75 * rich));
  float grey = dot(c, vec3(0.3, 0.59, 0.11));
  c = mix(vec3(grey), c, 1.0 + 0.32 * rich);
  // The palest parts of the sky turn blue, strongest at the top
  float pale = smoothstep(0.6, 0.95, grey) * smoothstep(0.55, 1.0, vAt.y) * smoothstep(-0.1, 0.06, c.b - c.r);
  c = mix(c, c * vec3(0.7, 0.9, 1.04), pale * rich);
  gl_FragColor = vec4(pow(clamp(c, 0.0, 1.0), vec3(2.2)), 1.0);
  #include <colorspace_fragment>
}`,
      }),
    [map, wind, rich],
  );
  useEffect(() => () => material.dispose(), [material]);
  if (!map) return null;
  const { width: w, height: h } = map.image as HTMLImageElement;
  material.uniforms.t.value = t;
  return (
    <mesh position={position} material={material}>
      <planeGeometry args={[(height * w) / h, height]} />
    </mesh>
  );
};

/** The ground of a painted place: invisible, but it takes the shadows of the people. */
export const ShadowGround = ({ color = "#5a2c1c", strength = 0.42 }: { color?: string; strength?: number }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
    <planeGeometry args={[30, 12]} />
    <shadowMaterial color={color} opacity={strength} transparent />
  </mesh>
);
