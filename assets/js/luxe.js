/* LUXE HOME (27-12-2026, GO Marius na de proefversie /nieuw/luxe/): de homepage in de richting van 19 oktober, donker marine met goud.
   Een sfeerfoto met kop en zoekbalk, knopjes van het seizoen (geen kerst meer), budgetten, voor wie, de Keuzehulp, uitgelichte cadeaus
   (uit de vaste toppen), populaire categorieën, alle categorieën, de gratis hulpjes en 'zo werkt LeukeKeuze'.
   Alleen voor bezoekers (WIJZER 'b'); zoekmachines krijgen de homepage zoals hij was. Uit: window.LK_LUXE = false of ?proef=luxe-uit (weer aan: ?proef=luxe).
   CSS: assets/css/luxe.css (alles onder .lux). Tellingen: luxe/tab/<naam>, klik op 'Koop nu' telt zoals elke kaart-koop. */
(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function eur(n) { return '€ ' + Number(n).toFixed(2).replace('.', ','); }
  var HART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';
  var ZOEK = '<svg viewBox="0 0 24 24" fill="none" stroke="#141A2A" stroke-width="2.4" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  var TABS = [['Toppers van nu', '/collectie/toppers-van-nu', 'Alle toppers van nu'], ['Grappig', '/collectie/grappige-cadeaus', 'Alle grappige cadeaus'], ['Onder €15', '/c/cadeaus/onder-15', 'Alle cadeaus onder €15'], ['Voor haar', '/voor/haar', 'Alle cadeaus voor haar'], ['Voor hem', '/voor/hem', 'Alle cadeaus voor hem']];
  var P = null;
  function producten() {
    if (P) return P; P = {};
    var l = (window.LK && window.LK.zichtbaar) ? window.LK.zichtbaar() : (window.LK_PRODUCTEN || []);
    l.forEach(function (p) { if (p && p.prijs > 0 && (!p.status || p.status === 'goedgekeurd')) P[p.id] = p; });
    return P;
  }
  function kaart(p) {
    var lab = window.LK && window.LK.koopLabel ? window.LK.koopLabel(p.titel, p.shop, p.prijs) : p.titel;
    return '<div class="kaart"><a href="/p/' + esc(p.id) + '/" class="fo"><img src="/images/producten/' + esc(p.id) + '-klein.webp" alt="" loading="lazy" decoding="async" width="400" height="400"></a>' +
      '<button class="hart" type="button" data-fav="' + esc(p.id) + '" aria-label="Bewaar in je lijstje">' + HART + '</button>' +
      '<div class="in"><span class="shop">' + esc(p.shop) + '</span><a class="tit" href="/p/' + esc(p.id) + '/">' + esc(p.titel) + '</a><span class="prijs">' + eur(p.prijs) + '</span>' +
      '<a class="koop kaart-koop" data-id="' + esc(p.id) + '" href="/p/' + esc(p.id) + '/?naar=winkel" target="_blank" rel="sponsored nofollow noopener" aria-label="' + esc(lab) + '">Koop nu →</a></div></div>';
  }
  function lijst(i) {
    var T = window.LK_TOPVAST || {}, A = producten(), uit = [], vak = {};
    (T[TABS[i][1]] || []).forEach(function (id) {
      var p = A[id]; if (!p || uit.length >= 8) return;
      var v = p.vak || p.sub || p.id;
      if (vak[v] || p.drank || /drank|wijn|bier|sterke|elektrische-steps|elektrische-fietsen|op-brandstof/.test((p.vak || '') + ' ' + (p.sub || ''))) return;
      vak[v] = 1; uit.push(p);
    });
    return uit.map(kaart).join('');
  }
  function seizoen() {
    var d = new Date(), md = (d.getMonth() + 1) * 100 + d.getDate(), l = [];
    if (md >= 1227 || md <= 101) l.push(['Oud en nieuw', '/collectie/oud-en-nieuw/']);
    if (md >= 102 && md <= 214) l.push(['Valentijn', '/c/valentijn']);
    l.push(['Verjaardag', '/gelegenheid/verjaardag/']);
    return l.concat([['Voor haar', '/voor/haar'], ['Voor hem', '/voor/hem'], ['Grappig', '/collectie/grappige-cadeaus'], ['Onder €15', '/c/cadeaus/onder-15']]);
  }
  function html() {
    var C = (window.LK_CATEGORIEEN || []).filter(function (c) { return !c.onder && !c.verborgen; });
    var wie = [['Voor haar', 'haar', '/voor/haar'], ['Voor hem', 'hem', '/voor/hem'], ['Kinderen', 'kinderen', '/voor/kinderen'], ['Tieners', 'tieners', '/voor/tieners'], ['Opa & oma', 'opa-oma', '/voor/opa-oma'], ['Collega', 'collega', '/voor/collega'], ['Baby', 'baby', '/voor/baby'], ['Iedereen', 'iedereen', '/voor/']];
    var pc = [['speelgoed', 'Speelgoed', 'Spelen, ontdekken en groeien', 'speelgoed'], ['wonen', 'Wonen', 'Maak van je huis een warm thuis', 'wonen'], ['beauty-verzorging', 'Beauty & verzorging', 'Even verwennen', 'geuren-verzorging'], ['elektronica', 'Elektronica & gaming', 'Slimme en leuke gadgets', 'elektronica'], ['eten-drinken', 'Eten & drinken', 'Lekker cadeau', 'eten-drinken']];
    function rond(c) { var r = c.rond || ('images/categorieen/rond/cat-' + c.slug + '.webp'); return r.charAt(0) === '/' ? r : '/' + r; }
    return '<div class="lux">' +
      heroHtml() +
      '<div class="w">' +
      '<section><div class="budget"><span>Budget:</span><a class="chip" href="/c/cadeaus/onder-15">Tot €15</a><a class="chip" href="/collectie/kleine-cadeautjes">Tot €25</a><a class="chip" href="/zoek?prijs=r25-50">€25 tot €50</a><a class="chip" href="/zoek?prijs=r50-100">€50 tot €100</a><a class="chip" href="/zoek?prijs=r100-9999">€100+</a></div></section>' +
      '<section><div class="kop"><h2>Voor wie zoek je iets?</h2></div><div class="rond">' + wie.map(function (w) { return '<a href="' + w[2] + '"><img src="/images/sub/rond/voor-' + w[1] + '.webp" alt="" loading="lazy" width="84" height="84">' + esc(w[0]) + '</a>'; }).join('') + '</div></section>' +
      '<section><div class="vonk"><img src="/images/sub/rond/h-kieshulp.webp" alt="" loading="lazy"><div><h3>De Keuzehulp</h3><p>Weet je niet wat je moet geven? Beantwoord 3 vragen en je ziet meteen cadeaus die passen.</p></div><a class="knop" href="/vonk/">Help mij kiezen →</a></div></section>' +
      '<section><div class="kop"><h2>Uitgelichte cadeaus</h2><a data-lux-alles href="' + TABS[0][1] + '">Bekijk alles →</a></div><div class="tabs" role="tablist">' + TABS.map(function (t, i) { return '<button class="chip' + (i ? '' : ' aan') + '" type="button" data-lux-tab="' + i + '">' + esc(t[0]) + '</button>'; }).join('') + '</div><div class="grid" data-lux-grid>' + lijst(0) + '</div><a class="lux-alle" data-lux-knop href="' + TABS[0][1] + '">' + esc(TABS[0][2]) + ' →</a></section>' +
      '<section><div class="kop"><h2>Populaire categorieën</h2><a href="/categorieen">Alle categorieën →</a></div><div class="cats">' + pc.map(function (c) { return '<a class="cat" href="/c/' + c[0] + '"><img src="/images/categorieen/categorie-' + c[3] + '-gw.webp" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'/images/categorieen/categorie-' + c[3] + '.webp\'"><div><b>' + esc(c[1]) + '</b><small>' + esc(c[2]) + '</small></div></a>'; }).join('') + '</div></section>' +
      '<section><div class="kop"><h2>Kies een categorie</h2></div><div class="rond">' + C.map(function (c) { return '<a href="/c/' + c.slug + '"><img src="' + esc(rond(c)) + '" alt="" loading="lazy" width="84" height="84">' + esc(c.naam) + '</a>'; }).join('') + '</div></section>' +
      '<section><div class="kop"><h2>Gratis hulpjes</h2></div><div class="hulp">' +
        '<a href="/lootjes-trekken/"><img src="/images/sub/rond/h-lootjes-trekken.webp" alt="" loading="lazy"><div><b>Lootjes trekken</b><small>Online, via WhatsApp</small></div></a>' +
        '<a href="/kleurplaten/"><img src="/images/sub/rond/voor-kinderen.webp" alt="" loading="lazy"><div><b>Kleurplaten</b><small>Printen of online kleuren</small></div></a>' +
        '<a href="/woordzoeker/"><img src="/images/sub/rond/voor-opa-oma.webp" alt="" loading="lazy"><div><b>Woordzoeker</b><small>Gratis om te printen</small></div></a>' +
        '<a href="/nachtje-weg/"><img src="/images/sub/rond/gel-bedankt.webp" alt="" loading="lazy"><div><b>Nachtje weg</b><small>Bijzonder overnachten</small></div></a></div></section>' +
      '<section><div class="kop"><h2>Zo werkt LeukeKeuze</h2></div><div class="stap">' +
        '<div><i>1</i><b>Wij zoeken uit</b><p>We zetten leuke cadeaus van bekende winkels op één plek, met prijs en uitleg.</p></div>' +
        '<div><i>2</i><b>Jij kiest</b><p>Zoek op persoon, categorie of budget, of laat de Keuzehulp je helpen. Bewaar je favorieten met het hartje.</p></div>' +
        '<div><i>3</i><b>Je koopt bij de winkel</b><p>Met de knop ga je naar de winkel. Daar bestel en betaal je zoals je gewend bent.</p></div></div></section>' +
      '</div></div>';
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-lux-tab]'); if (!t) return;
    var i = +t.getAttribute('data-lux-tab'), box = t.closest('.lux'); if (!box) return;
    box.querySelector('[data-lux-grid]').innerHTML = lijst(i);
    box.querySelector('[data-lux-alles]').setAttribute('href', TABS[i][1]);
    var kn = box.querySelector('[data-lux-knop]'); if (kn) { kn.setAttribute('href', TABS[i][1]); kn.textContent = TABS[i][2] + ' →'; }
    box.querySelectorAll('[data-lux-tab]').forEach(function (b) { b.classList.toggle('aan', b === t); });
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: 'luxe/tab/' + TABS[i][0].toLowerCase().replace(/[^a-z0-9]+/g, '-'), title: 'Homepage: tab', event: true }); } catch (x) {}
  });
  function heroHtml() { return '<div class="hero"><div class="w"><div class="hero-in"><p class="label">Lachen gegarandeerd</p><h1>Grappige cadeaus<br><em>die écht verrassen</em></h1>' +
      '<p class="sub">Gekke gadgets, slimme vondsten en leuke acties. Zoek, kies en koop gewoon bij bekende winkels.</p>' +
      '<form class="zoek" action="/zoek" role="search"><input name="q" placeholder="Zoek iets leuks, bijv. lego" aria-label="Zoek een cadeau"><button aria-label="Zoek">' + ZOEK + '</button></form>' +
      '<div class="chips"><b>Populair:</b>' + seizoen().map(function (x) { return '<a class="chip" href="' + x[1] + '">' + esc(x[0]) + '</a>'; }).join('') + '</div></div></div></div>'; }
  window.LK_LUXE_HOME = { html: html, hero: function () { return '<div class="lux lux-kop">' + heroHtml() + '</div>'; } };
})();
