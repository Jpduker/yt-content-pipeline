import React from "react";
import { Composition, registerRoot } from "remotion";
import { Mine } from "./Mine";
import * as S from "./story";
registerRoot(() => (<>
  <Composition id="Mine" component={Mine} durationInFrames={S.FRAMES} fps={S.FPS} width={S.WIDTH} height={S.HEIGHT} />
</>));
