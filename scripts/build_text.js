#!/usr/bin/env node
/* Writes text.html (the no-JS, no-motion text version) from assets/data.js. Run after every content edit: node scripts/build_text.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/data.js'), 'utf8'), box);
const D = box.window.DW_DATA, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let o = `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(D.name)}, text version</title>\n<style>body{font:1.05rem/1.6 system-ui,sans-serif;max-width:42rem;margin:2rem auto;padding:0 1rem;color:#111;background:#fff}a{color:#0b4fb3}</style></head><body>\n<p><a href="index.html">Back to the full page</a> · <a href="demo/">Demo</a></p>\n<h1>${esc(D.name)}</h1><p>${esc(D.tagline)}</p>\n`;
for (const s of D.sections) {
  o += `<h2>${esc(s.title)}</h2>\n`;
  if (s.intro) o += `<p>${esc(s.intro)}</p>\n`;
  if (s.kind === 'figures') { s.items.forEach(i => { o += `<figure><img src="${esc(i.src)}" alt="${esc(i.alt)}" style="max-width:100%"><figcaption>${esc(i.caption)}</figcaption></figure>\n`; }); continue; }
  (s.items || []).forEach(i => { o += `<h3>${esc(i.title)}${i.when ? ' (' + esc(i.when) + ')' : ''}</h3><p>${esc(i.text)}</p>\n`; });
  (s.tabs || []).forEach(t => { o += `<h3>${esc(t.label)}</h3><p>${esc(t.text)}</p>\n`; });
  if (s.authors) o += `<p><em>${esc(s.authors)}</em></p>\n`;
  (s.paragraphs || []).forEach(p => { o += `<p>${esc(p)}</p>\n`; });
  if (s.chart) o += `<h3>${esc(s.chart.title)}</h3>${s.chart.illustrative ? '<p>Illustrative placeholder values.</p>' : ''}<ul>${s.chart.rows.map(r => `<li>${esc(r.label)}: ${esc(r.value)}${esc(s.chart.unit || '')}</li>`).join('')}</ul>\n`;
  if (s.keywords) o += `<p><strong>Keywords:</strong> ${esc(s.keywords)}</p>\n`;
  if (s.after) o += `<p>${esc(s.after)}</p>\n`;
}
o += `<hr><p>${esc(D.footer.note)}</p></body></html>\n`;
fs.writeFileSync(path.join(root, 'text.html'), o);
console.log('wrote text.html');
