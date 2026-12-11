// Downloads every remote image referenced in /content (Webflow CDN),
// converts it to optimized WebP in several widths and writes a manifest.
// Usage: node build/fetch-images.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const CONTENT = path.join(ROOT, 'content');
const OUT = path.join(ROOT, 'src', 'img');
const MANIFEST = path.join(CONTENT, 'images.json');
const WIDTHS = [480, 960, 1600];
const URL_RE = /https:\/\/cdn\.prod\.website-files\.com\/[^"'\s\]]+?\.(?:webp|png|jpe?g|gif|avif)/gi;

async function walk(dir) {
  const out = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else if (e.name.endsWith('.json') && e.name !== 'images.json') out.push(p);
  }
  return out;
}

function slugFrom(url) {
  const base = decodeURIComponent(url.split('/').pop()).replace(/\.[a-z]+$/i, '');
  const ascii = base.replace(/^[0-9a-f]{24}_/, '').normalize('NFKD').replace(/[^a-zA-Z0-9-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 40);
  const h = crypto.createHash('sha1').update(url).digest('hex').slice(0, 8);
  return `${ascii || 'img'}-${h}`;
}

async function main() {
  await fs.mkdir(OUT, { recursive: true });
  let manifest = {};
  try { manifest = JSON.parse(await fs.readFile(MANIFEST, 'utf8')); } catch {}
  const urls = new Set();
  for (const f of await walk(CONTENT)) {
    const txt = await fs.readFile(f, 'utf8');
    for (const m of txt.matchAll(URL_RE)) urls.add(m[0]);
  }
  const todo = [...urls].filter((u) => !manifest[u]);
  console.log(`images: ${urls.size} referenced, ${todo.length} to fetch`);
  let i = 0;
  const worker = async () => {
    while (todo.length) {
      const url = todo.shift();
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const buf = Buffer.from(await res.arrayBuffer());
        const img = sharp(buf, { animated: false }).rotate();
        const meta = await img.metadata();
        const id = slugFrom(url);
        const widths = WIDTHS.filter((w) => w < meta.width);
        widths.push(Math.min(meta.width, 2000));
        const uniq = [...new Set(widths)].sort((a, b) => a - b);
        for (const w of uniq) {
          await sharp(buf).rotate().resize({ width: w, withoutEnlargement: true })
            .webp({ quality: meta.hasAlpha ? 85 : 76, alphaQuality: 90, effort: 5 })
            .toFile(path.join(OUT, `${id}-${w}.webp`));
        }
        const h = Math.round((meta.height * Math.min(meta.width, 2000)) / meta.width);
        manifest[url] = { id, w: Math.min(meta.width, 2000), h, widths: uniq, alpha: !!meta.hasAlpha };
        if (++i % 25 === 0) console.log(`  ${i} done`);
      } catch (e) {
        console.warn('  FAIL', url, e.message);
        manifest[url] = { error: e.message };
      }
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  const sorted = Object.fromEntries(Object.entries(manifest).sort());
  await fs.writeFile(MANIFEST, JSON.stringify(sorted, null, 1));
  console.log('manifest written', Object.keys(sorted).length);
}
main();
