// Everything about WHERE and WHEN comes from story.ts (shared by the three pipelines). Here: frame rate and the kit's character scale.
export * from "./story";
export const FPS = 30, WIDTH = 1080, HEIGHT = 1920, FRAMES = Math.round(41.8 * 30), D_SCALE = 0.5;
/** the kit's sea lives at y = 0, our quay is 1 m above the water: the whole set (and the camera) is lifted by 1 m */
export const LIFT = 1.0;
