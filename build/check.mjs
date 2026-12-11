// Static QA for dist/: internal links & assets resolve, #anchors exist,
// every page has one <h1>, <title>, meta description, canonical; every <img> has alt; ids are unique.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DIST = path.join(ROOT, 'dist');
const BASE = (process.env.BASE || '/').replace(/\/?$/, '/');

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = walk(DIST).filter((f) => f.endsWith('.html'));
const errors = [];
const warn = [];
const idsCache = new Map();

function resolveFile(urlPath) {
  let p = decodeURIComponent(urlPath);
  if (!p.startsWith(BASE)) return null;
  p = p.slice(BASE.length - 1);
  const f = path.join(DIST, p);
  const tries = p.endsWith('/') ? [path.join(f, 'index.html')] : [f, f + '.html', path.join(f, 'index.html')];
  return tries.find((t) => fs.existsSync(t) && fs.statSync(t).isFile()) || null;
}
function idsOf(file) {
  if (!idsCache.has(file)) idsCache.set(file, new Set([...fs.readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return idsCache.get(file);
}

for (const file of files) {
  const rel = path.relative(DIST, file);
  const html = fs.readFileSync(file, 'utf8');
  const body = html.replace(/<script[\s\S]*?<\/script>/g, '');

  if (!/<title>[^<]{10,}<\/title>/.test(html)) errors.push(`${rel}: missing/short <title>`);
  if (!/<meta name="description" content="[^"]{40,}"/.test(html)) warn.push(`${rel}: missing/short meta description`);
  if (!/<link rel="canonical"/.test(html)) warn.push(`${rel}: no canonical`);
  const h1 = (body.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) errors.push(`${rel}: ${h1} <h1> elements`);

  const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) errors.push(`${rel}: duplicate ids: ${[...new Set(dup)].join(', ')}`);

  for (const m of body.matchAll(/<img\b[^>]*>/g)) {
    if (!/\salt="/.test(m[0])) errors.push(`${rel}: <img> without alt: ${m[0].slice(0, 120)}`);
  }

  const refs = [
    ...[...body.matchAll(/\s(?:href|src|poster)="([^"]+)"/g)].map((m) => m[1]),
    ...[...body.matchAll(/\ssrcset="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(/\s+/)[0])),
  ];
  for (const raw of refs) {
    const ref = raw.replace(/&amp;/g, '&');
    if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(ref) || ref.startsWith('//')) continue;
    if (ref.startsWith('#')) {
      if (ref.length > 1 && !ids.includes(ref.slice(1))) errors.push(`${rel}: broken in-page anchor ${ref}`);
      continue;
    }
    const [p, hash] = ref.split('?')[0].split('#');
    const target = resolveFile(p);
    if (!target) { errors.push(`${rel}: broken link ${ref}`); continue; }
    if (hash && target.endsWith('.html') && !idsOf(target).has(hash)) errors.push(`${rel}: broken anchor ${ref}`);
  }
}

const uniq = (a) => [...new Set(a)];
console.log(`checked ${files.length} pages`);
if (warn.length) console.log(`\nwarnings (${warn.length}):\n  ` + uniq(warn).join('\n  '));
if (errors.length) {
  console.log(`\nerrors (${errors.length}):\n  ` + uniq(errors).slice(0, 80).join('\n  '));
  process.exit(1);
}
console.log('OK: no broken links, anchors, missing alts or heading issues');
