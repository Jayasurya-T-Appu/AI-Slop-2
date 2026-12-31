import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraRig } from "../components/CameraRig";
import type { ToonActionName } from "../toon/actions";
import type { PersonName } from "../toon/people";
import { ToonLane } from "../toon/ToonLane";
import { ToonPerson } from "../toon/ToonPerson";
import { ToonStage, type ToonFinish } from "../toon/ToonStage";

export type ToonPicturesProps = {
  /** "plain" is an empty light background, as image and video models want it for a reference */
  place: "plain" | "lane" | "yard";
  finish?: ToonFinish;
  cast: { who: PersonName; action?: ToonActionName; x?: number; z?: number; turn?: number; head?: number; /** The head grows to `head` at this second */ growAt?: number }[];
  camera: { y: number; z: number; look: number; fov: number };
};

/** Pictures of our people for other tools, such as Google Flow: `npm run still -- ToonPictures out.png --props=file.json` */
export const ToonPictures = ({ place, finish, cast, camera }: ToonPicturesProps) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const t = frame / fps;
  return (
    <ToonStage finish={finish} background={place === "plain" ? "#f4f4f4" : "#9fd6f5"}>
      <CameraRig position={[0, camera.y, camera.z]} lookAt={[0, camera.look, 0]} fov={camera.fov} far={200} />
      {place === "plain" ? null : <ToonLane t={t} spot={place} />}
      {cast.map(({ who, action = "idle", x = 0, z = 0, turn = 0, head = 1, growAt }) => (
        <ToonPerson key={who} who={who} action={action} t={t} position={[x, 0, z]} turn={turn} headSize={growAt === undefined ? head : 1 + (head - 1) * spring({ frame: frame - growAt * fps, fps, config: { damping: 9, stiffness: 130 } })} />
      ))}
    </ToonStage>
  );
};
