import { RoundedBox } from "@react-three/drei";
import { FELT } from "./fabric";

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

export const Block = ({
  size,
  color,
  position,
  rotation,
  radius = 0.05,
  roughness = 0.7,
  metalness = 0,
  fabric = false,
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
}) => (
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
      color={color}
      roughness={fabric ? 0.85 : roughness}
      metalness={metalness}
      bumpMap={fabric ? FELT : null}
      bumpScale={fabric ? 0.35 : 0}
    />
  </RoundedBox>
);
