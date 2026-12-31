import { Fragment } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BlockCharacter } from "../components/BlockCharacter";
import { CameraRig } from "../components/CameraRig";
import { HeroLight } from "../components/Atmosphere";
import { FrostContext } from "../components/Block";
import { Dust } from "../components/Dust";
import type { Expression } from "../components/Faces";
import { type Look, LOOKS } from "../components/looks";
import { SOUNDS } from "../components/sounds";
import { Stage } from "../components/Stage";
import { Sfx, WithVoice } from "../components/Voice";
import { Hallway, HALLWAY_NIGHT_STAGE, HALLWAY_STAGE } from "../sets/Hallway";
import { Village, VILLAGE_STAGES, villageGround, type VillageSpot } from "../sets/Village";
import { Town, TOWN_STAGES, type TownSpot } from "../sets/Town";
import { Moon, MOON_STAGE } from "../sets/Kerala";
import { OUTDOOR_STAGES, type OutdoorSpot, Outdoors } from "../sets/Outdoors";
import { AmmaHouse, ammaHouseStage } from "../sets/AmmaHouse";
import { FESTIVAL_DRONE_STAGE, flight } from "../sets/festivalFlight";
import { FESTIVAL_STAGE, type FestivalSpot, Kanakakkunnu } from "../sets/Kanakakkunnu";
import { veliFlight } from "../sets/veliFlight";
import { VeliGround, type VeliSpot, veliStage } from "../sets/VeliGround";
import { TeaShop, teaShopStage } from "../sets/TeaShop";
import { Room, type RoomSpot, roomStage } from "../sets/Room";
import { act, FACE_FROM_ACTION, SPEED } from "./acting";
import { CAMERAS, frameShot } from "./cameras";
import { Drips, drawProp } from "./props";
import type { Plan, Shot, StoryVoice, ToonPlan } from "./plan";
import { ToonPicture, type ToonShot } from "./toon";
import { Highlight } from "./Highlight";
import { blinkOf, speechOf } from "./life";
import { linesOf, talkOf } from "./talking";

/** Where people stand, by how many there are. */
const MARKS: [x: number, z: number][][] = [
  [[0, 0]],
  [
    [-1.4, 0],
    [1.4, 0],
  ],
  [
    [-2.45, 0.3],
    [0, -0.3],
    [2.45, 0.3],
  ],
  [
    [-2.95, 0.9],
    [-1.05, -0.8],
    [1.05, -0.8],
    [2.95, 0.9],
  ],
];
const STAGE_Z = -1;
/** Blue air behind the windows of the bus */
const BUS_SKY = { background: "#8fd3f5", haze: { color: "#8fd3f5", density: 0.004 } };
const HAT_HEIGHT: Partial<Record<Look["hair"], number>> = { topHat: 1, wideHat: 0.4, bun: 0.5 };

/** A value that may change during the shot, mostly in its first second. */
const during = (value: number | [number, number] | undefined, t: number) => {
  if (!Array.isArray(value)) return value ?? 0;
  return interpolate(t, [0.2, 1.3], value, {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};

/** The camera of a shot with a `view`: it stands where the plan says, and moves in a little */
const freeView = (
  { from, look, fov = 37, push = 0.05 }: NonNullable<Shot["view"]>,
  progress: number,
) => {
  const near = 1 - push * progress;
  const position = from.map((v, i) => look[i] + (v - look[i]) * near) as [number, number, number];
  return {
    position,
    lookAt: look,
    fov,
    distance: Math.hypot(...position.map((v, i) => v - look[i])),
  };
};

export type StoryProps = {
  name: string;
  /** Also stops for shots that are too short or too long */
  strict?: boolean;
  plan?: Plan | ToonPlan | null;
  voice?: StoryVoice | null;
};

export const Story = ({ plan, voice }: StoryProps) => {
  const { durationInFrames, fps } = useVideoConfig();
  if (!plan || !voice) return null;
  const end = durationInFrames / fps;
  const timed = <S extends { start: number }>(list: S[]) =>
    list.map((shot, i) => ({ ...shot, index: i, length: (list[i + 1]?.start ?? end) - shot.start }));
  return (
    <AbsoluteFill style={{ backgroundColor: "#0c1c52" }}>
      {plan.style === "cartoon" ? (
        <ToonPicture finish={plan.finish} shots={timed(plan.shots)} voice={voice} speakers={plan.speakers} />
      ) : (
        <Picture shots={timed(plan.shots)} voice={voice} rule={plan.rule} speakers={plan.speakers} />
      )}
      <WithVoice voice={voice} strong={plan.strong} captions={plan.captions} effects={plan.style === "cartoon" ? plan.shots.map(({ start, box, aura }) => ({ start, effect: box, quiet: aura && !aura.wait })) : undefined} talkers={voice.sentences}>
        {voice.mixed ? null : <StorySounds shots={timed<Shot | ToonShot>(plan.shots)} />}
      </WithVoice>
    </AbsoluteFill>
  );
};

type TimedShot = Shot & { index: number; length: number };

export const Picture = ({
  shots,
  voice,
  rule,
  speakers,
}: {
  shots: TimedShot[];
  voice: StoryVoice;
  rule?: string;
  speakers?: Plan["speakers"];
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const now = frame / fps;
  const shot = shots.filter((s) => Math.round(s.start * fps) <= frame).at(-1) ?? shots[0];
  const t = Math.max(0, now - shot.start);
  const progress = Math.min(1, t / shot.length);
  const word = voice.words.find((w) => w.start <= now && now < w.end);
  const beat = word ? Math.sin(((now - word.start) / (word.end - word.start)) * Math.PI) : 0;

  const village = shot.place === "village";
  const room = shot.place === "room";
  const town = shot.place === "town";
  const moon = shot.place === "moon";
  const outdoors = shot.place === "outdoors";
  const teaShop = shot.place === "teaShop";
  const ammaHouse = shot.place === "ammaHouse";
  const festival = shot.place === "kanakakkunnu";
  const veli = shot.place === "veliGround";
  const tint = shot.tree?.tint ?? "gold";
  const shock = shot.tree?.flicker ?? 0;
  // An electric shock: on and off several times a second, never quite the same
  const lit =
    t < shock
      ? Math.sin(t * 41) + Math.sin(t * 67 + 1) > 0.1
        ? 1
        : 0.12
      : during(shot.tree?.lit, t);
  const power = during(shot.tree?.power ?? 1, t);
  const mood = during((ammaHouse ? shot.home : shot.shop)?.mood, t);
  const spot = (shot.spot ?? "street") as VillageSpot;
  const roomSpot = (shot.spot ?? "bedroom") as RoomSpot;
  const behind = "behind" in CAMERAS[shot.camera];
  const marks = MARKS[Math.min(MARKS.length, Math.max(1, shot.cast.length)) - 1];
  /** The camera makes room for the biggest size in the shot */
  const most = (a: Shot["cast"][number]) => LOOKS[a.look].size * Math.max(...[a.grow ?? 1].flat());
  // Big people need more space beside them
  const biggest = Math.max(1, ...shot.cast.filter((a) => !a.far).map(most));
  const carrying = shot.cast.some((a) => a.action === "carried");
  const spacing = carrying ? 1.12 : 1 + (biggest - 1) * 0.8;
  const doorShift =
    village && spot === "door" ? (shot.cast.length > 1 ? -2.2 : -1.2) - (biggest - 1) * 1.8 : 0;
  const people = shot.cast.map((actor, i) => {
    const speed = SPEED[actor.action] ?? 0;
    // Walkers arrive at their mark at the end of the shot, or leave it when seen from behind.
    const travel = behind ? -speed * t : -speed * (shot.length - t);
    const [mark, z] = marks[Math.min(i, marks.length - 1)];
    // Leaves room for the door to swing open
    const x = mark * spacing + doorShift;
    const carried = actor.action === "carried";
    const run = SPEED.run ?? 0;
    const placeZ =
      STAGE_Z + (carried ? 0.2 - run * (shot.length - t) : z + travel) - (actor.far ?? 0);
    const y = (village ? villageGround(spot, placeZ) : 0) + (carried ? 0.95 : 0);
    const turn = actor.turn ?? mark * -0.05;
    const offset = i + shot.index * 1.7;
    if (actor.at) {
      const [ax, ay, az] = actor.at;
      return { ...actor, x: ax, y: ay, z: az, turn, offset };
    }
    return { ...actor, x, y, z: placeZ, turn, offset };
  });
  const focus = people.find((p) => p.look === shot.focus) ??
    people[0] ?? { x: 0, y: 0, z: STAGE_Z, look: "hero" as const, action: "idle" as const };
  const wholeCast = !("w" in CAMERAS[shot.camera].box);
  // Shows some of the door, except in a close shot of a face
  const doorSide = village && spot === "door" && shot.camera !== "close" ? 0.75 : 0;
  const sitting = focus.action === "sit" || (focus.action === "sitDown" && t > 0.8);
  const front = Math.max(focus.z, ...people.map((p) => p.z));
  // Lying under the bed, his face is near the floor
  const lower = sitting ? -0.6 : focus.action === "hide" ? -2.1 : 0;
  const framed = frameShot({
    camera: shot.camera,
    target: [
      (wholeCast ? doorShift : shot.camera === "wide" ? focus.x * 0.5 : focus.x) + doorSide,
      focus.y + lower,
      wholeCast ? front : focus.z,
    ],
    castWidth: ((marks[marks.length - 1][0] - marks[0][0]) * spacing) / biggest + 2.7,
    size: wholeCast ? biggest : "grow" in focus ? most(focus) : LOOKS[focus.look].size,
    hat: Math.max(
      0,
      ...(wholeCast ? people : [focus]).map((p) => HAT_HEIGHT[LOOKS[p.look].hair] ?? 0),
    ),
    aspect: width / height,
    progress,
    index: shot.index,
    flip: shot.flip ?? false,
  });

  const { drone } = shot;
  const { distance, ...camera } = drone
    ? {
        ...(veli ? veliFlight : flight)(drone[0] + (drone[1] - drone[0]) * progress),
        fov: 62,
        distance: 60,
      }
    : shot.view
      ? freeView(shot.view, progress)
      : framed;

  const night = shot.time !== "morning";
  const veliDay = shot.spot === "cricket";
  const veliLook = veliStage(lit, power, veliDay, tint);
  const stage = veli
    ? drone
      ? { ...veliLook, haze: { ...veliLook.haze, density: 0.002 } }
      : veliLook
    : festival
      ? drone
        ? FESTIVAL_DRONE_STAGE
        : FESTIVAL_STAGE
      : teaShop
        ? teaShopStage(mood)
        : ammaHouse
          ? ammaHouseStage(mood)
          : moon
            ? { ...MOON_STAGE }
            : outdoors
              ? OUTDOOR_STAGES[shot.time]
              : town
                ? TOWN_STAGES[shot.frozen ? "frozen" : shot.time]
                : village
                  ? VILLAGE_STAGES[shot.time]
                  : room
                    ? { ...roomStage(shot.time), ...(shot.spot === "bus" && !night ? BUS_SKY : {}) }
                    : night
                      ? HALLWAY_NIGHT_STAGE
                      : HALLWAY_STAGE;
  // Lightning: the picture lights up twice, quickly, at each thunder
  const thunders = [
    ...shots.flatMap((s) => (s.sounds ?? []).filter((x) => x.sound === "thunder").map((x) => x.at)),
    ...(shot.time === "storm" ? (voice.effects ?? []) : [])
      .filter((x) => x.sfx === "thunder")
      .map((x) => x.start),
  ];
  const flash = thunders
    .filter((at) => now >= at && now < at + 0.6)
    .reduce((sum, at) => {
      const since = now - at;
      return sum + Math.exp(-since * 14) + (since > 0.2 ? Math.exp(-(since - 0.2) * 11) * 0.7 : 0);
    }, 0);
  const flood = during(shot.flood, t);
  // Everyone near the focus stays sharp; only the hall behind them melts.
  const depth = Math.min(8, Math.max(0, ...people.map((p) => camera.lookAt[2] - p.z)));
  const mark = shot.highlight;
  return (
    <>
      <Stage
        key={`${shot.place}-${shot.time}-${shot.frozen ?? false}-${!!drone}`}
        {...stage}
        exposure={stage.exposure * (1 + flash * (room ? 0.35 : 1.1))}
        blur={
          drone
            ? FESTIVAL_DRONE_STAGE.blur
            : veli
              ? { from: distance + depth + 34, to: distance + depth + 170, strength: 1.2 }
              : festival
                ? { from: distance + depth + 18, to: distance + depth + 110, strength: 1.8 }
                : teaShop || ammaHouse
                  ? { from: distance + 3, to: distance + 45, strength: 2 }
                  : village || town || moon || outdoors
                    ? // The village is much deeper than the hallway, and should stay readable
                      { from: distance + depth + 4, to: distance + depth + 60, strength: 3 }
                    : room
                      ? { from: distance + depth + 5, to: distance + depth + 40, strength: 2 }
                      : {
                          from: distance + depth + 1.6,
                          to: distance + depth + 16,
                          strength: shot.camera === "wide" ? 3 : 6,
                        }
        }
        subject={distance}
      >
        <CameraRig
          {...camera}
          far={
            veli
              ? 800
              : festival
                ? 700
                : village || town || moon || outdoors || teaShop || ammaHouse
                  ? 420
                  : 100
          }
        />
        {veli ? (
          <VeliGround
            spot={drone ? "front" : ((shot.spot ?? "front") as VeliSpot)}
            everybody={!!drone}
            people={shot.people}
            lit={lit}
            power={power}
            tint={tint}
            day={veliDay}
          />
        ) : festival ? (
          <Kanakakkunnu
            spot={drone ? "sea" : ((shot.spot ?? "gate") as FestivalSpot)}
            everybody={!!drone}
            people={shot.people}
          />
        ) : teaShop ? (
          <TeaShop {...shot.shop} mood={mood} />
        ) : ammaHouse ? (
          <AmmaHouse {...shot.home} mood={mood} lid={during(shot.home?.lid, t)} />
        ) : moon ? (
          <Moon />
        ) : outdoors ? (
          <Outdoors
            time={shot.time}
            spot={(shot.spot ?? "lane") as OutdoorSpot}
            people={shot.people}
          />
        ) : town ? (
          <Town
            time={shot.time}
            spot={(shot.spot ?? "station") as TownSpot}
            rule={rule}
            people={shot.people}
            frozen={shot.frozen}
          />
        ) : village ? (
          <Village
            time={shot.time}
            spot={spot}
            flood={flood}
            door={during(shot.door, t)}
            house={shot.house}
            shake={shot.shake}
          />
        ) : room ? (
          <Room spot={roomSpot} time={shot.time} door={during(shot.door, t)} shake={shot.shake} />
        ) : (
          <Hallway time={night ? "night" : "morning"} />
        )}
        {drone ? null : veli ? (
          veliDay ? null : (
            <>
              <HeroLight
                edge={lit > 0.5 && tint === "gold" ? "#ffe0a0" : "#9ab0ff"}
                edgePower={160 + 260 * Math.max(power, lit)}
                warm={tint === "blue" && lit > 0.5 ? "#a9ccff" : "#ffd2a4"}
                warmPower={90 + 520 * Math.max(power * 0.75, lit)}
              />
              {/* In the dark, a phone lights up the face of its owner */}
              {power < 0.5
                ? people
                    .filter((p) => p.holding === "phone")
                    .map((p) => (
                      <pointLight
                        key={p.look}
                        position={[p.x - 0.4, 3, p.z + 2.3]}
                        color="#cfe4ff"
                        intensity={26}
                        distance={9}
                      />
                    ))
                : null}
            </>
          )
        ) : festival ? (
          <HeroLight edge="#9ab0ff" edgePower={420} warm="#ffd2a4" warmPower={620} />
        ) : teaShop ? (
          // Soft light on the faces
          <spotLight
            position={[-4, 7, 14]}
            color={mood > 0.5 ? "#ffc58a" : "#eef4ff"}
            intensity={420 - mood * 90}
            angle={0.62}
            penumbra={1}
          />
        ) : ammaHouse ? (
          <spotLight
            position={[-4, 7, 14]}
            color={mood > 0.5 ? "#ffddb8" : "#bccfff"}
            intensity={560 - mood * 210}
            angle={0.62}
            penumbra={1}
          />
        ) : town ? (
          // The same light as in TownView.tsx
          night ? (
            <HeroLight
              edge={shot.frozen ? "#a9dcff" : "#a9c8ff"}
              edgePower={shot.frozen ? 2300 : 1500}
              warmPower={shot.frozen ? 950 : 620}
            />
          ) : (
            <HeroLight edge="#fff0d0" edgePower={900} warmPower={0} />
          )
        ) : night && !moon ? (
          <spotLight
            position={[-6, 9, 13]}
            color="#ffc58a"
            intensity={room ? 420 : village || outdoors ? 620 : 900}
            angle={0.42}
            penumbra={1}
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-normalBias={0.03}
            shadow-radius={6}
          />
        ) : null}
        {(shot.props ?? []).map(({ prop, x, z = 0, turn = 0, size = 1, text }, i) => {
          return (
            <group key={i} position={[x, 0, STAGE_Z + z]} rotation={[0, turn, 0]} scale={size}>
              {drawProp(prop, text)}
            </group>
          );
        })}
        {people.map(({ look, action, face, holding, frozen, grow, x, y, z, turn, offset }) => {
          const talk = frozen ? undefined : talkOf(look, now, beat, voice, speakers);
          const lines = linesOf(look, voice, speakers).filter(
            (line) => line.start < shot.start + shot.length && line.end > shot.start,
          );
          const before = shots[shot.index - 1]?.cast.find((a) => a.look === look);
          const mood = face ?? FACE_FROM_ACTION[action];
          const pose = frozen
            ? act(action, { t: 0.7, offset, beat: 0, speech: 1 })
            : act(
                action,
                // Someone without a line in this shot may stand for the narrator
                { t, offset, beat, speech: lines.length ? speechOf(now, lines) : 1 },
                mood,
                before?.action === action,
              );
          // Speakers nod with their words, and listeners now and then
          const nod =
            frozen || action === "talk" || action === "point" || SPEED[action]
              ? 0
              : talk
                ? beat * 0.06
                : word && action === "idle"
                  ? Math.max(0, Math.sin(now * 2.1 + offset * 2)) ** 6 * 0.1
                  : 0;
          // Bystanders glance at whoever the shot is about.
          const glance =
            frozen ||
            look === focus.look ||
            pose.headTurn === undefined ||
            SPEED[action] ||
            action === "lookBehind"
              ? 0
              : Math.sign(focus.x - x) * 0.4;
          return (
            <group
              key={look}
              position={action === "hide" ? [x, 0.85, z - 1.7] : [x, y, z]}
              scale={grow === undefined ? 1 : during(grow, t)}
              rotation={action === "hide" ? [Math.PI / 2, 0, 0] : [0, behind ? Math.PI : turn, 0]}
            >
              <FrostContext.Provider value={frozen ?? false}>
                <BlockCharacter
                  look={look}
                  {...pose}
                  blink={frozen ? 0 : Math.max(pose.blink ?? 0, blinkOf(now, look))}
                  headNod={(pose.headNod ?? 0) + nod}
                  headTurn={(pose.headTurn ?? 0) + (behind ? -glance : glance)}
                  expression={
                    face ?? (FACE_FROM_ACTION[action] as Expression) ?? pose.expression ?? "happy"
                  }
                  holding={holding}
                  talk={talk}
                />
              </FrostContext.Provider>
              {LOOKS[look].dripping ? (
                <group scale={LOOKS[look].size}>
                  <Drips t={now} puddle={!flood && !SPEED[action]} />
                </group>
              ) : null}
            </group>
          );
        })}
        {/* The town has its own dust */}
        {town || moon || teaShop || festival || veli ? null : (
          <Dust
            center={[camera.lookAt[0], 3.2, camera.lookAt[2] + 1]}
            size={[11, 6, 5]}
            color={night ? "#bcd0ff" : "#fff3d8"}
          />
        )}
      </Stage>
      {mark ? (
        <Highlight
          at={[mark.x, mark.y, STAGE_Z + (mark.z ?? 0)]}
          size={mark.size ?? 0.8}
          t={t - (mark.from ?? 0.25)}
          camera={camera}
        />
      ) : null}
    </>
  );
};

type HeardShot = (Shot | ToonShot) & { index: number; length: number };
const StorySounds = ({ shots }: { shots: HeardShot[] }) => {
  // Background sounds for each stretch of shots, without a break at the cuts
  const stretches = (test: (shot: HeardShot) => boolean) => {
    const found: { from: number; length: number }[] = [];
    shots.forEach((shot, i) => {
      if (!test(shot)) return;
      if (shots[i - 1] && test(shots[i - 1])) found[found.length - 1].length += shot.length;
      else found.push({ from: shot.start, length: shot.length });
    });
    return found;
  };
  const backgrounds = [
    {
      sound: "wind",
      volume: 0.5,
      when: stretches(
        (s) => s.time !== "morning" && s.time !== "evening" && s.place !== "kanakakkunnu" && s.place !== "veliGround",
      ),
    },
    { sound: "rain", volume: 0.6, when: stretches((s) => s.time === "storm") },
    {
      sound: "river",
      volume: 0.7,
      when: stretches((s) => s.place === "village" && s.spot === "river"),
    },
  ] as const;
  return (
    <>
      {backgrounds.flatMap(({ sound, volume, when }) =>
        when.map(({ from, length }) => (
          <Sfx key={`${sound}${from}`} sound={sound} at={from} seconds={length} volume={volume} />
        )),
      )}
      {shots.map((shot) => {
        const moving = shot.cast.map((a): string => (a.action === "carryWalk" ? "walk" : a.action));
        const manual = shot.sounds ?? [];
        return (
          <Fragment key={shot.index}>
            {/* Steps start when the first foot lands */}
            {moving.includes("walk") ? (
              <Sfx
                sound="footstepsWalk"
                at={shot.start + 0.25}
                seconds={shot.length - 0.25}
                volume={0.8}
              />
            ) : null}
            {moving.includes("run") ? (
              <Sfx
                sound="footstepsRun"
                at={shot.start + 0.15}
                seconds={shot.length - 0.15}
                volume={0.7}
              />
            ) : null}
            {manual.map(({ sound, at, volume = 0.6, seconds }) => (
              <Sfx
                key={`${sound}${at}`}
                sound={sound}
                at={Math.max(0, at)}
                volume={volume}
                seconds={
                  seconds ?? ("loop" in SOUNDS[sound] ? shot.start + shot.length - at : undefined)
                }
              />
            ))}
          </Fragment>
        );
      })}
    </>
  );
};
