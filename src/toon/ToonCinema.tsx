import { useMemo } from "react";
import { box, merge, tube } from "../components/solid";
import { range } from "./ToonLane";
import { Toon } from "./ToonStage";

/** Row and step of a cinema seen from the screen. Seats of the first row are at x -1.5, -0.75, 0, 0.75 and 1.5. */
const ROWS = 4;
const DEPTH = 1.15;
const STEP = 0.3;

const seat = (x: number, y: number, z: number) => [
  box([0.52, 0.09, 0.46], "#c5303a", [x, y + 0.415, z + 0.01], undefined, 0.03),
  box([0.52, 0.62, 0.1], "#c5303a", [x, y + 0.76, z - 0.27], [-0.12, 0, 0], 0.04),
  box([0.46, 0.37, 0.34], "#7c1f2b", [x, y + 0.19, z - 0.02], undefined, 0.02),
  ...[-0.32, 0.32].map((d) => box([0.07, 0.06, 0.4], "#4a2030", [x + d, y + 0.6, z + 0.0], undefined, 0.02)),
  ...[-0.32, 0.32].map((d) => box([0.05, 0.58, 0.08], "#4a2030", [x + d, y + 0.29, z - 0.14], undefined, 0.01)),
];

/**
 * Inside a cinema (story 28). People sit with `seat` (no prop "chair"): first row at z 0, second row at
 * [x, 0.3, -1.15] with the seats at x -1.125, -0.375, 0.375 and 1.125.
 */
export const ToonCinema = () => {
  const g = useMemo(
    () =>
      merge([
        box([12, 0.1, 8], "#5a3350", [0, -0.05, 3.4], undefined, 0),
        ...range(ROWS).map((r) => box([12, STEP, DEPTH], r % 2 ? "#5a3350" : "#643a59", [0, r * STEP - STEP / 2, -r * DEPTH - 0.02], undefined, 0)),
        // Walls with curtains and lamps
        box([12, 6, 0.1], "#6b2f5b", [0, 2.6, -ROWS * DEPTH + 0.45], undefined, 0),
        ...range(17).map((i) => box([0.4, 6, 0.14], i % 2 ? "#7d386a" : "#74335f", [-5.4 + i * 0.675, 2.6, -ROWS * DEPTH + 0.52], undefined, 0.05)),
        box([1.5, 0.7, 0.12], "#2b1830", [0, 3.55, -ROWS * DEPTH + 0.64], undefined, 0.03),
        box([1.2, 0.42, 0.14], "#fff0b0", [0, 3.55, -ROWS * DEPTH + 0.66], undefined, 0.02),
        ...[-2.1, 2.1].flatMap((x) => [box([0.34, 0.5, 0.12], "#f0b429", [x, 2.95, -ROWS * DEPTH + 0.66], undefined, 0.04), box([0.22, 0.36, 0.14], "#fff0b0", [x, 2.95, -ROWS * DEPTH + 0.68], undefined, 0.03)]),
        ...[-1, 1].map((s) => box([0.1, 6, 12], "#5c2850", [s * 3.9, 2.6, 1], undefined, 0)),
        ...range(ROWS).flatMap((r) => range(r % 2 ? 6 : 7).flatMap((i) => seat((i - (r % 2 ? 2.5 : 3)) * 0.75, r * STEP, -r * DEPTH))),
        tube([0.001, 0.001, 0.001], "#ffffff", [0, 0, 0]),
      ]),
    [],
  );
  return <Toon geometry={g} vertexColors lineColor="#ffffff" />;
};
