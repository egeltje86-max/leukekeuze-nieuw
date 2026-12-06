/* WINKELZOEK (6-12-2026, Marius: 'als mensen iets zoeken wat niet op de site staat maar wel bij mijn partners, dat het dan razendsnel te zien is
   en via mijn link gekocht kan worden'). De winkelindex (assets/zoek/alle.json.gz, ~300.000 producten van de partners, gemaakt op de laptop)
   wordt hier in stukken van 10.000 geknipt: assets/zoek/delen/NN.json.gz. De Supabase-functie 'winkelvul' leest die stukken elke dag in een
   database (één stuk past in de rekentijd van een functie, het hele bestand niet), en 'winkelzoek' zoekt daarin voor de zoekpagina.
   Een stuk wordt alleen opnieuw geschreven als de inhoud veranderde. Draait aan het begin van maak-paginas.js. */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const ROOT = path.join(__dirname, '..', '..'), BRON = path.join(ROOT, 'assets/zoek/alle.json.gz'), UIT = path.join(ROOT, 'assets/zoek/delen');
const PER = 10000;
function maak() {
  if (!fs.existsSync(BRON)) { console.log('winkelzoek: geen alle.json.gz'); return; }
  const j = JSON.parse(zlib.gunzipSync(fs.readFileSync(BRON)).toString('utf8'));
  const P = j.producten, n = Math.ceil(P.length / PER);
  fs.mkdirSync(UIT, { recursive: true });
  let nieuw = 0;
  for (let i = 0; i < n; i++) {
    const naam = path.join(UIT, String(i).padStart(2, '0') + '.json.gz');
    const tekst = JSON.stringify({ deel: i, totaal: n, winkels: j.winkels, producten: P.slice(i * PER, (i + 1) * PER) });
    const oud = fs.existsSync(naam) ? zlib.gunzipSync(fs.readFileSync(naam)).toString('utf8') : '';
    if (oud !== tekst) { fs.writeFileSync(naam, zlib.gzipSync(tekst, { level: 9 })); nieuw++; }
  }
  for (const f of fs.readdirSync(UIT)) { const k = parseInt(f, 10); if (/^\d+\.json\.gz$/.test(f) && k >= n) fs.unlinkSync(path.join(UIT, f)); }
  fs.writeFileSync(path.join(UIT, 'stand.json'), JSON.stringify({ totaal: n, producten: P.length }));
  console.log('winkelzoek: ' + P.length + ' producten in ' + n + ' delen (' + nieuw + ' veranderd)');
}
if (require.main === module) maak(); else module.exports = maak;
