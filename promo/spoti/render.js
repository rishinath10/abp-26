// Renders the promo frame by frame and encodes it with the soundtrack.
// usage: node render.js <out.mp4> [fps=30] [seconds=15]
// Needs: the repo served at http://127.0.0.1:3320 (python3 -m http.server 3320), Playwright,
// ffmpeg, and build/promo.js (see promo.js) and the soundtrack (audio.py).
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
(async () => {
  const out = process.argv[2] || 'spoti-promo.mp4';
  const fps = Number(process.argv[3] || 30), secs = Number(process.argv[4] || 15);
  const wav = process.env.WAV || path.join(path.dirname(out), 'spoti.wav');
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1080, height: 1920 } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://127.0.0.1:3320/promo/spoti/index.html', { waitUntil: 'load' });
  await p.evaluate(() => window.ready);
  const ff = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error',
    '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-i', wav,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-r', String(fps),
    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const total = Math.round(fps * secs), t0 = Date.now();
  for (let f = 0; f < total; f++) {
    await p.evaluate((t) => window.render(t), f / fps);
    const jpg = await p.screenshot({ type: 'jpeg', quality: 96 });
    if (!ff.stdin.write(jpg)) await new Promise((r) => ff.stdin.once('drain', r));
    if (f % 30 === 0) console.log(`frame ${f}/${total}  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  console.log('done', out, 'errors', errs);
  await b.close();
})();
