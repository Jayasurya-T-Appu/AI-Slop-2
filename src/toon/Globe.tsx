import { useMemo } from "react";
import { SphereGeometry } from "three";
import { blob, join } from "./shapes";
import { Toon } from "./ToonStage";
import { KOCHI_LON, paintEarth } from "./ToonTower";

/** The Earth of the tower story with a radius of 1 m, to look at from the front: Kerala is a little above the middle */
export const Globe = () => {
  const globe = useMemo(() => new SphereGeometry(1, 72, 54), []);
  const map = useMemo(() => paintEarth(), []);
  const clouds = useMemo(
    () => ([[-0.55, 0.62, 0.62], [0.5, -0.5, 0.78], [-0.45, -0.62, 0.7], [0.62, 0.6, 0.58]] as const).map(([x, y, z], i) => join([-1, 0, 1].map((k) => blob([0.11, 0.045, 0.04], [x + k * 0.1, y + (k ? 0 : 0.03), z + (i % 2) * 0.02], 16)))),
    [],
  );
  return (
    <>
      <group rotation={[0.12, 0, 0]}>
        <group rotation={[0, -Math.PI / 2 - KOCHI_LON, 0]}>
          <Toon geometry={globe} map={map} lineColor="#3fa9e0" shadow={false} />
        </group>
      </group>
      {clouds.map((g, i) => (
        <Toon key={i} geometry={g} color="#ffffff" shadow={false} />
      ))}
    </>
  );
};
