// keyframes for BTI world A "Busline" (no voice): 5 shots x 2 s
export const FPS = 30;
export const OLD_TOTAL = 300;
export const WORDS: [string, number, number][] = [];
export const CAPS: [number, number][] = [];
export const SHOT_START: Record<string, number> = {"wide": 0, "stop": 60, "through": 120, "lane": 180, "two": 240};
export const SHOT_REAL: Record<string, number> = {"wide": 0.0, "stop": 2.0, "through": 4.0, "lane": 6.0, "two": 8.0};
export const WORDS_REAL: [string, number, number][] = [];
export const END_REAL = 10.0;
export const VOICE_END = 10.0;
export const WARP: [number, number][] = [[0, 0], [10, 10]];
export const warp = (t: number) => t;
