// IFVERSE kinetic captions (from "Kinetic Type - the complete workflow guide"): every word lands on the frame it is spoken,
// bold lowercase Poppins Black (tracking -0.04 em), 1-3 word phrases, the word being spoken glows amber, emphasis words SLAM
// (bigger, amber, hard offset shadow), others POP (spring overshoot). Phrases sit in a shallow 3D plane that tilts with the
// camera's travel (parallax), alternate a small arc tilt, and leave on a 3-frame squash. No text-only frames: captions only.
import React from 'react';
import {staticFile} from 'remotion';
import {WORDS, CAPS} from '@story/timeline';
import * as STORY_LOOK from '@story/look';
const SL = STORY_LOOK as any;
const EMPH: string[] = (SL.EMPH ?? []).map((w: string) => w.toLowerCase());
const C = {ink: '#2a1030', cream: '#fbf3e2', amber: '#ffb347', ...(SL.CAPTION_COLS ?? {})};
const FONT = `@font-face{font-family:'PoppinsK';src:url('${staticFile('fonts/poppins-latin-900-normal.woff2')}') format('woff2');font-weight:900}
@font-face{font-family:'PoppinsK';src:url('${staticFile('fonts/poppins-latin-800-normal.woff2')}') format('woff2');font-weight:800}`;
const clean = (w: string) => w.toLowerCase().replace(/[^a-z0-9'\-]/g, '');
const isEmph = (w: string) => EMPH.includes(clean(w)) || /\d/.test(w);
/** damped spring 0 -> 1 (Remotion-like: damping d, stiffness k, mass m), t in frames */
const spring = (t: number, d: number, k: number, m: number) => { if (t <= 0) return 0; const w0 = Math.sqrt(k / m), z = d / (2 * Math.sqrt(k * m)), s = t / 30;
  if (z < 1) { const wd = w0 * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w0 * s) * (Math.cos(wd * s) + (z * w0 / wd) * Math.sin(wd * s)); } return 1 - Math.exp(-w0 * s) * (1 + w0 * s); };
export const KineticCaptions: React.FC<{f: number; width: number; height: number; pan?: number; hide?: boolean}> = ({f, width, height, pan = 0, hide}) => {
  if (hide) return null;
  const t = f / 30; let ci = -1;
  for (let i = 0; i < CAPS.length; i++) if (WORDS[CAPS[i][0]][1] <= t + 0.02) ci = i;
  if (ci < 0) return null;
  const [a, b] = CAPS[ci], end = WORDS[b][2] + 0.55, next = CAPS[ci + 1] ? WORDS[CAPS[ci + 1][0]][1] : 1e9;
  const tEnd = Math.min(end, next - 0.02); if (t > tEnd + 0.1) return null;
  const out = Math.max(0, Math.min(1, (t - tEnd) / 0.1)), k = width / 1080, side = ci % 2 ? 1 : -1;
  const words = WORDS.slice(a, b + 1);
  return (<div style={{position: 'absolute', left: 0, right: 0, top: height * 0.665, transform: 'translateY(-50%)', perspective: 1600 * k, pointerEvents: 'none'}}>
    <style>{FONT}</style>
    <div style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', flexWrap: 'wrap', gap: `0 ${22 * k}px`, padding: `0 ${70 * k}px`,
      transform: `rotateX(${8 - 3 * out}deg) rotateY(${-pan * 10}deg) rotateZ(${side * 2.2}deg) scale(${1 - 0.25 * out}, ${1 - 0.6 * out})`, opacity: 1 - out, transformStyle: 'preserve-3d'}}>
      {words.map((w, i) => {
        const lf = f - Math.round(w[1] * 30), em = isEmph(w[0]), speaking = t >= w[1] - 0.02 && t <= w[2] + 0.08;
        if (lf < 0) return <span key={i} style={{fontFamily: 'PoppinsK', fontWeight: 900, fontSize: (em ? 112 : 84) * k, opacity: 0}}>{clean(w[0])}</span>;
        const sp = em ? spring(lf, 9, 190, 0.8) : spring(lf, 10, 230, 0.6), sc = em ? 0.2 + 0.8 * sp : 0.55 + 0.45 * sp, y = (1 - Math.min(1, sp)) * (em ? -40 : 26) * k;
        const col = em ? C.amber : speaking ? C.amber : C.cream, fs = (em ? 112 : 84) * k, sh = em ? `${0.045 * fs}px ${0.045 * fs}px 0 ${C.ink}` : `0 ${6 * k}px ${14 * k}px rgba(20,6,26,.55)`;
        return <span key={i} style={{display: 'inline-block', fontFamily: 'PoppinsK', fontWeight: 900, fontSize: fs, letterSpacing: '-0.04em', lineHeight: 1.05, color: col,
          WebkitTextStroke: `${(em ? 9 : 8) * k}px ${C.ink}`, paintOrder: 'stroke fill', textShadow: sh, opacity: Math.min(1, lf / 3),
          transform: `translateY(${y}px) scale(${sc})`, transformOrigin: '50% 80%'}}>{clean(w[0])}</span>;
      })}
    </div></div>);
};
