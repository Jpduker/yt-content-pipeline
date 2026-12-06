// BTI worlds v2: set offsets + seats as plain data (no three / look imports: auto.ts and the gates read this in node).
export const PARK_X = 600, HOME_X = 900, HOSP_X = 1200, SCHOOL_X = 1500, ROOF_X = 1800;
export const PARK_SEATS: [number, number, number, number][] = [[-4.0, -2.0, -0.95, 0.45], [2.0, 4.0, -0.95, 0.45], [-12.0, -10.0, -0.95, 0.45]].map((b) => [b[0] + PARK_X, b[1] + PARK_X, b[2], b[3]]);
export const HOME_SEATS: [number, number, number, number][] = [
  // dining chairs (front row, facing the camera) at the table x -3.6, z -1.4; sofa x 2.6..5.2 seat front z -3.0; armchair
  [-4.75, -4.35, -0.5, 0.46], [-3.8, -3.4, -0.5, 0.46], [-2.85, -2.45, -0.5, 0.46], [2.6, 5.2, -3.25, 0.44], [6.0, 6.6, -1.35, 0.44]].map((b) => [b[0] + HOME_X, b[1] + HOME_X, b[2], b[3]]);
export const HOSP_SEATS: [number, number, number, number][] = [[-4.0, -2.4, -2.25, 0.62], [2.4, 4.0, -2.25, 0.62], [-0.55, 0.55, -0.63, 0.46], [4.7, 5.3, 0.4, 0.46]].map((b) => [b[0] + HOSP_X, b[1] + HOSP_X, b[2], b[3]]);
export const SCHOOL_SEATS: [number, number, number, number][] = [
  ...[-4.5, -1.5, 1.5].map((x) => [x - 0.2, x + 0.2, -0.53, 0.42]), ...[-4.5, -1.5, 1.5].map((x) => [x - 0.2, x + 0.2, 4.97, 0.42])].map((b) => [b[0] + SCHOOL_X, b[1] + SCHOOL_X, b[2], b[3]]) as [number, number, number, number][];
export const ROOF_SEATS: [number, number, number, number][] = [[-2.4, -2.0, -2.15, 0.44], [0.0, 0.4, -2.15, 0.44]].map((b) => [b[0] + ROOF_X, b[1] + ROOF_X, b[2], b[3]]);
export const PLACES_SEATS: [number, number, number, number][] = [...PARK_SEATS, ...HOME_SEATS, ...HOSP_SEATS, ...SCHOOL_SEATS, ...ROOF_SEATS];
