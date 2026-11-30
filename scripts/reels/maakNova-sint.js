// Voorbeeld (30-11-2026, mokken-reel): reel in de gouden Sinterklaas-sjablonen van Nova. De sjablonen staan op de laptop in Desktop\bureuoblad map voor later\LEUKEKEUZE.NL\achtergronden-nova (sint-reel-1vak-rondje, -4vakken, -einde; ook kerst-reel-*). Zet ze naast dit script met de productfoto's m0.png ... en pas de lijst P aan.
// Reel in de gouden Sinterklaas-sjablonen van Nova (sint-reel-*.png, 819x1456, opgeschaald naar 1080x1920)
const { chromium } = require('playwright'); const fs = require('fs');
const D = __dirname, F = '/home/claude/leukekeuze-nieuw/assets/fonts/', K = 1080 / 819;
const P = [
 { n: 'Kerstboom-mok', s: 'Met lichtjes, net een echte boom', pr: '€ 22,99' },
 { n: 'Sonic-mok', s: 'Met een gouden ring als hengsel', pr: '€ 20,00' },
 { n: 'Kerstmok', s: 'Een kerstboompje voor je chocomel', pr: '€ 8,49' },
 { n: 'Potter-mok', s: 'Met het Duistere Teken in reliëf', pr: '€ 15,00' },
 { n: 'Wielrenmok', s: 'Het hengsel is een fietswiel', pr: '€ 17,99' },
 { n: 'Minecraft-mok', s: 'Axolotls en een bubbelhengsel', pr: '€ 16,00' },
 { n: 'Butterbeer-mok', s: 'Recht uit Zweinsveld', pr: '€ 11,79' },
 { n: 'One Piece-mok', s: 'De Jolly Roger in reliëf', pr: '€ 17,50' },
];
const box = (x0, x1, y0, y1) => `left:${Math.round(x0 * K)}px;top:${Math.round(y0 * K)}px;width:${Math.round((x1 - x0) * K)}px;height:${Math.round((y1 - y0) * K)}px;`;
const css = `@font-face{font-family:P;src:url(${F}playfair-display-600-latin.woff2);font-weight:600}
@font-face{font-family:M;src:url(${F}manrope-800-latin.woff2);font-weight:800}@font-face{font-family:M;src:url(${F}manrope-700-latin.woff2);font-weight:700}@font-face{font-family:M;src:url(${F}manrope-600-latin.woff2);font-weight:600}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;position:relative;overflow:hidden;background-size:1080px 1920px}
.a{position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.foto{background:#fff;border-radius:22px;overflow:hidden;padding:26px}.foto img{width:100%;height:100%;object-fit:contain;border-radius:14px}
.t{font-family:P;font-weight:600;color:#1F2B48;line-height:1.05}.s{font-family:M;font-weight:700;color:#5A4A2A;font-size:30px;margin-top:8px}
.g{font-family:M;font-weight:800;color:#1A1405}.lbl{position:absolute;font-family:M;font-weight:800;font-size:27px;color:#1A1405;background:linear-gradient(180deg,#FFE3A0,#E2AE45);border:2px solid #FFF3D0;border-radius:40px;padding:9px 24px;box-shadow:0 4px 18px rgba(0,0,0,.35);white-space:nowrap;transform:translateX(-50%);left:540px}`;
const html = (bg, inner) => `<!doctype html><meta charset=utf8><style>${css} body{background-image:url(${D}/${bg})}</style><body>${inner}</body>`;
const frames = [];
// 1: vier vakken
const v4 = [[115, 389, 481, 749], [431, 704, 481, 749], [115, 389, 793, 1059], [431, 704, 793, 1059]];
frames.push(html('sint-reel-4vakken.png',
  `<div class="a t" style="${box(133, 686, 242, 355)}font-size:62px">8 mokken<br>met een twist</div>
   <div class="a g" style="${box(192, 634, 387, 439)}font-size:34px">Alles onder € 25</div>` +
  [0, 1, 4, 7].map((m, i) => `<div class="a foto" style="${box(...v4[i])}padding:16px"><img src="${D}/m${m}.png"></div>`).join('') +
  `<div class="a g" style="${box(148, 640, 1098, 1180)}font-size:36px">Kom kijken op leukekeuze.nl</div>`));
// 2-9: één mok per foto
P.forEach((p, i) => frames.push(html('sint-reel-1vak-rondje.png',
  `<div class="a t" style="${box(349, 464, 208, 294)}font-size:64px;color:#1F2B48">${i + 1}</div>
   <div class="a foto" style="${box(86, 734, 309, 901)}${i === 7 ? 'padding:26px 0 26px 26px' : ''}"><img src="${D}/m${i}.png"${i === 7 ? ' style="border-radius:14px 0 0 14px"' : ''}></div>
   <div class="lbl" style="top:${Math.round(901 * K) - 26}px">Kom kijken op leukekeuze.nl</div>
   <div class="a" style="${box(107, 700, 923, 1012)}"><div class="t" style="font-size:52px">${p.n}</div><div class="s">${p.s}</div></div>
   <div class="a g" style="${box(206, 616, 1054, 1129)}font-size:58px">${p.pr}</div>`)));
// 10: einde
frames.push(html('sint-reel-einde.png',
  `<div class="a" style="${box(110, 709, 634, 823)}"><div class="t" style="font-size:60px">Nog meer mokken?</div><div class="s" style="font-size:33px">Zoek ‘mok’ op leukekeuze.nl</div></div>
   <div class="a g" style="${box(132, 640, 858, 962)}font-size:36px">leukekeuze.nl/tiktok</div>
   <div class="a" style="${box(100, 719, 985, 1030)}font-family:M;font-weight:600;font-size:25px;color:#FFF3D0;text-shadow:0 2px 8px #000">Prijzen gecontroleerd op 30 november 2026</div>`));
(async () => {
  const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  for (let i = 0; i < frames.length; i++) {
    const f = D + '/f' + i + '.html'; fs.writeFileSync(f, frames[i]);
    await pg.goto('file://' + f); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(150);
    await pg.screenshot({ path: D + '/mokken-sint-foto-' + (i + 1) + '.png' });
  }
  await br.close(); console.log(frames.length, 'fotos');
})();
