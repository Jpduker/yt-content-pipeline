import React from "react";
import { Composition, registerRoot } from "remotion";
import { Cell } from "./Cell";
import film from "../../public/pink-cell/film.json";
registerRoot(() => <Composition id="Cell" component={Cell} durationInFrames={film.nf} fps={30} width={1080} height={1920} />);
