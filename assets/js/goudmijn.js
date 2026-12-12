/* Operatie Goudmijn V2.1 (Nova 8-12-2026; nagekeken en aangepast door Claude 12-12-2026).
   Klein, losstaand en uit te zetten met window.LK_GOUDMIJN = false.
   Homepage: een kerstbalk op budget en ontvanger die op datum wisselt
   (6 t/m 16 december 'op tijd', 17 t/m 25 december 'laatste kans', 26 december t/m 6 januari 'na kerst').
   De extra gids-koopknop van Nova is weggelaten: de gidsen hebben al een werkende knop 'Koop nu'.
   Lootjes-onderdelen staan in app.js. Meting: alleen gebeurtenissen, geen persoonsgegevens. */
(function () {
  if (window.LK_GOUDMIJN === false) return;
  function tel(pad, titel) {
    var n = 0;
    (function stuur() {
      if (!window.goatcounter || !window.goatcounter.count) { if (n++ < 6) setTimeout(stuur, 1500); return; }
      try { window.goatcounter.count({ path: pad, title: titel || 'Goudmijn', event: true }); } catch (e) {}
    })();
  }
  var nu = new Date(), md = ('0' + (nu.getMonth() + 1)).slice(-2) + '-' + ('0' + nu.getDate()).slice(-2);
  var kerstFase = md >= '12-06' && md <= '12-16' ? 'op-tijd'
    : md > '12-16' && md <= '12-25' ? 'lastminute'
    : md > '12-25' || md <= '01-06' ? 'na-kerst' : '';
  var geteld = false;

  function homeStrip() {
    if (location.pathname !== '/' || !kerstFase || document.querySelector('[data-gm-strip]')) return;
    var app = document.getElementById('app'); if (!app || !app.firstElementChild) return;
    var kop, tekst, knoppen;
    if (kerstFase === 'op-tijd') {
      kop = 'Kerstcadeaus op budget of voor wie';
      tekst = 'Kies op budget of op wie het krijgt. Bij cadeaus met foto of naam duurt het maken langer: kijk bij de winkel tot wanneer je kunt bestellen.';
      knoppen = [['Kerst onder € 25', '/c/cadeaus/kerst?prijs=r0-25'], ['Voor haar', '/gids/kerstcadeau-voor-haar'], ['Voor hem', '/gids/kerstcadeau-voor-hem'], ['Met naam of foto', '/collectie/persoonlijke-cadeaus'], ['Lootjes trekken', '/lootjes-trekken/']];
    } else if (kerstFase === 'lastminute') {
      kop = 'Nog geen kerstcadeau? Dit kan nog';
      tekst = 'Een belevenis of een cadeau door de brievenbus. Kijk altijd zelf bij de winkel hoe snel ze bezorgen; wij beloven geen bezorgdatum.';
      knoppen = [['Belevenissen', '/c/belevenissen'], ['Door de brievenbus', '/collectie/brievenbuscadeaus'], ['Kerst onder € 25', '/c/cadeaus/kerst?prijs=r0-25'], ['Keuzehulp', '/vonk/']];
    } else {
      kop = 'Nieuw jaar, nieuwe cadeaumomenten';
      tekst = 'Verjaardagen, bedankjes en housewarmings: begin met de Keuzehulp of trek lootjes voor het volgende feest.';
      knoppen = [['Keuzehulp', '/vonk/'], ['Verjaardag', '/gelegenheid/verjaardag'], ['Bedankt', '/gelegenheid/bedankt'], ['Lootjes trekken', '/lootjes-trekken/']];
    }
    var s = document.createElement('section');
    s.className = 'sectie gm-strip'; s.setAttribute('data-gm-strip', kerstFase);
    s.innerHTML = '<div class="sectie-kop"><div><h2>' + kop + '</h2><p>' + tekst + '</p></div></div>' +
      '<p class="gm-knoppen">' + knoppen.map(function (k) {
        return '<a class="knop knop-rand" href="' + k[1] + '" data-gm-knop="' + k[0] + '">' + k[0] + '</a>';
      }).join('') + '</p>';
    app.insertBefore(s, app.children[1] || null);
    if (!geteld) { geteld = true; tel('goudmijn/home/' + kerstFase, 'Kerstbalk homepage'); }
  }

  document.addEventListener('click', function (e) {
    var k = e.target.closest && e.target.closest('[data-gm-knop]');
    if (k) tel('goudmijn/home/klik/' + k.getAttribute('data-gm-knop').toLowerCase().replace(/[^a-z0-9]+/g, '-'), 'Kerstbalk klik');
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', homeStrip); else homeStrip();
  /* De app tekent pagina's opnieuw zonder herladen. Alleen #app volgen, en alleen op de homepage iets doen. */
  var timer = null, app = document.getElementById('app');
  if (app) new MutationObserver(function () { if (location.pathname !== '/') return; homeStrip(); /* 12-12-2026: meteen, niet na 250 ms: dat gaf een verspringende pagina (CLS 0,21) */ })
    .observe(app, { childList: true });
  window.LK_GOUDMIJN_API = { fase: kerstFase, start: homeStrip };
})();
