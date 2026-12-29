/* Loopt de Keuzehulp helemaal af zoals een bezoeker (29-12-2026, Marius: 'kijk van elke mogelijke keus of we cadeaus hebben die er passen').
   Voor elke persoon (en leeftijd) elk feest dat aangeboden wordt (ook de feesten buiten het seizoen) en elk bedrag dat aangeboden wordt.
   FOUT = minder dan 6 tips, een tip boven of onder het bedrag, een kerst- of Sinterklaascadeau buiten het feest, of iets voor volwassenen bij een kind.
   Gebruik: node scripts/controle/keuring/server.js . 8765 &   en dan   node scripts/controle/keuzehulp.js [uit.json]   (ongeveer 8 minuten) */
'use strict';
const { chromium } = require('playwright'), fs = require('fs');
const BASIS = process.env.LK_BASIS || 'http://127.0.0.1:8765';
const WIE = ['voor=haar', 'voor=hem', 'voor=tiener', 'voor=opa-oma', 'voor=collega', 'voor=iedereen', 'voor=kind&leeftijd=0-2', 'voor=kind&leeftijd=3-5', 'voor=kind&leeftijd=6-8', 'voor=kind&leeftijd=9-12'];
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ userAgent: 'Mozilla/5.0 (Linux; Android 14) Chrome/131.0 Mobile Safari/537.36', viewport: { width: 390, height: 844 } });
  await c.route((u) => !u.href.startsWith(BASIS) || /\.(webp|png|jpg|woff2)/.test(u.href), (r) => r.abort());
  await c.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  const taken = []; const uit = [];
  const open = async (p, q) => { await p.evaluate((u) => { sessionStorage.clear(); const a = document.createElement('a'); a.href = u; document.body.appendChild(a); a.click(); a.remove(); }, '/vonk/?' + q); await p.waitForTimeout(450); };
  const start = async () => { const p = await c.newPage(); await p.goto(BASIS + '/vonk/'); await p.waitForTimeout(4000); return p; };
  const links = (p, s) => p.evaluate((s) => [...new Set([...document.querySelectorAll('.vf-keuze')].map((a) => new URL(a.href).searchParams.get(s)).filter(Boolean))], s);
  const p0 = await start();
  /* alle feesten altijd 'in het seizoen' zodat ook Valentijn, Moederdag enz. nagekeken worden */
  const seizoen = await p0.evaluate(() => window.LK_VONK.moment.filter((o) => o.seizoen).map((o) => o.id).filter((x) => x !== 'kerst' && x !== 'sinterklaas'));
  await p0.evaluate(() => window.LK_VONK.moment.forEach((o) => { if (o.id !== 'kerst' && o.id !== 'sinterklaas') delete o.seizoen; }));
  for (const w of WIE) { await open(p0, w); for (const m of await links(p0, 'moment')) taken.push([w, m]); }
  await p0.close();
  let i = 0, fout = 0;
  const werk = async () => { const p = await start();
    while (i < taken.length) { const [w, m] = taken[i++]; await open(p, w + '&moment=' + m); const bs = await links(p, 'budget');
      for (const bu of bs) { await open(p, w + '&moment=' + m + '&budget=' + bu);
        const t = await p.evaluate(() => { const P = window.__P || (window.__P = Object.fromEntries(window.LK_PRODUCTEN.map((x) => [x.id, x])));
          const h = [...document.querySelectorAll('#app a[href*="/p/"]')].map((a) => (a.getAttribute('href').match(/\/p\/([^/?]+)/) || [])[1]).filter((x, i, a) => x && a.indexOf(x) === i);
          return h.slice(0, 6).map((id) => { const x = P[id] || {}; return { id, t: x.titel, p: x.prijs, voor: x.voor || [], cat: x.cat }; }); });
        const kind = /voor=kind/.test(w), g = { tot10: [0, 10], tot25: [0, 25], '25-50': [25, 50], '50-100': [50, 100], boven100: [100, 1e9] }[bu] || [0, 1e9], f = [];
        if (t.length < 6) f.push('maar ' + t.length + ' tips');
        t.forEach((x) => { if (x.p < g[0] || x.p > g[1]) f.push('bedrag: ' + x.t); if (!/kerst|sinterklaas/.test(m) && /kerst|sinterklaas/i.test(x.t)) f.push('feest: ' + x.t);
          if (kind && x.voor.length && !x.voor.some((v) => /kind|baby|iedereen/.test(v))) f.push('niet voor een kind: ' + x.t); });
        fout += f.length ? 1 : 0; uit.push({ wie: w, moment: m, bedrag: bu, fout: f, tips: t }); } } };
  await Promise.all([werk(), werk(), werk(), werk()]); await b.close();
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(uit));
  uit.filter((x) => x.fout.length).forEach((x) => console.log(x.wie, x.moment, x.bedrag, '|', x.fout.slice(0, 3).join(' ; ')));
  console.log('Keuzehulp: ' + uit.length + ' keuzes nagelopen, ' + fout + ' met een fout (seizoen: ' + seizoen.join(', ') + ')');
})();
