import { Composition } from "remotion";
import { SpotiPromo } from "./SpotiPromo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SpotiPromo"
        component={SpotiPromo}
        durationInFrames={360}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
