/* 30-12-2026 (Marius: 'doodlopende vragen, opties die eigenlijk niet te kiezen zijn'). Loopt op alle lijstpagina's de keuzes na zoals een bezoeker:
   Voor wie, Bedrag en Volgorde in de balk. FOUT = een vraag met minder dan twee antwoorden, een antwoord met 0 cadeaus, of een link naar een lege pagina.
   Gebruik: node scripts/controle/keuring/server.js . 8765 &   en dan   node scripts/controle/keuzes.js <breedte> [paden.txt] */
'use strict';
const { chromium } = require('playwright'), fs = require('fs');
const BASIS = 'http://127.0.0.1:8765', breed = +process.argv[2] || 390;
const paden = process.argv[3] ? fs.readFileSync(process.argv[3], 'utf8').trim().split('\n') :
  [...fs.readFileSync('sitemap.xml', 'utf8').matchAll(/leukekeuze\.nl(\/(?:c|collectie|gelegenheid|voor)\/[^<]*)</g)].map((m) => m[1]).filter((u) => u !== '/voor/' && u !== '/gelegenheid/');
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ userAgent: 'Mozilla/5.0 (Linux; Android 14) Chrome/131.0 Mobile Safari/537.36', viewport: { width: breed, height: 844 } });
  await c.route((u) => !u.href.startsWith(BASIS) || /\.(webp|png|jpg|woff2)/.test(u.href), (r) => r.abort());
  await c.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  let i = 0, fout = 0, keus = 0; const gezien = {};
  const meld = (...a) => { fout++; console.log('FOUT', ...a); };
  const lees = (p) => p.evaluate(() => ({ k: [...document.querySelectorAll('.ult-keus')].map((d) => ({ s: d.dataset.ult, o: [...d.querySelectorAll('.ult-opties a')].map((a) => ({ h: a.getAttribute('href'), t: a.textContent, aan: a.classList.contains('aan') })) })),
    n: document.querySelectorAll('#app a.pk, #app article.prodkaart').length, leeg: !!document.querySelector('.ult-leeg') || /pagina niet gevonden/i.test(document.title) }));
  const ga = async (p, u) => { await p.evaluate((u) => { const a = document.createElement('a'); a.href = u; document.body.appendChild(a); a.click(); a.remove(); }, u); await p.waitForTimeout(260); };
  const werk = async () => { const p = await c.newPage(); p.on('pageerror', (e) => meld('script', p.url(), e.message)); await p.goto(BASIS + '/c/speelgoed/'); await p.waitForTimeout(4500);
    while (i < paden.length) { const u = paden[i++]; await ga(p, u); const r = await lees(p); const beide = [];
      if (!r.n) { meld('geen cadeaus', u); continue; }
      for (const k of r.k) { if (k.o.length < 2) meld('vraag zonder keus', u, k.s);
        for (const o of k.o) { keus++; if (/\b0 cadeau/.test(o.t)) meld('0 cadeaus', u, k.s, o.t); if (!o.aan && k.s !== 'sort' && !gezien[o.h]) { gezien[o.h] = 1; beide.push([k.s, o]); } } }
      for (const [s, o] of beide) { await ga(p, o.h); const x = await lees(p); if (!x.n || x.leeg) { meld('lege pagina', o.h); continue; }
        if (s === 'voor') for (const k of x.k) { if (k.o.length < 2) meld('vraag zonder keus', o.h, k.s); for (const y of k.o) { keus++; if (/\b0 cadeau/.test(y.t)) meld('0 cadeaus', o.h, k.s, y.t);
          if (k.s === 'prijs' && !y.aan && !gezien[y.h]) { gezien[y.h] = 1; await ga(p, y.h); const z = await lees(p); if (!z.n || z.leeg) meld('lege pagina', y.h); } } } } } };
  await Promise.all([werk(), werk(), werk(), werk(), werk(), werk()]); await b.close();
  console.log('Keuzes: ' + paden.length + ' pagina\'s, ' + keus + ' antwoorden, ' + Object.keys(gezien).length + ' geopend op ' + breed + ' px, ' + fout + ' fout');
})();
