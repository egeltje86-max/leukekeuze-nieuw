/* LeukeKeuze ULTIEM – testversie (30-11-2026, opdracht Marius: 'maak de ultieme website van LeukeKeuze opnieuw als testversie').
   Eén pagina die meedenkt: kies voor wie en hoeveel, en de hele pagina past zich aan. Alles wat je ziet, kun je in één tik openen.
   Gegevens van de echte site: data.js (indeling, personen), topkeuze.js (met de hand gekozen toppen), producten-site.js,
   en daarna assets/data/voorwie.js (welke cadeaus op welke Voor wie-pagina staan).
   De winkelknop loopt via de productpagina van de echte site met ?naar=winkel: dezelfde partnerlink, dezelfde regels.
   Het lijstje (hartjes) is hetzelfde als op de echte site (lk-favorieten-v1). Niet in Google (noindex, robots.txt). */
(function () {
  'use strict';
  var W = window, D = document;
  var APP = D.getElementById('app');
  var NU = new Date();

  /* ---------- hulpjes ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function euro(n) { var s = Number(n).toFixed(2).split('.'); return '€ ' + s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + s[1]; }
  function aantal(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’'`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function uniek(l) { var g = {}; return l.filter(function (x) { if (!x || g[x.id]) return false; g[x.id] = 1; return true; }); }
  function bevat(l, x) { return (l || []).indexOf(x) !== -1; }
  var IC = {
    zoek: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    hart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
    huis: '<path d="M4 11 12 4l8 7"/><path d="M6 10v10h12V10"/>',
    raster: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    pijl: '<path d="M5 12h14M13 6l6 6-6 6"/>', terug: '<path d="M19 12H5M11 6l-6 6 6 6"/>', rechts: '<path d="m9 6 6 6-6 6"/>',
    kruis: '<path d="M6 6l12 12M18 6 6 18"/>', neer: '<path d="m6 9 6 6 6-6"/>',
    uit: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    ruil: '<path d="M4 9a8 8 0 0 1 14-3l2 2M20 4v4h-4M20 15a8 8 0 0 1-14 3l-2-2M4 20v-4h4"/>',
    dobbel: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.3" fill="currentColor"/><circle cx="15" cy="15" r="1.3" fill="currentColor"/><circle cx="15" cy="9" r="1.3" fill="currentColor"/><circle cx="9" cy="15" r="1.3" fill="currentColor"/>',
    lot: '<path d="M4 8h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4Z"/><path d="M10 8v10"/>',
    pen: '<path d="M4 20l4-1 11-11-3-3L5 16Z"/><path d="M14 6l3 3"/>',
    kleur: '<path d="M12 4a8 8 0 1 0 0 16c1.2 0 1.6-1 1-2-.7-1.2.2-2.5 1.6-2.5H17a3 3 0 0 0 3-3C20 7.5 16.4 4 12 4Z"/><circle cx="8" cy="11" r="1.2" fill="currentColor"/><circle cx="11" cy="7.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor"/>',
    puzzel: '<path d="M4 4h6v2a2 2 0 1 0 4 0V4h6v6h-2a2 2 0 1 0 0 4h2v6h-6v-2a2 2 0 1 0-4 0v2H4v-6h2a2 2 0 1 0 0-4H4Z"/>',
    ster: '<path d="m12 4 2.4 5 5.6.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.6-.8Z"/>',
    kaart: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="m3 8 9 6 9-6"/>',
    cadeau: '<rect x="4" y="10" width="16" height="10" rx="1.5"/><path d="M3 7h18v3H3zM12 7v13M12 7C10 3 6 4 7.5 6.5 8.5 8 12 7 12 7Zm0 0c2-4 6-3 4.5-.5C15.5 8 12 7 12 7Z"/>',
    vink: '<path d="m5 12 4.5 4.5L19 7"/>', klok: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>', winkel: '<path d="M4 9h16l-1 11H5Z"/><path d="M8 9V7a4 4 0 0 1 8 0v2"/>',
    deel: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || '') + '</svg>'; }

  /* ---------- gegevens ---------- */
  var ALLES = [], LIJST = [], PER = {}, TOP = {}, VOORWIE = null, NAAM_G = {}, NAAM_V = {}, BEELD_G = {}, BEELD_V = {};
  var AFD = ['speelgoed', 'spellen-puzzels', 'elektronica', 'mode-sieraden', 'beauty-verzorging', 'wonen', 'koken-tafelen', 'eten-drinken', 'hobby', 'sport-outdoor', 'tuin-klussen', 'boeken-media', 'dieren', 'belevenissen', 'christelijk'];
  var AFD_NAAM = {}, AFD_TOP = {};
  var PERS = [
    { slug: 'haar', naam: 'Haar', titel: 'voor haar', img: 'voor-haar', labels: ['haar'] },
    { slug: 'hem', naam: 'Hem', titel: 'voor hem', img: 'voor-hem', labels: ['hem'] },
    { slug: 'kinderen', naam: 'Kind', titel: 'voor kinderen', img: 'voor-kinderen', labels: ['kind', 'kinderen'] },
    { slug: 'tieners', naam: 'Tiener', titel: 'voor tieners', img: 'voor-tieners', labels: ['tiener'] },
    { slug: 'opa-oma', naam: 'Opa & oma', titel: 'voor opa en oma', img: 'voor-opa-oma', labels: ['opa-oma'] },
    { slug: 'collega', naam: 'Collega', titel: 'voor een collega', img: 'voor-collega', labels: ['collega'] },
    { slug: 'baby', naam: 'Baby', titel: 'voor een baby', img: 'voor-baby', labels: ['baby'] },
    { slug: 'iedereen', naam: 'Iedereen', titel: '', img: 'voor-iedereen', labels: [] }
  ];
  var PERS_BY = {}; PERS.forEach(function (x) { PERS_BY[x.slug] = x; });
  /* volgorde van de onderwerpen: zoals op de echte Voor wie-pagina's (verkoop en kliks eerst) */
  var PERS_VOLG = {
    hem: ['gadgets-gaming', 'pantoffels-kleding', 'darts-sport', 'lego-spellen', 'bbq-lekkers', 'zakmessen-gereedschap', 'parfum-verzorging', 'wonen-keuken', 'boeken-muziek', 'horloges-sieraden', 'belevenissen', 'portemonnees-tassen'],
    haar: ['pantoffels-sjaals-kleding', 'wonen-sfeer', 'parfum-verzorging', 'met-naam', 'champagne-wijn-lekkers', 'puzzels-spellen', 'sieraden', 'keuken-koffie-thee', 'boeken-agendas', 'bloemen-planten', 'gadgets-audio', 'haken-breien-creatief', 'belevenissen'],
    kinderen: ['bouwen', 'figuren', 'spellen', 'buiten', 'knutselen', 'boeken', 'gaming', 'kinderkamer', 'sinterklaas']
  };
  var PERS_SUBNAAM = {};
  var BEDRAG = [{ v: 0, t: 'Alles' }, { v: 10, t: 'Tot € 10' }, { v: 15, t: 'Tot € 15' }, { v: 25, t: 'Tot € 25' }, { v: 50, t: 'Tot € 50' }, { v: -50, t: '€ 50 en meer' }];
  var RUIL = { 'Ditverzinjeniet': '365 dagen retour', 'Cadeau.nl': '365 dagen retour', 'Dille & Kamille': '100 dagen retour', 'CoolGift': '90 dagen ruilen of retour', 'HEMA': '30 dagen gratis retour', 'Coolblue': 'Gratis ruilen', 'LEGO': 'Gratis retour', 'Parfumania': '30 dagen retour', 'Bax Music': '30 dagen niet goed, geld terug' };
  var EIGEN_NAAM = /met (je |eigen )?(naam|foto|tekst)|gegraveerd|graveren|gepersonaliseerd|personaliseer|eigen foto|initiaal|naamketting|naambord/i;
  var GROF = /f[u*]ck|\bkut\b|lekker pik|pleur op|sexy as hell|ben je dronken|piemel|borstmok|\bbitch(es)?\b|middelvinger|shit happens|bullshit|\bjoint\b|drankspel|18\+/i;
  var FANS = ['pokemon-verzamelkaarten', 'hello-kitty', 'kpop-demon-hunters', 'one-piece-anime'];

  var THEMA = {
    sint: { naam: 'Sinterklaas', kop: 'Sinterklaascadeaus', top: ['/c/cadeaus/sinterklaas', '/collectie/schoencadeautjes'], f: function (p) { return bevat(p.ookIn, 'cadeaus/sinterklaas') || bevat(p.ookIn, 'cadeaus/sint-onder-15'); } },
    kerst: { naam: 'Kerst', kop: 'Kerstcadeaus', top: ['/c/cadeaus/kerst'], f: function (p) { return bevat(p.ookIn, 'cadeaus/kerst'); } },
    toppers: { naam: 'Toppers van nu', kop: 'Toppers van nu', sub: 'Waar iedereen nu naar zoekt', top: ['/collectie/toppers-van-nu'], f: function (p) { return TOPSET['/collectie/toppers-van-nu'][p.id]; } },
    grappig: { naam: 'Om te lachen', kop: 'Om te lachen', sub: 'Hier moet iedereen om grinniken', top: ['/collectie/grappige-cadeaus'], f: function (p) { return bevat(p.ookIn, 'cadeaus/grappig') || bevat(p.tags, 'grappig'); } },
    origineel: { naam: 'Origineel', kop: 'Origineel en verrassend', sub: 'Dingen die je niet in elke winkel ziet', top: ['/collectie/originele-cadeaus'], f: function (p) { return bevat(p.soort, 'origineel') || bevat(p.tags, 'origineel'); } },
    licht: { naam: 'Lampjes & sfeer', kop: 'Lampjes en sfeer', sub: 'Voor de donkere dagen', top: ['/c/wonen/verlichting'], f: function (p) { return p.afd === 'wonen' && p.groep === 'verlichting'; } },
    knus: { naam: 'Knus & warm', kop: 'Knus en warm', sub: 'Sloffen, plaids en warme dingen', top: ['/c/mode-sieraden/schoenen-sloffen/pantoffels-sloffen'], f: function (p) { return bevat(p.tags, 'warm') || p.vak === 'pantoffels-sloffen' || (p.afd === 'wonen' && p.groep === 'woontextiel'); } },
    lekker: { naam: 'Iets lekkers', kop: 'Iets lekkers', sub: 'Chocolade, snoep en pakketten', top: ['/c/eten-drinken/chocolade-snoep', '/c/eten-drinken/cadeaupakketten'], f: function (p) { return p.afd === 'eten-drinken' && !p.drank && p.groep !== 'drankaccessoires'; } },
    fans: { naam: 'Voor fans', kop: 'Voor fans', sub: 'Pokémon, Hello Kitty, KPop en anime', top: ['/c/spellen-puzzels/pokemon-verzamelkaarten', '/c/speelgoed/hello-kitty', '/c/speelgoed/kpop-demon-hunters', '/c/speelgoed/one-piece-anime'], f: function (p) { return bevat(FANS, p.groep); } },
    naam: { naam: 'Met naam of foto', kop: 'Met naam of foto', sub: 'Persoonlijk maak je het zelf', top: ['/collectie/persoonlijke-cadeaus'], f: function (p) { return bevat(p.ookIn, 'cadeaus/met-naam') || bevat(p.soort, 'persoonlijk'); } },
    luxe: { naam: 'Iets luxers', kop: 'Iets luxers', sub: 'Als het wat meer mag kosten', top: ['/c/beauty-verzorging', '/collectie/toppers-van-nu'], f: function (p) { return bevat(p.soort, 'luxe') && p.prijs >= 40; } }
  };
  var TOPSET = {};

  function seizoen() {
    var j = NU.getFullYear(), m = NU.getMonth(), d = NU.getDate();
    var sint = new Date(j, 11, 5), kerst = new Date(j, 11, 25);
    var vandaag = new Date(j, m, d);
    var dSint = Math.round((sint - vandaag) / 864e5), dKerst = Math.round((kerst - vandaag) / 864e5);
    return { sint: dSint >= 0 && dSint <= 50 ? dSint : null, kerst: dKerst >= 0 && dKerst <= 55 ? dKerst : null, nu: dSint >= 0 && dSint <= 50 ? 'sint' : (dKerst >= -1 && dKerst <= 40 ? 'kerst' : '') };
  }
  var SZ = seizoen();

  function klaarGegevens() {
    ALLES = (W.LK_PRODUCTEN || []).filter(function (p) { return p.status === 'goedgekeurd' && p.beeld; });
    ALLES.forEach(function (p) { PER[p.id] = p; });
    LIJST = ALLES.filter(function (p) { return !p.stil; });
    var tv = W.LK_TOPVAST || {}, tk = W.LK_TOPKEUZE || {};
    Object.keys(tv).concat(Object.keys(tk)).forEach(function (k) { if (!TOP[k]) TOP[k] = uniekIds((tv[k] || []).concat(tk[k] || [])); });
    Object.keys(THEMA).forEach(function (t) { THEMA[t].top.forEach(function (k) { if (!TOPSET[k]) { TOPSET[k] = {}; (TOP[k] || []).forEach(function (id) { TOPSET[k][id] = 1; }); } }); });
    (W.LK_CATEGORIEEN || []).forEach(function (c) {
      if (bevat(AFD, c.slug) && !AFD_NAAM[c.slug]) AFD_NAAM[c.slug] = c.naam;
      (c.subs || []).forEach(function (s) {
        var k = c.slug + '/' + s.slug; NAAM_G[k] = NAAM_G[k] || s.naam; if (s.beeld && !BEELD_G[k]) BEELD_G[k] = s.beeld;
        (s.vakjes || []).forEach(function (v) { var kv = k + '/' + v.slug; NAAM_V[kv] = NAAM_V[kv] || v.naam; if (v.beeld && !BEELD_V[kv]) BEELD_V[kv] = v.beeld; });
      });
    });
    (W.LK_PERSONEN || []).forEach(function (x) { (x.subs || []).forEach(function (s) { PERS_SUBNAAM[x.slug + '/' + s.slug] = s.naam; }); });
    AFD.forEach(function (a) { AFD_TOP[a] = '/c/' + a; });
  }
  function uniekIds(l) { var g = {}; return l.filter(function (id) { if (g[id]) return false; g[id] = 1; return true; }); }
  function mooi(slug) { var s = String(slug || '').replace(/-/g, ' '); return s.charAt(0).toUpperCase() + s.slice(1); }
  function naamG(a, g) { return NAAM_G[a + '/' + g] || mooi(g); }
  function naamV(a, g, v) { return NAAM_V[a + '/' + g + '/' + v] || mooi(v); }

  /* ---------- regels (zelfde als de echte site) ---------- */
  function isGrof(p) { return GROF.test(p.titel || ''); }
  function drankMag(st) { return (st.afd === 'eten-drinken' && /wijn|bier|drank|alcoholvrij|bubbels/.test(st.groep || '')) || (st.q && /wijn|whisk|bier|gin\b|rum\b|champagne|prosecco|port\b|cognac|likeur|drank|bubbels/.test(norm(st.q))); }
  function inWie(p, slug) {
    if (!slug || slug === 'iedereen') return true;
    if (VOORWIE && VOORWIE[slug]) return !!VOORWIE[slug][p.id];
    var x = PERS_BY[slug]; return x ? (p.voor || []).some(function (v) { return bevat(x.labels, v); }) : true;
  }
  function bedragTekst(v) { return v > 0 ? 'tot € ' + v : v < 0 ? 'vanaf € ' + (-v) : ''; }
  function binnenBedrag(p, max) { if (!max) return true; if (max < 0) return p.prijs >= -max; return p.prijs <= max; }

  /* score: met de hand gekozen toppen eerst (in hun volgorde), dan wat goed loopt */
  function orden(l, keys) {
    var rang = {}, n = 0;
    (keys || []).forEach(function (k) { (TOP[k] || []).forEach(function (id) { if (!(id in rang)) rang[id] = n++; }); });
    return l.map(function (p) {
      var s = (p.id in rang) ? 1e6 - rang[p.id] * 10 : (p.rang || 0.3) * 1000 + (p.favoriet ? 250 : 0) + (p.populair ? 250 : 0) + (p.kort ? 40 : 0) + (p.zk ? 60 : 0) + (p.laag30 ? 80 : 0) - (p.shop === 'bol' ? 25 : 0);
      return [p, s];
    }).sort(function (a, b) { return b[1] - a[1]; }).map(function (x) { return x[0]; });
  }
  /* afwisseling: nooit twee uit hetzelfde vakje of van hetzelfde merk naast elkaar bij de eerste */
  function wissel(l, n) {
    n = Math.min(n || 24, l.length); var uit = [], rest = l.slice(), vorig = [];
    while (uit.length < n && rest.length) {
      var i = 0;
      for (var j = 0; j < Math.min(rest.length, 12); j++) {
        var p = rest[j], k = p.groep + '/' + p.vak, m = p.merk || '';
        if (vorig.indexOf(k) === -1 && (!m || vorig.indexOf('m:' + m) === -1)) { i = j; break; }
      }
      var q = rest.splice(i, 1)[0]; uit.push(q);
      vorig.push(q.groep + '/' + q.vak); if (q.merk) vorig.push('m:' + q.merk); while (vorig.length > 4) vorig.shift();
    }
    return uit.concat(rest);
  }

  function topKeys(st) {
    var k = [];
    if (st.thema && THEMA[st.thema]) k = k.concat(THEMA[st.thema].top);
    if (st.afd) { if (st.vak) k.push('/c/' + st.afd + '/' + st.groep + '/' + st.vak); if (st.groep) k.push('/c/' + st.afd + '/' + st.groep); k.push('/c/' + st.afd); }
    if (st.wie && st.wie !== 'iedereen') k.push('/voor/' + st.wie);
    if (!k.length) k = ['/collectie/toppers-van-nu', '/collectie/grappige-cadeaus', '/collectie/originele-cadeaus'];
    return k;
  }

  /* de kern: welke cadeaus horen bij deze keuze */
  function kies(st, opties) {
    opties = opties || {};
    var l = st.q ? zoek(st.q) : LIJST;
    var mag = drankMag(st), kindwie = /kinderen|tieners|baby|opa-oma|collega/.test(st.wie || '');
    l = l.filter(function (p) {
      if (!opties.zonderWie && !inWie(p, st.wie)) return false;
      if (st.thema && THEMA[st.thema] && !THEMA[st.thema].f(p)) return false;
      if (!opties.zonderAfd && st.afd && p.afd !== st.afd) return false;
      if (!opties.zonderAfd && st.groep && p.groep !== st.groep) return false;
      if (!opties.zonderAfd && st.vak && p.vak !== st.vak) return false;
      if (!opties.zonderBedrag && !binnenBedrag(p, st.max)) return false;
      if (p.drank && !mag) return false;
      if (isGrof(p) && (kindwie || !st.q && !st.afd && st.thema !== 'grappig')) return false;
      return true;
    });
    if (st.q && !opties.ordenen) return l;
    if (st.sort === 'laag') return l.slice().sort(function (a, b) { return a.prijs - b.prijs; });
    if (st.sort === 'hoog') return l.slice().sort(function (a, b) { return b.prijs - a.prijs; });
    if (st.sort === 'nieuw') return l.slice().sort(function (a, b) { return (b.sinds || '').localeCompare(a.sinds || ''); });
    return wissel(orden(l, topKeys(st)), 24);
  }

  /* ---------- zoeken (in de telefoon, meteen bij elke letter) ---------- */
  var ZI = null;
  var SYN = { kado: 'cadeau', kadootje: 'cadeau', sjokolade: 'chocolade', choco: 'chocolade', pusel: 'puzzel', puzel: 'puzzel', lampje: 'lamp', lampjes: 'lamp', lichtjes: 'licht', knuffeltje: 'knuffel', slof: 'slof', sloffen: 'slof', pantoffel: 'pantoffel', pokemon: 'pokemon', lego: 'lego', mok: 'mok', mokken: 'mok', beker: 'beker', parfum: 'parfum', geurkaars: 'kaars', kaarsen: 'kaars', boek: 'boek', boeken: 'boek', spel: 'spel', spellen: 'spel', spelletje: 'spel', game: 'game', games: 'game', gamer: 'gaming', darts: 'dart', dartbord: 'dart', horloge: 'horloge', horloges: 'horloge', ketting: 'ketting', armband: 'armband', oorbellen: 'oorbel', plaid: 'plaid', deken: 'deken', sokken: 'sok', whisky: 'whisk', whiskey: 'whisk' };
  function stam(w) { if (SYN[w]) return SYN[w]; if (w.length > 5) return w.replace(/(tjes|jes|tje|je|en|s)$/, ''); return w; }
  function bouwIndex() {
    if (ZI) return; ZI = [];
    ALLES.forEach(function (p) {
      var t = norm(p.titel);
      ZI.push([p, t, ' ' + norm([p.merk, p.shop, AFD_NAAM[p.afd], naamG(p.afd, p.groep), naamV(p.afd, p.groep, p.vak), (p.tags || []).join(' ')].join(' ')) + ' ']);
    });
  }
  function zoek(q) {
    bouwIndex();
    var w = norm(q).split(' ').filter(function (x) { return x.length > 1 && !/^(een|de|het|voor|van|met|en|cadeau|cadeaus|kado|kados|leuke|leuk|idee|ideeen|tot|onder|euro)$/.test(x); });
    if (!w.length) return [];
    var st = w.map(stam), uit = [];
    ZI.forEach(function (r) {
      var s = 0;
      for (var i = 0; i < st.length; i++) {
        var a = st[i], in1 = r[1].indexOf(a);
        if (in1 === 0) s += 40; else if (in1 > 0) s += (r[1].charAt(in1 - 1) === ' ' ? 26 : 14);
        else if (r[2].indexOf(a) !== -1) s += (r[2].indexOf(' ' + a) !== -1 ? 9 : 4);
        else return;
      }
      var p = r[0]; s += (p.rang || 0.3) * 12 + (p.stil ? -10 : 0) + (p.favoriet ? 6 : 0);
      uit.push([p, s]);
    });
    return uit.sort(function (a, b) { return b[1] - a[1]; }).map(function (x) { return x[0]; });
  }
  function zoekSoorten(q) {
    var w = norm(q).split(' ').filter(function (x) { return x.length > 2; }).map(stam); if (!w.length) return [];
    var uit = [], gezien = {};
    LIJST.forEach(function (p) {
      [[p.afd, p.groep, ''], [p.afd, p.groep, p.vak]].forEach(function (x) {
        var k = x.join('/'); if (gezien[k] !== undefined) { if (gezien[k] >= 0) uit[gezien[k]].n++; return; }
        var naam = x[2] ? naamV(x[0], x[1], x[2]) : naamG(x[0], x[1]), nn = norm(naam);
        if (w.every(function (a) { return nn.indexOf(a) !== -1; })) { gezien[k] = uit.length; uit.push({ afd: x[0], groep: x[1], vak: x[2], naam: naam, n: 1 }); } else gezien[k] = -1;
      });
    });
    var top = uit.filter(function (x) { return x.n >= 3; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 8), tel = {};
    top.forEach(function (x) { tel[x.naam] = (tel[x.naam] || 0) + 1; });
    // twee soorten met dezelfde naam (bijv. Kerst bij Cadeaus en bij Christelijk): zeg waar ze bij horen
    top.forEach(function (x) { if (tel[x.naam] > 1) x.naam += ' · ' + (x.vak ? naamG(x.afd, x.groep) : (AFD_NAAM[x.afd] || x.afd)); });
    return top;
  }

  /* ---------- het lijstje: zelfde bewaarplek als de echte site ---------- */
  var K_FAV = 'lk-favorieten-v1';
  function favs() { try { var v = JSON.parse(localStorage.getItem(K_FAV)); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function isFav(id) { return favs().indexOf(id) !== -1; }
  function wisselFav(id) { var f = favs(), i = f.indexOf(id); if (i === -1) f.push(id); else f.splice(i, 1); try { localStorage.setItem(K_FAV, JSON.stringify(f)); } catch (e) {} telLijstje(); return i === -1; }
  function telLijstje() { var n = favs().filter(function (id) { return PER[id]; }).length; D.querySelectorAll('[data-teller]').forEach(function (t) { t.textContent = n; t.hidden = !n; }); }

  /* ---------- links ---------- */
  function pagina(p) { return '/p/' + encodeURIComponent(p.id) + '/'; }
  function geenKnop(p) { return /elektrische-steps|elektrische-fietsen|op-brandstof/.test((p.vak || '') + ' ' + (p.sub || '')); }
  function winkel(p) { return pagina(p) + (geenKnop(p) ? '' : '?naar=winkel'); }
  function beeld(p, klein) { return '/' + p.beeld + (klein ? '-klein' : '') + '.webp'; }
  function ruil(p) { var t = RUIL[p.shop]; if (!t || EIGEN_NAAM.test(p.titel || '') || p.afd === 'eten-drinken' || p.drank) return ''; return '<span class="k-ruil">' + ic('ruil') + esc(t) + '</span>'; }
  function label(p) {
    if (p.laag30 && p.laag30 > p.prijs) return '<span class="k-label rood">Echt lager −' + Math.round((1 - p.prijs / p.laag30) * 100) + '%</span>';
    if (TOPSET['/collectie/toppers-van-nu'] && TOPSET['/collectie/toppers-van-nu'][p.id]) return '<span class="k-label goud">Topper</span>';
    if (p.sinds && (NU - new Date(p.sinds)) / 864e5 <= 7) return '<span class="k-label">Nieuw</span>';
    return '';
  }
  function oudePrijs(p) { var o = p.laag30 || p.oudePrijs; return o && o > p.prijs * 1.04 ? '<s>' + euro(o) + '</s>' : ''; }

  function kaart(p) {
    var f = isFav(p.id);
    return '<article class="kaart">' + label(p) +
      '<button class="k-hart" type="button" data-hart="' + esc(p.id) + '" aria-pressed="' + f + '" aria-label="' + (f ? 'Van je lijstje halen' : 'Op je lijstje zetten') + '">' + ic('hart') + '</button>' +
      '<a class="k-foto" href="' + pagina(p) + '" data-open="' + esc(p.id) + '" aria-label="' + esc(p.titel) + '"><img src="' + beeld(p, true) + '" alt="" width="400" height="400" loading="lazy" decoding="async"></a>' +
      '<div class="k-tekst"><a class="k-naam" href="' + pagina(p) + '" data-open="' + esc(p.id) + '">' + esc(p.titel) + '</a>' +
      '<div class="k-prijs"><b>' + euro(p.prijs) + '</b>' + oudePrijs(p) + '</div>' +
      '<div class="k-shop">bij ' + esc(p.shop) + '</div>' + ruil(p) + '<span class="k-ruimte"></span>' +
      (geenKnop(p) ? '<a class="k-koop info" href="' + pagina(p) + '" data-open="' + esc(p.id) + '">Lees eerst dit ' + ic('rechts') + '</a>'
        : '<a class="k-koop" href="' + winkel(p) + '" target="_blank" rel="sponsored nofollow noopener" data-koop="' + esc(p.id) + '">Naar de winkel ' + ic('uit') + '</a>') +
      '</div></article>';
  }
  function raster(l, extra) { return '<div class="raster' + (extra || '') + '">' + l.map(kaart).join('') + '</div>'; }

  /* ---------- toestand en adres ---------- */
  var KEUZE = { wie: '', max: 0 };
  try { var bew = JSON.parse(sessionStorage.getItem('lkultiem-keuze') || 'null'); if (bew) KEUZE = bew; } catch (e) {}
  function bewaarKeuze() { try { sessionStorage.setItem('lkultiem-keuze', JSON.stringify(KEUZE)); } catch (e) {} }
  function lees() {
    var h = location.hash.replace(/^#\/?/, ''), d = h.split('?'), pad = d[0] || '', q = {};
    (d[1] || '').split('&').forEach(function (x) { if (!x) return; var kv = x.split('='); q[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' ')); });
    return { pad: pad, wie: q.wie || '', max: q.max ? Number(q.max) : 0, afd: q.afd || '', groep: q.groep || '', vak: q.vak || '', thema: q.thema || '', q: q.q || '', sort: q.sort || '' };
  }
  function adres(st, wijzig) {
    var s = Object.assign({}, st, wijzig || {}), d = [];
    ['wie', 'max', 'thema', 'afd', 'groep', 'vak', 'q', 'sort'].forEach(function (k) { if (s[k]) d.push(k + '=' + encodeURIComponent(s[k])); });
    return '#/cadeaus' + (d.length ? '?' + d.join('&') : '');
  }
  function titelVan(st) {
    var x = PERS_BY[st.wie], t;
    if (st.q) t = 'Zoeken: “' + st.q + '”';
    else if (st.vak) t = naamV(st.afd, st.groep, st.vak);
    else if (st.groep) t = naamG(st.afd, st.groep);
    else if (st.afd) t = AFD_NAAM[st.afd] || mooi(st.afd);
    else if (st.thema && THEMA[st.thema]) t = THEMA[st.thema].kop;
    else t = 'Cadeaus';
    if (x && x.titel && !st.q) t += ' ' + x.titel;
    if (st.max > 0) t += ' tot € ' + st.max; else if (st.max < 0) t += ' vanaf € ' + (-st.max);
    return t;
  }

  /* ---------- HOME ---------- */
  function wieKnoppen(geselecteerd, attr) {
    return '<ul class="wie" role="list">' + PERS.map(function (x) {
      var aan = !!geselecteerd && x.slug === geselecteerd;
      return '<li><button type="button" ' + attr + '="' + x.slug + '" aria-pressed="' + aan + '"><span class="rond"><img src="/images/sub/rond/' + x.img + '-klein.webp" alt="" width="160" height="160"></span>' + esc(x.naam) + '</button></li>';
    }).join('') + '</ul>';
  }
  function bedragPillen(max, attr) {
    return '<div class="pillen" role="group" aria-label="Bedrag">' + BEDRAG.map(function (b) { return '<button class="pil" type="button" ' + attr + '="' + b.v + '" aria-pressed="' + (Number(max || 0) === b.v) + '">' + esc(b.t) + '</button>'; }).join('') + '</div>';
  }
  function blok(titel, sub, lijst, meerHref, meerTekst, donker) {
    if (lijst.length < 4) return '';
    return '<section class="sectie"><div class="sectie-kop"><div><h2>' + esc(titel) + '</h2>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' +
      (meerHref ? '<a class="alle" href="' + meerHref + '">' + esc(meerTekst || 'Alle') + ' ' + ic('rechts') + '</a>' : '') + '</div>' + raster(lijst.slice(0, 4)) + '</section>';
  }
  function catRondjes(st) {
    return '<ul class="cats" role="list">' + AFD.map(function (a) {
      var n = kies(Object.assign({}, st, { afd: a, groep: '', vak: '', thema: '' })).length;
      if (!n) return '';
      return '<li><a href="' + adres({ wie: st.wie, max: st.max }, { afd: a }) + '"><span class="rond"><img src="/images/categorieen/rond/cat-' + a + '.webp" alt="" width="240" height="240" loading="lazy"></span>' + esc(AFD_NAAM[a] || mooi(a)) + '<small>' + aantal(n) + '</small></a></li>';
    }).join('') + '</ul>';
  }
  function aftellers() {
    var d = [];
    if (SZ.sint !== null) d.push('<a class="sint" href="' + adres({}, { thema: 'sint' }) + '">' + (SZ.sint === 0 ? '<b>Vanavond</b> pakjesavond' : '<b>' + SZ.sint + ' ' + (SZ.sint === 1 ? 'nachtje' : 'nachtjes') + '</b> tot pakjesavond') + '</a>');
    if (SZ.kerst !== null) d.push('<a class="kerst" href="' + adres({}, { thema: 'kerst' }) + '"><b>' + SZ.kerst + ' dagen</b> tot kerst</a>');
    return d.length ? '<div class="aftel">' + d.join('') + '</div>' : '';
  }
  function seizoenBlok(st) {
    var t = SZ.nu; if (!t) return '';
    var l = kies(Object.assign({}, st, { thema: t, afd: '', groep: '', vak: '' }));
    if (l.length < 4) return '';
    var sint = t === 'sint', x = PERS_BY[st.wie], voor = x && x.titel ? ' ' + x.titel : '';
    var hulp = sint ? [
      ['/lootjes-trekken/', 'lot', 'Lootjes trekken', 'Gratis, via WhatsApp'],
      ['/sint-rijmmachine/', 'pen', 'Sint-gedicht', 'Rijmmachine'],
      ['/dobbelspel/', 'dobbel', 'Dobbelspel', 'Voor pakjesavond'],
      ['/kleurplaten/sinterklaas/', 'kleur', 'Kleurplaten', 'Gratis printen']
    ] : [
      ['/lootjes-trekken/', 'lot', 'Secret Santa', 'Lootjes trekken'],
      ['/kerstwensen/', 'kaart', 'Kerstwensen', '146 teksten'],
      ['/kleurplaten/kerst/', 'kleur', 'Kleurplaten', 'Gratis printen'],
      ['/woordzoeker/', 'puzzel', 'Woordzoeker', 'Om te printen']
    ];
    return '<section class="sectie seizoen' + (sint ? '' : ' kerst') + '"><div class="sectie-kop"><div><h2>' + (sint ? 'Sinterklaas' + voor : 'Kerst' + voor) + '</h2><p>' +
      (sint ? (SZ.sint === 0 ? 'Vanavond is het pakjesavond' : 'Nog ' + SZ.sint + ' ' + (SZ.sint === 1 ? 'nachtje' : 'nachtjes') + ' slapen') : 'Nog ' + SZ.kerst + ' dagen tot kerst') + '</p></div>' +
      '<a class="alle" href="' + adres({ wie: st.wie, max: st.max }, { thema: t }) + '">Alle ' + aantal(l.length) + ' ' + ic('rechts') + '</a></div>' + raster(l.slice(0, 4)) +
      '<div class="hulp">' + hulp.map(function (h) { return '<a href="' + h[0] + '">' + ic(h[1]) + '<span>' + h[2] + '<small>' + h[3] + '</small></span></a>'; }).join('') + '</div></section>';
  }
  function home() {
    var st = { wie: KEUZE.wie, max: KEUZE.max }, x = PERS_BY[st.wie];
    var tot = kies(st).length, voor = x && x.titel ? x.titel : '';
    var h = '<div class="binnen">' + aftellers() +
      '<section class="vraag" aria-labelledby="vraag-kop"><h1 id="vraag-kop">Voor wie zoek je een cadeau?</h1>' +
      '<p class="onder">Kies iemand en een bedrag: de hele pagina past zich meteen aan. Alleen cadeaus, geen gewone winkelspullen.</p>' +
      wieKnoppen(st.wie || '', 'data-kies-wie') +
      '<div class="bedrag-kop">Hoeveel mag het kosten?</div>' + bedragPillen(st.max, 'data-kies-max') +
      '<div class="vraag-knoppen"><a class="knop navy" href="' + adres(st, st.wie || st.max ? {} : { thema: 'toppers' }) + '"><span>' + (st.wie || st.max ? 'Toon alle ' + aantal(tot) + ' cadeaus' + (voor ? ' ' + esc(voor) : '') : 'Bekijk de toppers van nu') + '</span>' + ic('pijl') + '</a>' +
      '<button class="knop licht" type="button" data-verras>' + ic('dobbel') + 'Verras me</button></div></section>';
    h += '<section class="sectie" id="categorieen"><div class="sectie-kop"><div><h2>Kies een categorie</h2><p>' + (voor || st.max ? 'Het getal is wat er past' + (voor ? ' ' + esc(voor) : '') + (st.max ? ' ' + bedragTekst(st.max) : '') : 'Alles op één plek, in één tik') + '</p></div></div>' + catRondjes(st) + '</section>';
    /* toppers voor deze keuze */
    var topL = st.wie ? kies(st) : kies(Object.assign({}, st, { thema: 'toppers' }));
    h += '<section class="sectie"><div class="sectie-kop"><div><h2>' + (st.wie ? 'Onze favorieten ' + esc(voor) : 'Onze favorieten') + '</h2><p>' + (st.max ? esc(BEDRAG.filter(function (b) { return b.v === Number(st.max); })[0].t) + ' · ' : '') + 'Uit onze eigen toplijst, de mooiste eerst</p></div>' +
      '<a class="alle" href="' + adres(st, st.wie ? {} : { thema: 'toppers' }) + '">Alle ' + ic('rechts') + '</a></div>' + raster(topL.slice(0, 8)) + '</section>';
    h += seizoenBlok(st);
    /* blokken van vier, zoals de kraampjes */
    var gehad = {}; topL.slice(0, 8).forEach(function (p) { gehad[p.id] = 1; });
    function vers(l) { var u = l.filter(function (p) { return !gehad[p.id]; }); u.slice(0, 4).forEach(function (p) { gehad[p.id] = 1; }); return u; }
    if (st.wie && st.wie !== 'iedereen' && VOORWIE) {
      var subs = (VOORWIE['_subs_' + st.wie] || []), volg = PERS_VOLG[st.wie];
      if (volg) subs = subs.slice().sort(function (a, b) { var ia = volg.indexOf(a.slug), ib = volg.indexOf(b.slug); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
      subs.slice(0, 8).forEach(function (s) {
        var set = s.set, l = kies(st).filter(function (p) { return set[p.id]; });
        var naam = PERS_SUBNAAM[st.wie + '/' + s.slug] || mooi(s.slug);
        h += blok(naam, aantal(l.length) + ' cadeaus', vers(l), '#/onderwerp?wie=' + st.wie + '&sub=' + s.slug + (st.max ? '&max=' + st.max : ''), 'Alle ' + aantal(l.length));
      });
    } else {
      ['grappig', 'licht', 'knus', 'origineel', 'fans', 'lekker', 'naam'].forEach(function (t) {
        var T = THEMA[t], l = kies(Object.assign({}, st, { thema: t }));
        h += blok(T.kop, T.sub, vers(l), adres({ wie: st.wie, max: st.max }, { thema: t }), 'Alle ' + aantal(l.length));
      });
    }
    h += hulpjesEnGidsen() + vertrouwen() + voet() + '</div>';
    return h;
  }
  function hulpjesEnGidsen() {
    var hulp = [
      ['/lootjes-trekken/', 'lot', 'Lootjes trekken', 'Gratis, via WhatsApp'],
      ['/sint-rijmmachine/', 'pen', 'Sint-rijmmachine', 'Gedicht in 1 minuut'],
      ['/vonk/', 'ster', 'Kieshulp VONK', '3 vragen, 6 ideeën'],
      ['/kleurplaten/', 'kleur', 'Kleurplaten', 'Gratis printen'],
      ['/woordzoeker/', 'puzzel', 'Woordzoeker', 'Spelen of printen'],
      ['/kerstwensen/', 'kaart', 'Kerstwensen', 'Om te kopiëren']
    ];
    var gidsen = [
      ['sinterklaascadeau-ideeen', 'Sinterklaascadeau ideeën', 'dvzn-995816'], ['kerstcadeau-ideeen', 'Kerstcadeau ideeën', 'cg-magnetron-sloffen'],
      ['cadeau-voor-vrouw', 'Cadeau voor een vrouw', 'hema-efaa95f521'], ['cadeau-voor-man', 'Cadeau voor een man', 'dvzn-63fc8fc0bd'],
      ['cadeau-15-euro', 'Cadeau van 15 euro', 'cg-chocolade-game-controller'], ['secret-santa', 'Secret Santa', 'cg-7fbf7836d1']
    ];
    return '<section class="sectie"><div class="sectie-kop"><div><h2>Gratis hulpjes</h2><p>Handig rond de feestdagen</p></div></div><div class="tegels">' +
      hulp.map(function (x) { return '<a class="tegel" href="' + x[0] + '"><span class="ik">' + ic(x[1]) + '</span><span><b>' + x[2] + '</b><small>' + x[3] + '</small></span></a>'; }).join('') + '</div></section>' +
      '<section class="sectie"><div class="sectie-kop"><div><h2>Cadeaugidsen</h2><p>Uitgezocht per persoon, moment en bedrag</p></div><a class="alle" href="/gids/">Alle gidsen ' + ic('rechts') + '</a></div><div class="gidsen">' +
      gidsen.map(function (g) { var p = PER[g[2]]; return '<a class="gids" href="/gids/' + g[0] + '/"><span class="gf">' + (p ? '<img src="' + beeld(p, true) + '" alt="" loading="lazy" width="400" height="400">' : '') + '</span><b>' + esc(g[1]) + '</b></a>'; }).join('') + '</div></section>';
  }
  function vertrouwen() {
    return '<section class="vertrouwen" aria-label="Zo werkt LeukeKeuze">' +
      '<div>' + ic('vink') + '<span><b>Zelf uitgezocht</b>We kiezen uit de winkels die we kennen en kijken alles zelf na. Geen gewone winkelspullen.</span></div>' +
      '<div>' + ic('klok') + '<span><b>Prijs elke dag nagekeken</b>Korting alleen als de prijs echt lager is dan de afgelopen 30 dagen.</span></div>' +
      '<div>' + ic('winkel') + '<span><b>Je koopt bij de winkel zelf</b>Bij bol, HEMA, Ditverzinjeniet en ruim 100 andere winkels. Jij betaalt niets extra.</span></div></section>';
  }
  function voet() {
    return '<footer class="voet"><nav><a href="/hoe-het-werkt/">Hoe het werkt</a><a href="/gids/">Gidsen</a><a href="/winkels/">Winkels</a><a href="/privacy/">Privacy</a><a href="/">Naar de huidige site</a></nav>' +
      '<p>LeukeKeuze helpt je een leuk cadeau te vinden. Je bestelt bij de winkel zelf; als je iets koopt krijgen wij soms een kleine vergoeding van die winkel. Testversie van 30 november 2026.</p></footer>';
  }

  /* ---------- LIJST: één weergave voor alles (persoon, categorie, moment, zoeken) ---------- */
  var TONEN = 24;
  function lijstPagina(st) {
    var l = kies(st, { ordenen: true }), x = PERS_BY[st.wie];
    var terugHref = st.vak ? adres(st, { vak: '' }) : st.groep ? adres(st, { groep: '' }) : '#/';
    var h = '<div class="binnen"><div class="lijstkop"><a class="terug" href="' + terugHref + '">' + ic('terug') + (st.vak || st.groep ? 'Terug' : 'Home') + '</a>' +
      '<h1>' + esc(titelVan(st)) + '</h1><p class="tel">' + aantal(l.length) + ' ' + (l.length === 1 ? 'cadeau' : 'cadeaus') + (st.q ? '' : ', de mooiste eerst') + '</p></div>';
    h += '<div class="filterbalk" data-filterbalk><div class="filterknoppen">' +
      fk('wie', x && x.slug !== 'iedereen' ? 'Voor ' + x.naam.toLowerCase().replace('opa & oma', 'opa & oma') : 'Voor wie', !!(x && x.slug !== 'iedereen')) +
      fk('max', st.max ? BEDRAG.filter(function (b) { return b.v === st.max; })[0].t : 'Bedrag', !!st.max) +
      fk('soort', st.vak ? naamV(st.afd, st.groep, st.vak) : st.groep ? naamG(st.afd, st.groep) : st.afd ? AFD_NAAM[st.afd] : st.thema ? THEMA[st.thema].naam : 'Soort', !!(st.afd || st.thema)) +
      fk('sort', { laag: 'Laagste prijs', hoog: 'Hoogste prijs', nieuw: 'Nieuwste' }[st.sort] || 'Aanbevolen', !!st.sort) +
      '</div>' + soortenRij(st) + '</div>';
    if (!l.length) {
      h += '<div class="leeg"><b>Hier vinden we niets bij</b>Probeer een ander bedrag of haal een keuze weg.<div class="meer">' +
        (st.max ? '<a class="knop navy" href="' + adres(st, { max: 0 }) + '">Alle bedragen</a>' : '') + (st.wie ? '<a class="knop licht" href="' + adres(st, { wie: '' }) + '">Voor iedereen</a>' : '') + '</div></div>';
    } else if (!st.sort && !st.q && ((st.afd && !st.groep) || (st.wie && st.wie !== 'iedereen' && !st.afd && !st.thema))) {
      h += perSoort(st, l);
    } else {
      h += '<div data-lijst>' + raster(l.slice(0, TONEN)) + '</div>' + meerKnop(l.length, TONEN);
    }
    if (st.q) {
      var s = zoekSoorten(st.q);
      if (s.length) h += '<section class="sectie"><div class="sectie-kop"><div><h2>Ook bekijken</h2></div></div><div class="suggesties">' + s.map(function (x) { return '<a href="' + adres({ wie: st.wie, max: st.max }, { afd: x.afd, groep: x.groep, vak: x.vak }) + '">' + soortBeeld(x.afd, x.groep, x.vak, 30) + esc(x.naam) + '</a>'; }).join('') + '</div></section>';
    }
    h += vertrouwen() + voet() + '</div>';
    LAATSTE = l;
    return h;
  }
  var LAATSTE = [];
  function fk(soort, tekst, aan) { return '<button class="fk' + (aan ? ' aan' : '') + '" type="button" data-filter="' + soort + '">' + esc(tekst) + ' ' + ic('neer') + '</button>'; }
  function meerKnop(n, getoond) { return n > getoond ? '<div class="meer" data-meer-plek><button class="knop navy breed" type="button" data-meer>Laat er nog ' + Math.min(24, n - getoond) + ' zien</button><small>' + aantal(getoond) + ' van ' + aantal(n) + '</small></div>' : ''; }
  function soortBeeld(a, g, v, px) {
    var b = v ? (BEELD_V[a + '/' + g + '/' + v] || BEELD_G[a + '/' + g]) : BEELD_G[a + '/' + g];
    if (!b) { var p = LIJST.filter(function (p) { return p.afd === a && p.groep === g && (!v || p.vak === v); })[0]; b = p ? p.beeld + '-klein.webp' : ''; }
    return b ? '<img src="/' + b.replace(/^\//, '') + '" alt="" width="' + px + '" height="' + px + '" loading="lazy">' : '';
  }
  function soortenRij(st) {
    if (!st.afd) return '';
    var basis = kies(Object.assign({}, st, { groep: '', vak: '' })), n = {};
    var opGroep = !st.groep;
    basis.forEach(function (p) { var k = opGroep ? p.groep : (p.groep === st.groep ? p.vak : null); if (k) n[k] = (n[k] || 0) + 1; });
    var ks = Object.keys(n).filter(function (k) { return n[k] >= 2; }).sort(function (a, b) { return n[b] - n[a]; });
    if (!opGroep && ks.length < 2) return '';
    return '<div class="soorten" role="list">' + (opGroep ? '' : '<a class="soort" role="listitem" href="' + adres(st, { vak: '' }) + '" aria-current="' + !st.vak + '"><span class="rond">' + soortBeeld(st.afd, st.groep, '', 62) + '</span>Alles</a>') +
      ks.map(function (k) {
        var cur = opGroep ? false : st.vak === k;
        return '<a class="soort" role="listitem" href="' + adres(st, opGroep ? { groep: k } : { vak: k }) + '" aria-current="' + cur + '"><span class="rond">' + (opGroep ? soortBeeld(st.afd, k, '', 62) : soortBeeld(st.afd, st.groep, k, 62)) + '</span>' + esc(opGroep ? naamG(st.afd, k) : naamV(st.afd, st.groep, k)) + '</a>';
      }).join('') + '</div>';
  }
  /* per soort: eerst onze favorieten, dan blokjes van vier (zoals de kraampjes die Marius goed vond) */
  function perSoort(st, l) {
    var h = '<section class="sectie" style="margin-top:18px"><div class="sectie-kop"><div><h2>Onze favorieten</h2><p>De mooiste eerst</p></div></div>' + raster(l.slice(0, 8)) + '</section>';
    var gehad = {}; l.slice(0, 8).forEach(function (p) { gehad[p.id] = 1; });
    var groepen = [];
    if (st.afd) {
      var g = {}; l.forEach(function (p) { (g[p.groep] = g[p.groep] || []).push(p); });
      groepen = Object.keys(g).sort(function (a, b) { return g[b].length - g[a].length; }).map(function (k) { return { naam: naamG(st.afd, k), l: g[k], href: adres(st, { groep: k }) }; });
    } else if (VOORWIE && VOORWIE['_subs_' + st.wie]) {
      var subs = VOORWIE['_subs_' + st.wie].slice(), volg = PERS_VOLG[st.wie];
      if (volg) subs.sort(function (a, b) { var ia = volg.indexOf(a.slug), ib = volg.indexOf(b.slug); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
      groepen = subs.map(function (s) { return { naam: PERS_SUBNAAM[st.wie + '/' + s.slug] || mooi(s.slug), l: l.filter(function (p) { return s.set[p.id]; }), href: '#/onderwerp?wie=' + st.wie + '&sub=' + s.slug + (st.max ? '&max=' + st.max : '') }; });
    }
    groepen.forEach(function (g) {
      var vers = g.l.filter(function (p) { return !gehad[p.id]; });
      if (vers.length < 4) return;
      vers.slice(0, 4).forEach(function (p) { gehad[p.id] = 1; });
      h += '<section class="sectie"><div class="sectie-kop"><div><h2>' + esc(g.naam) + '</h2><p>' + aantal(g.l.length) + ' cadeaus</p></div><a class="alle" href="' + g.href + '">Alle ' + aantal(g.l.length) + ' ' + ic('rechts') + '</a></div>' + raster(vers.slice(0, 4)) + '</section>';
    });
    h += '<div class="meer"><a class="knop licht breed" href="' + adres(st, { sort: 'laag' }) + '">Alles op een rij, op prijs</a></div>';
    return h;
  }
  /* een onderwerp van een persoon (zoals 'Wonen & sfeer' voor haar) */
  function onderwerpPagina(q) {
    var wie = q.wie, sub = q.sub, max = q.max ? Number(q.max) : 0;
    var s = (VOORWIE && VOORWIE['_subs_' + wie] || []).filter(function (x) { return x.slug === sub; })[0];
    var st = { wie: wie, max: max };
    var l = s ? kies(st).filter(function (p) { return s.set[p.id]; }) : [];
    var naam = PERS_SUBNAAM[wie + '/' + sub] || mooi(sub), x = PERS_BY[wie];
    LAATSTE = l;
    return '<div class="binnen"><div class="lijstkop"><a class="terug" href="' + adres(st) + '">' + ic('terug') + 'Alle cadeaus ' + esc(x ? x.titel : '') + '</a><h1>' + esc(naam) + ' ' + esc(x ? x.titel : '') + (max > 0 ? ' tot € ' + max : '') + '</h1><p class="tel">' + aantal(l.length) + ' cadeaus, de mooiste eerst</p></div>' +
      '<div class="filterbalk" data-filterbalk><div class="filterknoppen">' + BEDRAG.map(function (b) { return '<a class="fk' + (b.v === max ? ' aan' : '') + '" href="#/onderwerp?wie=' + wie + '&sub=' + sub + (b.v ? '&max=' + b.v : '') + '">' + esc(b.t) + '</a>'; }).join('') + '</div></div>' +
      (l.length ? '<div data-lijst>' + raster(l.slice(0, TONEN)) + '</div>' + meerKnop(l.length, TONEN) : '<div class="leeg"><b>Even geduld</b>De cadeaus worden geladen.</div>') + vertrouwen() + voet() + '</div>';
  }
  function lijstjePagina() {
    var l = favs().map(function (id) { return PER[id]; }).filter(Boolean).reverse();
    LAATSTE = l;
    var tekst = 'Mijn verlanglijstje van LeukeKeuze:\n' + l.map(function (p) { return '- ' + p.titel + ' (' + euro(p.prijs) + '): https://leukekeuze.nl' + pagina(p); }).join('\n');
    return '<div class="binnen"><div class="lijstkop"><a class="terug" href="#/">' + ic('terug') + 'Home</a><h1>Mijn lijstje</h1><p class="tel">' + (l.length ? aantal(l.length) + ' cadeaus, samen ' + euro(l.reduce(function (s, p) { return s + p.prijs; }, 0)) : 'Nog leeg') + '</p></div>' +
      (l.length ? '<div class="lijst-acties"><a class="knop goud" href="https://wa.me/?text=' + encodeURIComponent(tekst) + '" target="_blank" rel="noopener">' + ic('deel') + 'Deel via WhatsApp</a><button class="knop licht" type="button" data-kopieer="' + esc(tekst) + '">Kopieer het lijstje</button></div>' + raster(l)
        : '<div class="leeg"><b>Nog niets bewaard</b>Tik op het hartje bij een cadeau, dan staat het hier. Handig om te delen of later te kopen.<div class="meer"><a class="knop navy" href="#/">Cadeaus bekijken</a></div></div>') + voet() + '</div>';
  }

  /* ---------- bladen ---------- */
  var BLAD = null, bladStap = false;
  function maakBlad(klasse, inhoud, label) {
    sluitBlad(true);
    BLAD = D.createElement('div'); BLAD.className = 'blad ' + (klasse || ''); BLAD.setAttribute('role', 'dialog'); BLAD.setAttribute('aria-modal', 'true'); BLAD.setAttribute('aria-label', label || '');
    BLAD.innerHTML = inhoud; D.body.appendChild(BLAD); D.body.style.overflow = 'hidden';
    BLAD.addEventListener('click', function (e) {
      if (e.target === BLAD || (e.target.closest && e.target.closest('[data-sluit]'))) { sluitBlad(); return; }
      /* een link naar een pagina in deze app: eerst het venster dicht (les van 30-11: een venster mag nooit blijven hangen) */
      var a = e.target.closest && e.target.closest('a[href]');
      if (a && a.getAttribute('target') !== '_blank') { sluitBlad(true); bladStap = false; }
    });
    if (!bladStap) { try { history.pushState({ blad: 1 }, '', location.href); bladStap = true; } catch (e) {} }
    var f = BLAD.querySelector('[data-focus]') || BLAD.querySelector('.sluit'); if (f) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) {} }, 30);
    return BLAD;
  }
  function sluitBlad(stil) {
    if (!BLAD) return; BLAD.remove(); BLAD = null; D.body.style.overflow = '';
    if (!stil && bladStap) { bladStap = false; history.back(); }
  }
  function doos(inhoud, h2) { return '<div class="doos"><div class="greep"></div><button class="sluit" type="button" data-sluit aria-label="Sluiten">' + ic('kruis') + '</button>' + (h2 ? '<h2>' + esc(h2) + '</h2>' : '') + inhoud + '</div>'; }

  function voorWieVan(p) {
    var u = []; PERS.forEach(function (x) { if (x.slug !== 'iedereen' && inWie(p, x.slug)) u.push(x.naam); }); return u.slice(0, 5);
  }
  function lijktHierop(p) {
    var l = LIJST.filter(function (q) { return q.id !== p.id && q.afd === p.afd && q.groep === p.groep && !q.drank && !isGrof(q); });
    var zelfde = l.filter(function (q) { return q.vak === p.vak; });
    if (zelfde.length >= 6) l = zelfde;
    return l.map(function (q) { return [q, Math.abs(Math.log((q.prijs + 5) / (p.prijs + 5))) - (q.rang || 0) * 0.3]; }).sort(function (a, b) { return a[1] - b[1]; }).slice(0, 6).map(function (x) { return x[0]; });
  }
  function productBlad(id, verras) {
    var p = PER[id]; if (!p) return;
    var f = isFav(p.id), w = voorWieVan(p), lk = lijktHierop(p);
    var tekst = p.waarom || String(p.kort || '').replace(/\s*[^.!?]*…$/, '');
    var h = '<div class="ps' + (verras ? ' verras' : '') + '"><div class="ps-foto">' + label(p) + '<img src="' + beeld(p) + '" alt="' + esc(p.titel) + '" width="640" height="640"></div><div class="ps-info">' +
      '<h2>' + esc(p.titel) + '</h2><div class="ps-prijs"><b>' + euro(p.prijs) + '</b>' + oudePrijs(p) + '</div>' +
      '<div class="ps-shop"><span>bij ' + esc(p.shop) + '</span>' + ruil(p) + '</div><p class="ps-waarom" data-d-waarom>' + esc(tekst) + '</p><div data-d-advies></div>' +
      (w.length ? '<div class="ps-voor" aria-label="Leuk voor">' + w.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : '') +
      '<div class="ps-knoppen">' + (geenKnop(p) ? '<a class="knop goud" href="' + pagina(p) + '" target="_blank" rel="noopener">Lees eerst dit ' + ic('pijl') + '</a>'
        : '<a class="knop goud" href="' + winkel(p) + '" target="_blank" rel="sponsored nofollow noopener" data-koop="' + esc(p.id) + '">Bekijk bij ' + esc(p.shop) + ' ' + ic('uit') + '</a>') +
      '<button class="ps-hart" type="button" data-hart="' + esc(p.id) + '" aria-pressed="' + f + '" aria-label="' + (f ? 'Van je lijstje halen' : 'Op je lijstje zetten') + '">' + ic('hart') + '</button></div>' +
      (verras ? '<div class="knoppen"><button class="knop navy" type="button" data-verras>' + ic('dobbel') + 'Nog een verrassing</button></div>' : '') +
      '<div data-d-bezorg></div><p class="ps-klein"><span data-d-noot>Je koopt bij ' + esc(p.shop) + ' zelf. De prijs kan daar net anders zijn.</span> <a href="' + pagina(p) + '" target="_blank" rel="noopener">Alles over dit cadeau</a></p></div>' +
      (lk.length >= 3 ? '<div class="ps-lijkt"><h3>Lijkt hierop</h3><div class="mini">' + lk.map(function (q) { return '<button type="button" data-open="' + esc(q.id) + '"><img src="' + beeld(q, true) + '" alt="" loading="lazy"><span>' + esc(q.titel) + '</span><b>' + euro(q.prijs) + '</b></button>'; }).join('') + '</div></div>' : '') + '</div>';
    if (BLAD && BLAD.classList.contains('pblad')) { BLAD.querySelector('.doos').innerHTML = '<div class="greep"></div><button class="sluit" type="button" data-sluit aria-label="Sluiten">' + ic('kruis') + '</button>' + h; BLAD.querySelector('.doos').scrollTop = 0; }
    else maakBlad('pblad', doos(h), p.titel);
    details(p.id, function (d) {
      if (!BLAD || !d) return; var b = BLAD;
      var w = b.querySelector('[data-d-waarom]'); if (w && d.waarom) w.textContent = d.waarom;
      var a = b.querySelector('[data-d-advies]'); if (a && (d.voor || d.niet)) a.innerHTML = '<dl class="ps-advies">' + (d.voor ? '<div><dt>' + ic('vink') + 'Leuk voor</dt><dd>' + esc(d.voor) + '</dd></div>' : '') + (d.niet ? '<div><dt>' + ic('kruis') + 'Liever niet als</dt><dd>' + esc(d.niet) + '</dd></div>' : '') + '</dl>';
      var z = b.querySelector('[data-d-bezorg]'); if (z && d.bezorg && d.bezorg.length) z.innerHTML = '<div class="ps-bezorg"><b>Bezorgen en retour bij ' + esc(PER[id] ? PER[id].shop : '') + '</b><ul>' + d.bezorg.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
      var n = b.querySelector('[data-d-noot]'); if (n && d.noot) n.textContent = d.noot;
    });
  }
  /* de volledige tekst, ons advies, bezorgen en de datum van de prijscontrole komen van de echte productpagina */
  var DETAILS = {};
  function details(id, klaar) {
    if (DETAILS[id]) { klaar(DETAILS[id]); return; }
    try {
      fetch(pagina({ id: id })).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
        if (!t) return klaar(null);
        var doc = new DOMParser().parseFromString(t, 'text/html'), d = {};
        var w = doc.querySelector('.waarom p'); if (w) d.waarom = w.textContent.trim();
        doc.querySelectorAll('.specs.advies dl > div').forEach(function (r) { var k = (r.querySelector('dt') || {}).textContent || '', v = ((r.querySelector('dd') || {}).textContent || '').trim(); if (/^Voor wie/i.test(k)) d.voor = v; if (/^Liever niet/i.test(k)) d.niet = v; });
        var no = doc.querySelector('.prijsnoot'); if (no) d.noot = no.textContent.trim();
        var bz = doc.querySelector('.wh-bezorg'); if (bz) d.bezorg = Array.prototype.map.call(bz.querySelectorAll('li'), function (li) { return li.textContent.trim(); }).filter(Boolean).slice(0, 4);
        DETAILS[id] = d; klaar(d);
      }, function () { klaar(null); });
    } catch (e) { klaar(null); }
  }
  function verras() {
    var st = { wie: KEUZE.wie, max: KEUZE.max };
    var bron = st.wie ? kies(st).slice(0, 60) : uniek(kies(Object.assign({}, st, { thema: 'toppers' })).concat(kies(Object.assign({}, st, { thema: 'grappig' })).slice(0, 30), kies(Object.assign({}, st, { thema: 'origineel' })).slice(0, 30)));
    if (!bron.length) bron = kies({}).slice(0, 60);
    var p = bron[Math.floor(Math.random() * bron.length)];
    if (p) productBlad(p.id, true);
  }
  function filterBlad(soort) {
    var st = lees(), h = '', titel = '';
    if (soort === 'wie') {
      titel = 'Voor wie?';
      h = '<div class="opties">' + PERS.map(function (x) {
        var n = kies(Object.assign({}, st, { wie: x.slug === 'iedereen' ? '' : x.slug })).length, aan = (st.wie || 'iedereen') === x.slug;
        return '<a class="optie" href="' + adres(st, { wie: x.slug === 'iedereen' ? '' : x.slug }) + '" aria-pressed="' + aan + '"><img src="/images/sub/rond/' + x.img + '-klein.webp" alt="">' + esc(x.slug === 'iedereen' ? 'Iedereen' : 'Voor ' + x.naam.toLowerCase()) + '<small>' + aantal(n) + '</small></a>';
      }).join('') + '</div>';
    } else if (soort === 'max') {
      titel = 'Hoeveel mag het kosten?';
      h = '<div class="opties">' + BEDRAG.map(function (b) { var n = kies(Object.assign({}, st, { max: b.v })).length; return '<a class="optie" href="' + adres(st, { max: b.v }) + '" aria-pressed="' + (st.max === b.v) + '">' + esc(b.t) + '<small>' + aantal(n) + '</small></a>'; }).join('') + '</div>';
    } else if (soort === 'sort') {
      titel = 'Sorteren';
      h = '<div class="opties">' + [['', 'Aanbevolen (de mooiste eerst)'], ['laag', 'Laagste prijs eerst'], ['hoog', 'Hoogste prijs eerst'], ['nieuw', 'Nieuwste eerst']].map(function (o) { return '<a class="optie" href="' + adres(st, { sort: o[0] }) + '" aria-pressed="' + ((st.sort || '') === o[0]) + '">' + o[1] + '</a>'; }).join('') + '</div>';
    } else {
      titel = 'Wat voor cadeau?';
      var basis = { wie: st.wie, max: st.max, q: st.q };
      h = '<h3 style="font-family:Manrope;font-size:13px;letter-spacing:.5px;text-transform:uppercase;color:var(--goud-d);margin:0 0 10px">Snel kiezen</h3><div class="opties twee" style="margin-bottom:18px">' +
        ['toppers', 'grappig', 'origineel', 'licht', 'knus', 'lekker', 'fans', 'naam'].concat(SZ.nu ? [SZ.nu] : []).map(function (t) { var n = kies(Object.assign({}, basis, { thema: t })).length; return n ? '<a class="optie" href="' + adres(basis, { thema: t }) + '" aria-pressed="' + (st.thema === t && !st.afd) + '">' + esc(THEMA[t].naam) + '<small>' + aantal(n) + '</small></a>' : ''; }).join('') + '</div>' +
        '<h3 style="font-family:Manrope;font-size:13px;letter-spacing:.5px;text-transform:uppercase;color:var(--goud-d);margin:0 0 10px">Categorieën</h3><div class="opties">' +
        AFD.map(function (a) { var n = kies(Object.assign({}, basis, { afd: a })).length; return n ? '<a class="optie" href="' + adres(basis, { afd: a }) + '" aria-pressed="' + (st.afd === a) + '"><img src="/images/categorieen/rond/cat-' + a + '.webp" alt="">' + esc(AFD_NAAM[a]) + '<small>' + aantal(n) + '</small></a>' : ''; }).join('') +
        (st.afd || st.thema ? '<a class="optie" href="' + adres(basis) + '">Alles tonen</a>' : '') + '</div>';
    }
    maakBlad('', doos(h, titel), titel);
  }
  function catBlad() {
    var st = { wie: KEUZE.wie, max: KEUZE.max };
    maakBlad('catblad', doos(catRondjes(st) + '<div class="meer"><a class="knop licht breed" href="' + adres(st, { thema: 'toppers' }) + '">Of bekijk de toppers van nu</a></div>', 'Categorieën'), 'Categorieën');
  }

  /* zoekvenster: uitkomsten bij elke letter */
  function zoekBlad(begin) {
    var b = maakBlad('zoekblad', '<div class="zdoos"><form class="zoekrij" role="search" data-zoekform><label class="vis-weg" for="zq">Zoek een cadeau</label><input id="zq" type="search" data-focus autocomplete="off" enterkeyhint="search" placeholder="Zoek een cadeau, bijv. lampje of LEGO" value="' + esc(begin || '') + '"><button class="sluit" type="button" data-sluit aria-label="Sluiten">' + ic('kruis') + '</button></form><div class="zoekuit" data-zoekuit></div></div>', 'Zoeken');
    var inp = b.querySelector('input'), uit = b.querySelector('[data-zoekuit]'), t = 0;
    function toon() {
      var q = inp.value.trim();
      if (q.length < 2) {
        var pop = ['Lampje', 'LEGO', 'Pantoffels', 'Pokémon', 'Mok', 'Puzzel', 'Knuffel', 'Darts', 'Parfum', 'Spel', 'Plaid', 'Kaars'];
        uit.innerHTML = '<h3>Vaak gezocht</h3><div class="suggesties">' + pop.map(function (w) { return '<button class="zonder" type="button" data-zoekwoord="' + esc(w) + '">' + esc(w) + '</button>'; }).join('') + '</div>' +
          '<h3>Of kies een categorie</h3>' + catRondjes({ wie: KEUZE.wie, max: KEUZE.max });
        return;
      }
      var l = kies({ q: q, wie: KEUZE.wie, max: KEUZE.max }, { ordenen: false }), s = zoekSoorten(q);
      uit.innerHTML = (s.length ? '<h3>Soorten</h3><div class="suggesties">' + s.map(function (x) { return '<a href="' + adres({ wie: KEUZE.wie, max: KEUZE.max }, { afd: x.afd, groep: x.groep, vak: x.vak }) + '">' + soortBeeld(x.afd, x.groep, x.vak, 30) + esc(x.naam) + ' <small>' + x.n + '</small></a>'; }).join('') + '</div>' : '') +
        (l.length ? '<h3>' + aantal(l.length) + ' cadeaus' + (KEUZE.wie && PERS_BY[KEUZE.wie] && PERS_BY[KEUZE.wie].titel ? ' ' + esc(PERS_BY[KEUZE.wie].titel) : '') + '</h3>' + raster(l.slice(0, 12)) + (l.length > 12 ? '<div class="zoek-alle"><a class="knop navy breed" href="' + adres({ wie: KEUZE.wie, max: KEUZE.max }, { q: q }) + '">Alle ' + aantal(l.length) + ' cadeaus bekijken</a></div>' : '')
          : '<div class="leeg"><b>Niets gevonden voor “' + esc(q) + '”</b>Probeer een ander woord, of kies hieronder een categorie.</div>' + catRondjes({}));
    }
    inp.addEventListener('input', function () { clearTimeout(t); t = setTimeout(toon, 70); });
    b.querySelector('[data-zoekform]').addEventListener('submit', function (e) { e.preventDefault(); var q = inp.value.trim(); if (!q) return; sluitBlad(true); bladStap = false; location.hash = adres({ wie: KEUZE.wie, max: KEUZE.max }, { q: q }); });
    uit.addEventListener('click', function (e) { var z = e.target.closest('[data-zoekwoord]'); if (z) { inp.value = z.getAttribute('data-zoekwoord'); toon(); inp.focus(); } });
    toon();
  }

  /* ---------- tekenen ---------- */
  var TEKENING = '';
  function teken() {
    var st = lees(), h;
    sluitBlad(true); bladStap = false;
    if (!ALLES.length) { APP.innerHTML = '<div class="binnen" style="padding-top:20px"><div class="skelet"></div></div>'; return; }
    if (st.pad === 'cadeaus') {
      if (st.wie !== KEUZE.wie || st.max !== KEUZE.max) { KEUZE.wie = st.wie; KEUZE.max = st.max; bewaarKeuze(); }
      h = lijstPagina(st);
    } else if (st.pad === 'onderwerp') { var q = {}; location.hash.split('?')[1].split('&').forEach(function (x) { var kv = x.split('='); q[kv[0]] = decodeURIComponent(kv[1] || ''); }); h = onderwerpPagina(q); }
    else if (st.pad === 'lijstje') h = lijstjePagina();
    else h = home();
    var oud = TEKENING; TEKENING = st.pad + '|' + location.hash;
    APP.innerHTML = h;
    D.querySelectorAll('.onderbalk [data-tab]').forEach(function (t) { var tab = t.getAttribute('data-tab'); if ((tab === 'home' && !st.pad) || (tab === 'lijstje' && st.pad === 'lijstje')) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); });
    D.title = (st.pad === 'cadeaus' ? titelVan(st) + ' · ' : st.pad === 'lijstje' ? 'Mijn lijstje · ' : '') + 'LeukeKeuze (testversie)';
    telLijstje(); kijkBalk();
    return oud;
  }
  var POS = {};
  function naarAdres() {
    var sleutel = location.hash || '#/';
    var terugNaar = POS[sleutel];
    teken();
    if (terugNaar !== undefined && terugKnop) W.scrollTo(0, terugNaar); else W.scrollTo(0, 0);
    terugKnop = false;
  }
  var terugKnop = false;
  W.addEventListener('popstate', function (e) {
    if (BLAD) { bladStap = false; sluitBlad(true); e.stopImmediatePropagation(); return; }
    if (bladStap) { bladStap = false; return; }
    terugKnop = true;
  });
  W.addEventListener('hashchange', naarAdres);
  W.addEventListener('scroll', function () { POS[location.hash || '#/'] = W.scrollY; kijkBalk(); }, { passive: true });
  function kijkBalk() { var f = D.querySelector('[data-filterbalk]'); if (!f) return; var r = f.getBoundingClientRect(), top = parseFloat(getComputedStyle(D.documentElement).getPropertyValue('--kop-h')) || 112; f.classList.toggle('vast', r.top <= top + 1); }

  /* ---------- klikken ---------- */
  D.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    var h = t.closest('[data-hart]');
    if (h) { e.preventDefault(); var id = h.getAttribute('data-hart'), aan = wisselFav(id); D.querySelectorAll('[data-hart="' + id + '"]').forEach(function (b) { b.setAttribute('aria-pressed', aan); b.setAttribute('aria-label', aan ? 'Van je lijstje halen' : 'Op je lijstje zetten'); }); toast(aan ? 'Op je lijstje gezet' : 'Van je lijstje gehaald'); return; }
    var o = t.closest('[data-open]');
    if (o && !(e.metaKey || e.ctrlKey || e.shiftKey || e.button)) { e.preventDefault(); productBlad(o.getAttribute('data-open')); return; }
    var w = t.closest('[data-kies-wie]');
    if (w) { var s = w.getAttribute('data-kies-wie'); KEUZE.wie = (s === 'iedereen' || KEUZE.wie === s) ? '' : s; bewaarKeuze(); herteken(true); return; }
    var m = t.closest('[data-kies-max]');
    if (m) { var v = Number(m.getAttribute('data-kies-max')); KEUZE.max = KEUZE.max === v ? 0 : v; bewaarKeuze(); herteken(true); return; }
    if (t.closest('[data-verras]')) { verras(); return; }
    var f = t.closest('[data-filter]'); if (f) { filterBlad(f.getAttribute('data-filter')); return; }
    if (t.closest('[data-zoek]')) { e.preventDefault(); zoekBlad(); return; }
    if (t.closest('[data-cats]')) { e.preventDefault(); if (!lees().pad && D.getElementById('categorieen') && W.innerWidth >= 900) { D.getElementById('categorieen').scrollIntoView({ behavior: 'smooth' }); } else catBlad(); return; }
    var mk = t.closest('[data-meer]');
    if (mk) {
      var lijst = D.querySelector('[data-lijst] .raster'), al = lijst ? lijst.children.length : 0;
      if (lijst) { lijst.insertAdjacentHTML('beforeend', LAATSTE.slice(al, al + 24).map(kaart).join('')); var plek = D.querySelector('[data-meer-plek]'); var nieuw = meerKnop(LAATSTE.length, al + 24); if (plek) { if (nieuw) plek.outerHTML = nieuw; else plek.remove(); } }
      return;
    }
    var kp = t.closest('[data-kopieer]');
    if (kp) { var tx = kp.getAttribute('data-kopieer'); try { navigator.clipboard.writeText(tx).then(function () { toast('Gekopieerd'); }, function () { toast('Kopiëren lukte niet'); }); } catch (x) { toast('Kopiëren lukte niet'); } return; }
  });
  D.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && BLAD) sluitBlad();
    if (e.key === '/' && !BLAD && !/input|textarea/i.test((e.target.tagName || ''))) { e.preventDefault(); zoekBlad(); }
  });
  function herteken(houdPlek) { var y = W.scrollY; teken(); if (houdPlek) W.scrollTo(0, y); }
  var toastT = 0;
  function toast(tekst) { var el = D.getElementById('toast'); if (!el) return; el.textContent = tekst; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, 1800); }

  /* ---------- starten ---------- */
  function laadVoorwie() {
    var s = D.createElement('script'); s.src = '/assets/data/voorwie.js'; s.async = true;
    s.onload = function () {
      var v = W.LK_VOORWIE; if (!v || !v.personen) return; VOORWIE = {};
      v.personen.forEach(function (x) {
        var set = {}; (x.ids || []).forEach(function (id) { set[id] = 1; }); VOORWIE[x.slug] = set;
        VOORWIE['_subs_' + x.slug] = (x.subs || []).map(function (s) { var z = {}; (s.ids || []).forEach(function (id) { z[id] = 1; }); return { slug: s.slug, set: z }; });
      });
      herteken(true);
    };
    D.head.appendChild(s);
  }
  function start() {
    klaarGegevens();
    teken();
    laadVoorwie();
    prijsWacht();
  }
  /* zelfde als de echte site: de prijswacht kijkt drie keer per dag de winkelpagina's na (assets/data/prijzen-nu.json) */
  function prijsWacht() {
    try {
      fetch('/assets/data/prijzen-nu.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
        if (!d || !d.p) return; var n = 0, grens = new Date(NU.getTime() - 2 * 864e5).toISOString().slice(0, 10);
        Object.keys(d.p).forEach(function (id) {
          var x = d.p[id], p = PER[id]; if (!p || !x || (x.d && x.d < grens)) return;
          if (x.w) { p.status = 'weg'; n++; return; }
          if (x.p && x.p > p.prijs * 0.5 && x.p < p.prijs * 2 && Math.abs(x.p - p.prijs) >= 0.01) { p.prijs = x.p; delete p.oudePrijs; delete p.laag30; n++; }
        });
        if (n) { ALLES = ALLES.filter(function (p) { return p.status === 'goedgekeurd'; }); LIJST = ALLES.filter(function (p) { return !p.stil; }); ZI = null; herteken(true); }
      }, function () {});
    } catch (e) {}
  }
  if (W.LK_PRODUCTEN && W.LK_PRODUCTEN.length) start(); else W.addEventListener('lk-producten', start, { once: true });
  telLijstje();
})();
