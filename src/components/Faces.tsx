import { createContext, type ReactNode, useContext } from "react";
import { Block, COLORS } from "./Block";
import { DataTexture, LinearFilter, Shape } from "three";
import { useLook } from "./looks";

const WHITE = "#ffffff";
const TEAR = "#4db4ea";
const MOUTH = "#8c2230";
const TONGUE = "#ef7280";
const HEART = "#e0203a";

/** A flat block on the front of the head. `z` raises it above other pieces. */
const Piece = ({
  x = 0,
  y,
  w,
  h,
  tilt = 0,
  z = 0,
  color = COLORS.ink,
}: {
  x?: number;
  y: number;
  w: number;
  h: number;
  tilt?: number;
  z?: number;
  color?: string;
}) => (
  <Block
    size={[w, h, 0.06]}
    color={color}
    position={[x, y, 0.95 + z]}
    rotation={[0, 0, tilt]}
    radius={0.02}
  />
);

/** Smooth oval that bulges slightly from the face. */
const Oval = ({
  x,
  y,
  w,
  h,
  z = 0,
  color = COLORS.ink,
  shine = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  z?: number;
  color?: string;
  shine?: boolean;
}) => (
  <mesh position={[x, y, 0.95 + z]} scale={[w / 2, h / 2, 0.045]}>
    <sphereGeometry args={[1, 40, 28]} />
    <meshStandardMaterial color={color} roughness={shine ? 0.18 : 0.5} />
  </mesh>
);

/** Soft round alpha mask for the cheeks. */
const BLUSH = (() => {
  const n = 64;
  const data = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) {
    const r = Math.hypot(((i % n) + 0.5) / n - 0.5, (Math.floor(i / n) + 0.5) / n - 0.5) * 2;
    const a = Math.max(0, 1 - r);
    data.set([255, 255, 255, 255 * a * a * (3 - 2 * a)], i * 4);
  }
  const texture = new DataTexture(data, n, n);
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
})();

type Side = 1 | -1;
const SIDES: Side[] = [-1, 1];
const both = (draw: (side: Side) => ReactNode) =>
  SIDES.map((side) => <group key={side}>{draw(side)}</group>);

const EYE_X = 0.46;
const BlinkContext = createContext(0);

const Eye = ({
  side,
  w = 0.24,
  h = 0.4,
  y = 1.03,
}: {
  side: Side;
  w?: number;
  h?: number;
  y?: number;
}) => (
  // Closes toward a point a little below the middle
  <group
    position={[0, (y - 0.06) * 0.88 * useContext(BlinkContext), 0]}
    scale={[1, 1 - 0.88 * useContext(BlinkContext), 1]}
  >
    <Oval x={side * EYE_X} y={y} w={w * 1.12} h={h * 1.08} shine />
    {useLook().lashes ? (
      <>
        <Piece
          x={side * (EYE_X + w / 2 + 0.06)}
          y={y + h / 2 - 0.02}
          w={0.17}
          h={0.06}
          tilt={side * 0.5}
        />
        <Piece
          x={side * (EYE_X + w / 2 + 0.05)}
          y={y + h / 2 - 0.14}
          w={0.13}
          h={0.05}
          tilt={side * 0.2}
        />
      </>
    ) : null}
    <Oval
      x={side * EYE_X + w * 0.16}
      y={y + h * 0.24}
      w={w * 0.42}
      h={w * 0.5}
      z={0.035}
      color={WHITE}
    />
    <Oval
      x={side * EYE_X - w * 0.16}
      y={y - h * 0.24}
      w={w * 0.2}
      h={w * 0.22}
      z={0.035}
      color={WHITE}
    />
  </group>
);

/** Positive tilt lowers the inner end (angry); negative raises it (worried). */
const Brow = ({
  side,
  y = 1.38,
  tilt = 0,
  h = 0.09,
}: {
  side: Side;
  y?: number;
  tilt?: number;
  h?: number;
}) => <Piece x={side * EYE_X} y={y} w={0.4} h={h} tilt={side * tilt} z={0.02} />;

const Cheek = ({ side, color }: { side: Side; color?: string }) => (
  <mesh position={[side * 0.68, 0.66, 0.954]}>
    <planeGeometry args={[0.62, 0.46]} />
    <meshStandardMaterial
      color={color ?? useLook().colors.cheek}
      map={BLUSH}
      transparent
      opacity={0.85}
      depthWrite={false}
    />
  </mesh>
);

/** Square frames that sit in front of any expression. */
export const Glasses = () => {
  const frame = "#f2f2f2";
  return (
    <group position={[0, 1.02, 1.03]}>
      {both((s) => (
        <>
          {[-1, 1].map((e) => (
            <group key={e}>
              <Block
                size={[0.7, 0.07, 0.07]}
                color={frame}
                position={[s * EYE_X, e * 0.29, 0]}
                radius={0.03}
              />
              <Block
                size={[0.07, 0.65, 0.07]}
                color={frame}
                position={[s * EYE_X + e * 0.315, 0, 0]}
                radius={0.03}
              />
            </group>
          ))}
          <Block
            size={[0.3, 0.06, 0.07]}
            color={frame}
            position={[s * 0.94, 0.1, 0]}
            radius={0.03}
          />
          <Block
            size={[0.06, 0.07, 1.1]}
            color={frame}
            position={[s * 1.08, 0.1, -0.5]}
            radius={0.03}
          />
        </>
      ))}
      <Block size={[0.24, 0.07, 0.07]} color={frame} position={[0, 0.05, 0]} radius={0.03} />
    </group>
  );
};

/** curve 1 = smile, -1 = frown */
const Mouth = ({ w = 0.46, y = 0.5, curve = 1 }: { w?: number; y?: number; curve?: 1 | -1 }) => (
  <>
    <Piece y={y} w={w} h={0.1} />
    {both((s) => (
      <Piece x={s * (w / 2 + 0.03)} y={y + curve * 0.06} w={0.1} h={0.18} />
    ))}
  </>
);

const smileShape = (draw: (s: Shape) => void) => {
  const shape = new Shape();
  draw(shape);
  return shape;
};
const SMILE = smileShape((s) => {
  s.moveTo(-0.33, 0.07);
  s.quadraticCurveTo(0, -0.07, 0.33, 0.07);
  s.bezierCurveTo(0.29, -0.22, 0.15, -0.34, 0, -0.34);
  s.bezierCurveTo(-0.15, -0.34, -0.29, -0.22, -0.33, 0.07);
});
const TEETH = smileShape((s) => {
  s.moveTo(-0.29, 0.045);
  s.quadraticCurveTo(0, -0.075, 0.29, 0.045);
  s.quadraticCurveTo(0.27, -0.03, 0.24, -0.06);
  s.quadraticCurveTo(0, -0.17, -0.24, -0.06);
  s.quadraticCurveTo(-0.27, -0.03, -0.29, 0.045);
});
const TONGUE_SHAPE = smileShape((s) => {
  s.moveTo(-0.17, -0.25);
  s.quadraticCurveTo(0, -0.15, 0.17, -0.25);
  s.quadraticCurveTo(0.09, -0.32, 0, -0.32);
  s.quadraticCurveTo(-0.09, -0.32, -0.17, -0.25);
});

/** Big open smile with teeth and tongue. */
const OpenSmile = ({ y = 0.56 }: { y?: number }) => (
  <group position={[0, y, 0.956]}>
    <mesh position={[0, 0.012, 0]} scale={[1.1, 1.13, 1]}>
      <shapeGeometry args={[SMILE, 32]} />
      <meshStandardMaterial color={COLORS.ink} roughness={0.5} />
    </mesh>
    {(
      [
        [SMILE, "#7a1c28"],
        [TONGUE_SHAPE, TONGUE],
        [TEETH, WHITE],
      ] as const
    ).map(([shape, color], i) => (
      <mesh key={color} position={[0, 0, 0.005 * (i + 1)]}>
        <shapeGeometry args={[shape, 32]} />
        <meshStandardMaterial color={color} roughness={0.35} />
      </mesh>
    ))}
  </group>
);

const HEART_ROWS = [".#.#.", "#####", "#####", ".###.", "..#.."];
const Heart = ({ x, y, cell = 0.088 }: { x: number; y: number; cell?: number }) => (
  <>
    {HEART_ROWS.flatMap((row, r) =>
      [...row].map((c, i) =>
        c === "#" ? (
          <Piece
            key={`${r}-${i}`}
            x={x + (i - 2) * cell}
            y={y + (2 - r) * cell}
            w={cell + 0.012}
            h={cell + 0.012}
            color={HEART}
          />
        ) : null,
      ),
    )}
  </>
);

const Zed = ({ x, y, size }: { x: number; y: number; size: number }) => (
  <group position={[x, y, 0]} scale={size}>
    <Piece y={0.4} w={0.8} h={0.2} color={WHITE} />
    <Piece y={0} w={0.95} h={0.2} tilt={0.8} color={WHITE} />
    <Piece y={-0.4} w={0.8} h={0.2} color={WHITE} />
  </group>
);

/** A speaking mouth: how far it is open, and from round ("o") to wide ("ee"). Both 0 to 1. */
export type Talk = { open: number; wide: number };
const TalkContext = createContext<Talk | undefined>(undefined);

/** The mouth of a face at rest. It makes room for `TalkMouth` while the person speaks. */
const Rest = ({ children }: { children: ReactNode }) => (useContext(TalkContext) ? null : children);

/** `mood` 1 lifts the corners, -1 lowers them. */
const TalkMouth = ({ open, wide, mood }: Talk & { mood: number }) => {
  const w = (0.2 + 0.13 * wide) * (1 - 0.12 * open);
  const h = 0.05 + 0.4 * open;
  const corner = mood * 0.075;
  /** The lips, `pad` larger on every side */
  const lips = (pad: number) =>
    smileShape((s) => {
      const top = h * 0.3 - corner * 0.6 + pad;
      const bottom = -h * 0.7 - corner * 0.6 - pad;
      const x = w + pad;
      s.moveTo(-x, corner);
      s.bezierCurveTo(-x, corner + pad + h * 0.2, -w * 0.6, top, 0, top);
      s.bezierCurveTo(w * 0.6, top, x, corner + pad + h * 0.2, x, corner);
      s.bezierCurveTo(x, corner - pad - h * 0.45, w * 0.65, bottom, 0, bottom);
      s.bezierCurveTo(-w * 0.65, bottom, -x, corner - pad - h * 0.45, -x, corner);
    });
  const middle = -corner * 0.6;
  return (
    <group position={[0, 0.46, 0.956]}>
      <mesh>
        <shapeGeometry args={[lips(0.035), 24]} />
        <meshStandardMaterial color={COLORS.ink} roughness={0.5} />
      </mesh>
      {open > 0.08 ? (
        <>
          <mesh position={[0, 0, 0.005]}>
            <shapeGeometry args={[lips(0), 24]} />
            <meshStandardMaterial color="#7a1c28" roughness={0.35} />
          </mesh>
          <mesh position={[0, middle - h * 0.47, 0.01]} scale={[w * 0.5, h * 0.17, 1]}>
            <circleGeometry args={[1, 32]} />
            <meshStandardMaterial color={TONGUE} roughness={0.35} />
          </mesh>
          <mesh position={[0, middle + h * 0.17, 0.012]} scale={[w * 0.56, h * 0.09, 1]}>
            <circleGeometry args={[1, 32]} />
            <meshStandardMaterial color={WHITE} roughness={0.35} />
          </mesh>
        </>
      ) : null}
    </group>
  );
};

export const FACES = {
  happy: (
    <>
      {both((s) => (
        <>
          <Eye side={s} />
          <Cheek side={s} />
        </>
      ))}
      <Rest>
        <OpenSmile />
      </Rest>
    </>
  ),
  scared: (
    <>
      {both((s) => (
        <>
          <Piece x={s * EYE_X} y={1.0} w={0.48} h={0.48} color={COLORS.ink} z={-0.01} />
          <Piece x={s * EYE_X} y={1.0} w={0.4} h={0.4} color={WHITE} z={0.01} />
          <Piece x={s * EYE_X} y={1.0} w={0.13} h={0.15} z={0.03} />
          <Brow side={s} y={1.4} tilt={-0.3} />
        </>
      ))}
      <Rest>
        {/* Trembling zigzag mouth */}
        {[-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((i, n) => (
          <Piece key={i} x={i * 0.13} y={0.46} w={0.2} h={0.08} tilt={n % 2 ? -0.75 : 0.75} />
        ))}
      </Rest>
      <Piece x={0.88} y={1.12} w={0.13} h={0.2} color={TEAR} />
      <Piece x={-0.88} y={0.72} w={0.11} h={0.17} color={TEAR} />
    </>
  ),
  surprised: (
    <>
      {both((s) => (
        <>
          <Eye side={s} w={0.3} h={0.42} y={0.98} />
          <Brow side={s} y={1.4} />
          <Cheek side={s} />
        </>
      ))}
      <Rest>
        <Piece y={0.4} w={0.4} h={0.48} />
        <Piece y={0.36} w={0.26} h={0.3} z={0.02} color={MOUTH} />
      </Rest>
    </>
  ),
  sad: (
    <>
      {both((s) => (
        <>
          <Eye side={s} h={0.32} y={0.98} />
          <Brow side={s} y={1.33} tilt={-0.4} />
        </>
      ))}
      <Rest>
        <Mouth y={0.48} curve={-1} w={0.4} />
      </Rest>
      <Piece x={0.5} y={0.66} w={0.13} h={0.22} color={TEAR} />
      <Piece x={0.5} y={0.4} w={0.1} h={0.14} color={TEAR} />
    </>
  ),
  angry: (
    <>
      {both((s) => (
        <>
          <Eye side={s} w={0.26} h={0.28} y={0.96} />
          <Brow side={s} y={1.22} tilt={0.42} h={0.14} />
          <Cheek side={s} color="#d9432f" />
        </>
      ))}
      <Rest>
        {/* Gritted teeth */}
        <Piece y={0.44} w={0.76} h={0.32} />
        {[-1.5, -0.5, 0.5, 1.5].flatMap((i) =>
          [0.51, 0.37].map((y) => (
            <Piece
              key={`${i}-${y}`}
              x={i * 0.165}
              y={y}
              w={0.145}
              h={0.115}
              z={0.02}
              color={WHITE}
            />
          )),
        )}
      </Rest>
    </>
  ),
  sleepy: (
    <>
      {both((s) => (
        <>
          <Piece x={s * EYE_X} y={0.96} w={0.38} h={0.09} />
          <Piece x={s * (EYE_X + 0.2)} y={1.01} w={0.09} h={0.15} />
          <Piece x={s * (EYE_X - 0.2)} y={1.01} w={0.09} h={0.15} />
          <Cheek side={s} />
        </>
      ))}
      <Rest>
        <Piece y={0.44} w={0.2} h={0.2} />
      </Rest>
      <Zed x={1.43} y={1.95} size={0.26} />
      <Zed x={1.5} y={2.5} size={0.4} />
    </>
  ),
  laughing: (
    <>
      {both((s) => (
        <>
          <Piece x={s * EYE_X - 0.11} y={1.05} w={0.32} h={0.1} tilt={0.75} />
          <Piece x={s * EYE_X + 0.11} y={1.05} w={0.32} h={0.1} tilt={-0.75} />
          <Cheek side={s} />
        </>
      ))}
      <Rest>
        <Piece y={0.46} w={0.84} h={0.5} />
        <Piece y={0.62} w={0.7} h={0.12} z={0.02} color={WHITE} />
        <Piece y={0.31} w={0.44} h={0.16} z={0.02} color={TONGUE} />
      </Rest>
    </>
  ),
  winking: (
    <>
      <Eye side={-1} />
      <Brow side={-1} y={1.4} tilt={-0.12} />
      <Piece x={EYE_X} y={1.09} w={0.36} h={0.1} tilt={-0.4} />
      <Piece x={EYE_X} y={0.95} w={0.36} h={0.1} tilt={0.4} />
      {both((s) => (
        <Cheek side={s} />
      ))}
      <Rest>
        {/* Lopsided grin */}
        <Piece x={0.02} y={0.46} w={0.46} h={0.1} tilt={0.15} />
        <Piece x={0.27} y={0.56} w={0.1} h={0.2} />
      </Rest>
    </>
  ),
  confused: (
    <>
      <Eye side={-1} w={0.28} h={0.42} y={0.98} />
      <Eye side={1} w={0.24} h={0.24} y={0.93} />
      <Brow side={-1} y={1.41} tilt={0} />
      <Brow side={1} y={1.17} tilt={0.22} />
      <Rest>
        <Piece x={-0.2} y={0.42} w={0.26} h={0.1} />
        <Piece x={0} y={0.48} w={0.22} h={0.1} tilt={0.7} />
        <Piece x={0.2} y={0.54} w={0.26} h={0.1} />
      </Rest>
    </>
  ),
  inLove: (
    <>
      {both((s) => (
        <>
          <Heart x={s * EYE_X} y={1.05} />
          <Cheek side={s} />
        </>
      ))}
      <Rest>
        <Piece y={0.45} w={0.54} h={0.28} />
        <Piece y={0.38} w={0.36} h={0.12} z={0.02} color={TONGUE} />
      </Rest>
    </>
  ),
} satisfies Record<string, ReactNode>;

export type Expression = keyof typeof FACES;

const MOODS: Partial<Record<Expression, number>> = {
  happy: 1,
  laughing: 1,
  winking: 1,
  inLove: 1,
  scared: -0.6,
  sad: -1,
  angry: -0.8,
};

/** A face. With `talk` its mouth speaks, while eyes and brows keep the feeling. */
export const Face = ({
  expression,
  talk,
  blink = 0,
}: {
  expression: Expression;
  talk?: Talk;
  blink?: number;
}) => (
  <TalkContext.Provider value={talk}>
    <BlinkContext.Provider value={blink}>{FACES[expression]}</BlinkContext.Provider>
    {talk ? <TalkMouth {...talk} mood={MOODS[expression] ?? 0} /> : null}
  </TalkContext.Provider>
);
