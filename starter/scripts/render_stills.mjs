import path from 'node:path';
import fs from 'node:fs';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';

const rootDir = process.cwd();
const outDir = path.join(rootDir, 'out', 'stills');
fs.mkdirSync(outDir, { recursive: true });

const framesArg = process.argv[2] || '18,62,92,124,165,268,408,548,628,708,735,755,792,890,920,960';
const frames = framesArg.split(',').map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n));

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const entryPoint = path.join(rootDir, 'src', 'index.ts');

console.log(`Bundling ${entryPoint}...`);
const serveUrl = await bundle({ entryPoint });
const composition = await selectComposition({
  serveUrl,
  id: 'MainFilmSilent',
  browserExecutable: chromePath,
  chromiumOptions: { gl: 'angle' },
});

for (const frame of frames) {
  const outPath = path.join(outDir, `f_${String(frame).padStart(4, '0')}.png`);
  await renderStill({
    composition,
    serveUrl,
    frame,
    output: outPath,
    imageFormat: 'png',
    browserExecutable: chromePath,
    chromiumOptions: { gl: 'angle' },
  });
  console.log(`Rendered frame ${frame} -> ${outPath}`);
}
console.log('ALL STILLS COMPLETE');
