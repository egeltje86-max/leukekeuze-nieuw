/* Operatie Goudmijn V2 (8-12-2026, GO Marius, branch operatie-goudmijn-v2).
   Klein, losstaand en uit te zetten met window.LK_GOUDMIJN = false.
   1) Homepage: kerst direct op budget en ontvanger, met datumgestuurde lastminute-tekst
      en automatische overgang na kerst (geen handwerk op 26 december).
   2) Gidsen: naast 'Bekijk' een directe koopknop (zelfde patroon als kaart-koop:
      /p/<id>/?naar=winkel), zodat wie al beslist niet eerst nog een pagina hoeft.
   3) Lootjes: zes rollen-labels op de eerste zes tips + 'Andere selectie' zonder herhaling
      van de getoonde volgorde; meting lootjes/rol en lootjes/andere-selectie.
   Meting: alleen gebeurtenissen, geen persoonsgegevens. */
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

  /* ---------- 1. Homepage ---------- */
  function homeStrip() {
    if (location.pathname !== '/' || document.querySelector('[data-gm-strip]')) return;
    var app = document.getElementById('app'); if (!app || !app.firstElementChild) return;
    if (!kerstFase) return;
    var kop, tekst, knoppen;
    if (kerstFase === 'op-tijd') {
      kop = 'Kerstcadeaus, zonder eindeloos zoeken';
      tekst = 'Kies op budget of op wie het krijgt. Bij persoonlijke cadeaus met foto of naam duurt maken langer; controleer de levertijd bij de winkel.';
      knoppen = [['Kerst onder € 25', '/c/cadeaus/kerst?prijs=r0-25'], ['Voor haar', '/gids/kerstcadeau-voor-haar'], ['Voor hem', '/gids/kerstcadeau-voor-hem'], ['Persoonlijk met foto', '/collectie/persoonlijke-cadeaus'], ['Lootjes trekken', '/lootjes-trekken/']];
    } else if (kerstFase === 'lastminute') {
      kop = 'Nog geen kerstcadeau? Dit kan nog';
      tekst = 'Belevenissen en brievenbuscadeaus als laatste redmiddel. Controleer altijd zelf de levertijd bij de winkel; wij beloven geen bezorgdatum.';
      knoppen = [['Belevenissen', '/collectie/belevenissen'], ['Brievenbuscadeaus', '/collectie/brievenbuscadeaus'], ['Kerst onder € 25', '/c/cadeaus/kerst?prijs=r0-25'], ['Keuzehulp', '/vonk/']];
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
    tel('goudmijn/home/' + kerstFase, 'Kerststrip homepage');
  }

  /* ---------- 2. Gidsen: directe koopknop ---------- */
  function gidsKnoppen() {
    if (!/^\/gids\//.test(location.pathname)) return;
    document.querySelectorAll('.gidsitem .gi-knop[href^="/p/"]').forEach(function (a) {
      if (a.parentNode.querySelector('.gm-koop')) return;
      var koop = document.createElement('a');
      koop.className = 'gm-koop';
      koop.href = a.getAttribute('href').replace(/\/?$/, '/?naar=winkel');
      koop.target = '_blank'; koop.rel = 'sponsored nofollow noopener';
      koop.textContent = 'Koop nu →';
      koop.setAttribute('data-gm-gids', location.pathname.replace(/^\/|\/$/g, ''));
      a.parentNode.appendChild(koop);
    });
  }

  /* ---------- 3. Lootjes: zes rollen op eigenschappen, echt vernieuwbaar ---------- */
  var ROLLEN = ['Veilige keuze', 'Grappig', 'Persoonlijk', 'Nuttig', 'Verrassend', 'Wow'];
  function rolVan(p) {
    var t = ((p.titel || '') + ' ' + (p.waarom || '') + ' ' + (p.soort || []).join(' ')).toLowerCase();
    if (/gepersonaliseerd|met naam|eigen foto|gravure|met tekst/.test(t)) return 'Persoonlijk';
    if (/grappig|fun|nutteloos|useless|grap|humor/.test(t)) return 'Grappig';
    if (p.prijs >= 50 || /lamborghini|belevenis|uitje|workshop|rondvaart|kickbike/.test(t)) return 'Wow';
    if (/origineel|bijzonder|zwevend|doolhof|kluis|verborgen/.test(t)) return 'Verrassend';
    if (/handig|praktisch|oplader|houder|organizer|keuken|tuin/.test(t)) return 'Nuttig';
    return 'Veilige keuze';
  }
  function lootBudget() {
    var r = document.querySelector('input[name="budget"]:checked');
    if (r) return +r.value || 15;
    var m = /tot \u20ac\s*(\d+)/.exec(document.body.textContent || '');
    return m ? +m[1] : 15;
  }
  var lootGetoond = {};
  function lootSelectie(budget) {
    var pool = (window.LK_PRODUCTEN || []).filter(function (p) {
      return p.status === 'goedgekeurd' && p.prijs > 0 && p.prijs <= budget && p.prijs >= budget * 0.35 &&
        !/redoute/i.test(p.shop || '') && !/advent/i.test(p.titel || '') && !p.drank && !lootGetoond[p.id];
    }).sort(function (a, b) { return (b.rang || 0) - (a.rang || 0); });
    var uit = [], winkels = {};
    ROLLEN.forEach(function (rol) {
      var kand = pool.filter(function (p) { return rolVan(p) === rol && uit.indexOf(p) === -1 && !winkels[p.shop]; })[0]
        || pool.filter(function (p) { return rolVan(p) === rol && uit.indexOf(p) === -1; })[0];
      if (kand) { uit.push({ rol: rol, p: kand }); winkels[kand.shop] = 1; }
    });
    /* Minder dan zes is eerlijk; nooit opvullen met herhaling of slechte producten. */
    uit.forEach(function (x) { lootGetoond[x.p.id] = 1; });
    return uit;
  }
  function lootKaart(x) {
    var p = x.p;
    return '<article class="prodkaart gm-lootkaart"><span class="gm-rol">' + x.rol + '</span>' +
      '<a href="/p/' + p.id + '/"><img src="/images/producten/' + p.id + '-klein.webp" alt="" loading="lazy" width="300" height="300">' +
      '<strong>' + p.titel.replace(/</g, '&lt;') + '</strong></a>' +
      '<span class="prijs">\u20ac ' + Number(p.prijs).toFixed(2).replace('.', ',') + '</span> <span class="shop">' + p.shop + '</span>' +
      '<a class="gm-koop" href="/p/' + p.id + '/?naar=winkel" target="_blank" rel="sponsored nofollow noopener">Koop nu \u2192</a></article>';
  }
  function lootRollen() {
    if (!/^\/lootjes-trekken\//.test(location.pathname)) return;
    var grid = document.querySelector('[data-loot-starttips] .prodgrid, .lt .sectie .prodgrid');
    if (!grid || grid.getAttribute('data-gm-rollen')) return;
    if (!window.LK_PRODUCTEN) { setTimeout(lootRollen, 800); return; }
    grid.setAttribute('data-gm-rollen', '1');
    /* bestaande kaarten als getoond markeren zodat vernieuwen nooit herhaalt */
    grid.querySelectorAll('a[href^="/p/"]').forEach(function (a) {
      var id = (a.getAttribute('href').match(/\/p\/([^/]+)/) || [])[1]; if (id) lootGetoond[id] = 1;
    });
    var knop = document.createElement('button');
    knop.type = 'button'; knop.className = 'knop knop-rand gm-andere';
    knop.textContent = 'Andere selectie';
    knop.addEventListener('click', function () {
      var sel = lootSelectie(lootBudget());
      if (!sel.length) { knop.textContent = 'Geen nieuwe passende cadeaus meer'; knop.disabled = true; return; }
      grid.innerHTML = sel.map(lootKaart).join('');
      tel('lootjes/andere-selectie', 'Lootjes andere selectie');
    });
    grid.parentNode.appendChild(knop);
  }

  document.addEventListener('click', function (e) {
    var k = e.target.closest && e.target.closest('[data-gm-knop]');
    if (k) tel('goudmijn/home/klik/' + k.getAttribute('data-gm-knop').toLowerCase().replace(/[^a-z0-9]+/g, '-'), 'Kerststrip klik');
    var g = e.target.closest && e.target.closest('[data-gm-gids]');
    if (g) tel('gids/direct/' + g.getAttribute('data-gm-gids'), 'Gids directe koopknop');
  });

  function start() { homeStrip(); gidsKnoppen(); lootRollen(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  /* De app tekent pagina's opnieuw zonder herladen; kijk mee, maar goedkoop. */
  var timer = null;
  new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(start, 250); })
    .observe(document.documentElement, { childList: true, subtree: true });
  window.LK_GOUDMIJN_API = { fase: kerstFase, start: start, rolVan: rolVan, lootSelectie: lootSelectie };
})();
