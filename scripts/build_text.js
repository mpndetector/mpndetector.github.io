#!/usr/bin/env node
/* Writes text.html (the no-JS, no-motion text version) from assets/data.js and assets/cases.js. Run after every content edit: node scripts/build_text.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/data.js'), 'utf8'), box);
vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/cases.js'), 'utf8'), box);
const D = box.window.DW_DATA, CASES = box.window.MPN_CASES || [], H = D.hero;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fig = f => `<figure><img src="${esc(f.png)}" alt="${esc(f.caption)}" style="max-width:100%"><figcaption>${esc(f.caption)}</figcaption></figure>\n`;
const ans = a => a === 'yes' ? 'Yes' : a === 'no' ? 'No' : 'Insufficient evidence';
let o = `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(D.name)}, text version</title>\n<style>body{font:1.05rem/1.6 system-ui,sans-serif;max-width:46rem;margin:2rem auto;padding:0 1rem;color:#111;background:#fff}a{color:#0b4fb3}table{border-collapse:collapse;font-size:.9rem}td,th{border:1px solid #ccc;padding:.3rem .5rem}pre{white-space:pre-wrap}</style></head><body>\n<p><a href="index.html">Back to the full page</a> · <a href="demo/">Demo</a></p>\n`;
o += `<p>${esc(H.venue)}</p><h1>${esc(H.title)}: ${esc(H.subtitle)}</h1>\n<p>${H.authors.map(a => esc(a.name)).join(', ')} · ${H.affiliations.map(esc).join('; ')}</p>\n`;
o += `<h2>Abstract</h2><p>${esc(D.abstract)}</p><p><strong>Keywords:</strong> ${esc(D.keywords)}</p>\n`;
D.tldr.forEach(c => { o += `<h3>${esc(c.tag)}: ${esc(c.title)}</h3><p>${esc(c.text)}</p>\n`; });
o += `<h2>The Data</h2>${fig(D.data.figure)}<p>${esc(D.data.intro)}</p><ul>${D.data.items.map(i => `<li><strong>${esc(i.name)}</strong>: ${esc(i.text)}</li>`).join('')}</ul><p>${esc(D.data.note)}</p>\n`;
o += `<h2>Methodology</h2>${fig(D.method.figure)}<p>${esc(D.method.text)}</p>${fig(D.method.models)}\n`;
o += `<h2>Results</h2><p>${esc(D.results.intro)}</p>\n`;
D.results.tabs.forEach(t => {
  o += `<h3>${esc(t.title)}</h3><table><tr>${t.head.map(h => `<th>${esc(h)}</th>`).join('')}<th>Used</th></tr>${t.rows.map(r => `<tr>${r.cells.map(c => `<td>${esc(c)}</td>`).join('')}<td>${r.used ? 'yes' : ''}</td></tr>`).join('')}</table><p>${esc(t.note)}</p>\n`;
});
o += `<h3>Answers given (rows: true group; columns: no, insufficient evidence, yes)</h3><ul>${D.results.confusion.map(m => `<li>${esc(m.title)}: healthy ${m.healthy.join(' / ')}; MPN ${m.mpn.join(' / ')}</li>`).join('')}</ul>\n`;
o += `<h2>Example Cases (synthetic)</h2><p>${esc(D.examples.intro)}</p>\n`;
CASES.forEach((c, i) => {
  o += `<h3>${i + 1}. ${esc(c.kind)}</h3><p>${esc(c.scene)} Ground truth (synthetic label): ${esc(c.truth)}.</p><ul>`;
  c.parts.forEach(p => { o += p.missing ? `<li>${esc(p.data)}: not available</li>` : `<li>${esc(p.data)}: logistic regression ${ans(p.logistic.answer)} (${Math.round(p.logistic.p * 100)}%), random forest ${ans(p.forest.answer)} (${Math.round(p.forest.p * 100)}%)</li>`; });
  o += `<li>Combined: ${ans(c.combined)}; subtype: ${esc(c.subtype)}</li></ul>\n`;
});
o += `<h2>BibTeX</h2><pre>${esc(D.bibtex)}</pre>\n`;
o += `<hr><p>${esc(D.footer.note)}</p></body></html>\n`;
fs.writeFileSync(path.join(root, 'text.html'), o);
console.log('wrote text.html');
