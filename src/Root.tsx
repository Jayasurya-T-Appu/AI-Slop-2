import { PaintedLane } from "./videos/PaintedLane";
import { ToonPictures, type ToonPicturesProps } from "./videos/ToonPictures";
import { ToonPeople, ToonTest } from "./videos/ToonTest";
import { ChannelBanner, ChannelProfile } from "./videos/ChannelArt";
import { FLIGHT_SECONDS } from "./sets/festivalFlight";
import { VELI_FLIGHT_SECONDS } from "./sets/veliFlight";
import { KanakakkunnuDrone, KanakakkunnuView } from "./videos/KanakakkunnuView";
import { VeliGroundDrone, VeliGroundView } from "./videos/VeliGroundView";
import { AmmaHouseView } from "./videos/AmmaHouseView";
import { TeaShopPeople } from "./videos/TeaShopPeople";
import { TeaShopView } from "./videos/TeaShopView";
import { TownView } from "./videos/TownView";
import type { TownSpot, TownTime } from "./sets/Town";
import { VillageView } from "./videos/VillageView";
import type { VillageSpot, VillageTime } from "./sets/Village";
import { Cover, type CoverProps } from "./story/Cover";
import { loadCover, loadStory } from "./story/plan";
import { Story, type StoryProps } from "./story/Story";
import { Composition, Still } from "remotion";
import { CharacterPicture } from "./videos/CharacterPicture";
import { Demo } from "./videos/Demo";
import { FaceSheet } from "./videos/FaceSheet";
import { Friends } from "./videos/Friends";
import { Garden } from "./videos/Garden";
import { HallwayPortrait } from "./videos/HallwayPortrait";
import type { TimeOfDay } from "./sets/Hallway";
import { HallwayScene } from "./videos/HallwayScene";
import { loadVoice, type Voice } from "./components/Voice";
import { SOUND_PREVIEW_SECONDS, SoundPreview } from "./videos/SoundPreview";
import { MOVE_CLIPS, MoveClip, Moves } from "./videos/Moves";
import { RedCube } from "./videos/RedCube";

const FPS = 30;

// Every video is a <Composition>. Its id is the name used when rendering.
export const Root = () => (
  <>
    <Composition
      id="Demo"
      component={Demo}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={6 * FPS}
      defaultProps={{ title: "Hello 3D" }}
    />
    <Composition
      id="DemoWide"
      component={Demo}
      width={1920}
      height={1080}
      fps={FPS}
      durationInFrames={6 * FPS}
      defaultProps={{ title: "Hello 3D" }}
    />
    <Composition
      id="RedCube"
      component={RedCube}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={3 * FPS}
    />
    <Still id="CharacterPicture" component={CharacterPicture} width={1080} height={1920} />
    <Still id="FaceSheet" component={FaceSheet} width={1920} height={1080} />
    <Composition
      id="Moves"
      component={Moves}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={MOVE_CLIPS.length * 3 * FPS}
    />
    {MOVE_CLIPS.map(({ id }) => (
      <Composition
        key={id}
        id={id}
        component={MoveClip}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={3 * FPS}
        defaultProps={{ id }}
      />
    ))}
    <Composition
      id="Garden"
      component={Garden}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={3 * FPS}
    />
    <Still
      id="Friends"
      component={Friends}
      width={1920}
      height={1080}
      defaultProps={{ view: 0.12 }}
    />
    <Composition
      id="Hallway"
      component={HallwayScene}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={4 * FPS}
    />
    <Composition
      id="HallwayWide"
      component={HallwayScene}
      width={1920}
      height={1080}
      fps={FPS}
      durationInFrames={4 * FPS}
    />
    <Composition
      id="Friends4"
      component={HallwayPortrait}
      width={1920}
      height={1080}
      fps={FPS}
      durationInFrames={4 * FPS}
      defaultProps={{ time: "morning" as const }}
    />
    <Composition
      id="Duo"
      component={HallwayPortrait}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={4 * FPS}
      defaultProps={{ time: "morning" as const }}
    />
    <Composition
      id="SoundPreview"
      component={SoundPreview}
      width={1080}
      height={1080}
      fps={FPS}
      durationInFrames={Math.ceil(SOUND_PREVIEW_SECONDS * FPS)}
    />
    <Composition
      id="Talk"
      component={HallwayPortrait}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={4 * FPS}
      defaultProps={{
        time: "morning" as TimeOfDay,
        voiceName: "test",
        voice: null as Voice | null,
      }}
      calculateMetadata={async ({ props }) => {
        const voice = await loadVoice(props.voiceName ?? "test");
        return {
          props: { ...props, voice },
          durationInFrames: Math.ceil((voice.seconds + 0.6) * FPS),
        };
      }}
    />
    <Composition
      id="Story"
      component={Story}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={FPS}
      defaultProps={{ name: "late-for-class" } as StoryProps}
      calculateMetadata={async ({ props }) => {
        const story = await loadStory(props.name, props.strict);
        const tall = story.plan.format === "tall";
        return {
          props: { ...props, ...story },
          width: tall ? 1080 : 1920,
          height: tall ? 1920 : 1080,
          durationInFrames: Math.floor((story.voice.seconds + (story.plan.tail ?? 0.6)) * FPS + 0.999),
        };
      }}
    />
    <Composition
      id="Cover"
      component={Cover}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={1}
      defaultProps={{ name: "late-for-class" } as CoverProps}
      calculateMetadata={async ({ props }) => ({
        props: { ...props, cover: await loadCover(props.name) },
      })}
    />
    <Composition
      id="Village"
      component={VillageView}
      width={1920}
      height={1080}
      fps={FPS}
      durationInFrames={5 * FPS}
      defaultProps={{
        time: "night" as VillageTime,
        spot: "street" as VillageSpot,
        flood: 0,
        door: 0,
        high: false,
      }}
    />
    <Still
      id="TeaShopPeople"
      component={TeaShopPeople}
      width={1080}
      height={1920}
      defaultProps={{ scene: "sip" as "sip" | "together" }}
    />
    <Still
      id="ChannelBanner"
      component={ChannelBanner}
      width={2560}
      height={1440}
      defaultProps={{ name: "", line: "" }}
    />
    <Still
      id="ChannelProfile"
      component={ChannelProfile}
      width={1080}
      height={1080}
      defaultProps={{ who: "hero" }}
    />
    <Still
      id="AmmaHouse"
      component={AmmaHouseView}
      width={1080}
      height={1920}
      defaultProps={{ mood: 0, view: "room" }}
    />
    <Composition
      id="VeliGroundDrone"
      component={VeliGroundDrone}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={Math.round(VELI_FLIGHT_SECONDS * FPS)}
      defaultProps={{ tint: "gold" as const }}
    />
    <Composition
      id="VeliGround"
      component={VeliGroundView}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={4 * FPS}
      defaultProps={{ spot: "front", cast: false, lit: 1, power: 1, tint: "gold" as const }}
    />
    <Composition
      id="KanakakkunnuDrone"
      component={KanakakkunnuDrone}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={Math.round(FLIGHT_SECONDS * FPS)}
    />
    <Composition
      id="Kanakakkunnu"
      component={KanakakkunnuView}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={4 * FPS}
      defaultProps={{ spot: "gate", cast: false }}
    />
    <Composition
      id="TeaShop"
      component={TeaShopView}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={3 * FPS}
    />
    <Composition
      id="Town"
      component={TownView}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={5 * FPS}
      defaultProps={{
        time: "morning" as TownTime,
        spot: "station" as TownSpot,
        rule: "ഇവിടെ ഒരു നിയമമുണ്ട്",
        high: false,
      }}
    />
    <Composition
      id="ToonTest"
      component={ToonTest}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={5 * FPS}
    />
    <Composition
      id="PaintedLane"
      component={PaintedLane}
      width={1080}
      height={1920}
      fps={24}
      durationInFrames={5 * 24}
      defaultProps={{ place: "places/lane.jpg", sound: undefined as string | undefined, rich: undefined as number | undefined }}
    />
    <Composition
      id="ToonPictures"
      component={ToonPictures}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={5 * FPS}
      defaultProps={
        {
          place: "plain",
          cast: [{ who: "monu", head: 2 }],
          camera: { y: 1, z: 6, look: 0.9, fov: 30 },
        } as ToonPicturesProps
      }
    />
    <Composition
      id="ToonPeople"
      component={ToonPeople}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={5 * FPS}
    />
  </>
);
