import React from "react";
import { Composition, registerRoot } from "remotion";
import { Pink } from "./Pink";
import { FRAMES, FPS, WIDTH, HEIGHT } from "./layout";
registerRoot(() => <Composition id="Pink" component={Pink} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />);
