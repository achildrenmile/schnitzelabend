// Opens every page of the built site in a real browser, on a PC and on a phone screen, and plays a few seconds.
//   npm install --no-save playwright-core && node tools/smoke.mjs <outdir>
// Uses the installed Chrome or Chromium; set CHROME=/path/to/chrome if it is not found.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright-core';

const out = process.argv[2];
if (!out) throw new Error('usage: node tools/smoke.mjs <outdir>');
const types = { '.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const find = (p) => {                                                // same paths as on the live site
  const n = path.basename(p === '/' ? '/index.html' : p);
  return [path.join(out, n), path.join(out, n + '.html')].find((f) => fs.existsSync(f));
};
const server = http.createServer((q, s) => {
  const f = find(new URL(q.url, 'http://x').pathname);
  if (!f) { s.writeHead(404).end(); return; }
  s.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f));
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const base = `http://127.0.0.1:${server.address().port}`;

const exe = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((f) => f && fs.existsSync(f));
const browser = await chromium.launch(exe ? { executablePath: exe } : { channel: 'chrome' });
const pages = ['/', ...fs.readdirSync(out).filter((f) => f.endsWith('.html') && !['index.html', '404.html'].includes(f)).map((f) => '/' + f.slice(0, -5))];
const screens = { pc: { viewport: { width: 1100, height: 760 } }, phone: { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true } };
const errors = [];

async function visit(url, name) {
  const at = `${url} (${name})`, bad = (m) => errors.push(`${at}: ${m}`);
  const ctx = await browser.newContext(screens[name]), page = await ctx.newPage();
  page.on('pageerror', (e) => bad(`script error: ${e.message}`));
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('/favicon.ico')) bad(`${r.status()} for ${r.url().replace(base, '')}`); });
  await ctx.route((u) => u.origin !== base && u.protocol.startsWith('http'), (r) => { bad(`asks another server: ${r.request().url()}`); return r.abort(); });
  try {
    await page.goto(base + url, { waitUntil: 'load', timeout: 20000 });
    await page.waitForTimeout(500);
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) bad('wider than the screen');
    if (url !== '/') {
      const c = page.locator('canvas').first(), box = await c.boundingBox();
      if (!box) bad('no visible canvas');
      else {
        for (let i = 0; i < 4; i++) {                                // start and play a little
          if (name === 'phone') await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height * 0.6);
          else { await page.keyboard.press(i ? 'Space' : 'Enter'); await page.keyboard.press('1'); }
          await page.waitForTimeout(500);
        }
        const png = await c.screenshot(); if (png.length < 3000) bad('the game stays blank');
      }
    }
  } catch (e) { bad(e.message.split('\n')[0]); }
  await ctx.close();
}
const jobs = pages.flatMap((u) => Object.keys(screens).map((n) => [u, n]));
await Promise.all(Array.from({ length: 4 }, async () => { for (let j; (j = jobs.shift());) await visit(...j); }));
await browser.close(); server.close();
if (errors.length) { console.error(errors.map((e) => 'FAIL ' + e).join('\n')); process.exit(1); }
console.log(`ok, ${pages.length} pages on PC and phone`);
