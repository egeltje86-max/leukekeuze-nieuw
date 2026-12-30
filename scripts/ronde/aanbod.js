/* Aanbod van de site (30-12-2026): welke groepen, soorten, gelegenheden en Voor wie-pagina's hebben te weinig cadeaus, en wat kan er misschien weg.
   Alleen een lijst voor Marius (ERBIJ- of WEG-lijst); er gaat nooit iets vanzelf weg of bij. Uitkomst: scripts/ronde/stand/aanbod.json. Nieuwe groepen doen vanzelf mee (uit de indeling zelf). */
'use strict';
const fs = require('fs'), vm = require('vm'); const MAP = 'scripts/ronde/stand'; fs.mkdirSync(MAP, { recursive: true });
const w = { document: { addEventListener() {}, documentElement: { classList: { contains() { return false; } } }, querySelector() { return null; } }, location: { pathname: '/', search: '', hash: '' }, navigator: {}, localStorage: { getItem() { return null; } }, addEventListener() {}, dispatchEvent() {}, Event: function () {}, console };
w.window = w; vm.createContext(w); const laad = (f) => vm.runInContext(fs.readFileSync(f, 'utf8'), w, { filename: f });
laad('assets/js/data.js'); laad('assets/js/producten-site.js'); try { laad('assets/js/producten-details.js'); } catch (e) {} laad('assets/js/topkeuze.js');
const P = w.LK_PRODUCTEN.filter((p) => p.status === undefined || p.status === 'goedgekeurd').filter((p) => !p.stil), D = w.LK_DETAILS || {};
const MIN = 6, MAGER = 12, mager = [], leeg = [];
const zet = (naam, adres, n) => { if (n < MIN) leeg.push({ naam, adres, n }); else if (n < MAGER) mager.push({ naam, adres, n }); };
const EXTRA = { 'pokemon-verzamelkaarten': 'p2', 'hello-kitty': 'p3', 'kpop-demon-hunters': 'p4', 'one-piece-anime': 'p5' };
for (const c of w.LK_CATEGORIEEN) { if (c.verborgen || ['cadeaus', 'valentijn'].includes(c.slug)) continue;
  for (const s of c.subs || []) { if (s.verborgen || !s.vakjes) continue; const x = EXTRA[s.slug], g = P.filter((p) => (p.afd === c.slug && p.groep === s.slug) || (x && p[x]));
    if (!g.length && !s.vakjes.length) continue; zet(s.naam, '/c/' + c.slug + '/' + s.slug + '/', g.length);
    for (const v of s.vakjes) { if (v.verborgen || (s.vakjes.length === 1)) continue; const n = g.filter((p) => p.vak === v.slug || (x && p[x] === v.slug)).length; if (n) zet(c.kort ? s.naam + ' > ' + v.naam : v.naam, '/c/' + c.slug + '/' + s.slug + '/' + v.slug + '/', n); } } }
/* gelegenheden, collecties en Voor wie: het aantal dat de ronde op de pagina zelf telde */
const st = (() => { try { return JSON.parse(fs.readFileSync(MAP + '/stand.json', 'utf8')).paginas; } catch (e) { return {}; } })();
for (const [pad, s] of Object.entries(st)) if (/^\/(gelegenheid|collectie|voor)\/./.test(pad) && !/kortingscodes/.test(pad) && s.n !== undefined) zet(pad.replace(/^\/|\/$/g, ''), pad, s.n);
/* misschien weg: zelfde naam bij dezelfde winkel, of prijs langer dan 30 dagen niet nagekeken */
const norm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, ' ').trim(), per = {}; P.forEach((p) => { const k = norm(p.titel) + '|' + p.shop; (per[k] = per[k] || []).push(p); });
const kort = (p) => ({ id: p.id, titel: p.titel, prijs: p.prijs, shop: p.shop, vak: [p.afd, p.groep, p.vak].join('/') });
const dubbel = Object.values(per).filter((l) => l.length > 1).map((l) => l.map(kort));
const grens = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10), ge = (p) => p.gecontroleerd || (D[p.id] || {}).gecontroleerd, oud = P.filter((p) => ge(p) && ge(p) < grens).map((p) => Object.assign(kort(p), { gecontroleerd: ge(p) }));
const op = (a, b) => a.n - b.n; leeg.sort(op); mager.sort(op);
fs.writeFileSync(MAP + '/aanbod.json', JSON.stringify({ datum: new Date().toISOString().slice(0, 10), totaal: P.length, leeg, mager, dubbel, oud }, null, 1));
console.log('cadeaus', P.length, '| te weinig', leeg.length, '| mager', mager.length, '| dubbel', dubbel.length, '| prijs ouder dan 30 dagen', oud.length);
