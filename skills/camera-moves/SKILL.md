---
name: camera-moves
description: Pick and combine camera moves for any new story or Short (30 moves, what each makes the viewer feel, when not to use it, how to join places without hard cuts). Use whenever writing a storyboard, a shot list or film.ts.
---
# Camera moves (Vivek's director's list, 2026-12-26)

**The camera moves only for a reason:** a feeling, a person, or a piece of news. Write that reason next to every move in the storyboard. If there is none, use Static.

Telugu films: every move is a function in `library/cartoon-shorts-kit/shorts/kiraak/moves.ts`, with the name in the last column. Ask for the move, never type camera numbers.

## 1. Fewer hard cuts (Vivek: "connecting scenes with fewer hard-cuts and more camera movements")
- One film is one connected place. Draw the map first: street, gate, door, room, in the order the story walks through them.
- **At most 3 hard cuts in 45 seconds.** Every other change of picture is a move that carries the camera from one person or room to the next.
- A hard cut is allowed for a jump in time, a shock, or the loop back to picture 1. Write which one.
- Ways to join two places: somebody walks and we follow (28), lead (29) or go beside them (18) · push through a door or window (19) · truck past a wall that wipes the picture (17) · whip pan (13) · crane over the roof (6) · a look or a pointing hand, then a pan to what it points at (4).
- Change the kind of move from shot to shot. Three push-ins in a row feel like one long zoom.
- A move lands and rests at least half a second on the face that speaks the important word.

## 2. The 30 moves
| # | Move | What it does | The viewer feels | Not when | Code |
|---|---|---|---|---|---|
| 1 | Dolly in | goes closer | intimacy, "now he understands" | twice in a row | `dollyIn` |
| 2 | Dolly out | goes away | loneliness, distance | the line is a joke | `dollyOut` |
| 3 | Tracking | goes with somebody who moves | we are in it | nobody moves | `track` |
| 4 | Pan | turns its head left or right | "look, there" | more than 60 degrees slowly | `pan` |
| 5 | Tilt | turns its head up or down | height, power, a detail | the face leaves the picture while speaking | `tilt` |
| 6 | Crane | rises and backs off, or comes down | scale, a grand reveal, an ending | small rooms | `crane` |
| 7 | Jib | small arc up or down | elegant way into a scene | in a panic | `jib` |
| 8 | Handheld | small unrest | panic, danger, real life | calm or tender lines | `HOLD.handheld`, `HOLD.panic` |
| 9 | Steadicam | floats behind or beside people | we walk along | nothing to discover | `HOLD.steadicam` |
| 10 | Gimbal | smooth and quick through a place | energy | quiet grief | `HOLD.gimbal` |
| 11 | Dolly zoom | closer while the lens widens | the ground falls away | more than once per film | `dollyZoom` |
| 12 | Orbit | half a circle or more | love, confusion, a turning point | the face would be seen from behind while speaking | `orbit` |
| 13 | Whip pan | a throw of the camera, a third of a second | surprise, pace, a joke | sad half of the story | `whip` |
| 14 | Slow push | hardly noticed approach | dread, something is wrong | under 2 seconds | `creep` |
| 15 | Arc | 20 to 60 degrees around | depth, a new side of somebody | walls in the way | `arc` |
| 16 | Pedestal | the whole camera rises or sinks | from a child's eyes to a grown-up's | without a change of eye level to tell | `pedestal` |
| 17 | Truck | sideways, facing the same way | the next room, the next person | long empty walls | `truck` |
| 18 | Dolly alongside | exactly beside the walker | company | faces turned away | `alongside` |
| 19 | Push through | through a door, window or crowd | discovery | the gap is narrower than the lens needs (0.6 m) | `through` |
| 20 | Reveal | slides out from behind something | "that was there all the time" | the viewer knows it already | `reveal` |
| 21 | Dutch roll | the horizon tips | something is wrong | more than 12 degrees, or for longer than 3 seconds | `roll` |
| 22 | 360 turn | all the way round | the world changes | captions must be read during it | `full` |
| 23 | Zoom in | the lens, not the camera | "this detail" | for feelings: use 1 | `zoomIn` |
| 24 | Zoom out | the lens widens | context, a joke about size | for sadness: use 2 | `zoomOut` |
| 25 | Crash zoom | a quarter of a second | shock, comedy | more than once per film | `crash` |
| 26 | Vertigo pull | back while the lens narrows | the past catches up | next to 11 | `vertigoPull` |
| 27 | Aerial | high over the place | where are we, freedom | indoors | `aerial` |
| 28 | Follow | behind somebody, over the shoulder | what will he find? | he speaks (we need the face) | `follow` |
| 29 | Lead | in front of somebody, going back | we read the face while he walks | the goal behind us matters more | `lead` |
| 30 | Static | does not move | truth, tension, a joke that lands | the picture is empty | `still` |

Rack focus, a tilted horizon and zooms are techniques, not travel. They support a move; they do not replace one.

## 3. Which move for which moment
| Moment of the story | First choice | Second |
|---|---|---|
| Opening picture, the odd thing is already there | 17 truck or 28 follow into it | 30 static, 25 crash zoom |
| "Wait, what?" | 25 crash zoom, 13 whip pan | 20 reveal |
| Two people quarrel | 13 whip pan between them, 15 arc | 30 static two-shot |
| Fear | 14 slow push, 8 handheld | 21 dutch roll |
| Going into another place | 28 follow, 19 push through | 17 truck past the wall |
| The truth comes out | 1 dolly in, then hold | 11 dolly zoom, once |
| Loss | 2 dolly out | 6 crane up |
| Love, forgiveness | 12 orbit, 15 arc | 1 dolly in |
| The question at the end | 30 static | 29 lead |
| Loop into picture 1 | the move of shot 1, played backwards | hard cut on a sound |

## 4. For 9:16
- People stand in the middle third. A pan or truck of 1 to 2 metres is a full change of picture; 4 metres need a second subject on the way.
- Wide places are told by going up or through, not by going sideways: crane, tilt, push through.
- Fastest useful speeds: travel 3 m/s, whip pan 17 m/s. `audit.mts` prints anything faster.

## 5. Order of work
1. Script with open loops. 2. Map of the connected place. 3. One move per line, with its reason. 4. Count the hard cuts. 5. `shot(name, start, site, hour, crane(on(face), 3), { ...HOLD.gimbal })`; two moves in one shot: `then(a, b)`; the next framing: `end(a)`. 6. `audit.mts`, `fit.mts`, then stills in the middle of every move, not only at its rest.
