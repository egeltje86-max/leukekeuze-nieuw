/* 3.0 nieuwe boom (4-11-2026): zet bij elk product de plek in de nieuwe boom (afd > groep > vak).
   Bron: scripts/boom/plaatsing.json (gemaakt door verwerk.py: regels + AI-keuring). Staat een product er (nog) niet in,
   dan kiezen we de plek via zijn oude vakje (oud-naar-nieuw.json). p.cat/p.sub blijven het oude vakje, zodat VONK,
   Voor wie, gelegenheden en zoeken gewoon blijven werken. Wordt aangeroepen door splits-producten.js. */
const fs = require('fs'), path = require('path');
let PL = {}, OUD = {};
try { PL = JSON.parse(fs.readFileSync(path.join(__dirname, 'plaatsing.json'), 'utf8')); } catch (e) {}
try { OUD = JSON.parse(fs.readFileSync(path.join(__dirname, 'oud-naar-nieuw.json'), 'utf8')); } catch (e) {}
/* Reparaties 5-11-2026 (GO Marius, na de sitecontrole): partnerlinks voor producten die een gewone winkellink hadden,
   een vakje voor producten zonder vakje, en dubbele producten samenvoegen (de goedkoopste blijft). Zie correcties.json. */
let COR = { links: {}, vak: {}, samen: {} };
/* 11-11-2026 (Marius: 'uitzondering, het zijn Black Friday-deals, die zijn altijd enorm afgeprijsd'): de deals die Marius zelf koos
   (LK_TOPKEUZE['/collectie/black-friday'] in topkeuze.js) mogen een doorgestreepte prijs tot 70% korting tonen; voor al het andere is de grens 50%. */
const BF_EIGEN = {};
/* 17-11-2026: grove grappen niet bij Sinterklaas, Kerst en de budgetpagina's (zie verderop) */
const GROF = /f[u*]ck|\bkut\b|lekker pik|pleur op|sexy as hell|ben je dronken|piemel|\bpenis|borstmok|\bbitch(es)?\b|middelvinger|shit happens|bullshit|\bjoint\b/i;
const GROF_NIET = /^cadeaus\/(sinterklaas|kerst|onder-10|onder-15|sint-onder-10|sint-onder-15|schoencadeautjes)$/;
const GROF_MAG = { 'dvzn-871551': 1 };
/* 20-11-2026 (Cadeaukeurmeester fase 2, Nova): een extra plek 'Met naam' alleen als je het cadeau echt persoonlijk maakt (naam, letter, datum,
   foto, eigen tekst, gravure) of als de winkel alleen persoonlijke cadeaus maakt. Zelfde woorden als 'Met naam' in paginaregels.json. */
let PERS_RE = null; try { PERS_RE = new RegExp(JSON.parse(fs.readFileSync(path.join(__dirname, 'paginaregels.json'), 'utf8')).sub['voor/haar/met-naam'].thema, 'i'); } catch (e) {}
const PERS_WINKEL = new Set(['Smartphoto', 'Place the Moment', 'YourSurprise', 'Fotofabriek', 'Ontwerp-zelf', 'Foto-in-glas', 'Kaartje2go', 'Printworks', 'Profotonet']);
const MET_NAAM = { 'cadeaus/met-naam': 1, 'valentijn/met-naam': 1 };
try {
  const m = /LK_TOPKEUZE\["\/collectie\/black-friday"\]\s*=\s*(\[[^\]]*\])/.exec(fs.readFileSync(path.join(__dirname, '..', '..', 'assets', 'js', 'topkeuze.js'), 'utf8'));
  if (m) JSON.parse(m[1]).forEach((id) => { BF_EIGEN[id] = 1; });
} catch (e) {}
/* 11-11-2026 (grote controle, linktest op 137 producten): bij deze winkels geeft de eigen TradeTracker-doorstuurpagina
   (winkel.nl/map/?tt=...&r=...) een 404, terwijl het product gewoon bestaat. De bezoeker kwam op 'pagina niet gevonden' en wij
   kregen niets. Via tc.tradetracker.net komt hij wel goed uit, met dezelfde code. Zelfde lijst als TT_TC in maak-zoekindex.py:
   komt er een winkel bij, zet hem dan op beide plekken. */
const TT_OMWEG = /^https?:\/\/(www\.lookinggoodtoday\.com\/mode\/|www\.surprose\.nl\/ttsurpriserozen\/|www\.toprc\.nl\/rc\/|www\.247jeans\.com\/ttjeans\/)\?/;
function ttOmweg(u) {
  const m = /[?&]tt=(\d+)_(\d+)_(\d+)_([^&]*)/.exec(u), r = /[?&]r=([^&]+)/.exec(u);
  return m && r ? 'https://tc.tradetracker.net/?c=' + m[1] + '&m=' + m[2] + '&a=' + m[3] + '&r=' + m[4] + '&u=' + r[1] : u;
}
const OUDP = { kind: 'cadeaus/voor-kinderen', kinderen: 'cadeaus/voor-kinderen', haar: 'cadeaus/voor-haar', hem: 'cadeaus/voor-hem', collega: 'cadeaus/collega', baby: 'cadeaus/baby-kraam', 'opa-oma': 'cadeaus/opa-oma' };
try { COR = JSON.parse(fs.readFileSync(path.join(__dirname, 'correcties.json'), 'utf8')); } catch (e) {}
const { zonderClaim, zinnen } = require('./prijsclaim.js'); const SINT_NU = (() => { const n = process.env.LK_DATUM ? new Date(process.env.LK_DATUM) : new Date(), md = (n.getMonth() + 1) * 100 + n.getDate(); return md >= 1015 && md <= 1205; })(); const CLAIM_WEG = { n: 0 };
let TERUG4 = {}; try { TERUG4 = JSON.parse(fs.readFileSync(path.join(__dirname, 'verhuisd.json'), 'utf8')).terug || {}; } catch (e) {}
function plaats(p) {
  const x = PL[p.id];
  const cat0 = p.cat, sub0 = p.sub;
  if (x) {
    p.afd = x.a; p.groep = x.g; if (x.v) p.vak = x.v;
    if (x.oud) { const d = x.oud.split('/'); p.cat = d[0]; p.sub = d[1]; }
    if (x.ook) p.ookIn = Array.from(new Set((p.ookIn || []).concat(x.ook)));
    if (typeof x.c === 'number') p.wil = x.c;
    if (typeof x.r === 'number') p.rang = x.r; /* hoe hoog in 'Aanbevolen' (scripts/boom/rang.py) */ /* hoe graag klanten dit willen (AI-keuring, 0-100) */
  } else {
    const o = OUD[p.cat + '/' + p.sub];
    if (o) { p.afd = o[0]; p.groep = o[1]; if (o[2]) p.vak = o[2]; }
  }
  const l = (COR.links || {})[p.id]; if (l) { p.url = l.url; if (!p.winkelUrl) p.winkelUrl = l.winkelUrl; }
  let v = (COR.vak || {})[p.id]; if (v) { const t = TERUG4[v.join('/')]; if (t) v = t.split('/'); /* 4.0: een vakje in de nieuwe indeling eerst terug naar zijn oude naam; splits-producten zet het daarna op de nieuwe plek */ p.afd = v[0]; p.groep = v[1]; p.vak = v[2]; if (x && x.oud && v[0] !== x.a && cat0) { p.cat = cat0; p.sub = sub0; } /* 13-11-2026: met de hand verplaatst = de AI-plek klopte niet, dus ook zijn oude label niet (een Hello Kitty-blindbox en een chemieset stonden als 'bier'); dan het label uit producten.js */ }
  const z = (COR.samen || {})[p.id]; if (z && p.status === 'goedgekeurd') { p.status = 'samengevoegd'; p.samengevoegd = z; }
  const t = (COR.tekst || {})[p.id]; if (t) p.waarom = t;
  if (p.waarom) { const w0 = p.waarom; p.waarom = zonderClaim(w0); if (p.waarom !== w0) CLAIM_WEG.n++; }
  /* 12-12-2026 (ordening, Marius 'go'): buiten de Sinterklaastijd (15-10 t/m 5-12) geen zinnen over 'in de schoen' in de vaste tekst. Blijft er niets over, dan de oude tekst. */
  if (p.waarom && !SINT_NU && /in de schoen|schoen zetten|schoencadeau/i.test(p.waarom)) { const z = zinnen(p.waarom), over = z.filter((x) => !/in de schoen|schoen zetten|schoencadeau/i.test(x)); if (over.length) p.waarom = over.join(' ').trim(); } /* 18-11-2026: geen 'Nu 30% korting' of 'Van €80 naar €68' in vaste teksten (scripts/boom/prijsclaim.js) */
  const ti = (COR.titel || {})[p.id]; if (ti) p.titel = ti;
  const adv = (COR.advies || {})[p.id]; if (adv) { p.advies = Object.assign({}, adv); ['voor', 'niet'].forEach((k) => { if (p.advies[k]) p.advies[k] = zonderClaim(p.advies[k]); }); } /* 19-11-2026 GOOGLE-HERSTEL: eigen cadeau-advies (voor wie, liever niet als, ook goed, meer ideeën) */
  const vb = (COR.voorErbij || {})[p.id]; if (vb) { p.voor = (p.voor || []).slice(); for (const x of vb) if (p.voor.indexOf(x) === -1) p.voor.push(x); } /* nakijkbeurt 6-11-2026: voor-wie erbij */
  const oi = (COR.ookInErbij || {})[p.id]; if (oi) { p.ookIn = (p.ookIn || []).slice(); for (const x of oi) if (p.ookIn.indexOf(x) === -1) p.ookIn.push(x); } /* 13-11-2026: met de hand gekozen voor een gelegenheid (bijv. 'cadeaus/kerst', 'valentijn/voor-haar') */
  const tb = (COR.tagErbij || {})[p.id]; if (tb) { p.tags = (p.tags || []).slice(); for (const x of tb) if (p.tags.indexOf(x) === -1) p.tags.push(x); } /* 10-11-2026: tag erbij (bijv. 'origineel' voor de etalage Originele cadeaus) */
  const mwg = (COR.momentWeg || {})[p.id]; if (mwg) { const zonder = (l) => l.filter((x) => mwg.indexOf(x) === -1); if (Array.isArray(p.moment)) p.moment = zonder(p.moment); if (Array.isArray(p.tags)) p.tags = zonder(p.tags); } /* 23-12-2026 (keuze Marius): label van een moment eraf (bijv. 'valentijn'); het cadeau blijft op de site */
  const w = (COR.voorWeg || {})[p.id];
  if (w) { p.voor = (p.voor || []).filter((x) => w.indexOf(x) === -1); p.ookIn = (p.ookIn || []).filter((x) => !w.some((l) => OUDP[l] === x)); }
  const s = (COR.status || {})[p.id]; if (s && p.status === 'goedgekeurd') { p.status = s; p.uitverkochtSinds = p.uitverkochtSinds || '2026-11-05'; }
  const sh = (COR.shop || {})[p.id]; if (sh) { p.shop = sh[0]; if (sh[1]) p.verzendNoot = sh[1]; else delete p.verzendNoot; if (sh[2]) p.winkelUrl = sh[2]; }
  if (TT_OMWEG.test(p.url || '')) p.url = ttOmweg(p.url);
  if (TT_OMWEG.test(p.winkelUrl || '')) { const r0 = /[?&]r=([^&]+)/.exec(p.winkelUrl); if (r0) { try { p.winkelUrl = decodeURIComponent(r0[1]); } catch (e) {} } }
  const gz = (COR.gezien || {})[p.id]; if (gz && (!p.gecontroleerd || gz > p.gecontroleerd)) p.gecontroleerd = gz; /* 8-11-2026: controledatum uit de nazorg */
  const pr = (COR.prijs || {})[p.id]; if (pr) { p.prijs = pr[0]; if (pr[1] && pr[1] > pr[0]) p.oudePrijs = pr[1]; else delete p.oudePrijs; }
  if (p.oudePrijs && !(p.oudePrijs > p.prijs)) delete p.oudePrijs; /* geen 'van-prijs' die niet hoger is */
  if (p.oudePrijs && Math.round((1 - p.prijs / p.oudePrijs) * 100) > (BF_EIGEN[p.id] ? 70 : 50)) delete p.oudePrijs; /* precies 50% (24,99 van 49,99) mag blijven */ /* 11-11-2026 (grote controle, OK Marius): de grens is 50% in plaats van 70%. Een hogere korting is bijna altijd een adviesprijs uit de feed die wij niet kunnen nagaan; de prijs zelf blijft gewoon staan. */ if (p.oudePrijs && (p.shop === 'Watch Enclave' || p.shop === 'Joybuy' || p.shop === 'Timeshop24')) delete p.oudePrijs; /* 24-11-2026 (Black Friday-check): ook Joybuy (adviesprijs, zie CLAUDE.md §59) en Timeshop24 (Duitse UVP) tonen geen van-prijs; 'Echt lager' uit onze eigen prijsgeschiedenis blijft wel */ /* 10-11-2026 (idee J, ACM): de van-prijs van Watch Enclave is een adviesprijs die we niet kunnen nagaan */ /* 10-11-2026 (ACM): meer dan 70% korting is bijna altijd een adviesprijs, dan tonen we geen van-prijs */
  /* Ronde Sinterklaas & Kerst (7-11-2026, gekeurd door Marius): 'Uit Kerstcadeaus' / 'Uit Sinterklaas'.
     Het product blijft op de site in zijn eigen vakje, maar staat niet meer op die cadeaupagina. */
  const ni = (COR.nietIn || {})[p.id];
  if (ni) {
    p.ookIn = (p.ookIn || []).filter((x) => ni.indexOf(x) === -1);
    if (ni.indexOf(p.cat + '/' + p.sub) !== -1 && p.afd) { p.cat = p.afd; p.sub = p.groep; }
  }
  /* 17-11-2026 (nachtcontrole): cadeaus met een scheldwoord, gebaar of seksgrap (mokken 'Lekker pik', 'Bakkie pleur op',
     middelvinger-paraplu en -kaars ...) horen alleen bij Grappige cadeaus, in hun eigen vakje en bij hem en haar (regel CLAUDE.md §28).
     Ze stonden ook bij Sinterklaas, Kerst en de budgetpagina's, waar gezinnen kijken. Die vakjes vallen nu weg, en het label kind/tiener ook.
     Uitzondering: het Sinterklaastegeltje van Ditverzinjeniet (een grap over Sinterklaas zelf, stond er al lang). */
  if (GROF.test(p.titel || '') && !GROF_MAG[p.id]) {
    p.ookIn = (p.ookIn || []).filter((x) => !GROF_NIET.test(x));
    if (GROF_NIET.test(p.cat + '/' + p.sub) && p.afd) { p.cat = p.afd; p.sub = p.groep; }
    if (Array.isArray(p.voor)) p.voor = p.voor.filter((x) => ['kind', 'kinderen', 'tiener', 'tieners', 'baby'].indexOf(x) === -1);
  }
  if (v && v[0] === 'christelijk') p.cat = 'christelijk'; /* christelijk alleen bij Christelijk (regel Marius) */
  if (p.cat === 'geuren-verzorging' && p.afd && p.afd !== 'beauty-verzorging') { p.cat = p.afd; p.sub = p.groep; } /* 10-11-2026: een oud vakje Geuren & verzorging mag geen koekjes, servies of speelgoed op de parfumpagina's zetten */
  /* Budgetbelofte (8-11-2026, Fable-opdracht P0): een vak dat 'onder €X' belooft mag geen duurder product laten zien.
     Het product blijft gewoon op de site in zijn eigen vakje; alleen het budgetvakje valt weg. Uitdeelverpakkingen (per stuk goedkoop) mogen blijven. */
  if (PERS_RE && (p.ookIn || []).some((x) => MET_NAAM[x]) && !PERS_RE.test(p.titel || '') && !/\bjullie\b/i.test(p.titel || '') /* 23-12-2026: 'mok met jullie foto' is ook persoonlijk */ && !PERS_WINKEL.has(p.shop)) p.ookIn = p.ookIn.filter((x) => !MET_NAAM[x]);
  const BUDGET = { 'cadeaus/onder-15': 15, 'cadeaus/sint-onder-15': 15, 'cadeaus/onder-10': 10, 'cadeaus/sint-onder-10': 10, 'christelijk/onder-25': 25 };
  if (typeof p.prijs === 'number' && !(p.tags || []).includes('uitdelen')) {
    /* 20-11-2026 (Nova): 'onder €15' betekent onder, dus een product van precies €15,00 valt er ook uit. */
    p.ookIn = (p.ookIn || []).filter((x) => !(BUDGET[x] && p.prijs >= BUDGET[x]));
    const eigen = p.cat + '/' + p.sub;
    if (BUDGET[eigen] && p.prijs >= BUDGET[eigen]) { if (p.afd && p.afd + '/' + p.groep !== eigen) { p.cat = p.afd; p.sub = p.groep; } else { p.cat = 'cadeaus'; p.sub = eigen.indexOf('sint') !== -1 ? 'sinterklaas' : 'kerst'; } }
  }
  /* Leeftijd en veiligheid (8-11-2026, Fable P0-2): speelgoed vanaf 3 jaar (of met kleine onderdelen) hoort niet in een babyselectie.
     Het product blijft op de site; alleen het label 'baby' en het vakje Baby & kraam vallen weg. Zit het in Baby & peuter en hoort het
     eigenlijk in een ander vak (afd/groep), dan gaat het daarheen. Onbekende leeftijd + speelgoed = ook niet bij baby (voorzichtig). */
  /* 8-11-2026 (controle Opus): alleen speelgoed-leeftijden (3 t/m 15). 18+ is een cadeau voor de ouders (zwangerschap, mama) en hoort juist wél bij Baby & kraam. */
  if (p.leeftijd && p.leeftijd[0] >= 3 && p.leeftijd[0] < 16) {
    p.voor = (p.voor || []).filter((x) => x !== 'baby');
    p.ookIn = (p.ookIn || []).filter((x) => x !== 'cadeaus/baby-kraam');
    if (p.cat === 'cadeaus' && p.sub === 'baby-kraam' && p.afd) { p.cat = p.afd; p.sub = p.groep; }
    if (p.cat === 'speelgoed' && p.sub === 'baby-peuter' && p.afd && p.afd + '/' + p.groep !== 'speelgoed/baby-peuter') { p.cat = p.afd; p.sub = p.groep; }
  }
  return p;
}
module.exports = { plaats, CLAIM_WEG };
