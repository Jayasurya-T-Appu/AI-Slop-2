import { random } from "remotion";
import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RedFormat,
  RepeatWrapping,
} from "three";

const SIZE = 512;
const CELLS = 128;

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
