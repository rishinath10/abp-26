import { Composition, Folder } from "remotion";
import { Film } from "./film/Film";
import { LineupShowcase } from "./lineup/LineupShowcase";
import { SpotiPromo } from "./SpotiPromo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Asia-Big-Power">
        <Composition id="BrandFilm" component={Film} durationInFrames={1452} fps={30} width={1920} height={1080} />
        <Composition id="LineupShowcase" component={LineupShowcase} durationInFrames={1350} fps={30} width={1920} height={1080} />
      </Folder>
      <Folder name="Spoti-Boost">
        <Composition id="SpotiPromo" component={SpotiPromo} durationInFrames={360} fps={30} width={1080} height={1920} />
      </Folder>
    </>
  );
};
