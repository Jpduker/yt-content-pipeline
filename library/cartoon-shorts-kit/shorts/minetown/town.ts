// The harbour town of the milestone films, unchanged: houses, bell tower, jetties, mooring poles, lamps, crates, barrels, planters.
// Numbers in the HARBOUR's own space (quay edge z = 0, house fronts z = -5). world.ts places the whole town at TOWN_AT, so the mine
// cliff sits right at the east end of the same quay. One house is the assay office now (the old paint shop), and there is a jetty by the mine.
export type V3 = [number, number, number];
export const FRONT = -5;
export type House = { x: number; w: number; h: number; d: number; z: number; y: number; gray: string; col: string; roof: string; row: 0 | 1 };
const H = (x: number, w: number, h: number, col: string, roof = "#a8573c"): House => ({ x, w, h, d: 8, z: FRONT, y: 0, gray: "#ffffff", col, roof, row: 0 });
export const PINK = "#ff3f97";
export const HOUSES: House[] = [
  H(-26.6, 6.0, 6.0, "#d8452e"), H(-20.1, 6.2, 5.5, "#1fa396"), H(-13.5, 6.2, 6.3, "#f58b22"), H(-6.9, 6.2, 5.6, "#2f74d6"),
  H(0, 6.6, 5.6, PINK), H(6.9, 6.2, 6.1, "#f9c623"), H(13.5, 6.2, 5.7, "#37ab4b"), H(20.1, 6.2, 6.4, "#7c52c6"), H(26.6, 6.0, 5.6, "#ef6a5a"),
];
export const HERO = 4, SHOP = 6;
const B = (x: number, w: number, h: number, col: string): House => ({ x, w, h, d: 8, z: -19, y: 0, gray: "#ffffff", col, roof: "#9c5038", row: 1 });
export const BACK: House[] = [B(-23, 7, 9.2, "#f2a53a"), B(-15, 7.4, 8.4, "#4fb0d8"), B(-7, 7.2, 9.6, "#e85c4a"), B(1, 7.4, 8.8, "#63bb58"), B(9.2, 7.2, 9.8, "#b565c8"), B(17, 7.4, 8.6, "#f4cf48"), B(25, 7, 9.4, "#3f8fd0")];
export const TOWER = { x: -11, z: -31, w: 4.2, h: 23 };
export const ALL = [...HOUSES, ...BACK];
export const JETTIES = [{ x: 3.3, z0: 0, z1: 5.2, w: 1.7, y: -0.2 }, { x: -17.6, z0: 0, z1: 5.6, w: 1.7, y: -0.2 }, { x: 34, z0: 0, z1: 5.6, w: 1.7, y: -0.2 }];
export const POLES: [number, number, number][] = [[2.25, 5.6, 2.3], [4.4, 5.5, 1.9], [-16.5, 5.9, 2.2], [-18.8, 6.0, 1.8], [-8, 8.2, 2.4], [10.8, 7.4, 2.6], [19, 6.2, 2.1], [-25, 7.6, 2.4], [32.6, 6.1, 2.2], [35.6, 5.9, 2.0]];
export const LAMPS: [number, number][] = [[-10.2, -0.9], [-3.45, -0.75], [10.25, -0.8], [16.9, -0.9], [-23.3, -0.9], [23.4, -0.9], [31.0, -0.9], [44.5, -0.9]];
export const CRATES: [number, number, number, number][] = [[-8.9, -1.1, 0.7, 0.2], [-9.5, -1.5, 0.6, -0.1], [-9.1, -1.2, 0.5, 0.5], [5.6, -1.0, 0.65, 0.1], [17.8, -4.2, 0.7, 0], [18.5, -4.1, 0.6, 0.3], [-21.5, -1.4, 0.7, 0.1]];
export const BARRELS: [number, number][] = [[6.5, -0.95], [7.15, -1.15], [-12.2, -4.3], [-12.9, -4.35], [21.6, -1.2], [-3.9, -4.4]];
export const PLANTERS: [number, number][] = [[-2.75, -4.55], [-9.4, -4.55], [9.3, -4.55], [16.0, -4.55], [-15.9, -4.55]];
export const POTS: [number, number][] = [[15.6, -4.3], [15.95, -4.1], [16.3, -4.35]];
/** the paving of the town ends here (harbour x): east of it the mine has its own ground */
export const PAVE_X1 = 32;
