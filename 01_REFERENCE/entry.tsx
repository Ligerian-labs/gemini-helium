import React from "react";
import { registerRoot, Composition } from "remotion";
import { TokenMeter } from "./TokenMeter";
const Root = () => (
  <Composition
    id="TokenMeter"
    component={TokenMeter}
    width={1920}
    height={1080}
    fps={30}
    durationInFrames={300}
  />
);
registerRoot(Root);
