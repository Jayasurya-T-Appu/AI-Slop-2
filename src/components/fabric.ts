import { random } from "remotion";
import {
  Color,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RedFormat,
  RepeatWrapping,
  RGBAFormat,
  SRGBColorSpace,
} from "three";

const SIZE = 512;
const CELLS = 128;

/** One gray picture that repeats, made from a height function (0 to 1) */
const heightMap = (height: (x: number, y: number) => number) => {
  const data = new Uint8Array(SIZE * SIZE);
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) data[y * SIZE + x] = 255 * height(x / SIZE, y / SIZE);
  const texture = new DataTexture(data, SIZE, SIZE, RedFormat);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
};

/** Soft felt grain used as a bump map. One tile covers one unit of a Block's surface. */
const makeFelt = () => {
  const grid = new Array(CELLS * CELLS).fill(0).map((_, i) => random(`felt-${i}`));
  const cell = (x: number, y: number) => grid[(y % CELLS) * CELLS + (x % CELLS)];
  const ease = (v: number) => v * v * (3 - 2 * v);
  const data = new Uint8Array(SIZE * SIZE);
  for (let py = 0; py < SIZE; py++) {
    for (let px = 0; px < SIZE; px++) {
      const x = (px / SIZE) * CELLS;
      const y = (py / SIZE) * CELLS;
      const [ix, iy] = [Math.floor(x), Math.floor(y)];
      const [fx, fy] = [ease(x - ix), ease(y - iy)];
      const top = cell(ix, iy) * (1 - fx) + cell(ix + 1, iy) * fx;
      const bottom = cell(ix, iy + 1) * (1 - fx) + cell(ix + 1, iy + 1) * fx;
      data[py * SIZE + px] = 255 * (top * (1 - fy) + bottom * fy);
    }
  }
  const texture = new DataTexture(data, SIZE, SIZE, RedFormat);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
};

export const FELT = makeFelt();

/** Woven cotton with a few soft folds that run down the cloth. One tile is one unit, and it repeats without a seam. */
export const FOLDS = heightMap((x, y) => {
  const wave = (a: number, b: number, shift: number) =>
    Math.sin((x * a + y * b + shift + 0.12 * Math.sin((y + shift) * Math.PI * 2)) * Math.PI * 2);
  const fold = Math.max(0, wave(1, 1, 0.1)) ** 3 + 0.7 * Math.max(0, wave(2, -1, 0.35)) ** 4;
  const weave = (Math.sin(x * Math.PI * 128) * Math.sin(y * Math.PI * 128) + 1) / 2;
  return Math.min(1, fold * 0.5 + weave * 0.06);
});

const checks = new Map<string, DataTexture>();
/** Woven checks for a shirt: `line` crosses over `base`. About two and a half squares per unit. */
export const checked = (base: string, line: string) => {
  const key = base + line;
  const known = checks.get(key);
  if (known) return known;
  const n = 128;
  const [a, b] = [base, line].map((c) => new Color(c).convertLinearToSRGB());
  const data = new Uint8Array(n * n * 4);
  const on = (i: number) =>
    i % n < n * 0.2 ? 0.55 : i % n > n * 0.56 && i % n < n * 0.61 ? 0.4 : 0;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const c = a.clone().lerp(b, Math.min(1, on(x) + on(y)));
      data.set([c.r * 255, c.g * 255, c.b * 255, 255], (y * n + x) * 4);
    }
  const texture = new DataTexture(data, n, n, RGBAFormat);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(2.5, 2.5);
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  checks.set(key, texture);
  return texture;
};
