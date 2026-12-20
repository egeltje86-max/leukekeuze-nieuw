/* Splitst assets/js/producten.js (de bron, geschreven door de rondes) in twee bestanden die de site laadt:
   - producten-lean.js: alles wat lijsten, zoeken en VONK nodig hebben (klein, laadt bij elke pagina)
   - producten-details.js: winkellinks, specs, verzendnoten, let-op (laadt pas op een productpagina)
   Zo laadt de site op een telefoon een stuk sneller. Draait automatisch mee in maak-paginas.js.
   Los draaien: node scripts/splits-producten.js */
const fs = require('fs'), path = require('path');
const NETTE_TITEL = require('./keurkamer/markt/nettetitel.js');
const WIT_IDS = new Set((() => { try { const s = require('fs').readFileSync(require('path').join(__dirname, '..', 'nieuw', 'winkel', 'wit.js'), 'utf8'); const m = /LK_WIT\s*=\s*"([^"]*)"/.exec(s); return m ? m[1].split('|').filter(Boolean) : []; } catch (e) { return []; } })());
const ROOT = path.resolve(__dirname, '..');
const { deel } = require('./indeling.js');
const { plaats } = require('./boom/plaats.js'); // 3.0: nieuwe boom (afd > groep > vak), zie scripts/boom/ // 2.1: nieuwe indeling (vakjes, tags, leeftijd) – producten.js blijft zoals hij is
const DETAILS = ['url', 'winkelUrl', 'specs', 'verzendNoot', 'letOp', 'afgekeurdReden', 'varianten', 'maten', 'gecontroleerd',
  /* Snelheid (5-11-2026): deze velden gebruikt de site in lijsten niet, dus die laden pas op de productpagina. */
  'subVast', 'wil', 'uitverkochtSinds',
  /* Snelheid (8-11-2026, Fable P2): ook deze alleen op de productpagina. */
  'fotos', 'herkomst',
  /* 19-11-2026 GOOGLE-HERSTEL: eigen cadeau-advies, alleen op de productpagina. */
  'advies'];
/* Snelheid (8-11-2026): 'waarom' (1,1 MB) blijft in de lijst alleen voor producten die in een gids staan of favoriet zijn (die teksten staan op lijstpagina's);
   voor de rest gaat hij naar details (productpagina's hebben hun eigen details al in de HTML). */
/* 13-11-2026 (grote keuring): de nieuwe gidsen (leeftijd, kerst, 10/15 euro) schrijven hun ids tussen dubbele aanhalingstekens; die werden niet herkend.
   Daardoor miste 'waarom' bij 349 gidsproducten en laadde elke nieuwe gids het hele detailbestand (1,3 MB ingepakt). Nu beide soorten, en ook GIDS_EXTRA. */
const GIDS_IDS = (() => { try { const s = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8'); const a = s.indexOf('var GIDSEN = ['); const e = s.indexOf('var GIDS_EXTRA = {', a); const b = e !== -1 ? s.indexOf('\n  };', e) : s.indexOf('\n  ];', a); return new Set([...s.slice(a, b).matchAll(/['"]([a-z0-9]+-[a-z0-9-]+)['"]/g)].map(m => m[1])); } catch (e) { return new Set(); } })();
/* Keurkamer-slot (2-11-2026): de oordelen van Marius uit keurkamer/oordelen.json gelden bij ELKE bouw.
   Wat hij weg heeft gedaan blijft weg (ook als een ronde het product opnieuw aanlevert), verplaatst blijft verplaatst,
   'niet hier' blijft weg uit dat extra vakje, toppers blijven bovenaan. Zie scripts/keurkamer/verwerk.py. */
let OORDELEN = { producten: {}, zwart: {} };
try { OORDELEN = JSON.parse(fs.readFileSync(path.join(ROOT, 'keurkamer/oordelen.json'), 'utf8')); } catch (e) {}
const urlSleutel = (u) => String(u || '').toLowerCase().replace(/[?#].*$/, '').replace(/\/+$/, '');
function keurkamerSlot(p) {
  const o = (OORDELEN.producten || {})[p.id];
  if (o) {
    /* Verplaatsingen, toppers en teksten schrijft verwerk.py in producten.js zelf (daar kan Marius ze later weer veranderen).
       Hier alleen het vangnet: weg blijft weg, en 'niet in dit extra vakje' blijft gelden (ook als indeling.js het er weer bij zet). */
    if (o.oordeel === 'weg' && p.status === 'goedgekeurd') { p.status = 'afgekeurd'; p.afgekeurdReden = p.afgekeurdReden || 'keurkamer'; }
    if (o.nietIn && o.nietIn.length) p.ookIn = (p.ookIn || []).filter((v) => o.nietIn.indexOf(v) === -1);
  } else if (p.status === 'goedgekeurd' && (OORDELEN.zwart || {})[urlSleutel(p.winkelUrl)]) {
    /* zelfde winkelpagina als een product dat Marius weg heeft gedaan (bijv. opnieuw aangeleverd onder een nieuw id) */
    p.status = 'afgekeurd'; p.afgekeurdReden = 'keurkamer (zelfde winkelpagina als een afgekeurd product)';
  }
  p.ookIn = (p.ookIn || []).filter((v, i, a) => v !== p.cat + '/' + p.sub && a.indexOf(v) === i);
  return p;
}
function zoekW() { try { return fs.readdirSync(path.join(ROOT, 'assets/zoek/w')).filter(f => /\.json$/.test(f) && f[0] !== '_').map(f => f.slice(0, -5)).sort().join('|'); } catch (e) { return ''; } }
/* Sinterklaas buiten het seizoen (zie bij lean.push): van 6 december tot en met 14 oktober. Testen met LK_DATUM=2026-12-06. */
const SINT_NU = process.env.LK_DATUM ? new Date(process.env.LK_DATUM + 'T12:00:00') : new Date();
const SINT_MD = (SINT_NU.getMonth() + 1) * 100 + SINT_NU.getDate();
const SINT_UIT = process.env.LK_SINT_ALTIJD !== '1' && (SINT_MD >= 1206 || SINT_MD < 1015);
const SINT_RE = /sinterklaas|\bsint\b(?!-)|chocolade ?letter|letter ?repen|pepernot|kruidnot|speculaaspop|\bpiet\b|pietje|rijmpiet/i;
function isSint(p) {
  const m = p.moment || ['kerst', 'sinterklaas', 'verjaardag'];
  if (m.indexOf('sinterklaas') === -1 && !/chocoladeletters/.test(p.vak || '')) return false;
  return SINT_RE.test(p.titel || '') || /chocoladeletters/.test(p.vak || '');
}
let nSint = 0;
function splits() {
  const w = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'assets/js/producten.js'), 'utf8'))(w);
  const lean = [], det = {};
  const alle = w.LK_PRODUCTEN.map((p0) => plaats(keurkamerSlot(deel(p0))));
  console.log('teksten zonder kortingsbelofte (prijsclaim.js): ' + require('./boom/plaats.js').CLAIM_WEG.n + ' producten');
  /* Nakijkbeurt (6-11-2026): bij dubbele producten blijft er één over (correcties.json 'samen').
     Het product dat blijft krijgt de labels van het weggevallen product erbij (voor wie, tags, extra vakjes, momenten),
     zodat het nergens van een pagina verdwijnt. 'voorWeg' blijft gelden. */
  const opId = {}; for (const p of alle) opId[p.id] = p;
  /* 14-11-2026: een budgetvakje ('onder €15') gaat niet mee als het product dat blijft duurder is (Minecraft-lampje van Amazon €13 → Ditverzinjeniet €17,99) */
  const BUDGET_SAMEN = { 'cadeaus/onder-15': 15, 'cadeaus/sint-onder-15': 15, 'cadeaus/onder-10': 10, 'cadeaus/sint-onder-10': 10, 'christelijk/onder-25': 25 };
  const COR = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/boom/correcties.json'), 'utf8')); } catch (e) { return {}; } })();
  for (const p of alle) {
    if (p.status !== 'samengevoegd' || !p.samengevoegd) continue;
    const doel = opId[p.samengevoegd]; if (!doel || doel.status !== 'goedgekeurd') continue;
    const weg = (COR.voorWeg || {})[doel.id] || [];
    for (const veld of ['voor', 'tags', 'ookIn', 'moment']) {
      if (!Array.isArray(p[veld])) continue;
      const lijst = Array.isArray(doel[veld]) ? doel[veld] : (doel[veld] = []);
      for (const x of p[veld]) if (lijst.indexOf(x) === -1 && !(veld === 'voor' && weg.indexOf(x) !== -1) && !(veld === 'ookIn' && x === doel.cat + '/' + doel.sub) && !(veld === 'ookIn' && BUDGET_SAMEN[x] && doel.prijs > BUDGET_SAMEN[x])) lijst.push(x);
    }
  }
  /* 10-11-2026: paginaregels (geen verkeerde producten op een pagina), zie scripts/boom/paginaregels.js */
  const prTel = require('./boom/paginaregels.js').pas(alle, ROOT);
  console.log('paginaregels: label weg', prTel.label, '| los onderdeel', prTel.los, '| van een onderwerp af', prTel.nietOp, '| smal (tekst voor één soort persoon)', prTel.smal, '| van een Voor wie-pagina af (niet zeker)', prTel.nietBij, '| drank (alleen op de drankplek)', prTel.drank);
  /* 19-11-2026 CADEAUKEURMEESTER (opdracht Nova via Marius): per gelegenheid en ontvanger een aftrek (veld km), zie scripts/keurmeester/. */
  const kmTel = require('./keurmeester/pas.js').pas(alle, ROOT);
  console.log('cadeaukeurmeester: ' + kmTel.producten + ' producten met aftrek op sommige pagina\'s | ' + Object.entries(kmTel.regels).map(([k, v]) => k + ' ' + v).join(', '));
  /* 20-11-2026 (fase 2): keuring van wat de laatste twee weken nieuw op de site kwam (soort, ontvanger, gelegenheid, leeftijd, geschiktheid). */
  try { const kn = require('./keurmeester/nieuw.js').rapport(alle, 14); fs.mkdirSync(path.join(ROOT, 'keurkamer/data'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'keurkamer/data/keuring-nieuw.json'), JSON.stringify(kn, null, 1));
    console.log('keuring nieuwe producten (14 dagen): ' + kn.producten + ' | met een fout: ' + kn.metFout + ' | met een waarschuwing: ' + kn.metWaarschuwing); } catch (e) { console.log('keuring nieuwe producten mislukt: ' + e.message); }
  /* 4.0 (proef 11-11-2026): de nieuwe indeling. De paginaregels hierboven werken nog met de plek van vóór de verhuizing;
     daarna krijgt elk product zijn nieuwe afdeling, groep en vakje (scripts/boom/verhuisd.json, gemaakt door scripts/boom/verhuis.js).
     Bestaat dat bestand niet, dan verandert er niets. */
  let VERH = null; try { VERH = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/boom/verhuisd.json'), 'utf8')); } catch (e) {}
  if (VERH) { let n = 0;
    for (const p of alle) { if (!p.afd) continue;
      const x = VERH.vak[p.afd + '/' + p.groep + '/' + p.vak] || VERH.groep[p.afd + '/' + p.groep];
      if (x) { p.afd = x[0]; p.groep = x[1]; if (x[2]) p.vak = x[2]; n++; } }
    console.log('4.0 nieuwe indeling: ' + n + ' producten op een nieuwe plek'); }
  const POKE = require('./boom/pokemon.js');
  const HK = require('./boom/hellokitty.js');
  const KP = require('./boom/kpop.js');
  const AN = require('./boom/anime.js');
  const ETALAGE_IDS = new Set();
  try { const pk = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'top/picks.json'), 'utf8')); Object.keys(pk).forEach(k => { if (Array.isArray(pk[k])) pk[k].forEach(i => ETALAGE_IDS.add(i)); }); } catch (e) {}
  const eersteZin = t => { const m = String(t).match(/^[^.!?]{10,}[.!?]/); let z = (m ? m[0] : String(t)).trim(); if (z.length > 100) z = z.slice(0, 98).replace(/\s+\S*$/, '') + '…'; return z; };
  let nVanOud = 0;
  /* 17-11-2026 (GO Marius): prijsgeschiedenis. Elke verse prijs van vandaag wordt genoteerd (scripts/prijs/historie.json);
     is de prijs nu lager dan de laagste prijs van de 30 dagen ervoor, dan tonen we die laagste prijs als van-prijs (eerlijke deal, Omnibus). Zie scripts/prijs/historie.js. */
  let STERREN = { producten: {}, winkels: {} }; try { STERREN = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/boom/sterren.json'), 'utf8')); } catch (e) {}
  const HIST = require('./prijs/historie.js'); let H30 = null, nLaag30 = 0;
  if (HIST.AAN) { const nNot = HIST.noteer(alle); H30 = HIST.lees(); console.log('prijsgeschiedenis: ' + nNot + ' verse prijzen genoteerd'); }
  for (const p of alle) {
    const l = {}, d = {};
    for (const k of Object.keys(p)) (DETAILS.indexOf(k) === -1 ? l : d)[k] = p[k];
    /* WIJZER (11-11-2026): wat in een handgekozen top staat (de etalage) houdt in de lijst één korte zin 'waarom' (veld kort), voor op de kaart in de nieuwe opzet. */
    /* Dark Nova (24-11-2026, GO Marius): bij baby- en peuterspeelgoed telt de minimumleeftijd in maanden uit de verkooptekst ('Vanaf 18 maanden') zwaarder dan [0,2].
       Veld mnd: op de kaart 'vanaf 18 mnd' en op de babypagina's naar achteren vanaf 12 maanden (LK.nova in gedeeld.js). */
    if (p.waarom && (!p.leeftijd || p.leeftijd[0] < 3) && /speelgoed|spellen-puzzels|kinderboeken/.test(String(p.cat || '') + ' ' + String(p.vak || '') + ' ' + String(p.afd || ''))) {
      const mm = /vanaf (\d{1,2}) maanden|(\d{1,2}) ?maanden ?\+|\b(\d{1,2}) ?m\+/i.exec(p.waarom); const n = mm ? +(mm[1] || mm[2] || mm[3]) : 0;
      if (n >= 6 && n <= 36) l.mnd = n;
    }
    if (l.waarom && !p.favoriet && !p.eigen && !GIDS_IDS.has(p.id)) { d.waarom = l.waarom; if (ETALAGE_IDS.has(p.id)) l.kort = eersteZin(l.waarom); delete l.waarom; }
    /* Daisycon-product? Klein vlaggetje voor de lijsten (de link zelf staat in details). Zie daisyconLaag() in app.js. */
    if (/^https?:\/\/(lt45|fr135|bdt9|glp8|ds1|jdt8|rkn3|jf79)\.n[le]t?\/c\/|^https?:\/\/aff\.svinando\.be\/c\//.test(p.url || '')) l.dc = 1;
    if (p.varianten && p.varianten.length > 1) l.kleuren = p.varianten.length; // kaartje: 'x kleuren'
    /* 17-11-2026: zelf gekozen in de Superkeurkamer (herkomst staat in details); klein vlaggetje voor de proef AFWISSELING in app.js (MIX). */
    if (p.herkomst === 'superkeurkamer') l.zk = 1;
    /* STERREN (1-12-2026, GO Marius): echte beoordelingen die de winkel zelf op zijn productpagina zet (scripts/boom/sterren.json, bijgewerkt door de
       prijswacht). Alleen vanaf 3 beoordelingen en hooguit 21 dagen na het nakijken; omgerekend naar 5 sterren. Veld st = [waarde, aantal]. */
    { const x = STERREN.producten[p.id]; if (x && x[1] >= 3 && x[2] > 0 && x[6] !== 1 && (x[4] || p.shop) === p.shop && (Date.now() - Date.parse(x[3])) < 21 * 864e5) l.st = [Math.round(x[0] / x[2] * 50) / 10, x[1]]; }
    /* 29-11-2026: nieuw uit de Superkeurkamer (keuzes van Nova, Claude en Marius, herkomst markt-*): vaste plekken in de eerste 24 tot en met 20 december (nieuwErin in gedeeld.js). */
    /* 29-11-2026 avond: alleen met een nette naam (scripts/keurkamer/markt/nettetitel.js); rommelige winkelnamen pas vooraan als ze zijn rechtgezet. */
    if (/^markt-/.test(p.herkomst || '') && Date.now() < Date.parse('2026-12-21T00:00:00+01:00') && NETTE_TITEL.netjes(p)) l.nk = 1;
    /* 17-11-2026 (WINKELTJE, homepage): foto met een witte achtergrond (rand van 8% voor 97% wit, nieuw/winkel/wit.js). Die staat los op de plank; de rest als doosje. */
    if (WIT_IDS.has(p.id)) l.wt = 1;
    /* 17-11-2026 POKÉMON-HOEK: een Pokémon-product in een ander vakje (Knuffels, Mokken, LEGO ...) staat óók in de hoek, bij dit vakje (scripts/boom/pokemon.js). */
    { const p2 = POKE.tweedePlek(p); if (p2) l.p2 = p2; }
    /* 17-11-2026 HELLO KITTY-HOEK: zelfde, maar dan voor de groep Hello Kitty & vriendjes (veld p3, scripts/boom/hellokitty.js). */
    { const p3 = HK.derdePlek(p); if (p3) l.p3 = p3; }
    /* 17-11-2026 KPOP DEMON HUNTERS-HOEK: veld p4 (scripts/boom/kpop.js). */
    { const p4 = KP.vierdePlek(p); if (p4) l.p4 = p4; }
    /* 17-11-2026 ONE PIECE & ANIME-HOEK: veld p5 = het vakje van de serie (scripts/boom/anime.js). */
    { const p5 = AN.vijfdePlek(p); if (p5) l.p5 = p5; }
    /* 9-11-2026 (wens Marius): op heren-pagina's geen roze foto. UIT sinds 20-11-2026 (Marius: 'kleur bepaalt niet voor wie een cadeau geschikt is'). Weer aan: LK_ROZE_HEM=1 bij de bouw. */
    if (process.env.LK_ROZE_HEM === '1' && p.varianten && p.varianten.length > 1 && (p.voor || []).indexOf('hem') !== -1) {
      const ROZE = /roze|pink|ros[eé]\b|rozé|lila|lavendel|paars|purple|blush/i;
      const hoofd = p.varianten.filter((v) => v && v.beeld === p.beeld)[0];
      const hoofdRoze = hoofd ? ROZE.test(hoofd.kleur || '') : ROZE.test((p.titel || '') + ' ' + (p.winkelUrl || ''));
      const ander = p.varianten.filter((v) => v && v.beeld && v.beeld !== p.beeld && !ROZE.test(v.kleur || '') && !ROZE.test(v.winkelUrl || ''))[0];
      if (hoofdRoze && ander) l.beeldHem = ander.beeld;
    }
    /* Snelheid (31-10-2026): de standaardwaarden laten we weg; het laadscript hieronder vult ze weer in. Zo is het bestand ~15% kleiner en sneller te lezen. */
    if (l.beeld === 'images/producten/' + l.id) delete l.beeld;
    if (l.status === 'goedgekeurd') delete l.status;
    if (typeof l.rang === 'number') l.rang = Math.round(l.rang * 100) / 100; /* 2 decimalen is genoeg voor de volgorde */
    /* Snelheid (5-11-2026): de meest voorkomende waarden laten we weg; het laadscript vult ze weer in (zie hieronder). */
    if (l.nieuw === true) delete l.nieuw; else if (l.nieuw === undefined) l.nieuw = false;
    if (Array.isArray(l.ookIn) && !l.ookIn.length) delete l.ookIn;
    if (l.shop === 'bol') delete l.shop;
    if (JSON.stringify(l.moment) === '["kerst","sinterklaas","verjaardag"]') delete l.moment;
    /* 13-11-2026 (grote keuring, GO Marius): op de kaart in een lijst alleen een doorgestreepte prijs als de prijs vers is (hooguit 7 dagen oud,
       zelfde regel als prijsOud() in app.js). De productpagina toonde een oude korting al niet; nu de lijsten ook niet. Na een verse controle komt hij vanzelf terug. */
    if (l.oudePrijs) { const dd = p.gecontroleerd || p.sinds, t = Date.parse(dd || ''); if (!dd || !isFinite(t) || Date.now() - t > 7 * 864e5) { d.vanOud = l.oudePrijs; delete l.oudePrijs; nVanOud++; } } /* vanOud (in de details): de van-prijs blijft bewaard voor de nazorg (effectief-site.js), de site toont hem niet */
    /* Eerlijke deal uit onze eigen prijsgeschiedenis, alleen als de winkel zelf geen van-prijs geeft. */
    if (H30 && !l.oudePrijs && p.status === 'goedgekeurd' && !p.samengevoegd) { const dl = HIST.deal(H30, p.id, p.prijs); if (dl) { l.oudePrijs = dl.van; l.laag30 = 1; d.laag30 = dl; nLaag30++; } }
    /* 6-12-2026 (Marius: 'dit zijn sinterklaas cadeaus, die mogen van de website'): na pakjesavond tot half oktober zijn cadeaus die echt bij
       Sinterklaas horen (chocoladeletters, pepernoten, Sint-boeken en -puzzels, Siepie) stil (niet in lijsten) en ook niet te vinden met zoeken (sz).
       De productpagina blijft bestaan; volgend seizoen (vanaf 15-10) komen ze vanzelf terug. Uit: LK_SINT_ALTIJD=1 bij de bouw. */
    if (SINT_UIT && p.status === 'goedgekeurd' && isSint(p)) { l.stil = 1; l.sz = 1; nSint++; }
    lean.push(l); det[p.id] = d;
  }
  if (SINT_UIT) console.log('Sinterklaas buiten het seizoen verborgen: ' + nSint);
  console.log('korting niet in de lijst omdat de prijs ouder is dan 7 dagen: ' + nVanOud + ' | deal uit eigen prijsgeschiedenis (lager dan de laagste prijs van 30 dagen): ' + nLaag30);
  /* Snelheid (31-10-2026): JSON.parse van een tekst is in browsers een stuk sneller dan het lezen van een JavaScript-object van 2,5 MB.
     De tekst staat tussen enkele quotes; alleen \ en ' hoeven dan ontsnapt te worden. */
  /* Lange woorden netjes afbreken op de telefoon (11-11-2026): alleen de woorden die nu in een titel staan gaan mee.
     De tabel staat in scripts/boom/afbreek.json (gemaakt met scripts/afbreek/maak.js, met de hand nagelezen). */
  let afbreek = '';
  try {
    const tab = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/boom/afbreek.json'), 'utf8'));
    const gezien = {};
    for (const p of lean) for (const w of (p.titel || '').match(/[A-Za-zÀ-ÿ]{13,}/g) || []) { const k = w.toLowerCase(); if (typeof tab[k] === 'string' && /^[a-zà-ÿ-]+$/.test(tab[k]) && tab[k].replace(/-/g, '') === k) gezien[k] = tab[k]; }
    afbreek = Object.keys(gezien).sort().map(k => gezien[k]).join('|');
  } catch (e) { console.log('afbreek.json niet gelezen (titels breken dan gewoon af): ' + e.message); }
  /* Snelheid (12-11-2026, GO Marius): de lijst was 4,8 MB (690 KB ingepakt) en moest op elke lijstpagina binnen zijn voor de knoppen werken.
     1. Afgekeurde, uitverkochte en samengevoegde producten (ruim 2.000) houden alleen wat nog nodig is: naam, prijs, winkel en plek
        (voor het doorsturen van hun oude adres en het voorkomen van dubbelen), en bij samengevoegd het nieuwe id.
     2. Waarden die heel vaak terugkomen (de plek cat/sub/afd/groep/vak, momenten, voor wie, extra vakjes, datum, winkel, merk ...)
        staan één keer in een tabel; het product noemt alleen het nummer. Het laadscript hieronder zet alles terug zoals het was,
        dus app.js, gedeeld.js en alle controles zien precies dezelfde producten als eerst. */
  const HOUD = ['id', 'status', 'samengevoegd', 'titel', 'prijs', 'shop', 'cat', 'sub', 'afd', 'groep', 'vak', 'beeld', 'merk'];
  for (const l of lean) if (l.status === 'afgekeurd' || l.status === 'uitverkocht' || l.status === 'samengevoegd') for (const k of Object.keys(l)) if (HOUD.indexOf(k) === -1) delete l[k];
  const TAB = [], tabNr = {};
  const nr = (v) => { const s = JSON.stringify(v); if (!(s in tabNr)) { tabNr[s] = TAB.length; TAB.push(v); } return tabNr[s]; };
  const PLEK = ['cat', 'sub', 'afd', 'groep', 'vak'];
  const VELD = ['moment', 'voor', 'ookIn', 'tags', 'soort', 'nietBij', 'nietOp', 'sinds', 'shop', 'merk', 'keuzeLabel', 'keuzeMeervoud', 'leeftijd', 'km'];
  const kort = lean.map((l) => {
    const o = {};
    for (const k of Object.keys(l)) {
      if (PLEK.indexOf(k) !== -1) continue;
      o[k] = (VELD.indexOf(k) !== -1 && l[k] !== undefined && l[k] !== null && typeof l[k] !== 'number' && typeof l[k] !== 'boolean') ? nr(l[k]) : l[k];
    }
    if (PLEK.some((k) => l[k] !== undefined)) o.pl = nr(PLEK.map((k) => l[k] === undefined ? null : l[k]));
    return o;
  });
  /* Een getal in een tabelveld betekent 'zie de tabel'. Dat werkt alleen als die velden zelf nooit een getal zijn: dat bewaken we hier. */
  for (const l of lean) for (const k of VELD) if (typeof l[k] === 'number') throw new Error('splits-producten: veld ' + k + ' is een getal bij ' + l.id + '; haal het uit VELD');
  const ontsnap = (s) => "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(new RegExp(String.fromCharCode(0x2028), 'g'), '\\u2028').replace(new RegExp(String.fromCharCode(0x2029), 'g'), '\\u2029') + "'";
  /* 24-11-2026 (sneller, Marius: 'minder zwaar, sneller'): naast producten-lean.js (alles, voor de controles, de keurkamers en de nachtrun) komt
     producten-site.js: dezelfde lijst zonder de afgekeurde producten (ongeveer 4.900). Die laadt de site. Nergens op de site wordt een afgekeurd
     product getoond of gebruikt (overal geldt status 'goedgekeurd'), en hun oude adressen sturen al door vanuit de gebouwde pagina's.
     Uitverkochte producten (pagina 'lijkt hierop') en samengevoegde (doorsturen naar het product dat blijft) blijven erin. */
  const winkelSter = () => { const o = {}; for (const [w, x] of Object.entries(STERREN.winkels || {})) if (x[1] >= 10 && x[2] > 0 && (Date.now() - Date.parse(x[4])) < 30 * 864e5) o[w] = [Math.round(x[0] / x[2] * 50) / 10, x[1], x[3] || '']; return o; };
  const schrijfLijst = (bestand, lijst) => { const json = '[' + lijst.map(p => JSON.stringify(p)).join(',') + ']';
  const letterlijk = ontsnap(json);
  fs.writeFileSync(path.join(ROOT, 'assets/js/' + bestand), '/* Gemaakt door scripts/splits-producten.js uit producten.js – niet met de hand bewerken. */\nwindow.LK_PRODUCTEN = JSON.parse(' + letterlijk + ');\n' +
    '(function (L, T, V) { for (var i = 0; i < L.length; i++) { var p = L[i], k, v, j;\n' +
    '  if (p.pl !== undefined) { v = T[p.pl]; for (j = 0; j < 5; j++) if (v[j] !== null) p[["cat", "sub", "afd", "groep", "vak"][j]] = v[j]; delete p.pl; }\n' +
    '  for (j = 0; j < V.length; j++) { k = V[j]; if (typeof p[k] === "number") { v = T[p[k]]; p[k] = Array.isArray(v) ? v.slice() : (v && typeof v === "object" ? JSON.parse(JSON.stringify(v)) : v); } }\n' +
    '  if (p.beeld === undefined) p.beeld = "images/producten/" + p.id; if (!p.status) p.status = "goedgekeurd"; if (p.nieuw === undefined) p.nieuw = true; else if (p.nieuw === false) delete p.nieuw; if (!p.ookIn) p.ookIn = []; if (!p.shop) p.shop = "bol"; if (!p.moment) p.moment = ["kerst", "sinterklaas", "verjaardag"]; } })(window.LK_PRODUCTEN, JSON.parse(' + ontsnap(JSON.stringify(TAB)) + '), ' + JSON.stringify(VELD) + ');\n' +
    'window.LK_AFBREEK = "' + afbreek + '";\n' +
    /* STERREN (1-12-2026): beoordeling van de hele winkel (Trustpilot, Kiyoh ...), alleen onder de winkelknop op de productpagina, nooit als productsterren. */
    'window.LK_WINKELSTER = ' + JSON.stringify(winkelSter()) + ';\n' +
    /* 18-11-2026: welke vakjes een eigen bestand 'Meer in onze winkels' hebben (assets/zoek/w/). Zonder bestand vroeg de app het toch op (404). */
    'window.LK_ZOEKW = "' + zoekW() + '";\n' +
    /* Snelheid (31-10-2026): dit bestand laadt nu 'async' (zie sjabloon.html); de site wacht op dit seintje. */
    'try { window.dispatchEvent(new Event("lk-producten")); } catch (e) { var ev = document.createEvent("Event"); ev.initEvent("lk-producten", false, false); window.dispatchEvent(ev); }\n'); };
  schrijfLijst('producten-lean.js', kort);
  schrijfLijst('producten-site.js', kort.filter((o, i) => lean[i].status !== 'afgekeurd'));
  fs.writeFileSync(path.join(ROOT, 'assets/js/producten-details.js'), '/* Gemaakt door scripts/splits-producten.js uit producten.js – niet met de hand bewerken. */\nwindow.LK_DETAILS = ' + JSON.stringify(det) + ';\n');
  /* GIDS ADVIES (26-11-2026, Operatie AI-vindbaarheid 001): 'voor wie' en 'liever niet als' van de cadeaus in de gidsen, apart, alleen op /gids/ geladen
     (sjabloon.html). Zo staat het advies in de gebouwde gids (ook zonder JavaScript) zonder dat elke pagina het grote detailbestand nodig heeft. */
  const ga = {}; lean.forEach(l => { const d = det[l.id]; if (!l.status && GIDS_IDS.has(l.id) && d && d.advies && (d.advies.voor || d.advies.niet)) ga[l.id] = [d.advies.voor || '', d.advies.niet || '']; });
  /* 20-12-2026 (keuring Marius: 'Bijgewerkt november 2026' op kerstgidsen): de datum waarop de gids echt veranderde, uit scripts/seo/lastmod.json */
  function gidsDatum() {
    const M = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
    let lm = {}; try { lm = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/seo/lastmod.json'), 'utf8')); } catch (e) {}
    const uit = {};
    Object.keys(lm).forEach(k => { const m = k.match(/^\/gids\/([a-z0-9-]+)\/$/), d = lm[k] && lm[k].d; if (m && /^\d{4}-\d\d-\d\d$/.test(d || '')) uit[m[1]] = +d.slice(8) + ' ' + M[+d.slice(5, 7) - 1] + ' ' + d.slice(0, 4); });
    return 'window.LK_GIDS_DATUM = ' + JSON.stringify(uit) + ';\n';
  }
  fs.writeFileSync(path.join(ROOT, 'assets/js/gidsadvies.js'), '/* Gemaakt door scripts/splits-producten.js – niet met de hand bewerken. */\nwindow.LK_GIDS_ADVIES_DATA = ' + JSON.stringify(ga) + ';\n' + gidsDatum());
  return lean.length;
}
if (require.main === module) console.log(splits(), 'producten gesplitst');
try { require('./vak-regels.js')(); } catch (e) { console.log('vak-regels niet geschreven:', e.message); }
module.exports = splits;
