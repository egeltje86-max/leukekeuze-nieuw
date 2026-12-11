#!/usr/bin/env node
/* VERKLEIN (11-12-2026, Marius: 'kun je de website nog kleiner maken'; 'ik wil dat je dat nu doet').
   Draait alleen bij het uploaden (pages.yml), op de kopie in _site: de pagina's in git en de controle blijven gelijk.
   1. Icoontjes: de vaste lijn-instellingen (fill, stroke, dikte, ronde hoeken) staan nu in één CSS-regel (svg.i in licht.css)
      in plaats van op elk icoontje in elke pagina.
   2. Stukjes script die in elke pagina staan: zonder uitleg en spaties (terser), werking gelijk.
   Gebruik: node scripts/verklein.js _site   (terser moet te vinden zijn, anders alleen stap 1). */
'use strict';
const fs = require('fs'), path = require('path');
const site = process.argv[2] || '_site';
let terser = null; try { terser = require('terser'); } catch (e) { console.log('verklein: terser niet gevonden, scripts blijven zoals ze zijn'); }
const SVG = /<svg class="([^"]*)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1\.5" stroke-linecap="round" stroke-linejoin="round"/g;
const memo = new Map();
async function klein(code) {
  if (memo.has(code)) return memo.get(code);
  let uit = code;
  if (terser && code.length > 150) {
    try { const r = await terser.minify(code, { compress: { passes: 1 }, mangle: true, format: { comments: false } }); if (r && r.code && r.code.length < code.length) uit = r.code; } catch (e) { uit = code; }
  }
  memo.set(code, uit); return uit;
}
async function doe(file) {
  let s = fs.readFileSync(file, 'utf8'); const voor = s.length;
  s = s.replace(SVG, (m, c) => '<svg class="' + (c ? c + ' i' : 'i') + '" viewBox="0 0 24 24"');
  if (terser) {
    const delen = []; let i = 0; const re = /<script>([\s\S]*?)<\/script>/g; let m;
    while ((m = re.exec(s))) { delen.push(s.slice(i, m.index + 8)); delen.push(await klein(m[1])); i = m.index + 8 + m[1].length; }
    delen.push(s.slice(i)); s = delen.join('');
  }
  if (s.length !== voor) fs.writeFileSync(file, s);
  return voor - Buffer.byteLength(s) + (Buffer.byteLength(s) - s.length) * 0;
}
(async () => {
  let n = 0, w = 0, bijt = 0;
  const stap = async d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!/^(images|pins|assets|\.git)$/.test(e.name)) await stap(p); }
    else if (e.name.endsWith('.html')) { const voor = fs.statSync(p).size; await doe(p); bijt += voor - fs.statSync(p).size; n++; }
  } };
  await stap(site);
  console.log('verklein: ' + n + " pagina's, " + Math.round(bijt / 1e6) + ' MB kleiner');
})();
