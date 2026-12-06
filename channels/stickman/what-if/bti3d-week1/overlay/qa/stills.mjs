// usage: VIDEO=<id> node qa/stills.mjs <outDir> <frames comma> [Preview|Video]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path'; import fs from 'fs'; import webpack from 'webpack';
const [out, frames, id = 'Preview'] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const v = process.env.VIDEO;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), webpackOverride: (c) => ({...c, resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), '@story': path.resolve('src/videos', v)}}})});
const opts = {browserExecutable: '/usr/bin/google-chrome', chromiumOptions: {gl: 'swangle'}, timeoutInMilliseconds: 600000};
const composition = await selectComposition({serveUrl, id, ...opts});
for (const f of frames.split(',').map(Number)) {
  const t = Date.now();
  await renderStill({composition, serveUrl, output: path.join(out, `f${String(f).padStart(4, '0')}.png`), frame: f, ...opts});
  console.log('frame', f, ((Date.now() - t) / 1000).toFixed(1) + 's');
}
