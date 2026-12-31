import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { Effect, EffectComposer, EffectPass, RenderPass } from "postprocessing";
import { createContext, type ReactNode, useContext, useLayoutEffect, useMemo } from "react";
import { random, useVideoConfig } from "remotion";
import {
  type BufferGeometry,
  Color,
  DataTexture,
  DoubleSide,
  FloatType,
  GLSL3,
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  type Material,
  Mesh,
  type MeshToonMaterial,
  NearestFilter,
  type PerspectiveCamera,
  RedFormat,
  RepeatWrapping,
  type Scene,
  ShaderMaterial,
  type Texture,
  Uniform,
  Vector2,
  type WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { makeCleanPass } from "../components/cleanPass";
import { INK } from "./shapes";

/** "flat" has one hard shadow step. "painted" has soft shadows, paper grain and thinner brown lines. */
export type ToonFinish = "flat" | "painted";
export const FinishContext = createContext<ToonFinish>("flat");
/**
 * How the grain lies on a shape: "cloth" follows the picture around it, so that it moves with arms
 * and legs. "place" follows its position and is for things that keep their shape.
 */
export const GrainContext = createContext<"cloth" | "place">("place");

/** Light to dark in one soft step, like a painted cartoon */
const makeRamp = (from: number, width: number) => {
  const n = 128;
  const data = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const x = Math.min(1, Math.max(0, (i / (n - 1) - from) / width));
    data[i] = Math.round(255 * x * x * (3 - 2 * x));
  }
  const t = new DataTexture(data, n, 1, RedFormat);
  t.minFilter = t.magFilter = LinearFilter;
  t.needsUpdate = true;
  return t;
};
const RAMPS: Record<ToonFinish, DataTexture> = { flat: makeRamp(0.55, 0.09), painted: makeRamp(0.42, 0.36) };

/** Paper and colored pencil: fine dots, short strokes and soft spots. It repeats without an edge. */
const GRAIN = (() => {
  const n = 256;
  const noise = (seed: string, across: number, up: number) => {
    const grid = new Array(across * up).fill(0).map((_, i) => random(`${seed}${i}`));
    const at = (x: number, y: number) => grid[(y % up) * across + (x % across)];
    return (x: number, y: number) => {
      const [gx, gy] = [(x / n) * across, (y / n) * up];
      const [i, j] = [Math.floor(gx), Math.floor(gy)];
      const [fx, fy] = [gx - i, gy - j].map((f) => f * f * (3 - 2 * f));
      return (at(i, j) * (1 - fx) + at(i + 1, j) * fx) * (1 - fy) + (at(i, j + 1) * (1 - fx) + at(i + 1, j + 1) * fx) * fy;
    };
  };
  const layers = [
    [noise("dots", 128, 128), 0.55],
    [noise("strokes", 100, 40), 0.3],
    [noise("spots", 9, 9), 0.15],
  ] as const;
  const data = new Uint8Array(n * n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) data[y * n + x] = Math.round(255 * layers.reduce((sum, [f, k]) => sum + f(x, y) * k, 0));
  const t = new DataTexture(data, n, n, RedFormat);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
})();
const addGrain = (lies: "cloth" | "place"): MeshToonMaterial["onBeforeCompile"] => (shader) => {
  shader.uniforms.grain = { value: GRAIN };
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vGrainAt; varying vec3 vGrainN;")
    .replace("#include <begin_vertex>", `#include <begin_vertex>\nvGrainAt = ${lies === "cloth" ? "vec3(uv, 0.0)" : "position"}; vGrainN = normal;`);
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", "#include <common>\nuniform sampler2D grain; varying vec3 vGrainAt; varying vec3 vGrainN;")
    .replace(
      "#include <color_fragment>",
      `#include <color_fragment>
${
  lies === "cloth"
    ? "float paper = texture2D(grain, vGrainAt.xy * 1.6).r;"
    : `vec3 side = abs(vGrainN);
vec2 paperAt = side.y > max(side.x, side.z) ? vGrainAt.xz : side.x > side.z ? vGrainAt.zy : vGrainAt.xy;
float paper = texture2D(grain, paperAt * 0.9).r;`
}
diffuseColor.rgb *= 1.0 + (paper - 0.5) * 0.36;`,
    );
};
const GRAINS = { cloth: addGrain("cloth"), place: addGrain("place") };

/**
 * One cartoon shape. Lines are drawn where the color changes, where something is in front of
 * something else, and along sharp folds.
 */
export const Toon = ({
  geometry,
  color = "#ffffff",
  map,
  vertexColors = false,
  lineColor,
  shadow = true,
}: {
  geometry: BufferGeometry;
  color?: string;
  map?: Texture;
  vertexColors?: boolean;
  /** Shapes with the same `lineColor` melt together without a line. Usually the color itself. */
  lineColor?: string;
  shadow?: boolean;
}) => {
  useLayoutEffect(() => () => geometry.dispose(), [geometry]);
  const finish = useContext(FinishContext);
  const lies = useContext(GrainContext);
  const painted = finish === "painted";
  const userData = useMemo(() => ({ line: new Color(lineColor ?? color) }), [lineColor, color]);
  return (
    <mesh geometry={geometry} castShadow={shadow} receiveShadow userData={userData}>
      <meshToonMaterial
        key={`${map ? "map" : "plain"}-${finish}-${lies}`}
        color={color}
        map={map ?? null}
        gradientMap={RAMPS[finish]}
        {...(painted ? { onBeforeCompile: GRAINS[lies], customProgramCacheKey: () => `painted-${lies}` } : {})}
        vertexColors={vertexColors}
        side={DoubleSide}
      />
    </mesh>
  );
};

const makeLineMaterial = (vertexColors: boolean) =>
  new ShaderMaterial({
    glslVersion: GLSL3,
    side: DoubleSide,
    vertexColors,
    uniforms: { line: new Uniform(new Color()) },
    vertexShader: /* glsl */ `
out vec3 vN; out vec3 vC; out float vD;
uniform vec3 line;
void main() {
  vC = line;
  #ifdef USE_COLOR
  vC *= color;
  #endif
  vN = normalMatrix * normal;
  vec4 p = modelViewMatrix * vec4(position, 1.0);
  vD = -p.z;
  gl_Position = projectionMatrix * p;
}`,
    fragmentShader: /* glsl */ `
in vec3 vN; in vec3 vC; in float vD;
layout(location = 0) out vec4 a;
layout(location = 1) out vec4 b;
void main() {
  a = vec4(normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), vD);
  b = vec4(vC, 1.0);
}`,
  });

/** Draws the ink. It first draws the scene again as shape data, at twice the size for smooth lines. */
class InkEffect extends Effect {
  private target = new WebGLRenderTarget(1, 1, {
    count: 2,
    type: FloatType,
    minFilter: NearestFilter,
    magFilter: NearestFilter,
  });
  private materials = new WeakMap<Mesh, ShaderMaterial>();

  constructor(
    private view: Scene,
    private eye: PerspectiveCamera,
    width: number,
    private finish: ToonFinish,
  ) {
    super(
      "InkEffect",
      /* glsl */ `
uniform highp sampler2D shapeA;
uniform highp sampler2D shapeB;
uniform vec2 lens;
uniform float width;
uniform vec3 ink;
uniform vec2 fade;

vec3 place(ivec2 at, float d, vec2 size) {
  return vec3((vec2(at) + 0.5) / size * 2.0 - 1.0, -1.0) * vec3(lens * d, d);
}
float inkAt(ivec2 at, vec2 size) {
  vec4 a = texelFetch(shapeA, at, 0);
  vec3 c = texelFetch(shapeB, at, 0).rgb;
  float d = a.w > 0.0 ? a.w : 900.0;
  vec3 p = place(at, d, size);
  // Thinner lines far away
  for (int i = 0; i < 12; i++) {
    float angle = float(i) * 0.5235988;
    ivec2 to = clamp(at + ivec2(round(vec2(cos(angle), sin(angle)) * width)), ivec2(0), ivec2(size) - 1);
    vec4 a2 = texelFetch(shapeA, to, 0);
    float d2 = a2.w > 0.0 ? a2.w : 900.0;
    float near = min(d, d2);
    if (near > 800.0) continue;
    // Far shapes only get lines from their own, shorter reach
    if (float(i % 2) > 0.5 && near > 14.0) continue;
    vec3 c2 = texelFetch(shapeB, to, 0).rgb;
    if (dot(abs(c - c2), vec3(1.0)) > 0.02) return 1.0;
    vec3 q = place(to, d2, size);
    float gap = min(abs(dot(a.xyz, q - p)), abs(dot(a2.xyz, q - p)));
    if (gap > 0.014 + near * 0.0022) return 1.0;
    if (dot(a.xyz, a2.xyz) < 0.25) return 1.0;
  }
  return 0.0;
}
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec2 size = vec2(textureSize(shapeA, 0));
  ivec2 at = ivec2(floor(uv * size * 0.5)) * 2;
  float sum = inkAt(at, size) + inkAt(at + ivec2(1, 0), size) + inkAt(at + ivec2(0, 1), size) + inkAt(at + ivec2(1), size);
  // The nearest shape at this line, so that both sides of it are equally strong
  float d = fade.y < 1.0 ? 900.0 : texelFetch(shapeA, at, 0).w;
  for (int i = 0; i < 9 && fade.y < 1.0; i++) {
    ivec2 to = clamp(at + ivec2(i % 3 - 1, i / 3 - 1) * int(ceil(width)), ivec2(0), ivec2(size) - 1);
    float w = texelFetch(shapeA, to, 0).w;
    if (w > 0.0) d = min(d, w);
  }
  float strength = 0.94 * mix(1.0, fade.y, smoothstep(fade.x, fade.x * 1.35, d)) * mix(1.0, 0.6, smoothstep(12.0, 45.0, d));
  outputColor = vec4(mix(inputColor.rgb, ink, sum * 0.25 * strength), inputColor.a);
}`,
      {
        uniforms: new Map<string, Uniform>([
          ["shapeA", new Uniform(null)],
          ["shapeB", new Uniform(null)],
          ["lens", new Uniform(new Vector2())],
          ["width", new Uniform(width)],
          ["ink", new Uniform(new Color(finish === "painted" ? "#2e1a12" : INK))],
          // From this distance on, lines have only this strength
          ["fade", new Uniform(new Vector2(1e6, 1))],
        ]),
      },
    );
    this.uniforms.get("shapeA")!.value = this.target.textures[0];
    this.uniforms.get("shapeB")!.value = this.target.textures[1];
  }

  setSize(width: number, height: number) {
    this.target?.setSize(width * 2, height * 2);
  }

  update(renderer: WebGLRenderer) {
    const { view, eye } = this;
    const swapped: [Mesh, Material | Material[]][] = [];
    const hidden: Mesh[] = [];
    view.traverseVisible((o) => {
      if (!(o instanceof Mesh)) return;
      const line = o.userData.line as Color | undefined;
      if (!line) {
        hidden.push(o);
        return;
      }
      let m = this.materials.get(o);
      if (!m) {
        m = makeLineMaterial((o.material as Material).vertexColors);
        this.materials.set(o, m);
      }
      (m.uniforms.line.value as Color).copy(line);
      swapped.push([o, o.material]);
      o.material = m;
    });
    for (const o of hidden) o.visible = false;
    const { background } = view;
    const color = renderer.getClearColor(new Color());
    const alpha = renderer.getClearAlpha();
    const shadows = renderer.shadowMap.autoUpdate;
    view.background = null;
    renderer.shadowMap.autoUpdate = false;
    renderer.setClearColor(0x000000, 0);
    renderer.setRenderTarget(this.target);
    renderer.clear();
    renderer.render(view, eye);
    renderer.setRenderTarget(null);
    renderer.setClearColor(color, alpha);
    renderer.shadowMap.autoUpdate = shadows;
    view.background = background;
    for (const o of hidden) o.visible = true;
    for (const [o, m] of swapped) o.material = m;
    const y = Math.tan((eye.fov * Math.PI) / 360);
    // People stand around the origin. What is behind them is painted, almost without lines.
    if (this.finish === "painted") (this.uniforms.get("fade")!.value as Vector2).set(eye.position.length() + 1.6, 0.22);
    (this.uniforms.get("lens")!.value as Vector2).set(y * eye.aspect, y);
  }

  dispose() {
    this.target.dispose();
    super.dispose();
  }
}

const Drawing = ({ line, finish }: { line: number; finish: ToonFinish }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { multisampling: 8, frameBufferType: HalfFloatType });
    c.addPass(new RenderPass(scene, camera));
    c.addPass(makeCleanPass());
    // The shape data is twice as big as the picture, so `line` pixels on both sides together
    c.addPass(new EffectPass(camera, new InkEffect(scene, camera, line, finish)));
    return c;
  }, [gl, scene, camera, line, finish]);
  useLayoutEffect(() => composer.setSize(size.width, size.height), [composer, size]);
  useLayoutEffect(() => () => composer.dispose(), [composer]);
  // Allowed exception to the "no useFrame" rule, as in Effects.tsx: this only draws.
  useFrame(() => composer.render(), 1);
  return null;
};

export type ToonTime = "morning" | "evening" | "night";
/** `shade` is the color of the shadows, both together the color of the light */
const LIGHTS = {
  morning: { shade: { color: "#efe4fa", intensity: 2.05 }, sun: { color: "#fff3da", intensity: 1.7 } },
  evening: { shade: { color: "#ecc6d6", intensity: 2 }, sun: { color: "#ffc684", intensity: 1.65 } },
  night: { shade: { color: "#a3a6e0", intensity: 2.05 }, sun: { color: "#d5dcff", intensity: 1.35 } },
};

/** Warmer, and with deeper shadows, because these are soft */
const PAINTED_LIGHTS: typeof LIGHTS = {
  ...LIGHTS,
  morning: { shade: { color: "#f6e2d6", intensity: 2.08 }, sun: { color: "#fff3dc", intensity: 1.75 } },
};

/** The cartoon look: flat colors, one shadow step and ink lines. Use it instead of <Stage>. */
export const ToonStage = ({
  background,
  finish = "flat",
  line = finish === "painted" ? 2.2 : 3,
  sun = [-3, 6.5, 9],
  shadowArea = 9,
  time = "morning",
  children,
}: {
  background: string;
  finish?: ToonFinish;
  /** Width of the ink lines in pixels, for a picture 1080 wide */
  line?: number;
  sun?: [number, number, number];
  shadowArea?: number;
  time?: ToonTime;
  children: ReactNode;
}) => {
  const { width, height } = useVideoConfig();
  const { shade, sun: light } = (finish === "painted" ? PAINTED_LIGHTS : LIGHTS)[time];
  return (
    <ThreeCanvas width={width} height={height} shadows="percentage" flat>
      <color attach="background" args={[background]} />
      <ambientLight {...shade} />
      <directionalLight
        position={sun}
        {...light}
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={2}
        shadow-camera-left={-shadowArea}
        shadow-camera-right={shadowArea}
        shadow-camera-top={shadowArea}
        shadow-camera-bottom={-shadowArea}
        shadow-camera-far={40}
      />
      <FinishContext.Provider value={finish}>{children}</FinishContext.Provider>
      <Drawing line={(line * Math.min(width, height)) / 1080} finish={finish} />
    </ThreeCanvas>
  );
};
