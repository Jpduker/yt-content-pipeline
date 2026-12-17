// BETWEEN THE IFS in the cartoon-shorts-kit look. Compositions: the cast sheet, the harbour film and the pirate ship with the BTI characters.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { Pink } from "../pink-house/Pink";
import * as H from "../pink-house/layout";
import { PirateShip } from "../../examples/pirate_ship/PirateShip";
import * as P from "../../examples/pirate_ship/layout";
import { Sheet } from "./Sheet";
import { BTI } from "./cast";
const size = { fps: 30, width: 1080, height: 1920 };
registerRoot(() => (<>
  <Composition id="BtiHarbor" component={Pink} durationInFrames={H.FRAMES} {...size} defaultProps={{ cast: "bti" as const }} />
  <Composition id="BtiShip" component={PirateShip} durationInFrames={P.FRAMES} {...size} defaultProps={{ hour: "afternoon" as const, captions: false, styles: { captain: BTI.you, deckhand: BTI.mira } }} />
  <Composition id="BtiSheet" component={Sheet} durationInFrames={1} fps={30} width={1920} height={1080} />
</>));
