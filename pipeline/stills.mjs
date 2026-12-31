// node stills.mjs <bundle> <outdir> <frame,frame,...>  (runs with cwd=engine; one browser for all stills)
import {createRequire} from 'module';
const require = createRequire(process.cwd() + '/');
const {selectComposition, renderStill, openBrowser} = require('@remotion/renderer');
const [, , serveUrl, dir, frames] = process.argv;
const chromiumOptions = {gl: 'swangle'}, browserExecutable = process.env.CHROME_PATH || null;
const b = await openBrowser('chrome', {chromiumOptions, browserExecutable});
const composition = await selectComposition({serveUrl, id: 'Long', puppeteerInstance: b, chromiumOptions, browserExecutable});
for (const f of frames.split(',').map(Number)) {
  await renderStill({composition, serveUrl, output: `${dir}/${String(f).padStart(6, '0')}.jpg`, frame: Math.min(f, composition.durationInFrames - 1), imageFormat: 'jpeg', puppeteerInstance: b, chromiumOptions, browserExecutable, scale: 0.5});
}
await b.close({silent: true});
