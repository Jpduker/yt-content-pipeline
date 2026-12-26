import React from "react";
import { Composition, registerRoot } from "remotion";
import { View } from "./View";
import { FILMS } from "./films";
const ALL = Object.values(FILMS).map((f) => ({ f, C: ((p) => <View {...p} film={f} />) as React.FC<Omit<React.ComponentProps<typeof View>, "film">> }));
registerRoot(() => (<>{ALL.map(({ f, C }) => <Composition key={f.id} id={f.id} component={C} durationInFrames={f.FRAMES} fps={f.FPS} width={1080} height={1920} defaultProps={{ qa: false, captions: true }} />)}</>));
