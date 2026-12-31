import { useMemo } from "react";
import { random } from "remotion";
import { AdditiveBlending, ExtrudeGeometry, ShaderMaterial, Shape, Vector2 } from "three";
import type { V3 } from "./shapes";
import { Toon } from "./ToonStage";

/** The music of the aura has 126 beats in a minute, and starts with one */
export const AURA_BEAT = 60 / 126;
/** 1 right on a beat, then quickly less. `since` counts from the hit. */
export const auraPulse = (since: number) => (since < 0 ? 0 : Math.exp(-((since % AURA_BEAT) / AURA_BEAT) * 3.6));

/** From cool blue to white gold: every aura is hotter than the last one. [dark ray, light ray, flame outside, inside] */
const POWERS = [
  ["#10217a", "#2f6df0", "#1fb6ff", "#d9fbff"],
  ["#4a1287", "#a63bf0", "#ff4fd0", "#ffe3fb"],
  ["#a11212", "#ff6a1a", "#ffb01f", "#fff6bf"],
  ["#c2410c", "#ffc21f", "#ffe95a", "#ffffff"],
] as const;
export type AuraPower = 1 | 2 | 3 | 4;

const vertex = /* glsl */ `varying vec2 p; uniform vec2 size; void main() { p = position.xy * size; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy * size, position.z, 1.0); }`;
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255) as V3;
const rgb = (c: string) => `vec3(${hex(c).map((n) => n.toFixed(4)).join(",")})`;
const raysOf = ([dark, light, out]: readonly string[]) => /* glsl */ `
varying vec2 p; uniform float t; uniform float pulse;
void main() {
  float a = atan(p.y, p.x), r = length(p);
  float ray = smoothstep(-0.05, 0.05, sin(a * 14.0 + t * 1.5));
  float thin = smoothstep(0.86, 0.9, sin(a * 31.0 - t * 2.3));
  vec3 c = mix(${rgb(dark)}, ${rgb(light)}, ray);
  c = mix(c, ${rgb(out)}, thin * 0.75);
  // Rings that run outward from the beat
  float glow = step(r, 5.2 + pulse * 1.6);
  c = mix(c, mix(c, ${rgb(out)}, 0.5), glow);
  c = mix(c, vec3(1.0), 0.28 * pulse * step(r, 4.0 + pulse * 2.0));
  gl_FragColor = vec4(c, 1.0);
}`;
const flameOf = ([dark, , out, inside]: readonly string[]) => /* glsl */ `
varying vec2 p; uniform float t; uniform float pulse; uniform float grow;
float h(vec2 q) { return fract(sin(dot(q, vec2(41.3, 289.1))) * 43758.5); }
float n(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main() {
  // p.y is 0 at the feet. The flame is narrow on top and its tongues run up.
  float y = p.y / (2.35 + pulse * 0.25);
  float wide = (0.62 + pulse * 0.1) * sqrt(max(0.0, 1.0 - y)) * smoothstep(-0.12, 0.12, y + 0.05);
  float wave = (n(vec2(p.x * 4.5, p.y * 2.6 - t * 5.5)) - 0.35) * 0.62 + (n(vec2(p.x * 11.0, p.y * 5.0 - t * 9.0)) - 0.5) * 0.2;
  float d = (wide + wave * (0.35 + y * 0.6)) * grow - abs(p.x) - smoothstep(0.85, 1.2, y) * 0.6;
  if (d < 0.0 || p.y < 0.0) discard;
  vec3 c = d < 0.035 ? ${rgb(dark)} * 0.35 : d < 0.19 ? ${rgb(out)} : ${rgb(inside)};
  gl_FragColor = vec4(c, 1.0);
}`;

const star = (() => {
  const s = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const r = i % 2 ? 0.46 : 1;
    s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return s;
})();

/**
 * What is behind somebody whose aura rises: a sky of turning rays, a flame around the body, a shining floor and
 * cartoon stars that fly outward. It replaces the place. `at` is where the person stands, `eye` the camera.
 */
export const Aura = ({ at, eye, since, power, tall }: { at: V3; eye: V3; since: number; power: AuraPower; tall: number }) => {
  const colors = POWERS[power - 1];
  const pulse = auraPulse(since);
  const grow = Math.min(1.12, since * 7) - Math.min(0.12, Math.max(0, since - 0.16) * 0.8);
  // Made here and not as JSX: React copies the uniforms of a <shaderMaterial>, and then later frames would not change them
  const { sky, flame } = useMemo(() => {
    const make = (fragmentShader: string, w: number, h: number) =>
      new ShaderMaterial({ vertexShader: vertex, fragmentShader, uniforms: { t: { value: 0 }, pulse: { value: 0 }, grow: { value: 0 }, size: { value: new Vector2(w, h) } } });
    return { sky: make(raysOf(colors), 70, 70), flame: make(flameOf(colors), 3.4, 7) };
  }, [colors]);
  for (const { uniforms } of [sky, flame]) {
    uniforms.t.value = since;
    uniforms.pulse.value = pulse;
    uniforms.grow.value = Math.max(0.01, grow);
  }
  const shape = useMemo(() => new ExtrudeGeometry(star, { depth: 0.3, bevelEnabled: false }).center(), []);
  const chest: V3 = [at[0], at[1] + tall * 0.6, at[2]];
  const way = eye.map((v, i) => v - chest[i]) as V3;
  const far = Math.hypot(...way);
  const to = way.map((v) => v / far) as V3;
  const turn = Math.atan2(to[0], to[2]);
  const tip = -Math.asin(to[1]);
  const behind = (d: number, y = 0): V3 => [chest[0] - to[0] * d, chest[1] - to[1] * d + y, chest[2] - to[2] * d];
  return (
    <>
      {/* The shader makes the planes big, which three.js does not know when it decides what is in the picture */}
      <mesh frustumCulled={false} position={behind(16)} rotation={[tip, turn, 0, "YXZ"]}>
        <planeGeometry args={[1, 1]} />
        <primitive object={sky} attach="material" />
      </mesh>
      <mesh position={[at[0], at[1] - 0.02, at[2]]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.5 + pulse * 0.12, 48]} />
        <meshBasicMaterial color={colors[2]} />
      </mesh>
      <mesh position={[at[0], at[1] - 0.012, at[2]]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.28 + pulse * 0.1, 48]} />
        <meshBasicMaterial color={colors[1]} />
      </mesh>
      {/* Feet of the flame at the feet of the person */}
      <group position={[at[0] - to[0] * 0.32, at[1] - 0.06, at[2] - to[2] * 0.32]} rotation={[0, turn, 0]}>
        <mesh frustumCulled={false}>
          <planeGeometry args={[1, 1]} />
          <primitive object={flame} attach="material" />
        </mesh>
      </group>
      <mesh position={behind(0.5)} rotation={[tip, turn, 0, "YXZ"]} scale={1.5 + pulse * 0.5}>
        <circleGeometry args={[1, 40]} />
        <meshBasicMaterial color={colors[2]} transparent opacity={0.16 + pulse * 0.14} blending={AdditiveBlending} depthWrite={false} />
      </mesh>
      {Array.from({ length: 16 + power * 4 }, (_, i) => {
        const r = (k: string) => random(`aura${k}${i}`);
        const life = 0.7 + r("l") * 0.5;
        const own = since + r("s") * 0.25 - (i % 3) * 0.12;
        if (own < 0) return null;
        const k = (own / life) % 1;
        const a = r("a") * Math.PI * 2 + Math.floor(own / life) * 2.4;
        // Out of the back of the person, to all sides and a little toward the camera
        const out = 0.45 + k ** 0.75 * (1.3 + r("d") * 1.1);
        const [sx, sy] = [Math.cos(a) * out, Math.sin(a) * out * 1.25];
        const depth = -0.45 + k * 0.7;
        const p: V3 = [chest[0] + Math.cos(turn) * sx + to[0] * depth, chest[1] + sy, chest[2] - Math.sin(turn) * sx + to[2] * depth];
        if (p[1] < 0.05) return null;
        return (
          <group key={i} position={p} rotation={[0, turn, a + own * 5 * (i % 2 ? 1 : -1)]} scale={Math.sin(Math.min(1, k * 1.15) * Math.PI) * (0.055 + r("z") * 0.085)}>
            <Toon geometry={shape} color={i % 4 === 0 ? "#ffffff" : i % 4 === 1 ? colors[2] : "#ffe23a"} shadow={false} />
          </group>
        );
      })}
    </>
  );
};
