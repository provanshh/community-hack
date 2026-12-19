// Renders video.html frame by frame with headless Chromium and encodes it with the music into an MP4.
//   node render.mjs preview 3 12 50 ...   -> PNG stills at those seconds (pitch/out/preview)
//   node render.mjs video                  -> pitch/Living-Textbook-Pitch.mp4 (+ .srt)
// Needs: ffmpeg (FFMPEG env var or on PATH) and Playwright's Chromium (apps/server has playwright).
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const require = createRequire(path.resolve(root, '../apps/server/package.json'));
const { chromium } = require('playwright');
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const FPS = 30;
const [mode = 'preview', ...rest] = process.argv.slice(2);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.goto(pathToFileURL(path.join(here, 'video.html')).href);
await page.evaluate(() => document.fonts.ready);
const TOTAL = await page.evaluate(() => window.TOTAL);

if (mode === 'preview') {
  const dir = path.join(root, 'out/preview'); fs.mkdirSync(dir, { recursive: true });
  for (const s of rest.map(Number)) {
    await page.evaluate((t) => window.seek(t), s);
    await page.screenshot({ path: path.join(dir, `t${String(s).padStart(5, '0')}.png`) });
    console.log('still', s);
  }
} else {
  const out = path.join(root, 'Living-Textbook-Pitch.mp4');
  const ff = spawn(FFMPEG, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-i', path.join(root, 'assets/music.wav'), '-map', '0:v', '-map', '1:a',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(FPS),
    '-c:a', 'aac', '-b:a', '192k', '-af', 'volume=0.85', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const frames = Math.round(TOTAL * FPS);
  const t0 = Date.now();
  for (let f = 0; f < frames; f++) {
    await page.evaluate((t) => window.seek(t), f / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (f % 300 === 0) console.log(`frame ${f}/${frames} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  // subtitles as a separate .srt too, for players and upload sites
  const subs = await page.evaluate(() => window.SUBS);
  const ts = (s) => { const ms = Math.round(s * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
  fs.writeFileSync(out.replace(/\.mp4$/, '.srt'), subs.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join('\n'));
  console.log('video', out);
}
await browser.close();
