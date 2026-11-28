// IFVERSE end card (approved BTI 9:16 "iris", spec v3.3 outro/spec.json): iris sweeps onto the hero's face 2.6-2.9 s (swish, ding at
// landing), holds, snaps shut 3.5-3.7 s (pop), then the sign-off "See you between the ifs!" + SUBSCRIBE on black.
import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
const FONT = `@font-face{font-family:'MarkerK';src:url('${staticFile('fonts/permanent-marker-latin-400-normal.woff2')}') format('woff2')}
@font-face{font-family:'PoppinsK';src:url('${staticFile('fonts/poppins-latin-900-normal.woff2')}') format('woff2');font-weight:900}`;
const ease = (u: number) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
export const OutroCard: React.FC<{t: number; width: number; height: number; o: {line: string; cta: string; irisIn: [number, number]; shut: [number, number]; face: [number, number]}}> = ({t, width, height, o}) => {
  const k = width / 1080, big = Math.hypot(width, height);
  const r1 = 230 * k, r = t < o.irisIn[0] ? big : t < o.irisIn[1] ? big + (r1 - big) * ease((t - o.irisIn[0]) / (o.irisIn[1] - o.irisIn[0]))
    : t < o.shut[0] ? r1 * (1 + 0.04 * Math.sin((t - o.irisIn[1]) * 18) * Math.exp(-(t - o.irisIn[1]) * 6)) : r1 * (1 - ease((t - o.shut[0]) / (o.shut[1] - o.shut[0])));
  const cx = o.face[0] * width, cy = o.face[1] * height, txt = Math.max(0, Math.min(1, (t - o.shut[1] - 0.05) / 0.18));
  return (<>
    <style>{FONT}</style>
    {r < big && <AbsoluteFill style={{background: `radial-gradient(circle at ${cx}px ${cy}px, rgba(0,0,0,0) ${Math.max(0, r - 1)}px, #0b0a0c ${r + 1}px)`}} />}
    {r < big && r > 1 && <AbsoluteFill style={{background: `radial-gradient(circle at ${cx}px ${cy}px, rgba(0,0,0,0) ${r - 7 * k}px, #ffb347 ${r - 6 * k}px, #ffb347 ${r}px, rgba(0,0,0,0) ${r + 1}px)`}} />}
    {txt > 0 && <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 150 * k}}>
      <div style={{fontFamily: 'MarkerK', fontSize: 66 * k, color: '#fbf3e2', transform: `rotate(-3deg) scale(${0.8 + 0.2 * txt})`, opacity: txt, textShadow: `0 0 ${8 * k}px #2a1030`}}>{o.line}</div>
      <div style={{fontFamily: 'PoppinsK', fontWeight: 900, fontSize: 64 * k, color: '#f2c21a', letterSpacing: '0.01em', opacity: Math.max(0, Math.min(1, (t - o.shut[1] - 0.25) / 0.15)),
        transform: `scale(${1 + 0.06 * Math.max(0, Math.sin((t - o.shut[1] - 0.25) * 6))})`}}>{o.cta}</div>
    </AbsoluteFill>}
  </>);
};
