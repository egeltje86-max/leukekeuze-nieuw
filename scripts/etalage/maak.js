/* ETALAGEKEURMEESTER (29-11-2026): maakt assets/js/etalage.js uit het rapport van NOVA Operatie Etalage (nova-etalage-2911.json).
   Alleen de pagina's waar Nova zelf redactioneel koos ('NOVA redactioneel: top 12, rest stabiel'): haar eerste 12 product-ids.
   De automatische variatieproeven van Nova gebruiken we niet als volgorde (Nova: 'uitsluitend een mechanische variatieproef');
   daar zorgen de regels in gedeeld.js (ET) voor. Draaien: node scripts/etalage/maak.js */
const fs = require('fs'), path = require('path');
const bron = JSON.parse(fs.readFileSync(path.join(__dirname, 'nova-etalage-2911.json'), 'utf8'));
const p = {};
for (const [pad, e] of Object.entries(bron.paginas)) {
  if (!/redactioneel/.test(e.methode || '')) continue;
  p[pad] = e.voorstel.filter(Boolean).slice(0, 12);
}
const uit = '/* gemaakt door scripts/etalage/maak.js uit ' + bron.bron.replace(/\*\//g, '') + ' */\nwindow.LK_ETALAGE = ' + JSON.stringify({ home: bron.home.filter(Boolean), p }) + ';\n';
fs.writeFileSync(path.join(__dirname, '..', '..', 'assets', 'js', 'etalage.js'), uit);
console.log('etalage.js: ' + Object.keys(p).length + ' pagina\'s, homepage ' + bron.home.length);
