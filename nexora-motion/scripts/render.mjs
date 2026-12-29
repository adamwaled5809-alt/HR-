import { createServer } from 'vite';
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const artifacts = path.join(root, 'artifacts');
await fs.mkdir(artifacts, { recursive: true });

const server = await createServer({
  root,
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 4173 }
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
  const page = await browser.newPage({
    viewport: { width: 1600, height: 1000 },
    acceptDownloads: true
  });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.nexora?.canvas);
  await page.evaluate(() => window.nexora.pause());

  const times = [0.5, 2.8, 5.8, 8.2, 11.5, 14, 17.5, 20, 23.5];
  for (const time of times) {
    const data = await page.evaluate((timestamp) => {
      window.nexora.renderAt(timestamp);
      return window.nexora.canvas.toDataURL('image/png').split(',')[1];
    }, time);
    const name = `frame-${String(time).replace('.', '_')}.png`;
    await fs.writeFile(path.join(artifacts, name), Buffer.from(data, 'base64'));
  }

  const downloadPromise = page.waitForEvent('download', { timeout: 90000 });
  await page.evaluate(() => window.nexora.exportVideo());
  const download = await downloadPromise;
  const extension = download.suggestedFilename().split('.').pop();
  await download.saveAs(path.join(artifacts, `nexora-media-recorder.${extension}`));

  console.log(JSON.stringify({
    frames: times,
    download: download.suggestedFilename(),
    errors
  }, null, 2));
  if (errors.length > 0) process.exitCode = 1;
} finally {
  await browser.close();
  await server.close();
}
