// The village's hours. day / morning / evening = the kit's own bright, gold and dusk with an inland haze; night = blue and bright (never black), lamps do the warm part.
import { PRESETS } from "../pink-house/lights";
export type Hour = "morning" | "day" | "evening" | "night" | "wedding" | "nye" | "home" | "bhogi" | "storm";
const P = PRESETS as unknown as Record<string, typeof PRESETS.gold>;
P.day = { ...P.bright, fog: [60, 700], fogColor: "#d8e8ee", groundCol: "#f2c896" };
P.morning = { ...P.gold, fog: [45, 420], fogColor: "#fbdcb4", painted: { top: "#4f9ae6", hor: "#ffd9a8", paint: 1, halo: 0.9 }, light: { ...P.gold.light, sun: [-0.62, 0.5, 0.66] } };
P.evening = { ...P.gold, fog: [40, 380], fogColor: "#f8bc90", skyCol: "#e6c6e8", groundCol: "#f0b080", painted: { top: "#5f74cc", hor: "#ffae78", paint: 1, halo: 1 }, light: { ...P.gold.light, sun: [0.7, 0.36, 0.6], strength: 3.1, warm: "#ffbf80" }, character: { ...P.gold.character, color: "#ffe2c4" } };
P.wedding = { ...P.day, light: { ...P.day.light, sun: [0.45, 0.72, 0.62], fill: 1.7 } };
P.night = { ...P.dusk, fog: [25, 260], fogColor: "#33509a", shadow: "#0e1a4a", satur: 0.15, skyCol: "#8fa8f4", groundCol: "#4a5aa4", light: { sun: [-0.55, 0.7, 0.35], strength: 1.8, fill: 1.9, warm: "#b8ccff", soft: 2.2 }, env: 0.15, night: 1,
  character: { shadow: "#0c1540", strength: 0.5, length: 1.3, color: "#dfe6ff", ambient: "#8f9fdc" }, painted: { top: "#1f3f9e", hor: "#6f92e0", paint: 1, halo: 0 } };
// New Year's Eve in the square: the same blue night, brighter, with the warm lamps of the feast · home: a lit room with the blue night outside
P.nye = { ...P.night, fog: [35, 320], fogColor: "#3b58ac", skyCol: "#a4b4f8", groundCol: "#a88a94", light: { ...P.night.light, strength: 2.1, fill: 2.3, warm: "#ffe2c0" }, character: { ...P.night.character, color: "#fff4e6", ambient: "#a4a8e0" } };
P.home = { ...P.nye, skyCol: "#9fb0f2", groundCol: "#8a80b0", light: { ...P.night.light, sun: [0.35, 0.62, 0.7], strength: 1.5, fill: 1.9, warm: "#c8d4ff" }, character: { ...P.night.character, color: "#eef0ff", ambient: "#a0a8e4" } };
// bhogi: an hour before sunrise, deep blue above, a band of orange at the horizon · storm: a flood night, grey-blue, lit by lightning
P.bhogi = { ...P.night, fog: [30, 300], fogColor: "#9a8cc0", skyCol: "#b0b4f2", groundCol: "#a08898", light: { ...P.night.light, sun: [-0.62, 0.66, -0.45], strength: 2.9, fill: 1.75, warm: "#ffc48c" }, painted: { top: "#4460c4", hor: "#ffa873", paint: 1, halo: 0.2 }, character: { ...P.night.character, color: "#fff2e4", ambient: "#aca4dc" } };
P.storm = { ...P.night, fog: [16, 150], fogColor: "#46608e", skyCol: "#8fa6dc", groundCol: "#4a5f8c", light: { ...P.night.light, sun: [-0.35, 0.75, 0.5], strength: 1.5, fill: 2.0, warm: "#c4d6ff" }, painted: { top: "#1d2f5c", hor: "#5f7cae", paint: 1, halo: 0 }, character: { ...P.night.character, color: "#e4ebff", ambient: "#93a3d4" } };
export { P as HOURS };
