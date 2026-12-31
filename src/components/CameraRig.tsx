import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import type { PerspectiveCamera } from "three";

type Vec3 = [number, number, number];

/** Places the camera for the current frame. Pass values derived from useCurrentFrame(). */
export const CameraRig = ({
  position: [x, y, z],
  lookAt: [tx, ty, tz] = [0, 0, 0],
  fov = 40,
  far = 1000,
  roll = 0,
}: {
  position: Vec3;
  lookAt?: Vec3;
  fov?: number;
  far?: number;
  /** Tips the picture to one side, in radians */
  roll?: number;
}) => {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;

  useLayoutEffect(() => {
    camera.position.set(x, y, z);
    camera.fov = fov;
    camera.far = far;
    camera.lookAt(tx, ty, tz);
    if (roll) camera.rotateZ(roll);
    camera.updateProjectionMatrix();
  }, [camera, x, y, z, tx, ty, tz, fov, far, roll]);

  return null;
};
