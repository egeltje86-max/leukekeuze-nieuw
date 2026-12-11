// 11-12-2026: haalt uit de upload-map (_site) de productfoto's die nergens meer gebruikt worden:
// van producten die afgekeurd zijn of niet meer in de productlijst staan, en die door geen enkele
// pagina, script of zoekbestand genoemd worden. In de repo blijven ze staan. Zo blijft de upload onder 1 GB.
// Gebruik: node scripts/upload-dun.js _site
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const site = process.argv[2] || '_site';
const w = { dispatchEvent() {} }; global.Event = function () {};
new Function('window', 'document', fs.readFileSync(path.join(site, 'assets/js/producten-lean.js'), 'utf8'))(w, {});
const stat = {}; w.LK_PRODUCTEN.forEach(p => { stat[p.id] = p.status; });
const isWeg = id => stat[id] === 'afgekeurd' || stat[id] === undefined;
// alles wat een pagina, script of zoekbestand noemt, blijft
const genoemd = new Set(), RE = /images\/producten\/([A-Za-z0-9_.-]+?)(?:-klein)?\.webp/g;
function lees(t) { let m; RE.lastIndex = 0; while ((m = RE.exec(t))) genoemd.add(m[1]); }
const losse = [];
(function loop(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!p.endsWith(path.join('images'))) loop(p); continue; }
    if (/\.(html|js|json|xml|txt|css)$/.test(e.name)) lees(fs.readFileSync(p, 'utf8'));
    else if (/\.gz$/.test(e.name)) try { lees(zlib.gunzipSync(fs.readFileSync(p)).toString('utf8')); } catch (x) {}
  }
})(site);
const ids = new Set(); // ook ids die als losse tekst in de scripts staan (plaatje = id)
for (const f of ['assets/js/app.js', 'assets/js/data.js', 'assets/js/straat.js', 'assets/js/gedeeld.js', 'assets/js/etalages.js'])
  try { const t = fs.readFileSync(path.join(site, f), 'utf8'); (t.match(/["'][a-z0-9][a-z0-9_.-]{3,}["']/gi) || []).forEach(x => ids.add(x.slice(1, -1))); } catch (e) {}
const map = path.join(site, 'images/producten');
let n = 0, b = 0;
for (const f of fs.readdirSync(map)) {
  const id = f.replace(/(-klein)?\.webp$/, '');
  if (!isWeg(id) || genoemd.has(id) || ids.has(id)) continue;
  const p = path.join(map, f); b += fs.statSync(p).size; fs.unlinkSync(p); n++;
}
console.log('upload-dun: ' + n + " foto's die nergens meer gebruikt worden niet meegeüpload (" + Math.round(b / 1e6) + ' MB)');
// 11-12-2026: pin-plaatjes die in geen enkele Pinterest-feed (pins/*.xml) meer staan, hoeven niet mee.
// Pinterest bewaart een eigen kopie zodra een pin geplaatst is; wat nog in de wachtrij staat komt mee bij de push van de pins-taak.
try {
  const pd = path.join(site, 'pins'), img = path.join(pd, 'img'), nodig = new Set();
  fs.readdirSync(pd).filter(f => f.endsWith('.xml')).forEach(f => { (fs.readFileSync(path.join(pd, f), 'utf8').match(/pins\/img\/[^"<\s?]+/g) || []).forEach(x => nodig.add(x.slice(9))); });
  if (nodig.size > 50) { let pn = 0, pb = 0;
    for (const f of fs.readdirSync(img)) { if (nodig.has(f)) continue; const p = path.join(img, f); pb += fs.statSync(p).size; fs.unlinkSync(p); pn++; }
    console.log('upload-dun: ' + pn + ' pin-plaatjes buiten de feeds niet meegeüpload (' + Math.round(pb / 1e6) + ' MB)'); }
  else console.log('upload-dun: pins overgeslagen (te weinig in de feeds: ' + nodig.size + ')');
} catch (e) { console.log('upload-dun: pins overgeslagen (' + e.message + ')'); }
