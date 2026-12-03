/* ETALAGES (3-12-2026, opdracht Nova via Marius: 'Project NOVA – Etalage').
   Keurt een etalage-editie (scripts/etalages/editie.json, of een ander bestand als eerste argument) en schrijft assets/js/etalages.js.
   Gebruik: node scripts/etalages/maak.js [editie.json] [--droog] [--uitslag <bestand.txt>]
   Afsluitcode 0 = goed (bestand geschreven), 1 = fouten (niets geschreven). Waarschuwingen houden niets tegen.
   Regels (opdracht Nova, punt 5):
   - alleen goedgekeurde producten uit de bestaande collectie (assets/js/producten-site.js, plus wat de prijswacht vandaag als 'weg' meldt);
   - geen product twee keer in dezelfde editie;
   - variatie: elke etalage met minstens 4 hoofdcategorieën en hooguit 3 uit dezelfde; samen minstens 8 hoofdcategorieën;
   - verschillende prijsklassen: minstens 3 van de 4 (tot €10, tot €25, tot €50, daarboven), behalve 'Kleine cadeaus' (alles tot en met de max);
   - een korte reden bij elk product, zonder verzonnen populariteit, beoordelingen of kortingen;
   - 'Nieuw in de collectie' kiest de site zelf op de echte toevoegingsdatum (veld 'sinds'), dus geen lijst nodig. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const args = process.argv.slice(2);
const bron = args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--uitslag') || path.join(__dirname, 'editie.json');
const DROOG = args.includes('--droog');
const uitslagPad = args.includes('--uitslag') ? args[args.indexOf('--uitslag') + 1] : null;
const fout = [], let_op = [];
function lees(p) { return fs.readFileSync(p, 'utf8').replace(/^﻿/, ''); }
let E;
try { E = JSON.parse(lees(bron)); } catch (e) { fout.push('Het bestand is geen geldige JSON: ' + e.message); }

const w = { dispatchEvent() {} };
new Function('window', 'document', 'Event', lees(path.join(ROOT, 'assets/js/producten-site.js')))(w, { createEvent: () => ({ initEvent() {} }) }, function () {});
const B = {}; (w.LK_PRODUCTEN || []).forEach(p => { B[p.id] = p; });
let NU = {}; try { NU = JSON.parse(lees(path.join(ROOT, 'assets/data/prijzen-nu.json'))).p || {}; } catch (e) {}
const prijs = p => (NU[p.id] && NU[p.id].p) || p.prijs;
const VERBODEN = /populair|bestseller|meest verkocht|best verkocht|veel verkocht|verkoopt (goed|hard)|favoriet van (iedereen|velen|klanten)|klanten (vinden|zeggen)|reviews?\b|recensie|beoordeling|\d[.,]?\d?\s*(sterren|★)|\d+\s?%|korting|aanbieding|uitverkocht|op=op|nergens goedkoper|goedkoopste|\bbeste\b/i;
const klas = x => x <= 10 ? 1 : x <= 25 ? 2 : x <= 50 ? 3 : 4;

const uit = { editie: '', van: '', tot: '', home: [], etalages: [] };
if (E) {
  ['editie', 'van', 'tot'].forEach(k => { if (!E[k]) fout.push('Veld "' + k + '" ontbreekt.'); uit[k] = String(E[k] || ''); });
  if (E.van && E.tot && !(E.van <= E.tot)) fout.push('"van" (' + E.van + ') ligt na "tot" (' + E.tot + ').');
  if (!Array.isArray(E.etalages) || !E.etalages.length) fout.push('Er staan geen etalages in.');
  const gezien = {}, alleAfd = new Set();
  (E.etalages || []).forEach((et, n) => {
    const naam = et.naam || et.slug || ('etalage ' + (n + 1));
    if (!/^[a-z0-9-]{2,30}$/.test(et.slug || '')) fout.push(naam + ': "slug" moet kort zijn, alleen kleine letters, cijfers en streepjes.');
    if (!et.naam || et.naam.length > 60) fout.push(naam + ': "naam" ontbreekt of is langer dan 60 tekens.');
    if (et.zin && (et.zin.length > 160 || VERBODEN.test(et.zin))) fout.push(naam + ': de zin is te lang of belooft iets wat we niet weten (populair, korting ...).');
    const o = { slug: et.slug, naam: et.naam, zin: et.zin || '' };
    if (et.auto) {
      const a = et.auto;
      o.auto = { dagen: Math.min(60, Math.max(3, +a.dagen || 21)), max: Math.min(24, Math.max(4, +a.max || 12)), perAfdeling: Math.min(6, Math.max(1, +a.perAfdeling || 2)) };
      uit.etalages.push(o); return;
    }
    const max = et.max ? +et.max : 0; if (max) o.max = max;
    const items = Array.isArray(et.items) ? et.items : [];
    if (items.length < 6) fout.push(naam + ': minstens 6 producten nodig (nu ' + items.length + ').');
    if (items.length > 24) fout.push(naam + ': hooguit 24 producten (nu ' + items.length + ').');
    const afd = {}, klassen = new Set();
    o.items = [];
    items.forEach(r => {
      const id = Array.isArray(r) ? r[0] : r && r.id, reden = String((Array.isArray(r) ? r[1] : r && r.reden) || '').trim();
      const p = B[id];
      if (!p) { fout.push(naam + ': ' + id + ' staat niet (meer) op de site of is weggehaald.'); return; }
      if (p.status !== 'goedgekeurd') { fout.push(naam + ': ' + id + ' (' + p.titel + ') is ' + p.status + '.'); return; }
      if (NU[id] && NU[id].w) { fout.push(naam + ': ' + id + ' (' + p.titel + ') is volgens de prijswacht vandaag niet meer te koop.'); return; }
      if (p.stil) let_op.push(naam + ': ' + id + ' staat bewust niet in de lijsten (stil); op de etalage wel.');
      if (gezien[id]) { fout.push(naam + ': ' + id + ' (' + p.titel + ') staat ook al in "' + gezien[id] + '".'); return; }
      gezien[id] = naam;
      if (reden.length < 20 || reden.length > 140) fout.push(naam + ': de reden bij ' + id + ' moet tussen 20 en 140 tekens zijn (nu ' + reden.length + ').');
      if (VERBODEN.test(reden)) fout.push(naam + ': de reden bij ' + id + ' belooft iets wat we niet weten of noemt een korting: "' + reden + '".');
      const pr = prijs(p);
      if (max && pr > max) fout.push(naam + ': ' + id + ' (' + p.titel + ') kost nu € ' + pr + ', meer dan € ' + max + '.');
      if (p.drank) let_op.push(naam + ': ' + id + ' is drank; drank staat verder alleen op de drankplek.');
      afd[p.afd] = (afd[p.afd] || 0) + 1; alleAfd.add(p.afd); klassen.add(klas(pr));
      o.items.push([id, reden]);
    });
    const nAfd = Object.keys(afd).length;
    if (nAfd < 4) fout.push(naam + ': te weinig variatie, maar ' + nAfd + ' hoofdcategorie(ën); minstens 4.');
    Object.keys(afd).forEach(a => { if (afd[a] > 3) fout.push(naam + ': ' + afd[a] + ' producten uit "' + a + '"; hooguit 3.'); });
    if (!max && klassen.size < 3) fout.push(naam + ': te weinig prijsklassen (' + klassen.size + ' van de 4); minstens 3.');
    uit.etalages.push(o);
  });
  const slugs = uit.etalages.map(e => e.slug); if (new Set(slugs).size !== slugs.length) fout.push('Twee etalages hebben dezelfde "slug".');
  if (alleAfd.size < 8) fout.push('Samen maar ' + alleAfd.size + ' hoofdcategorieën; minstens 8.');
  const home = Array.isArray(E.home) ? E.home : [];
  if (home.length !== 6) fout.push('"home" moet precies 6 producten noemen (nu ' + home.length + ').');
  const hAfd = new Set();
  home.forEach(id => { if (!gezien[id]) fout.push('home: ' + id + ' staat niet in een van de etalages van deze editie.'); else hAfd.add(B[id].afd); });
  if (home.length === 6 && hAfd.size < 4) fout.push('home: te weinig variatie (' + hAfd.size + ' hoofdcategorieën; minstens 4).');
  if (new Set(home).size !== home.length) fout.push('home: een product staat er twee keer in.');
  uit.home = home.slice();
}

const regels = [];
regels.push('Etalage-editie ' + (uit.editie || '?') + ' (' + path.basename(bron) + '), gekeurd op ' + new Date().toISOString().slice(0, 16).replace('T', ' '));
if (fout.length) { regels.push(''); regels.push('NIET GOED: ' + fout.length + ' fout(en). Er is niets veranderd op de site.'); fout.forEach(f => regels.push('  FOUT  ' + f)); }
else regels.push('GOED: ' + uit.etalages.length + ' etalages, ' + uit.etalages.reduce((n, e) => n + (e.items ? e.items.length : 0), 0) + ' gekozen producten.');
let_op.forEach(f => regels.push('  LET OP  ' + f));
console.log(regels.join('\n'));
if (uitslagPad) fs.writeFileSync(uitslagPad, regels.join('\r\n') + '\r\n', 'utf8');
if (fout.length) process.exit(1);
if (!DROOG) {
  const js = '/* Gemaakt door scripts/etalages/maak.js uit ' + path.basename(bron) + ' – niet met de hand bewerken. Uitleg: scripts/etalages/LEES-MIJ.md */\n' +
    'window.LK_ETALAGES = ' + JSON.stringify(uit) + ';\n';
  const doel = path.join(ROOT, 'assets/js/etalages.js');
  const oud = fs.existsSync(doel) ? fs.readFileSync(doel, 'utf8') : '';
  if (oud !== js) { fs.writeFileSync(doel, js); console.log('assets/js/etalages.js bijgewerkt'); } else console.log('assets/js/etalages.js was al gelijk');
}
