require('./kwaliteit-live').prepare(process.argv[2]||'_site');
/* LeukeKeuze publicatie: dezelfde bestaande bezoekersinhoud voor iedereen.
   Alleen de uploadkopie wordt aangepast; het assortiment en de generator blijven intact. */
(function aiStandaard() {
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const guard = " || navigator.webdriver || /bot|crawl|spider|slurp|google|bing|lighthouse|headless/i.test(navigator.userAgent)";
const selector = "sessionStorage.getItem('lkwijzer-uit') === '1'";
const appGuard = "      if (navigator.webdriver || /bot|crawl|spider|slurp|google|bing|lighthouse|headless/i.test(navigator.userAgent)) return 'a';";
const main = /(<main id="app" tabindex="-1">)([\s\S]*?)(<\/main>\s*)<template id="app-b">([\s\S]*?)<\/template>/;
const swap = /<script>\(function \(\) \{ try \{ var h = document\.documentElement, t = document\.getElementById\('app-b'\), q, i;[\s\S]*?\}\s*catch \(e\) \{\}\s*\}\)\(\);<\/script>/;
const replacement = [
  "<script>(function () { try { var h = document.documentElement, t = document.getElementById('app-a'), q, i, oud = !/(^| )wz-b[hw]?( |$)/.test(h.className) || window.LK_WIJZER === false;",
  "  if (!t) return;",
  "  q = location.search.replace(/^\\?/, '').split('&');",
  "  for (i = 0; i < q.length; i++) if (q[i] && !/^(utm_[a-z_]+|gclid|fbclid|msclkid|srsltid|gad_source|gbraid|wbraid|proef)=/i.test(q[i])) oud = true;",
  "  if (oud) document.getElementById('app').innerHTML = t.innerHTML; else h.className += ' wz-klaar';",
  "} catch (e) {} })();</script>"
].join('\n');
function decode(s) { return s.replace(/<[^>]*>/g, '').replace(/&(?:amp|lt|gt|quot|apos|nbsp|#39|#\d+|#x[0-9a-f]+);/gi, t => {
  const n=t.slice(1,-1); if(n[0]==='#') { const cp=n[1].toLowerCase()==='x'?parseInt(n.slice(2),16):Number(n.slice(1));return cp<=0x10ffff?String.fromCodePoint(cp):t; }
  return ({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '})[n.toLowerCase()]||t;
}).replace(/\s+/g,' ').trim(); }
function items(html){const found=[],seen=new Set();for(const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)){const h=/\bhref="(\/p\/[^"/?#]+\/)"/.exec(m[1]);if(!h||seen.has(h[1]))continue;const t=/<span class="pk-t">([\s\S]*?)<\/span>/.exec(m[2]);let name=t?decode(t[1]):(!/<(?:img|svg|button|div|span)\b/i.test(m[2])?decode(m[2]):'');if(!name||name.length<3||/^(bekijk|bewaren|meer|koop)/i.test(name))continue;seen.add(h[1]);found.push({'@type':'ListItem',position:found.length+1,name,url:'https://leukekeuze.nl'+h[1]});if(found.length===24)break;}return found;}
function convert(s, version, file) {
  // Alleen de specifieke oude WIJZER-keuze voor zoekrobots verwijderen.
  s=s.replace(selector+guard,selector);
  if(version)s=s.replace(/assets\/js\/app\.js\?v=[\w.-]+/g,'assets/js/app.js?v='+version);
  const m=main.exec(s);
  if(!m){if(/<template id="app-b">\s*</.test(s))throw new Error('Afwijkende bezoekers-template: '+file);return {s,changed:false};}
  if(!swap.test(s)||!m[4].trim())throw new Error('Afwijkende bezoekers-template: '+file);
  const b=m[4], a=m[2];
  s=s.replace(main,()=>m[1]+b+m[3]+'<template id="app-a">'+a+'</template>').replace(swap,()=>replacement);
  // Houd een eventueel bestaand ItemList-schema gelijk aan de zichtbare productselectie.
  const lijst=items(b);
  s=s.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(all,raw)=>{
    let j;try{j=JSON.parse(raw);}catch(e){return all;}
    if(j['@type']!=='ItemList')return all;
    if(!lijst.length)return '';
    j.numberOfItems=lijst.length;j.itemListElement=lijst;
    return '<script type="application/ld+json">'+JSON.stringify(j).replace(/</g,'\\u003c')+'</script>';
  });
  return {s,changed:true};
}
function prepare(root){
  root=path.resolve(root);const f=path.join(root,'assets/js/app.js');const old=fs.readFileSync(f,'utf8');
  const app=old.replace(appGuard,'      // Publieke inhoud is gelijk voor bezoekers en crawlers.');
  const version=app===old?null:crypto.createHash('sha256').update(app).digest('hex').slice(0,16);
  let count=0,files=0;
  function scan(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory()){if(!['images','assets','keurkamer','pins','.git'].includes(e.name))scan(p);continue;}if(!e.name.endsWith('.html'))continue;const original=fs.readFileSync(p,'utf8');const r=convert(original,version,p);if(r.changed)count++;if(r.s!==original){fs.writeFileSync(p,r.s);files++;}}}
  scan(root);
  if(count && app===old)throw new Error('WIJZER-keuzeregel ontbreekt; controleer de bezoekers-templates en app.js');
  if(app!==old)fs.writeFileSync(f,app);
  console.log('AI-standaard: '+count+' bezoekerspagina’s als statische HTML; '+files+' bijgewerkte pagina’s.');
}
prepare(process.argv[2]||'_site');
})();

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
