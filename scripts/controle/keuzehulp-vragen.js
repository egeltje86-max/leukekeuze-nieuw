/* 30-12-2026: elke vraag van de Keuzehulp heeft minstens twee antwoorden, en elke knop in 'Aanpassen' en elke interesse geeft cadeaus.
   Gebruik: node scripts/controle/keuzehulp-vragen.js <breedte> (server op 8765) */
'use strict';
const { chromium } = require('playwright'); const BASIS = 'http://127.0.0.1:8765', breed = +process.argv[2] || 390;
const WIE = ['voor=haar', 'voor=hem', 'voor=tiener', 'voor=opa-oma', 'voor=collega', 'voor=iedereen', 'voor=kind&leeftijd=0-2', 'voor=kind&leeftijd=3-5', 'voor=kind&leeftijd=6-8', 'voor=kind&leeftijd=9-12'];
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ userAgent: 'Mozilla/5.0 (Linux; Android 14) Chrome/131.0 Mobile Safari/537.36', viewport: { width: breed, height: 844 } });
  await c.route((u) => !u.href.startsWith(BASIS) || /\.(webp|png|jpg|woff2)/.test(u.href), (r) => r.abort());
  await c.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  let fout = 0, n = 0; const over = [], open = {}; const meld = (...a) => { fout++; console.log('FOUT', ...a); };
  const ga = async (p, u) => { await p.evaluate((u) => { sessionStorage.clear(); const a = document.createElement('a'); a.href = u; document.body.appendChild(a); a.click(); a.remove(); }, u); await p.waitForTimeout(400); };
  const lees = (p) => p.evaluate(() => ({ v: (document.querySelector('.vf-vraag h2') || {}).textContent || '', o: [...document.querySelectorAll('.vf-keuze')].map((a) => a.getAttribute('href')),
    zes: document.querySelectorAll('.vonk-keus').length, chips: [...document.querySelectorAll('.vonk-paneel .filter-chips')].map((r) => [...r.querySelectorAll('a')].map((a) => a.getAttribute('href'))), hob: [...document.querySelectorAll('[data-vonk-hobby] option')].map((o) => o.value).filter(Boolean), hu: (document.querySelector('[data-vonk-hobby]') || { getAttribute() { return ''; } }).getAttribute('data-vonk-hobby') }));
  const start = async () => { const p = await c.newPage(); p.on('pageerror', (e) => meld('script', e.message)); await p.goto(BASIS + '/vonk/'); await p.waitForTimeout(4500); await p.evaluate(() => window.LK_VONK.moment.forEach((o) => { if (o.id !== 'kerst' && o.id !== 'sinterklaas') delete o.seizoen; })); return p; };
  const werk = async (wies) => { const p = await start();
    for (const w of wies) { await ga(p, '/vonk/?' + w); const m = await lees(p); n++; if (m.o.length < 2) meld('vraag zonder keus', w, m.v);
      for (const h of m.o) { await ga(p, h); const r = await lees(p); n++;
        if (r.v) { if (r.o.length < 2) meld('vraag zonder keus', h, r.v); await ga(p, r.o[r.o.length - 1]); } else over.push(h);
        const t = await lees(p); if (t.zes < 6) meld('maar ' + t.zes + ' tips', h);
        for (const rij of t.chips) { if (rij.length < 2) meld('Aanpassen: rij met een knop', h); rij.forEach((x) => { open[x] = h; }); }
        t.hob.forEach((x) => { open[t.hu.replace('__H__', x)] = h; }); } } await p.close(); };
  await Promise.all([0, 1, 2, 3, 4].map((i) => werk(WIE.filter((_, j) => j % 5 === i))));
  const lijst = Object.keys(open); let i = 0;
  await Promise.all([1, 2, 3, 4, 5].map(async () => { const p = await start(); while (i < lijst.length) { const u = lijst[i++]; await ga(p, u); const t = await lees(p); n++; if (t.v) { if (t.o.length < 2) meld('vraag zonder keus', u); } else if (t.zes < 3) meld('maar ' + t.zes + ' tips', u, '(vanaf ' + open[u] + ')'); } }));
  await b.close(); console.log('Bedragvraag overgeslagen bij:', over.join('  ')); console.log('Vragen: ' + n + ' schermen op ' + breed + ' px, ' + fout + ' fout');
})();
