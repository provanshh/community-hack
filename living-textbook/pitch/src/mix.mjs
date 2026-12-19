// Mixes the narration (assets/voice/cueNN.wav, placed at each subtitle's start) over the music, ducking the music
// under the voice, and puts the result on the rendered video (the picture is copied, not encoded again).
//   FFMPEG=<ffmpeg> node pitch/src/mix.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const cues = fs.readFileSync(path.join(root, 'assets/voice/cues.tsv'), 'utf8').replace(/^﻿/, '').trim().split(/\r?\n/).map((l) => { const [file, at] = l.split('\t'); return { file, at: Number(at) }; });

const args = ['-y', '-loglevel', 'error', '-i', path.join(root, 'assets/music.wav')];
for (const c of cues) args.push('-i', c.file);
const parts = cues.map((c, i) => `[${i + 1}:a]silenceremove=start_periods=1:start_threshold=-50dB,aresample=44100,adelay=${Math.round((c.at + 0.1) * 1000)}:all=1[v${i}]`);
const voices = cues.map((_, i) => `[v${i}]`).join('');
const filter = [
  ...parts,
  `${voices}amix=inputs=${cues.length}:normalize=0:dropout_transition=0,highpass=f=90,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,volume=2.2,apad,asplit=2[voice][key]`,
  `[0:a]volume=0.55[music]`,
  `[music][key]sidechaincompress=threshold=0.03:ratio=8:attack=40:release=450[ducked]`,
  `[ducked][voice]amix=inputs=2:normalize=0,alimiter=limit=0.95,atrim=0:184[out]`,
].join(';');
const mixWav = path.join(root, 'assets/mix.wav');
args.push('-filter_complex', filter, '-map', '[out]', '-ac', '2', mixWav);
let r = spawnSync(FFMPEG, args, { stdio: 'inherit' });
if (r.status !== 0) process.exit(r.status ?? 1);

const video = path.join(root, 'Living-Textbook-Pitch.mp4'), tmp = path.join(root, 'Living-Textbook-Pitch.voiced.mp4');
r = spawnSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', video, '-i', mixWav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', tmp], { stdio: 'inherit' });
if (r.status !== 0) process.exit(r.status ?? 1);
fs.renameSync(tmp, video);
console.log('voiced', video);
