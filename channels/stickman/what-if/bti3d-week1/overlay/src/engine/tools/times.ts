// IFVERSE helper for ifv_build.py: resolves story times. usage (via tsx): times.ts <query.json> -> prints JSON
//   query {"freeze": true} -> freeze spans; {"tw": [[shot, when], ...]} -> seconds; {"spans": [[shot, when, shot2, when2], ...]} -> [[a, b], ...]
import {readFileSync} from 'fs';
import {tw, freezeSpans} from '../kits/ifverse/auto';
import {STORY} from '@story/story';
const q = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const out = q.freeze ? freezeSpans(STORY) : q.tw ? q.tw.map(([s, w]: [string, any]) => tw(s, w)) : q.spans.map(([s, w, s2, w2]: any[]) => [tw(s, w), tw(s2, w2)]);
console.log(JSON.stringify(out)); process.exit(0);
