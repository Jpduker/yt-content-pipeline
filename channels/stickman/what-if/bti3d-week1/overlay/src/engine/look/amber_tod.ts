// BTI Amber, time-of-day presets (2026-12-05). Every world stays amber; each time of day gets its own light, sky, haze and grade.
// 'dusk' = the original Amber Noir values (amber.ts), so stories without TOD_BY_SHOT look exactly as before.
// A story picks one per shot in its look.ts:  export const TOD_BY_SHOT = {hook: 'dawn', mid: 'winter', payoff: 'spring'};
import * as A from './amber';
type V3 = [number, number, number];
export type Preset = {
  light: {sun: string; sunI: number; sunOff: V3; skyFill: string; groundFill: string; hemiI: number; amb: string; ambI: number};
  sky: {stops: [number, string][]; cap: string; skyline: [string, string]; cloud: string; cloudShade: string; glow?: [number, string]; sun?: [number, number, number, string][]; sunCore?: string; lit?: string};
  fog: [string, number, number]; tint: [string, number];
  grade: {vignette: string; warm: string; cool: string; warmA: number; coolA: number};
  post: {sat: number; bright: number; lift: string; ink: number};
  charTint: string;   // multiplies the 2D cast slightly so they sit in the light (faces stay readable)
  life?: 'snow' | 'petals' | 'motes' | 'fireflies';
};
export const PRESETS: Record<string, Preset> = {
  dusk: {light: A.LIGHT, sky: A.SKY as any, fog: A.FOG, tint: A.TINT, grade: A.GRADE, post: {sat: 0.84, bright: 1.16, lift: '#110c17', ink: 2.4}, charTint: '#ffffff'},
  dawn: {
    light: {sun: '#ffbe7a', sunI: 3.0, sunOff: [-10, 4.2, -6], skyFill: '#f2b8a0', groundFill: '#8a5a4a', hemiI: 1.5, amb: '#ffe2c8', ambI: 0.5},
    sky: {stops: [[0, '#5e5294'], [0.35, '#c27896'], [0.6, '#f6a476'], [0.82, '#ffd08a'], [1, '#ffe8b4']], cap: '#55488a',
      skyline: ['rgba(176,112,128,.72)', 'rgba(124,74,100,.9)'], cloud: 'rgba(255,214,190,.6)', cloudShade: 'rgba(170,110,140,.3)', glow: [0.8, 'rgba(255,214,150,.6)'],
      sun: [[0.28, 0.74, 78, 'rgba(255,222,156,.85)']], sunCore: '#fff2c4', lit: 'rgba(255,215,140,.55)'},
    fog: ['#e49a96', 24, 150], tint: ['#a8506a', 0.26],
    grade: {vignette: 'rgba(70,24,60,.6)', warm: 'rgba(255,170,110,.55)', cool: 'rgba(150,90,190,.42)', warmA: 1, coolA: 1},
    post: {sat: 0.9, bright: 1.22, lift: '#1e1222', ink: 2.4}, charTint: '#ffeade', life: 'motes'},
  day: {
    light: {sun: '#ffd49a', sunI: 3.6, sunOff: [-7, 11, -5], skyFill: '#f6d2a8', groundFill: '#9a6e50', hemiI: 1.5, amb: '#fff0dc', ambI: 0.55},
    sky: {stops: [[0, '#8a78b0'], [0.4, '#e0a490'], [0.68, '#ffc88a'], [0.88, '#ffe2a8'], [1, '#fff2cc']], cap: '#7e6ca6',
      skyline: ['rgba(206,150,132,.7)', 'rgba(156,104,108,.88)'], cloud: 'rgba(255,242,222,.85)', cloudShade: 'rgba(214,150,140,.3)', glow: [0.8, 'rgba(255,226,170,.5)'], lit: 'rgba(255,220,150,.4)'},
    fog: ['#f2c49c', 40, 200], tint: ['#b8743c', 0.12],
    grade: {vignette: 'rgba(90,46,30,.45)', warm: 'rgba(255,196,110,.5)', cool: 'rgba(150,110,170,.25)', warmA: 1, coolA: 1},
    post: {sat: 0.88, bright: 1.34, lift: '#1a1412', ink: 2.4}, charTint: '#fff6ea'},
  spring: {
    light: {sun: '#ffc878', sunI: 3.4, sunOff: [-9, 6.5, -4], skyFill: '#f0c890', groundFill: '#9a6a4a', hemiI: 1.45, amb: '#ffe8c8', ambI: 0.5},
    sky: {stops: [[0, '#76689f'], [0.4, '#d8988a'], [0.65, '#ffb870'], [0.85, '#ffd890'], [1, '#fff0c0']], cap: '#6a5a98',
      skyline: ['rgba(200,140,120,.7)', 'rgba(150,96,100,.88)'], cloud: 'rgba(255,236,210,.72)', cloudShade: 'rgba(210,140,130,.3)', glow: [0.78, 'rgba(255,220,150,.55)'],
      sun: [[0.72, 0.62, 70, 'rgba(255,225,160,.8)']], sunCore: '#fff4cc', lit: 'rgba(255,215,140,.5)'},
    fog: ['#f8d0a0', 45, 220], tint: ['#c8903a', 0.1],
    grade: {vignette: 'rgba(80,50,20,.38)', warm: 'rgba(255,205,100,.6)', cool: 'rgba(160,130,150,.18)', warmA: 1, coolA: 1},
    post: {sat: 1.0, bright: 1.42, lift: '#1a1410', ink: 2.4}, charTint: '#fffaf0', life: 'petals'},
  winter: {
    light: {sun: '#ffcf9a', sunI: 1.7, sunOff: [-6, 8, -9], skyFill: '#c0b0c8', groundFill: '#6a5a6a', hemiI: 1.75, amb: '#f2e4dc', ambI: 0.6},
    sky: {stops: [[0, '#565070'], [0.45, '#8a7a92'], [0.72, '#c8a49c'], [0.88, '#f0c08c'], [1, '#ffd8a2']], cap: '#4c4864',
      skyline: ['rgba(146,126,146,.72)', 'rgba(104,90,114,.9)'], cloud: 'rgba(224,210,220,.66)', cloudShade: 'rgba(124,112,142,.36)', glow: [0.86, 'rgba(255,200,130,.45)'], lit: 'rgba(255,200,120,.9)'},
    fog: ['#bcb2c6', 12, 95], tint: ['#6a6a8c', 0.36],
    grade: {vignette: 'rgba(40,30,60,.6)', warm: 'rgba(255,172,92,.4)', cool: 'rgba(110,120,182,.45)', warmA: 1, coolA: 1},
    post: {sat: 0.62, bright: 1.3, lift: '#1a1a26', ink: 2.4}, charTint: '#e6e8f8', life: 'snow'},
  night: {
    light: {sun: '#aeb0e6', sunI: 0.9, sunOff: [-8, 10, -6], skyFill: '#4a3a80', groundFill: '#1e1430', hemiI: 0.6, amb: '#b8a8e0', ambI: 0.22},
    sky: {stops: [[0, '#120c2a'], [0.5, '#2a1e50'], [0.8, '#5a3a6a'], [1, '#b0646a']], cap: '#100a26',
      skyline: ['rgba(60,40,90,.92)', 'rgba(34,22,56,.97)'], cloud: 'rgba(120,100,170,.25)', cloudShade: 'rgba(30,20,60,.3)', glow: [0.9, 'rgba(255,150,90,.35)'],
      sun: [[0.72, 0.22, 24, 'rgba(230,230,255,.45)']], sunCore: '#f4f0ff', lit: 'rgba(255,200,110,.95)'},
    fog: ['#3a2a52', 20, 120], tint: ['#2a2050', 0.42],
    grade: {vignette: 'rgba(10,6,24,.85)', warm: 'rgba(255,170,80,.5)', cool: 'rgba(60,50,150,.55)', warmA: 1, coolA: 1},
    post: {sat: 0.86, bright: 1.08, lift: '#0e0a18', ink: 2.4}, charTint: '#d0ccec', life: 'fireflies'},
};

// snowy night (2026-12-06): the night light + grade with falling snow
PRESETS.winterNight = {...PRESETS.night, fog: ['#3a3458', 18, 110], tint: ['#3a3a6a', 0.4], post: {...PRESETS.night.post, bright: 1.14}, charTint: '#d8d8f0', life: 'snow'};
// interiors (2026-12-06): same light + grade, no falling snow / petals / fireflies indoors. Spec: "tod": {"kitchen": "winterIn"}
for (const k of Object.keys(PRESETS)) PRESETS[k + 'In'] = {...PRESETS[k], life: k === 'dawn' || k === 'day' ? 'motes' : undefined};
