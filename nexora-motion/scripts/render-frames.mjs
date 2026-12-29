import { createServer } from 'vite';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const root = process.cwd();
const artifacts = path.join(root, 'artifacts');
const framesDirectory = path.join(os.tmpdir(), 'nexora-motion-frames');
const output = path.join(artifacts, 'nexora-25s.mp4');
const frameCount = 750;

await fs.mkdir(artifacts, { recursive: true });
await fs.rm(framesDirectory, { recursive: true, force: true });
await fs.mkdir(framesDirectory, { recursive: true });

const server = await createServer({
  root,
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 4174 }
});
await server.listen();

const browser = await chromium.launch({
  headless: true,
  args: [
    '--enable-unsafe-swiftshader',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows'
  ]
});

try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('http://127.0.0.1:4174/', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.nexora?.canvas);
  await page.evaluate(() => window.nexora.pause());

  for (let frame = 0; frame < frameCount; frame += 1) {
    const data = await page.evaluate((time) => {
      window.nexora.renderAt(time);
      return window.nexora.canvas.toDataURL('image/jpeg', 0.98).split(',')[1];
    }, frame / 30);
    const name = `frame-${String(frame).padStart(4, '0')}.jpg`;
    await fs.writeFile(path.join(framesDirectory, name), Buffer.from(data, 'base64'));
    if (frame % 30 === 0) console.log(`Rendered frame ${frame + 1} / ${frameCount}`);
  }

  if (errors.length > 0) throw new Error(errors.join('\n'));
} finally {
  await browser.close();
  await server.close();
}

await new Promise((resolve, reject) => {
  const ffmpeg = spawn(process.env.FFMPEG_PATH || 'ffmpeg', [
    '-y',
    '-v', 'error',
    '-framerate', '30',
    '-i', path.join(framesDirectory, 'frame-%04d.jpg'),
    '-frames:v', String(frameCount),
    '-c:v', 'libx264',
    '-preset', 'slow',
    '-crf', '17',
    '-pix_fmt', 'yuv420p',
    '-r', '30',
    '-video_track_timescale', '30000',
    '-movflags', '+faststart',
    output
  ], { stdio: 'inherit' });
  ffmpeg.on('error', reject);
  ffmpeg.on('close', (code) => code === 0 ? resolve() : reject(new Error(`FFmpeg exited with ${code}`)));
});

console.log(`Created ${output}`);
