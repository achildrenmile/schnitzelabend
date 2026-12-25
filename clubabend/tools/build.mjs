// Build the upload set for the Cloudflare dashboard (its upload dialog loses subfolders):
// one index.html with CSS, JS and font inlined, plus the v-*.mp3 voice lines next to it.
// Usage: node tools/build.mjs <outdir>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2];
if (!out) throw new Error('usage: node tools/build.mjs <outdir>');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let css = read('style.css');
for (const n of ['latin', 'latin-ext']) {
  const b64 = fs.readFileSync(path.join(root, 'fonts', `press-start-2p-${n}.woff2`)).toString('base64');
  css = css.replace(`url(fonts/press-start-2p-${n}.woff2)`, `url(data:font/woff2;base64,${b64})`);
}
if (css.includes('url(fonts/')) throw new Error('font not inlined');

let html = read('index.html')
  .replace(/ *<link rel="preload" href="fonts\/[^"]+" as="font"[^>]*>\n/, '')
  .replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${css}\n</style>`);
for (const m of [...html.matchAll(/<script src="(js\/[\w-]+\.js)" defer><\/script>/g)]) {
  const js = read(m[1]);
  if (js.includes('</script')) throw new Error(`${m[1]} contains </script`);
  html = html.replace(m[0], () => `<script>\n${js}\n</script>`);
}
if (/src="js\/|href="style\.css"|fonts\.g/.test(html)) throw new Error('external reference left in index.html');
fs.writeFileSync(path.join(out, 'index.html'), html);

let n = 0;
for (const f of fs.readdirSync(root)) if (/^v-.*\.mp3$|^schnitzelabend-og\.jpg$/.test(f)) { fs.copyFileSync(path.join(root, f), path.join(out, f)); n++; }
console.log(`index.html (${Math.round(html.length / 1024)} KB) + ${n} voice files -> ${out}`);
