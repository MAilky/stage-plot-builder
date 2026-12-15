#!/usr/bin/env node
/*
 * Writes one SVG per catalogue item to assets/gear/catalog/ and a contact
 * sheet (assets/gear/catalog/contact-sheet.html) for reviewing them all.
 *   node tools/build-gear-svgs.js
 * Each SVG is drawn at the item's real size: 1 user unit = 1 inch.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const ctx = { window: {} };
vm.createContext(ctx);
['js/art.js', 'js/library.js', 'js/art-catalog.js', 'js/catalog.js'].forEach((f) =>
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f })
);
const SP = ctx.window.SP;
const outDir = path.join(root, 'assets/gear/catalog');
fs.mkdirSync(outDir, { recursive: true });

const f = SP.artUtil.f;
const esc = SP.artUtil.esc;
function svgFor(it) {
  const pad = Math.max(it.w, it.d) * 0.04 + 0.3;
  const art = SP.drawArt(it.art, it.w, it.d, it.o || {});
  const vb = `${f(-pad)} ${f(-pad)} ${f(it.w + pad * 2)} ${f(it.d + pad * 2)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${f(it.w + pad * 2)}in" height="${f(it.d + pad * 2)}in"><title>${esc(it.name)} (${f(it.w)} x ${f(it.d)} in, top view, front at bottom)</title>${art}</svg>\n`;
}

let total = 0;
const cards = [];
const files = [];
SP.catalog.forEach((it, i) => {
  const svg = svgFor(it);
  const file = it.id.replace(/^g-/, '') + '.svg';
  fs.writeFileSync(path.join(outDir, file), svg);
  total += svg.length;
  files.push(file);
  cards.push({ n: i + 1, it, svg, file });
});

const fmt = (n) => (n >= 12 && n % 12 === 0 ? n / 12 + ' ft' : n >= 24 ? (n / 12).toFixed(1).replace(/\.0$/, '') + ' ft' : n + '"');
const cats = [...new Set(cards.map((c) => c.it.cat))];
let body = '';
cats.forEach((cat) => {
  body += `<h2>${esc(cat)}</h2><div class="grid">`;
  cards.filter((c) => c.it.cat === cat).forEach((c) => {
    body += `<figure id="n${c.n}"><div class="pic">${c.svg.replace(/ width="[^"]+in" height="[^"]+in"/, '')}</div><figcaption><b>${c.n}</b> ${esc(c.it.name)}<span>${fmt(c.it.w)} × ${fmt(c.it.d)} · ${(c.svg.length / 1024).toFixed(1)} KB</span></figcaption></figure>`;
  });
  body += '</div>';
});
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Gear outline art: contact sheet</title>
<meta name="claude:search" content="A numbered contact sheet of black-and-white top-down outline drawings of band stage gear: mics, drums, guitars, keys, amps, wind instruments, people and stage furniture. Each tile shows one drawing with its name and real-world size, grouped by category, for reviewing which drawings work.">
<style>
  body{font:14px/1.4 Helvetica,Arial,sans-serif;margin:0;padding:24px 28px 60px;background:#f6f1e8;color:#2b2118}
  h1{margin:0 0 4px;font-size:22px} p.sub{margin:0 0 18px;color:#6b5a48}
  h2{font-size:15px;text-transform:uppercase;letter-spacing:.06em;color:#b25a2b;border-bottom:1px solid #e2d6c4;padding-bottom:4px;margin:28px 0 12px}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
  figure{margin:0;background:#fff;border:1px solid #e2d6c4;border-radius:8px;padding:8px;display:flex;flex-direction:column}
  .pic{height:130px;display:flex;align-items:center;justify-content:center}
  .pic svg{max-width:100%;max-height:100%;width:auto;height:auto}
  figcaption{font-size:12px;margin-top:6px} figcaption b{color:#b25a2b;margin-right:3px}
  figcaption span{display:block;color:#8a7864;font-size:11px}
  figure:target{outline:3px solid #b25a2b}
</style></head><body>
<h1>Gear outline art: contact sheet</h1>
<p class="sub">${cards.length} items, first pass. Top view, front (audience side) at the bottom. Each picture is scaled to fit its tile, so sizes aren't comparable across tiles. Tell me the numbers that don't work.</p>
${body}
</body></html>
`;
fs.writeFileSync(path.join(outDir, 'contact-sheet.html'), html);
console.log(`${cards.length} SVGs, ${(total / 1024).toFixed(0)} KB total, avg ${(total / cards.length / 1024).toFixed(1)} KB, max ${(Math.max(...cards.map((c) => c.svg.length)) / 1024).toFixed(1)} KB`);
const ids = new Set();
SP.catalog.forEach((c) => { if (ids.has(c.id)) console.log('DUP id', c.id); ids.add(c.id); if (!SP.art[c.art]) console.log('MISSING art', c.art, c.name); });
