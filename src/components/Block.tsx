import { RoundedBox } from "@react-three/drei";
import { createContext, useContext, useMemo } from "react";
import { Color, type Texture } from "three";
import { FELT, FOLDS } from "./fabric";

export type Vec3 = [number, number, number];

export const COLORS = {
  skin: "#eba06c",
  cheek: "#e0705a",
  ink: "#2b2024",
  hat: "#2f8f4e",
  hatCuff: "#267a41",
  hatRib: "#2f8f4e",
  pom: "#5cbf78",
  coat: "#ffbf00",
  coatDark: "#e09a00",
  scarf: "#d3222f",
  scarfDark: "#ad1723",
  trousers: "#35507a",
  trouserCuff: "#28406a",
  boots: "#5a3825",
  sole: "#efe0c6",
  hair: "#6a3d22",
  hairLight: "#7f4c2b",
  shirt: "#f4efe6",
};

/** Everything inside turns to ice. Used when time stops. */
export const FrostContext = createContext(false);
/** Clothes inside get soft folds */
export const FoldsContext = createContext(false);

export const Block = ({
  size,
  color,
  position,
  rotation,
  radius = 0.05,
  roughness = 0.7,
  metalness = 0,
  fabric = false,
  pattern,
}: {
  size: Vec3;
  color: string;
  position?: Vec3;
  rotation?: Vec3;
  radius?: number;
  roughness?: number;
  metalness?: number;
  /** Adds a soft felt grain and a matte finish */
  fabric?: boolean;
  /** Printed or woven picture, used instead of the color */
  pattern?: Texture;
}) => {
  const frost = useContext(FrostContext);
  const folds = useContext(FoldsContext) && fabric;
  const shown = useMemo(() => {
    if (!frost) return pattern ? "#ffffff" : color;
    return new Color(pattern ? "#ffffff" : color).lerp(new Color("#8fc4ff"), 0.62);
  }, [frost, pattern, color]);
  return (
    <RoundedBox
      args={size}
      radius={Math.min(radius, Math.min(...size) * 0.45)}
      smoothness={6}
      position={position}
      rotation={rotation}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        color={shown}
        emissive={frost ? "#2f78d8" : "#000000"}
        emissiveIntensity={frost ? 0.28 : 0}
        map={pattern ?? null}
        roughness={frost ? 0.3 : fabric ? 0.85 : roughness}
        metalness={metalness}
        bumpMap={folds ? FOLDS : fabric ? FELT : null}
        bumpScale={folds ? 1.6 : fabric ? 0.35 : 0}
      />
    </RoundedBox>
  );
};
