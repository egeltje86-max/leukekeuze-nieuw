/* DE RONDE (30-12-2026, Marius: 'test elke keer iets anders, verdeel het in stappen, zodat na zoveel keer de volle 100% getest is; nieuwe groepen automatisch mee').
   Elke dag een deel, in 7 dagen de hele site:
   - elke dag 1/7 van alle productpagina's en 1/7 van alle andere pagina's uit de sitemap (vaste verdeling op het adres), als bezoeker;
   - pagina's die er de vorige keer nog niet waren (nieuwe groep, gids, gelegenheid) altijd dezelfde dag;
   - elke dag een thema: ma Keuzehulp (tips), di Keuzehulp (vragen), wo keuzes op de lijsten (telefoon), do zoeken, vr keuzes op de lijsten (computer), za homepage en hulpjes, zo leesbaarheid;
   - elke dag het aanbod: magere groepen, dubbele cadeaus, oude prijzen (scripts/ronde/aanbod.js).
   Uitkomst: scripts/ronde/stand/ (stand.json, rapport.md, aanbod.json). Verandert zelf NIETS aan de site.
   Gebruik: node scripts/controle/keuring/server.js . 8765 &   en dan   node scripts/ronde/ronde.js [dag 0-6] [max pagina's, alleen voor een proef] */
'use strict';
const fs = require('fs'), { spawnSync } = require('child_process'), os = require('os'), path = require('path');
const MAP = 'scripts/ronde/stand', TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'ronde-'));
fs.mkdirSync(MAP, { recursive: true });
const lees = (f, a) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return a; } };
const nu = new Date(), datum = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam' }).format(nu);
const DAG = process.argv[2] !== undefined && process.argv[2] !== '' ? +process.argv[2] : (new Date(datum + 'T12:00:00Z').getUTCDay() + 6) % 7, MAX = +process.argv[3] || 0;
const NAAM = ['Keuzehulp: alle tips', 'Keuzehulp: alle vragen', 'Keuzes op alle lijsten (telefoon)', 'Zoeken', 'Keuzes op alle lijsten (computer)', 'Homepage en hulpjes', 'Leesbaar en niets buiten beeld'];
const stand = lees(MAP + '/stand.json', { paginas: {}, themas: {} });
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h % 7; };
const alle = [...fs.readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>https:\/\/leukekeuze\.nl(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
const eerste = !Object.keys(stand.paginas).length;
let paden = alle.filter((p) => hash(p) === DAG || (!eerste && !/^\/p\//.test(p) && !stand.paginas[p]));
if (MAX) paden = paden.filter((p, i) => i % Math.ceil(paden.length / MAX) === 0);
const fouten = [];
const draai = (naam, args, min, env) => { console.log('>', naam); const r = spawnSync('node', args, { encoding: 'utf8', timeout: min * 60000, maxBuffer: 1 << 28, env: Object.assign({}, process.env, env) });
  if (r.error || r.status) fouten.push({ soort: 'test', waar: naam, wat: 'de test zelf liep niet af: ' + String((r.error || {}).message || (r.stderr || '').trim().split('\n').slice(0, 3).join(' ')).slice(0, 200) }); return r.stdout || ''; };

/* 1. Pagina's van vandaag */
const kruip = (br, lijst) => { const f = TMP + '/p' + br, u = f + '.jsonl'; fs.writeFileSync(f, lijst.join('\n')); draai('paginas ' + br, ['scripts/controle/keuring/kruip.js', f, String(br), u, '4'], 75, { MENS: '1' });
  return fs.existsSync(u) ? fs.readFileSync(u, 'utf8').trim().split('\n').filter(Boolean).map((x) => JSON.parse(x)) : []; };
const oordeel = (r) => { const w = [], prod = /^\/p\//.test(r.pad);
  if (r.fout) w.push('laadt niet: ' + r.fout.slice(0, 80)); if (/niet gevonden/i.test(r.titel || '')) w.push('pagina niet gevonden');
  if ((r.console || []).length) w.push('scriptfout: ' + r.console[0].slice(0, 120)); if ((r.mislukt || []).length) w.push('bestand ontbreekt: ' + r.mislukt[0]);
  if ((r.raar || []).length) w.push('rare tekst: ' + r.raar.join(', ')); if (r.zonderPrijs || r.pkZonderPrijs) w.push((r.zonderPrijs + r.pkZonderPrijs) + ' cadeaus zonder prijs'); if (r.pkZonderNaam) w.push('cadeau zonder naam');
  if ((r.fotoMist || []).length) w.push('foto ontbreekt: ' + r.fotoMist[0]); if ((r.linkMist || []).length) w.push('kapotte link: ' + r.linkMist.slice(0, 3).join(' ')); if ((r.rareLinks || []).length) w.push('rare link: ' + r.rareLinks[0]);
  if (r.zijwaarts > 2 && (r.buiten || []).length) w.push('schuift zijwaarts'); if ((r.buiten || []).length) w.push('buiten beeld: ' + r.buiten[0]);
  if (prod && !r.fout && !(r.winkel || []).length) w.push('geen winkelknop'); if (!r.fout && /^\/(c|collectie|voor|gelegenheid)\/./.test(r.pad) && !/kortingscodes/.test(r.pad) && !r.kaarten && !r.pk) w.push('geen cadeaus'); return w; };
for (const br of [390, 1280]) {
  /* computer: alle lijstpagina's van vandaag en een kwart van de producten (zelfde sjabloon) */
  const l = br === 390 ? paden : paden.filter((p, i) => !/^\/p\//.test(p) || i % 4 === 0);
  let rs = kruip(br, l); const slecht = rs.filter((r) => oordeel(r).length);
  /* een fout telt pas als hij de tweede keer ook optreedt */
  const weer = slecht.length && slecht.length < 300 ? kruip(br, slecht.map((r) => r.pad)) : slecht;
  const nog = new Map(weer.map((r) => [r.pad, oordeel(r)]));
  for (const r of rs) { const w = nog.get(r.pad) || []; const s = stand.paginas[r.pad] || (stand.paginas[r.pad] = {}); s.d = datum; if (br === 390 && !/^\/p\//.test(r.pad) && r.aantal !== undefined) s.n = r.aantal;
    for (const x of w) fouten.push({ soort: 'pagina', waar: r.pad + ' (' + br + ')', wat: x }); }
  const mist = l.length - rs.length; if (mist > 0) fouten.push({ soort: 'test', waar: 'paginas ' + br, wat: mist + ' pagina\'s niet aan de beurt gekomen' });
}
const inSite = new Set(alle); for (const p of Object.keys(stand.paginas)) if (!inSite.has(p)) delete stand.paginas[p];

/* 2. Thema van vandaag */
const foutregels = (t, soort) => t.split('\n').filter((x) => /^\s*FOUT/.test(x)).slice(0, 40).forEach((x) => fouten.push({ soort, waar: NAAM[DAG], wat: x.replace(/^\s*FOUT\s*/, '').replace(/\s+/g, ' ').slice(0, 200) }));
let klaar = '';
if (!MAX || process.env.LK_THEMA) {
  if (DAG === 0) { const t = draai(NAAM[0], ['scripts/controle/keuzehulp.js'], 40); klaar = t.trim().split('\n').pop(); t.trim().split('\n').slice(0, -1).slice(0, 40).forEach((x) => fouten.push({ soort: 'keuze', waar: 'Keuzehulp', wat: x })); }
  if (DAG === 1) for (const b of ['390', '1280']) { const t = draai(NAAM[1] + ' ' + b, ['scripts/controle/keuzehulp-vragen.js', b], 40); foutregels(t, 'keuze'); klaar = t.trim().split('\n').pop(); }
  if (DAG === 2 || DAG === 4) { const t = draai(NAAM[DAG], ['scripts/controle/keuzes.js', DAG === 2 ? '390' : '1280'], 60); foutregels(t, 'keuze'); klaar = t.trim().split('\n').pop(); }
  if (DAG === 3) { const t = draai('zoekroute', ['scripts/controle/zoektest/route.js', 'scripts/controle/zoektest/route-vragen.txt', TMP + '/r.json'], 20); foutregels(t, 'zoeken'); klaar = t.trim().split('\n').pop();
    draai('zoekwoorden', ['scripts/controle/zoektest/test.js', 'scripts/controle/zoektest/vragen.txt', TMP + '/z.json'], 30); const z = lees(TMP + '/z.json', []), nul = z.filter((x) => x.n === 0).map((x) => x.q);
    klaar += ' | ' + z.length + ' zoekwoorden, ' + nul.length + ' zonder cadeaus'; stand.zoekNul = nul; if (nul.length > 12) fouten.push({ soort: 'zoeken', waar: 'Zoekbalk', wat: nul.length + ' zoekwoorden vinden niets: ' + nul.slice(0, 15).join(', ') }); }
  if (DAG === 5) { const t = draai(NAAM[5], ['scripts/ronde/homepage.js'], 40); foutregels(t, 'keuze'); klaar = t.trim().split('\n').pop(); }
  if (DAG === 6) { const t = draai('leesbaar', ['scripts/controle/leesbaar.js', 'scripts/controle/leesbaar-paden.txt'], 30), u = draai('buiten beeld', ['scripts/controle/buiten.js', 'scripts/controle/leesbaar-paden.txt'], 30); klaar = (t.trim().split('\n').pop() + ' | ' + u.trim().split('\n')[0]).slice(0, 300);
    const n = +(u.match(/buiten kader of scherm: (\d+)/) || [])[1]; if (n) u.trim().split('\n').slice(1, 11).forEach((x) => fouten.push({ soort: 'opmaak', waar: 'Buiten beeld', wat: x.trim().slice(0, 200) })); }
  stand.themas[NAAM[DAG]] = { d: datum, uitslag: klaar };
}

/* 3. Aanbod (elke dag, kost niets) */
draai('aanbod', ['scripts/ronde/aanbod.js'], 10); const A = lees(MAP + '/aanbod.json', { mager: [], leeg: [], dubbel: [], oud: [] });

/* 4. Rapport */
const week = new Date(nu - 7 * 864e5).toISOString().slice(0, 10), gehad = alle.filter((p) => (stand.paginas[p] || {}).d >= week).length;
stand.laatst = { datum, dag: NAAM[DAG], paginas: paden.length, dekking: Math.floor(gehad / alle.length * 1000) / 10, fouten };
stand.log = [{ d: datum, dag: NAAM[DAG], n: paden.length, f: fouten.length, dek: stand.laatst.dekking }].concat((stand.log || []).filter((x) => x.d !== datum)).slice(0, 60);
fs.writeFileSync(MAP + '/stand.json', JSON.stringify(stand).replace(/("\/[^"]*":\{)/g, '\n$1'));
const md = ['# De ronde van ' + datum, '', '- Thema: **' + NAAM[DAG] + '**' + (klaar ? ' (' + klaar + ')' : ''), '- Pagina\'s nagekeken: ' + paden.length + '; de laatste 7 dagen ' + gehad + ' van de ' + alle.length + ' (' + stand.laatst.dekking + '%)', '- Fouten: ' + fouten.length, ''].concat(
  fouten.slice(0, 150).map((x) => '- [' + x.soort + '] ' + x.waar + ': ' + x.wat), ['', '## Aanbod', '- Lege keuzes: ' + (A.leeg.map((x) => x.naam + ' (' + x.n + ')').join(', ') || 'geen'), '- Magere groepen: ' + (A.mager.map((x) => x.naam + ' (' + x.n + ')').join(', ') || 'geen'),
  '- Dubbel: ' + A.dubbel.length + ', prijs ouder dan 30 dagen: ' + A.oud.length + ' (zie aanbod.json)']);
fs.writeFileSync(MAP + '/rapport.md', md.join('\n') + '\n'); console.log(md.slice(0, 40).join('\n'));
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md.join('\n'));
