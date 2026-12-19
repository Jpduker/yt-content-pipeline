import React from "react";
import { Composition, registerRoot } from "remotion";
import { Minetown } from "./Minetown";
import * as S from "./story";
registerRoot(() => (<>
  <Composition id="MineKit" component={Minetown} durationInFrames={S.FRAMES} fps={S.FPS} width={S.WIDTH} height={S.HEIGHT} defaultProps={{ cast: "kit" as const }} />
  <Composition id="MineBti" component={Minetown} durationInFrames={S.FRAMES} fps={S.FPS} width={S.WIDTH} height={S.HEIGHT} defaultProps={{ cast: "bti" as const }} />
</>));
