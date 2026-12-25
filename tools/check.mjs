// Checks for the built upload sets. No dependencies.
//   node tools/check.mjs <outdir>          before a deploy (also runs on every pull request)
//   node tools/check.mjs <outdir> --live   compares https://afc-spittal.at with the build
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [out, mode] = process.argv.slice(2);
if (!out) throw new Error('usage: node tools/check.mjs <outdir> [--live]');
const SITE = 'https://afc-spittal.at';
const errors = [];
const ok = (cond, msg) => { if (!cond) errors.push(msg); };
const files = (d) => fs.readdirSync(path.join(out, d)).map((f) => [d, f]);
const all = [...files('main'), ...files('jagd').filter(([, f]) => f !== 'schnitzeljagd.html')];
const urlOf = ([d, f]) => d === 'jagd' && f === 'index.html' ? '/schnitzeljagd' : f === 'index.html' ? '/' : '/' + f.replace(/\.html$/, '');

if (mode === '--live') {
  const types = { '.html': 'text/html', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
  const one = async (e) => {
    const res = await fetch(SITE + urlOf(e), { cache: 'no-store', signal: AbortSignal.timeout(20000) });
    const body = Buffer.from(await res.arrayBuffer()), type = res.headers.get('content-type') || '', want = types[path.extname(e[1])];
    if (res.status !== 200) return `status ${res.status}`;
    if (want && !type.startsWith(want)) return `content type ${type || 'missing'}, expected ${want}`;
    return body.equals(fs.readFileSync(path.join(out, ...e))) ? null : 'content differs from the build';
  };
  let left = all, why = new Map();
  for (let round = 0; left.length && round < 6; round++) {           // a new version needs a moment to arrive everywhere
    if (round) await new Promise((r) => setTimeout(r, 5000));
    const next = [];
    for (let i = 0; i < left.length; i += 12) await Promise.all(left.slice(i, i + 12).map(async (e) => {
      const p = await one(e).catch((x) => x.message); if (p) { next.push(e); why.set(e, p); }
    }));
    left = next;
  }
  for (const e of left) errors.push(`${urlOf(e)}: ${why.get(e)}`);
} else {
  const names = new Set(all.map(([, f]) => f)), start = fs.readFileSync(path.join(out, 'main', 'index.html'), 'utf8');
  for (const d of fs.readdirSync(root)) {                            // a new game folder must be complete and listed
    if (d === 'start' || !fs.existsSync(path.join(root, d, 'index.html'))) continue;
    const page = d === 'clubabend' ? 'schnitzelabend' : d;
    ok(page === 'schnitzeljagd' || names.has(page + '.html'), `${d}/: not in "games" in build.sh`);
    ok(names.has(page + '-og.jpg'), `${d}/: preview image ${page}-og.jpg is missing`);
    ok(start.includes(`href="/${page}"`), `${d}/: no tile in start/index.html`);
  }
  for (const [d, f] of all.filter(([, f]) => f.endsWith('.html'))) {
    const s = fs.readFileSync(path.join(out, d, f), 'utf8'), u = urlOf([d, f]), at = `${f} (${u})`;
    ok(/<title>[^<]+<\/title>/.test(s), `${at}: no title`);
    ok(/<link rel="icon"/.test(s), `${at}: no favicon`);
    for (const p of ['title', 'description', 'url', 'image']) ok(s.includes(`property="og:${p}"`), `${at}: og:${p} is missing`);
    ok(s.includes(`property="og:url" content="${SITE}${u}"`), `${at}: og:url must be ${SITE}${u}`);
    const img = s.match(/property="og:image" content="https:\/\/afc-spittal\.at\/([^"?]+)/);
    ok(img && names.has(img[1]), `${at}: og:image does not exist`);
    ok(/impressum/i.test(s), `${at}: no link to the imprint`);
    const ext = [...s.matchAll(/<(?:script|img|iframe|audio|video|source)[^>]*\ssrc="(?:https?:)?\/\/[^"]*"|<link[^>]*rel="(?:stylesheet|preload|preconnect)"[^>]*href="(?:https?:)?\/\/[^"]*"|url\(["']?(?:https?:)?\/\/[^)]*\)|@import[^;]*\/\/[^;]*/g)];
    for (const m of ext) errors.push(`${at}: loads something from another server: ${m[0].slice(0, 120)}`);
  }
  for (const [d, f] of all) ok(fs.statSync(path.join(out, d, f)).size > 0, `${f} is empty`);
}
if (errors.length) { console.error(errors.map((e) => 'FAIL ' + e).join('\n')); process.exit(1); }
console.log(`ok, ${all.length} files${mode === '--live' ? ' live and identical' : ''}`);
