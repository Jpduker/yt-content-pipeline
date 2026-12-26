// The channel's own captions: big Telugu poster lettering that arrives word by word with the voice. The word being said is yellow; an insult lands bigger,
// in chilli red on cream, a little crooked, like it was thrown. No plate and no shade behind the words, only a thick dark outline.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import WORDS from "./words.json";
import * as S from "./story";
type W = { w: string; s: number; e: number; line: string };
const INSULT = ["దున్నపోతా", "వెధవా", "సన్నాసి", "బేవర్స్", "దరిద్రుడా", "దొంగ", "నా కొడకా", "కొడకా"], KEY = ["ప్రేమ", "ప్రేమించేటోళ్లే", "తిట్టగలరు", "తేనె", "డేంజర్", "క్యాన్సిల్", "జాలి", "తిన్నవా", "ఇరవై", "వదిలి", "చప్పట్లు"];
const is = (l: string[], w: string) => l.some((k) => w.replace(/[!?,.…]/g, "") === k);
/** a line in small pieces: at most three words and about 17 letters, and a sentence end always ends the piece */
type Script = { words: W[]; key: string[]; T: number; SHOTS: { a: number }[] };
const TE01: Script = { words: WORDS as W[], key: KEY, T: S.T, SHOTS: S.SHOTS };
const chunks = (F: Script) => { const out: { words: W[]; a: number; b: number }[] = []; let cur: W[] = []; const flush = () => { if (cur.length) out.push({ words: cur, a: cur[0].s, b: 0 }); cur = []; };
  F.words.forEach((w, i, all) => { const len = cur.reduce((n, q) => n + [...q.w].length, 0); if (cur.length && (cur[0].line !== w.line || cur.length >= 3 || len + [...w.w].length > 19)) flush(); cur.push(w); if (/[.!?,]$/.test(w.w) && (all[i + 1]?.s ?? 0) - w.e > 0.12) flush(); }); flush();
  out.forEach((c, i) => { const last = c.words[c.words.length - 1].e, next = out[i + 1]?.a ?? F.T + 1, cut = F.SHOTS.find((q) => q.a > last - 0.02)?.a ?? F.T + 1; c.b = i === out.length - 1 ? F.T + 1 : Math.min(next, last + 0.55, Math.max(cut, last + 0.1)); }); return out; };
export const CHUNKS = chunks(TE01), made = new Map<Script, typeof CHUNKS>([[TE01, CHUNKS]]);
/** `script` = another film of the channel; without it, TE01 */
export const Captions: React.FC<{ script?: Script }> = ({ script = TE01 }) => { if (!made.has(script)) made.set(script, chunks(script));
  const t = useCurrentFrame() / S.FPS, { height } = useVideoConfig(), [h] = useState(() => delayRender("caption font"));
  useEffect(() => { document.fonts.load('80px "TitluCap"', "తి").then(() => continueRender(h), () => continueRender(h)); }, [h]);
  const c = made.get(script)!.find((q) => t >= q.a - 0.03 && t < q.b); if (!c) return null;
  const n = c.words.reduce((k, w) => k + [...w.w].length, 0), size = n > 22 ? 88 : n > 14 ? 100 : 116;
  return (<AbsoluteFill style={{ alignItems: "center" }}><div style={{ position: "absolute", top: height * 0.7, width: 960, transform: "translateY(-50%)", display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", columnGap: 40, fontFamily: '"TitluCap"', fontSize: size, lineHeight: 1.32, textAlign: "center" }}>
    {c.words.map((w, i) => { const on = t >= w.s - 0.03, live = on && t < (c.words[i + 1]?.s ?? w.e + 0.12), bad = is(INSULT, w.w), key = is(script.key, w.w), u = S.c01((t - w.s + 0.03) / 0.16), pop = on ? 1 + 0.22 * (1 - u) * (1 - u) + (bad ? 0.12 : 0) : 0.9;
      return (<span key={i} style={{ display: "inline-block", opacity: on ? 1 : 0, transform: `scale(${pop}) rotate(${bad ? (i % 2 ? 3 : -4) : 0}deg)`, margin: bad ? "0 14px" : 0, color: bad ? "#ff4a2e" : live || key ? "#ffd62e" : "#fffaf0", WebkitTextStroke: `${bad ? 22 : 18}px ${bad ? "#fff3d6" : "#3a1030"}`, paintOrder: "stroke fill", filter: `drop-shadow(0 6px 0 ${bad ? "#5a0f14" : "#24081e"})` }}>{w.w}</span>); })}
  </div></AbsoluteFill>);
};
