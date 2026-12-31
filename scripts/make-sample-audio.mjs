// Makes the placeholder songs in assets/audio, so the player has something real to play
// until artists' own uploads come from the API. Needs ffmpeg. Run: node scripts/make-sample-audio.mjs
import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const RATE = 22050;
const songs = {
  rice: [98, 220, 40], dust: [112, 196, 44], bus: [90, 247, 42], lantern: [116, 262, 38],
  rain: [82, 208, 43], bridge: [104, 233, 41], zobo: [113, 175, 45], heart: [120, 294, 39],
  ad: [128, 262, 8],
};
const semitones = (n) => 2 ** (n / 12);

function render([bpm, key, seconds], seed) {
  const out = new Float32Array(RATE * seconds);
  const add = (at, length, volume, wave) => {
    const start = Math.floor(at * RATE);
    const count = Math.floor(length * RATE);
    for (let i = 0; i < count && start + i < out.length; i++) {
      const t = i / RATE;
      out[start + i] += wave(t) * volume * Math.exp((-6 * t) / length) * Math.min(1, i / 60);
    }
  };
  const sine = (f) => (t) => Math.sin(2 * Math.PI * f * t);
  const triangle = (f) => (t) => (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * f * t));
  const roots = [0, 5, 7, 3];
  const stepLength = 60 / bpm / 4;
  for (let step = 0; step * stepLength < seconds; step++) {
    const at = step * stepLength;
    const i = step % 16;
    const root = roots[Math.floor(step / 16) % 4];
    const f = (key * semitones(root)) / (root > 4 ? 2 : 1);
    if (i === 0 || i === 8) add(at, 0.22, 0.6, (t) => Math.sin(2 * Math.PI * (45 * t + 4 * (1 - Math.exp(-20 * t)))));
    if (i === 6 || i === 12) add(at, 0.08, 0.2, triangle(340));
    if (i % 2 === 0) add(at, 0.05, i % 4 === 2 ? 0.1 : 0.05, () => Math.random() * 2 - 1);
    if ([0, 3, 6, 10, 13].includes(i)) add(at, 0.3, 0.4, triangle(f / 4));
    if ([2, 5, 8, 11, 14].includes(i)) add(at, 0.4, 0.16, triangle(f * semitones([0, 4, 7, 12, 7][(step * 7 + seed) % 5])));
    if (i === 4) [0, 4, 7].forEach((n) => add(at, 0.6, 0.08, sine(f * semitones(n))));
  }
  const fade = RATE * 1.5;
  const pcm = Buffer.alloc(out.length * 2);
  out.forEach((v, i) => {
    const gain = Math.min(1, (out.length - i) / fade);
    pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v * gain * 0.8)) * 32767), i * 2);
  });
  return pcm;
}

const folder = new URL('../assets/audio/', import.meta.url).pathname;
mkdirSync(folder, { recursive: true });
Object.entries(songs).forEach(([name, spec], index) => {
  const raw = join(tmpdir(), `${name}.pcm`);
  writeFileSync(raw, render(spec, index + 9));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', String(RATE), '-ac', '1', '-i', raw, '-b:a', '48k', join(folder, `${name}.mp3`)]);
  rmSync(raw);
});
