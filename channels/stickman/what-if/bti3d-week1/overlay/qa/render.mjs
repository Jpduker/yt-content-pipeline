// usage: VIDEO=<id> node qa/render.mjs <out.mp4> [Preview|Video] [concurrency] [from-to]
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import path from 'path';
const [out, id = 'Preview', conc = '3', range] = process.argv.slice(2);
const v = process.env.VIDEO;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), webpackOverride: (c) => ({...c, resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), '@story': path.resolve('src/videos', v)}}})});
const opts = {browserExecutable: '/usr/bin/google-chrome', chromiumOptions: {gl: 'swangle'}, timeoutInMilliseconds: 600000};
const composition = await selectComposition({serveUrl, id, ...opts});
const t = Date.now(); let last = 0;
await renderMedia({composition, serveUrl, codec: 'h264', crf: 18, outputLocation: out, concurrency: +conc, ...(range ? {frameRange: range.split('-').map(Number)} : {}), ...opts,
  onProgress: ({renderedFrames}) => { if (renderedFrames - last >= 50) { last = renderedFrames; console.log('frames', renderedFrames, ((Date.now() - t) / 1000).toFixed(0) + 's'); } }});
console.log('done', ((Date.now() - t) / 1000).toFixed(0) + 's', composition.durationInFrames);
