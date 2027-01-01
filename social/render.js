// Renders social/posts.json into social/out/<slug>.png (1080x1350) and <slug>.txt (caption).
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
(async () => {
  const posts = JSON.parse(fs.readFileSync(path.join(__dirname, 'posts.json'), 'utf8'));
  const only = process.argv[2];
  const bgs = process.argv[3] ? process.argv[3].split(',') : [null];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  for (const post of posts) {
    if (only && post.slug !== only) continue;
    for (const bg of bgs) {
    const data = bg ? Object.assign({}, post, { bg }) : post;
    await p.goto('file://' + path.join(__dirname, 'post.html') + '?r=' + Date.now() + '#' + encodeURIComponent(JSON.stringify(data)));
    await p.waitForLoadState('networkidle');
    await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => window.__ready);
    await p.waitForTimeout(300);
    await p.locator('#post').screenshot({ path: path.join(__dirname, 'out', post.slug + (bg ? '-' + bg : '') + '.png') });
    }
    fs.writeFileSync(path.join(__dirname, 'out', post.slug + '.txt'), post.caption + '\n');
    console.log('made', post.slug);
  }
  await b.close();
})();
