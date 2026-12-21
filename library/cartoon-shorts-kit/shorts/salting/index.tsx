import React from "react";
import { Composition, registerRoot } from "remotion";
import { Salting } from "./Salting";
import * as S from "./story";
registerRoot(() => (<>
  <Composition id="SaltKit" component={Salting} durationInFrames={S.FRAMES} fps={S.FPS} width={S.WIDTH} height={S.HEIGHT} defaultProps={{ cast: "kit" as const }} />
  <Composition id="SaltBti" component={Salting} durationInFrames={S.FRAMES} fps={S.FPS} width={S.WIDTH} height={S.HEIGHT} defaultProps={{ cast: "bti" as const }} />
</>));
