import React from "react";
import { Composition, registerRoot } from "remotion";
import { Tittu } from "./Tittu";
import { Film } from "./Film";
import { BOARDS } from "./boards";
import { ART } from "./identity";
import { FRAMES, FPS } from "./story";
registerRoot(() => (<>
  <Composition id="Film" component={Film} durationInFrames={FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{ qa: false, captions: true }} />
  <Composition id="Boards" component={Tittu} durationInFrames={BOARDS.length} fps={30} width={1080} height={1920} defaultProps={{ qa: false }} />
  <Composition id="Wide" component={Tittu} durationInFrames={BOARDS.length} fps={30} width={1920} height={1080} defaultProps={{ qa: false }} />
  <Composition id="Art" component={Tittu} durationInFrames={ART.length} fps={30} width={2560} height={1440} defaultProps={{ qa: false, look: 1, set: "art" }} />
</>));
