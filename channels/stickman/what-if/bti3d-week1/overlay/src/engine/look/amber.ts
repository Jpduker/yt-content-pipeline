// IFVERSE Amber Noir (A6 in 3D): the shared BTI world look. Story look.ts files re-export it and add their own SIGNS / EMPH / freezes.
export const KINETIC = true;
export const LIGHT = {sun: '#ffb46a', sunI: 3.1, sunOff: [-9, 5.5, -10] as [number, number, number], skyFill: '#b07ab8', groundFill: '#5a2e4a', hemiI: 1.25, amb: '#ffd9c0', ambI: 0.35};
export const SKY = {stops: [[0, '#2e1a48'], [0.38, '#7a2f6e'], [0.62, '#d8546a'], [0.8, '#ff9a4a'], [1, '#ffc46a']] as [number, string][], cap: '#2a1844',
  skyline: ['rgba(92,44,104,.92)', 'rgba(58,28,74,.97)'] as [string, string], cloud: 'rgba(255,170,150,.28)', cloudShade: 'rgba(120,60,120,.25)', glow: [0.78, 'rgba(255,190,110,.55)'] as [number, string],
  sun: [[0.24, 0.66, 70, 'rgba(255,200,120,.75)'], [0.74, 0.66, 70, 'rgba(255,200,120,.75)']] as [number, number, number, string][], sunCore: '#ffe6a0', lit: 'rgba(255,205,110,.9)'};
export const RAMP = [96, 64, 116, 255, 186, 150, 182, 255, 255, 244, 234, 255];
export const GROUND = {asphalt: '#4a3250', sidewalk: '#9a7a86'};
export const FOG: [string, number, number] = ['#8a4a7a', 28, 140];
export const GRADE = {vignette: 'rgba(40,14,48,.85)', warm: 'rgba(255,165,80,.55)', cool: 'rgba(70,40,130,.5)', warmA: 1, coolA: 1};
export const TINT: [string, number] = ['#4a2458', 0.38];
export const HIDE_TOWERS = [3];
export const TOWER_COLS = ['#4a2a5a', '#3a2450', '#55305e', '#432856', '#3a2a52'];
/** BTI is today, not 1937: the downtown kit's shops renamed (one modern American block) */
export const SIGN_MAP: Record<string, string> = {'HATS & DRY GOODS': 'PHONE REPAIR', 'THE OKLAHOMA NEWS': 'CITY NEWS', 'DRUG STORE': 'PHARMACY', 'FIRST NATIONAL BANK': 'BANK',
  'SHOES': 'SNEAKERS', 'CAFE': 'COFFEE', 'HOTEL LEE': 'HOTEL', 'HOTEL KINGKADE': 'HOTEL', 'BARBER SHOP': 'BARBER', 'FIVE & DIME': 'MINI MART', 'RIALTO': 'CINEMA',
  'TAILOR': 'LAUNDRY', 'JEWELER': 'PHONES', 'FURNITURE': 'GYM', 'MUSIC': 'GAMES', 'OFFICE SUPPLY': 'PRINT SHOP', 'RADIO SHOP': 'ELECTRONICS', 'INSURANCE': 'DENTIST',
  'DEPARTMENT STORE': 'MALL', 'GARAGE': 'CAR WASH', 'DRUGS': '24H', '5¢ 10¢': 'OPEN', 'WATCHES': 'PHONES', 'RECORDS': 'VINYL', 'TOOLS': 'TOOLS', 'NEWS': 'NEWS'};
