# BTI 3D: mistakes we fixed, now built into the pipeline (so they don't come back)

| # | Mistake (who / when) | Fix | Where it lives now |
|---|---|---|---|
| 1 | The bench covered seated legs (Vivek, 28 Nov) | Sitters are snapped onto the seat edge; the bench was lowered to 0.29 m so feet reach the ground; front-view sitting = knees out, shins down | auto.ts `seatSnap` + `SEATS`, props.tsx bench, rig.tsx `seatH` |
| 2 | The "think" arm crossed the belly, the hand hidden by the head (Vivek, 28 Nov) | think = hand at the side of the head + other hand on the hip; every act checked on a pose sheet | rig.tsx `think`; pose sheet video `zz_poses` (run after any rig change) |
| 3 | Arms and legs looked jointless (Vivek, 28 Nov) | Elbow and knee joint caps, relaxed elbows at idle, real arm swing, knees bend in front-view steps | charparts.ts `jointTex`, rig.tsx idle / walk / legFront |
| 4 | A hug was two people standing side by side | `hug` act: inner arm across the partner, heads lean in; set `dir` toward the partner | rig.tsx `hug` |
| 5 | 1930s street signs and an old car in a modern story | `SIGN_MAP` renames every shop (PHONE REPAIR, PHARMACY, ...), `ModernCar`, the kit's invisible far cars removed from the solids | amber.ts, town.tsx, props.tsx, world.tsx |
| 6 | Floating props out of frame (the unsent texts) | Props that matter go into `camProps` and the camera frames them | spec `camProps` + cams `subj: ["prop:x"]` |
| 7 | Gate failures on the first frame after a place change | A new take starts on the exact staging frame (`SHOT_START / 30`) | auto.ts `autoTakes` |
| 8 | Two people with the same name both drawn at the last position | Each person is placed from their own spec entry | auto.ts `raw()` |
| 9 | A shell command hung on `tsx -e` | Times are resolved by a script file that exits | tools/times.ts, ifv_build.py `times()` |

Checks every Short passes before it can be rendered (`ifv_build.py`): the hook is 22 words or fewer, the markers match the shots, every shot has a camera, the story is 26-40 s, 3.3-3.9 words/s, the music is silent in freezes and dips, and the gates pass (hard = 0; any waiver names its reason).
After that, an 8-still QA sheet (`qa.sh <id>`) checked by eye: faces visible, props readable, nobody behind the bench or a pole, the sky behind the cast.
