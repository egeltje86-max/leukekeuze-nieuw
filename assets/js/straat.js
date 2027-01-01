/* CADEAUSTRAAT als homepage (21-11-2026, GO Marius: 'zet de cadeau website live, zet hem netjes over zodat Google niks merkt').
   De homepage is een winkelstraat: elke winkel is een groep afdelingen van de site, met in de etalage echte cadeaus en binnen meteen vier
   cadeaus per afdeling (dezelfde productkaart als overal). Alle adressen blijven gelijk: de straat gebruikt alleen #-adressen
   (#winkel-speelgoedwinkel-voor-tiener-tot-25), die Google niet als losse pagina's ziet. Beelden van Nova: images/straat/.
   Gemaakt uit het voorbeeld nieuw/straat/ (klassen met 'sh-' waar de site dezelfde naam al gebruikt; data-sh-… voor de knoppen).
   Uit: window.LK_STRAAT_AAN = false (dan weer de oude homepage). Testen zonder: ?proef=straat-uit, weer aan: ?proef=straat. */
(function () {
  'use strict';
  var K = null, esc, euro;
  function kernMaken() {
    var ALLES = (window.LK_PRODUCTEN || []).filter(function (p) { return p.status === 'goedgekeurd' && p.beeld && !p.verborgen && (!p.stil || window.LK_STIL_OOK === true); }); /* STIL (22-11-2026): stille producten staan niet in de straat */
    var PER = {}; ALLES.forEach(function (p) { PER[p.id] = p; });
    var TOP = Object.assign({}, window.LK_TOPKEUZE || {}, window.LK_TOPVAST || {});
    return {
      ALLES: ALLES, PER: PER, TOP: TOP,
      esc: function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); },
      euro: function (n) { var s = Number(n).toFixed(2).split('.'); return '€ ' + s[0] + ',' + s[1]; },
      klein: function (p) { return '/' + p.beeld + '-klein.webp'; },
      drank: function (p) { return p.cat === 'dranken' || /wijn|whisk|gin|bier|champagne|prosecco|rum|port/.test((p.vak || '') + ' ' + (p.groep || '')); },
      uitTop: function (k) { return (TOP[k] || []).map(function (id) { return PER[id]; }).filter(Boolean); },
      uniek: function (l) { var g = {}; return l.filter(function (p) { if (!p || g[p.id]) return false; g[p.id] = 1; return true; }); }
    };
  }
  function maak() {
  K = kernMaken(); esc = K.esc; euro = K.euro;
  var GEZ = window.LK_GEZOCHT || {};
  var GROF = /\b(fuck|f\*ck|kut|lul|piemel|pik|seks|sex|tieten|borsten|middelvinger|shit|bitch|klootzak)\b/i;

  /* Seizoen: 'mm-dd' tot en met 'mm-dd' */
  function inSeizoen(s) {
    if (!s) return true;
    var d = new Date(), md = ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    return s[0] <= s[1] ? (md >= s[0] && md <= s[1]) : (md >= s[0] || md <= s[1]);
  }

  /* Een gang: g = 'afd/groep', v = 'afd/groep/vak', hoek = p2..p5 (fanhoeken), top = sleutel van een handgekozen top,
     filter = eigen regel. naar = de echte pagina. */
  var WINKELS = [
    { id: 'pakjeshuis', naam: 'Het Pakjeshuis', zin: 'Alles voor Sinterklaas: de schoen, de lootjes en pakjesavond.', k: '#B3261E', seizoen: ['10-15', '12-05'], label: 'Tot 5 december',
      extra: [['Lootjes trekken', '/lootjes-trekken/', 'h-lootjes-trekken'], ['Sint-gedicht laten maken', '/sint-rijmmachine/', 'h-sint-gedicht']],
      gangen: [
        { naam: 'In de schoen', top: '/collectie/schoencadeautjes', naar: '/collectie/schoencadeautjes', ic: 'nova:cad-schoencadeautjes' },
        { naam: 'Lootjes tot € 15', ook: 'cadeaus/sinterklaas', max: 15, wie: 'volw', top: '/c/cadeaus/sint-onder-15', naar: '/c/cadeaus/sint-onder-15', ic: 'nova:cad-sint-onder-15' },
        { naam: 'Voor de kinderen', ook: 'cadeaus/sinterklaas', wie: 'kind', top: '/voor/kinderen/sinterklaas', naar: '/voor/kinderen/sinterklaas', ic: 'nova:cad-voor-kinderen' },
        { naam: 'Voor tieners', ook: 'cadeaus/sinterklaas', wie: 'tiener', top: '/c/cadeaus/sinterklaas', naar: '/c/cadeaus/sinterklaas', ic: 'images/sub/rond/voor-tieners.webp' },
        { naam: 'Voor hem', ook: 'cadeaus/sinterklaas', wie: 'hem', top: '/c/cadeaus/sinterklaas?voor=hem', naar: '/c/cadeaus/sinterklaas?voor=hem', ic: 'nova:cad-voor-hem' },
        { naam: 'Voor haar', ook: 'cadeaus/sinterklaas', wie: 'haar', top: '/c/cadeaus/sinterklaas?voor=haar', naar: '/c/cadeaus/sinterklaas?voor=haar', ic: 'nova:cad-voor-haar' },
        { naam: 'Chocoladeletters & snoep', v: ['eten-drinken/chocolade-snoep/chocoladeletters', 'eten-drinken/chocolade-snoep/snoep-drop'], naar: '/c/eten-drinken/chocolade-snoep', ic: 'nova:cad-sinterklaas' }
      ] },
    { id: 'kerstmarkt', naam: 'De Kerstmarkt', zin: 'Kerstcadeaus voor iedereen, en alles om je huis gezellig te maken.', k: '#1F5B3A', seizoen: ['11-01', '12-26'], label: 'Tot Kerst',
      gangen: [
        { naam: 'Kerstcadeaus voor haar', ook: 'cadeaus/kerst', wie: 'haar', top: '/c/cadeaus/kerst?voor=haar', naar: '/c/cadeaus/kerst?voor=haar', ic: 'nova:cad-voor-haar' },
        { naam: 'Kerstcadeaus voor hem', ook: 'cadeaus/kerst', wie: 'hem', top: '/c/cadeaus/kerst?voor=hem', naar: '/c/cadeaus/kerst?voor=hem', ic: 'nova:cad-voor-hem' },
        { naam: 'Voor tieners', ook: 'cadeaus/kerst', wie: 'tiener', top: '/c/cadeaus/kerst?voor=tieners', naar: '/c/cadeaus/kerst?voor=tieners', ic: 'images/sub/rond/voor-tieners.webp' },
        { naam: 'Voor de kinderen', ook: 'cadeaus/kerst', wie: 'kind', top: '/c/cadeaus/kerst', naar: '/c/cadeaus/kerst', ic: 'nova:cad-voor-kinderen' },
        { naam: 'Voor opa en oma', ook: 'cadeaus/kerst', wie: 'opa-oma', top: '/c/cadeaus/kerst?voor=opa-oma', naar: '/c/cadeaus/kerst?voor=opa-oma', ic: 'nova:cad-opa-oma' },
        { naam: 'Voor een collega', ook: 'cadeaus/kerst', wie: 'collega', top: '/c/cadeaus/kerst?voor=collega', naar: '/c/cadeaus/kerst?voor=collega', ic: 'nova:cad-collega' },
        { naam: 'Kerst in huis', g: 'wonen/kerstdecoratie', naar: '/c/wonen/kerstdecoratie', ic: 'nova:cad-kerst' }
      ] },
    { id: 'speelgoedwinkel', naam: 'De Speelgoedwinkel', zin: 'Van rammelaar tot racebaan, voor elke leeftijd.', k: '#C8402E', ic: 'speelgoed',
      gangen: [
        { naam: 'LEGO & bouwen', g: 'speelgoed/bouwen' }, { naam: 'Poppen & knuffels', g: 'speelgoed/poppen-knuffels' },
        { naam: 'Auto’s, figuren & treinen', g: 'speelgoed/speelfiguren-voertuigen' }, { naam: 'Baby & peuter', g: 'speelgoed/baby-peuter' },
        { naam: 'Ontdekken & leren', g: 'speelgoed/leren-ontdekken' }, { naam: 'Knutselen', g: 'speelgoed/knutselen' },
        { naam: 'Buiten spelen', g: 'speelgoed/buiten-spelen' }, { naam: 'Verkleden & doen alsof', g: 'speelgoed/rollenspel-verkleden' },
        { naam: 'Spellen voor kinderen', g: 'spellen-puzzels/kinderspellen' }
      ] },
    { id: 'gamewinkel', naam: 'De Game- & fanwinkel', zin: 'Games, Pokémon, anime en alles voor echte fans.', k: '#5B3FA8', ic: 'images/sub/iconen/icoon-elektronica-gaming.webp',
      gangen: [
        { naam: 'Gaming', g: 'elektronica/gaming' },
        { naam: 'Pokémon', g: 'spellen-puzzels/pokemon-verzamelkaarten', hoek: 'p2' },
        { naam: 'One Piece & anime', g: 'speelgoed/one-piece-anime', hoek: 'p5' },
        { naam: 'Hello Kitty & vriendjes', g: 'speelgoed/hello-kitty', hoek: 'p3' },
        { naam: 'KPop Demon Hunters', g: 'speelgoed/kpop-demon-hunters', hoek: 'p4' }
      ] },
    { id: 'grappenmaker', naam: 'De Grappenmaker', zin: 'Cadeaus waar ze meteen om moeten lachen.', k: '#E07A1F', ic: 'images/sub/rond/col-grappige-cadeaus.webp',
      gangen: [
        { naam: 'Voor een collega', ook: 'cadeaus/grappig', wie: 'collega', top: '/collectie/grappige-cadeaus/collega', naar: '/collectie/grappige-cadeaus/collega', ic: 'images/sub/rond/voor-collega.webp' },
        { naam: 'Voor hem', ook: 'cadeaus/grappig', wie: 'hem', top: '/collectie/grappige-cadeaus/hem', naar: '/collectie/grappige-cadeaus/hem', ic: 'images/sub/rond/voor-hem.webp' },
        { naam: 'Voor haar', ook: 'cadeaus/grappig', wie: 'haar', top: '/collectie/grappige-cadeaus/haar', naar: '/collectie/grappige-cadeaus/haar', ic: 'images/sub/rond/voor-haar.webp' },
        { naam: 'Voor tieners', ook: 'cadeaus/grappig', wie: 'tiener', top: '/collectie/grappige-cadeaus/tieners', naar: '/collectie/grappige-cadeaus/tieners', ic: 'images/sub/rond/voor-tieners.webp' },
        { naam: 'Voor kinderen', ook: 'cadeaus/grappig', wie: 'kind', top: '/collectie/grappige-cadeaus/kinderen', naar: '/collectie/grappige-cadeaus/kinderen', ic: 'images/sub/rond/voor-kinderen.webp' }
      ] },
    { id: 'cadeausuper', naam: 'De Cadeausuper', zin: 'Alles kost hier hooguit € 15. Ideaal voor lootjes en de schoen.', k: '#2E8B57', super: 15, naar: '/c/cadeaus/onder-15', ic: 'images/sub/rond/col-kleine-cadeautjes.webp',
      gangen: [
        { naam: 'Speelgoed & spellen', afd: ['speelgoed', 'spellen-puzzels'], ic: 'speelgoed' }, { naam: 'Lampjes & wonen', afd: ['wonen'], ic: 'wonen' },
        { naam: 'Lekkers', afd: ['eten-drinken'], ic: 'eten-drinken' }, { naam: 'Mokken & keuken', afd: ['koken-tafelen'], ic: 'koken-tafelen' },
        { naam: 'Verwennen', afd: ['beauty-verzorging'], ic: 'beauty-verzorging' }, { naam: 'Snufjes & gaming', afd: ['elektronica'], ic: 'elektronica' },
        { naam: 'Sloffen, sokken & tassen', afd: ['mode-sieraden'], ic: 'mode-sieraden' }, { naam: 'Hobby & boeken', afd: ['hobby', 'boeken-media'], ic: 'hobby' }
      ] },
    { id: 'koffiehuis', naam: 'Het Koffiehuis', zin: 'Koffie, thee, koek, stroopwafels en chocolade. En een mooie mok erbij.', k: '#7A4A2A', ic: 'images/sub/iconen/icoon-eten-drinken-chocolade-snoep.webp',
      gangen: [
        { naam: 'Chocolade', v: ['eten-drinken/chocolade-snoep/chocolade'] },
        { naam: 'Koek & stroopwafels', v: ['eten-drinken/chocolade-snoep/koekjes-stroopwafels'] },
        { naam: 'Mokken & bekers', v: ['koken-tafelen/mokken-glazen/mokken-theeglazen'] },
        { naam: 'Snoep & drop', v: ['eten-drinken/chocolade-snoep/snoep-drop', 'eten-drinken/chocolade-snoep/snoep-met-een-boodschap'], naar: '/c/eten-drinken/chocolade-snoep' },
        { naam: 'Koffie & thee', v: ['eten-drinken/lekkernijen/koffie', 'eten-drinken/lekkernijen/thee', 'eten-drinken/lekkernijen/warme-chocolademelk'], naar: '/c/eten-drinken/lekkernijen' },
        { naam: 'Koffiezetten & theepotten', g: 'koken-tafelen/koffie-thee-zetten' },
        { naam: 'Pakketten & door de brievenbus', v: ['eten-drinken/cadeaupakketten/cadeaupakketten-manden', 'eten-drinken/cadeaupakketten/brievenbuscadeaus'], naar: '/c/eten-drinken/cadeaupakketten', ic: 'nova:col-cadeaupakketten' }
      ] },
    { id: 'woonwinkel', naam: 'De Woonwinkel', zin: 'Lampjes, kaarsen, plaids en dingen die een huis gezellig maken.', k: '#6E8B6A', ic: 'wonen',
      gangen: [
        { naam: 'Lampjes & licht', g: 'wonen/verlichting' }, { naam: 'Kaarsen & geur', g: 'wonen/kaarsen-geur' },
        { naam: 'Plaids & kussens', g: 'wonen/woontextiel' }, { naam: 'Decoratie', g: 'wonen/woondecoratie' },
        { naam: 'Met je eigen foto', g: 'wonen/foto-persoonlijk' }
      ] },
    { id: 'parfumerie', naam: 'De Parfumerie', zin: 'Geurtjes, verwensets en alles voor een rustig moment.', k: '#B0577A', ic: 'beauty-verzorging',
      gangen: [
        { naam: 'Parfum', g: 'beauty-verzorging/parfum' }, { naam: 'Cadeausets', g: 'beauty-verzorging/giftsets' },
        { naam: 'Bad, huid & spa', g: 'beauty-verzorging/bad-huid-spa' }, { naam: 'Haar & make-up', g: 'beauty-verzorging/make-up-haar' },
        { naam: 'Scheren & baard', g: 'beauty-verzorging/scheren-baard' }
      ] },
    { id: 'elektronicazaak', naam: 'De Elektronicazaak', zin: 'Speakers, koptelefoons, smartwatches en slimme snufjes.', k: '#3B4A5E', ic: 'elektronica',
      gangen: [
        { naam: 'Snufjes & gadgets', g: 'elektronica/gadgets' }, { naam: 'Koptelefoons & speakers', g: 'elektronica/audio' },
        { naam: 'Smartwatches', g: 'elektronica/smartwatches' }, { naam: 'Foto & video', g: 'elektronica/foto-video' },
        { naam: 'Tablets & slim wonen', g: 'elektronica/tablets-tv-slim-wonen' }
      ] },
    { id: 'spellenwinkel', naam: 'De Spellenwinkel', zin: 'Spellen voor op tafel, voor een feestje en puzzels voor lange avonden.', k: '#2A8C8C', ic: 'spellen-puzzels',
      gangen: [
        { naam: 'Kaart- & partyspellen', g: 'spellen-puzzels/kaart-partyspellen' }, { naam: 'Bordspellen', g: 'spellen-puzzels/bordspellen' },
        { naam: 'Puzzels', g: 'spellen-puzzels/puzzels' }, { naam: 'Breinbrekers & escape', g: 'spellen-puzzels/breinbrekers-escape' }
      ] },
    { id: 'boetiek', naam: 'De Boetiek', zin: 'Sieraden, horloges, tassen en sloffen.', k: '#0A1020', ic: 'mode-sieraden',
      gangen: [
        { naam: 'Sieraden', g: 'mode-sieraden/sieraden' }, { naam: 'Horloges', g: 'mode-sieraden/horloges' },
        { naam: 'Pantoffels & sloffen', g: 'mode-sieraden/schoenen-sloffen' }, { naam: 'Tassen & portemonnees', g: 'mode-sieraden/tassen-portemonnees' },
        { naam: 'Accessoires & paraplu’s', g: 'mode-sieraden/accessoires' }, { naam: 'Kleding', g: 'mode-sieraden/kleding' }
      ] },
    { id: 'sportwinkel', naam: 'De Sportwinkel', zin: 'Darts, balsport, buiten op avontuur en elektrische steps.', k: '#1D5FA8', ic: 'sport-outdoor',
      gangen: [
        { naam: 'Darts', g: 'sport-outdoor/darts' }, { naam: 'Balsport & spel', g: 'sport-outdoor/balsport-spel' },
        { naam: 'Buiten op avontuur', g: 'sport-outdoor/outdoor-avontuur' }, { naam: 'Fietsen & steps', g: 'sport-outdoor/fietsen-steps' },
        { naam: 'Fitness & yoga', g: 'sport-outdoor/fitness-yoga' }, { naam: 'Water & winter', g: 'sport-outdoor/water-wintersport' }
      ] },
    { id: 'boekhandel', naam: 'De Boekhandel', zin: 'Boeken voor jong en oud, en muziek en films.', k: '#2F5D50', ic: 'boeken-media',
      gangen: [
        { naam: 'Boeken', g: 'boeken-media/boeken' }, { naam: 'Kinderboeken', g: 'boeken-media/kinderboeken' }, { naam: 'Muziek & films', g: 'boeken-media/muziek-films' }
      ] },
    { id: 'hobbywinkel', naam: 'De Hobbywinkel', zin: 'Bestuurbare auto’s, modelbouw, schilderen en zelf maken.', k: '#B08417', ic: 'hobby',
      gangen: [
        { naam: 'Bestuurbare auto’s', g: 'hobby/rc-auto-s' }, { naam: 'Modelbouw & book nooks', g: 'hobby/modelbouw' },
        { naam: 'Schilderen & tekenen', g: 'hobby/schilderen-tekenen' }, { naam: 'Zelf maken', g: 'hobby/zelf-maken' },
        { naam: 'Breien, haken & naaien', g: 'hobby/handwerken' }, { naam: 'Papier & planners', g: 'hobby/papier-planners' },
        { naam: 'Muziek maken', g: 'hobby/muziek-maken' }
      ] },
    { id: 'kookwinkel', naam: 'De Kookwinkel', zin: 'Voor wie graag kookt, bakt en een mooie tafel dekt.', k: '#B5562F', ic: 'koken-tafelen',
      gangen: [
        { naam: 'Koken & bakken', g: 'koken-tafelen/koken-bakken' }, { naam: 'Tafelen & borrel', g: 'koken-tafelen/tafelen-borrel' },
        { naam: 'Glazen', v: ['koken-tafelen/mokken-glazen/glazen'] },
        { naam: 'Delicatessen', v: ['eten-drinken/lekkernijen/kaas-worst', 'eten-drinken/lekkernijen/sauzen-kruiden', 'eten-drinken/lekkernijen/noten-zoutjes'], naar: '/c/eten-drinken/lekkernijen' }
      ] },
    { id: 'slijterij', naam: 'De Slijterij', zin: 'Wijn, bubbels, whisky en gin. En glazen en karaffen erbij.', k: '#7A1F35', drank: true, ic: 'eten-drinken',
      let: 'Alleen voor wie 18 jaar of ouder is. De winkel kijkt zelf de leeftijd na.',
      gangen: [
        { naam: 'Wijn & bubbels', g: 'eten-drinken/wijn-bubbels' }, { naam: 'Whisky, gin & meer', g: 'eten-drinken/bier-sterke-drank' },
        { naam: 'Alcoholvrij', g: 'eten-drinken/alcoholvrij' }, { naam: 'Glazen, karaffen & cocktails', g: 'eten-drinken/drankaccessoires' }
      ] },
    { id: 'tuincentrum', naam: 'Het Tuincentrum', zin: 'Planten, vogelhuisjes, buiten zitten, klussen en iets voor je huisdier.', k: '#4F8A2E', ic: 'tuin-klussen',
      gangen: [
        { naam: 'Tuin & planten', g: 'tuin-klussen/tuin-planten' }, { naam: 'Buiten leven', g: 'tuin-klussen/buiten-leven' },
        { naam: 'Bloemen', v: ['eten-drinken/cadeaupakketten/bloemen-rozen'] },
        { naam: 'Klussen & gereedschap', g: ['tuin-klussen/klussen', 'tuin-klussen/tuingereedschap'], naar: '/c/tuin-klussen/klussen' },
        { naam: 'Voor de hond', g: 'dieren/hond' }, { naam: 'Voor de kat', g: 'dieren/kat' }, { naam: 'Andere dieren', g: 'dieren/andere-dieren' }
      ] },
    { id: 'uitjesbureau', naam: 'Het Uitjesbureau', zin: 'Een dag om nooit te vergeten: racen, vliegen, workshops en uitjes.', k: '#2A8FC1', ic: 'belevenissen',
      gangen: [
        { naam: 'Snelheid & avontuur', g: 'belevenissen/avontuur-snelheid' }, { naam: 'Op het water', g: 'belevenissen/water-strand' },
        { naam: 'Workshops & proeverijen', g: 'belevenissen/workshops-escape-proeven' }, { naam: 'Uitjes & natuur', g: 'belevenissen/uitjes-natuur' }
      ] },
    { id: 'christelijk', naam: 'De Christelijke boekwinkel', zin: 'Bijbels, doopcadeaus, kerststallen en teksten voor aan de muur.', k: '#23395B', ic: 'christelijk',
      gangen: [
        { naam: 'Doop, belijdenis & kinderen', g: 'christelijk/doop-belijdenis-kinderen', ic: 'images/sub/rond/chr-doop-belijdenis.webp' }, { naam: 'Bijbels & boeken', g: 'christelijk/bijbels-boeken', ic: 'images/sub/rond/chr-bijbels-psalmboeken.webp' },
        { naam: 'Kerst', g: 'christelijk/kerst', ic: 'images/sub/rond/chr-kerst.webp' }, { naam: 'Teksten aan de muur', g: 'christelijk/wanddecoratie-teksten', ic: 'images/sub/rond/chr-wanddecoratie-teksten.webp' },
        { naam: 'Sieraden', g: 'christelijk/sieraden', ic: 'images/sub/rond/chr-sieraden.webp' }
      ] }
  ].filter(function (w) { return inSeizoen(w.seizoen); });

  /* Wat in een handgekozen top staat, telt als 'etalage' (met de hand nagekeken). */
  var ETALAGE = {};
  Object.keys(K.TOP).forEach(function (k) { (K.TOP[k] || []).forEach(function (id, i) { if (ETALAGE[id] === undefined || i < ETALAGE[id]) ETALAGE[id] = i; }); });

  function magIn(w, p) {
    if (!w.drank && (p.drank || K.drank(p))) return false;
    if (w.drank && !(p.drank || K.drank(p) || p.afd === 'eten-drinken')) return false;
    if (GROF.test(p.titel)) return false;
    if (p.prijs < 3) return false;
    if (w.super && p.prijs > w.super) return false;
    return true;
  }
  var GRAP = {}; ['/collectie/grappige-cadeaus', '/collectie/grappige-cadeaus/hem', '/collectie/grappige-cadeaus/haar', '/collectie/grappige-cadeaus/kinderen', '/collectie/grappige-cadeaus/tieners', '/collectie/grappige-cadeaus/collega'].forEach(function (k) { (K.TOP[k] || []).forEach(function (id) { GRAP[id] = 1; }); });
  function ookVan(p, ook) { return (p.ookIn || []).indexOf(ook) !== -1 || (ook === 'cadeaus/grappig' && GRAP[p.id]); }
  function wieVan(p, wie) {
    if (!wie) return true;
    var v = p.voor || [];
    if (wie === 'volw') return v.some(function (x) { return /^(haar|hem|collega|opa-oma|iedereen)$/.test(x); });
    if (wie === 'kind') return v.indexOf('kind') !== -1 || v.indexOf('kinderen') !== -1;
    if (wie === 'tiener') return v.indexOf('tiener') !== -1;
    return v.indexOf(wie) !== -1 || (/^(hem|haar|collega)$/.test(wie) && v.indexOf('iedereen') !== -1);
  }
  function inGang(g, p) {
    var pad = p.afd + '/' + p.groep, vpad = pad + '/' + p.vak;
    if (g.hoek && p[g.hoek]) return true;
    if (g.g) { var gs = [].concat(g.g); if (gs.indexOf(pad) !== -1) return true; }
    if (g.v && g.v.indexOf(vpad) !== -1) return true;
    if (g.afd && g.afd.indexOf(p.afd) !== -1) return true;
    return false;
  }
  function naarVan(g) {
    if (g.naar) return g.naar;
    if (g.g) return '/c/' + [].concat(g.g)[0];
    if (g.v) return '/c/' + g.v[0];
    return '/';
  }
  function ordenen(lijst, sleutels) {
    var eerst = [];
    sleutels.forEach(function (s) { (GEZ[s] || []).slice(0, 3).forEach(function (id) { eerst.push(id); }); });
    sleutels.forEach(function (s) { (K.TOP[s] || []).forEach(function (id) { eerst.push(id); }); });
    var in_ = {}; lijst.forEach(function (p) { in_[p.id] = p; });
    var uit = [], gezien = {};
    eerst.forEach(function (id) { var p = in_[id]; if (p && !gezien[id]) { gezien[id] = 1; uit.push(p); } });
    var rest = lijst.filter(function (p) { return !gezien[p.id]; });
    rest.sort(function (a, b) {
      var ea = ETALAGE[a.id] === undefined ? 999 : ETALAGE[a.id], eb = ETALAGE[b.id] === undefined ? 999 : ETALAGE[b.id];
      if ((ea < 999) !== (eb < 999)) return ea < 999 ? -1 : 1;
      if (!!a.zk !== !!b.zk) return a.zk ? -1 : 1;
      return ea - eb;
    });
    return uit.concat(rest);
  }
  /* Niet twee bijna dezelfde naast elkaar: eerste twee woorden van de titel */
  function sleutelVan(p) { return String(p.titel).toLowerCase().replace(/[^a-z0-9à-ü ]/g, ' ').split(/\s+/).filter(Boolean).slice(0, 2).join(' '); }
  function spreid(lijst) {
    var uit = [], wacht = [], laatste = {};
    lijst.forEach(function (p) {
      var s = sleutelVan(p), v = p.vak;
      var bots = uit.slice(-3).some(function (q) { return sleutelVan(q) === s || (q.vak === v && uit.length < 4 && uit.filter(function (r) { return r.vak === v; }).length >= 2); });
      if (bots) wacht.push(p); else uit.push(p);
    });
    return uit.concat(wacht);
  }

  /* ===== Basis: per winkel en gang de geordende cadeaus, voor iedereen en elk bedrag (één keer) ===== */
  WINKELS.forEach(function (w) {
    w.gangen.forEach(function (g) {
      var lijst;
      if (g.ook) lijst = ordenen(K.ALLES.filter(function (p) { return magIn(w, p) && ookVan(p, g.ook) && wieVan(p, g.wie) && (!g.max || p.prijs <= g.max); }), [g.top, g.ook === 'cadeaus/grappig' ? '/collectie/grappige-cadeaus' : '/c/' + g.ook]);
      else if (g.top) lijst = K.uitTop(g.top).filter(function (p) { return magIn(w, p); });
      else {
        lijst = K.ALLES.filter(function (p) { return magIn(w, p) && inGang(g, p) && (!w.super || ETALAGE[p.id] !== undefined); });
        var sl = [];
        if (g.g) [].concat(g.g).forEach(function (x) { sl.push('/c/' + x); });
        if (g.v) g.v.forEach(function (x) { sl.push('/c/' + x); });
        if (g.afd) g.afd.forEach(function (x) { sl.push('/c/' + x); });
        if (w.super) sl.push('/c/cadeaus/onder-15', '/collectie/schoencadeautjes', '/collectie/kleine-cadeautjes');
        lijst = ordenen(lijst, sl);
      }
      g.basis = spreid(lijst);
    });
  });

  /* ===== Voor wie en hoeveel (21-11-2026, Marius: 'ja bouw dit': de straat bouwt zich om voor de persoon) =====
     Welke cadeaus bij een persoon horen komt uit assets/data/voorwie.js: precies wat op die Voor wie-pagina staat,
     met dezelfde regels (geen drank bij personen, cadeaus voor één soort persoon alleen daar, enz.). */
  var PERS = [
    { wie: '', knop: 'Iedereen', ic: 'voor-iedereen' },
    { wie: 'haar', knop: 'Haar', slug: 'haar', tekst: 'voor haar', ic: 'voor-haar' },
    { wie: 'hem', knop: 'Hem', slug: 'hem', tekst: 'voor hem', ic: 'voor-hem' },
    { wie: 'kind', knop: 'Kind', slug: 'kinderen', tekst: 'voor kinderen', ic: 'voor-kinderen' },
    { wie: 'tiener', knop: 'Tiener', slug: 'tieners', tekst: 'voor tieners', ic: 'voor-tieners' },
    { wie: 'opa-oma', knop: 'Opa & oma', slug: 'opa-oma', tekst: 'voor opa en oma', ic: 'voor-opa-oma' },
    { wie: 'collega', knop: 'Collega', slug: 'collega', tekst: 'voor collega’s', ic: 'voor-collega' },
    { wie: 'baby', knop: 'Baby', slug: 'baby', tekst: 'voor baby’s', ic: 'voor-baby' }
  ];
  var BEDRAG = [[0, 'Elk bedrag', '#FFFCF7'], [10, '€ 10', '#CDEFE0'], [15, '€ 15', '#FFE7A8'], [25, '€ 25', '#CFE3FA'], [50, '€ 50', '#E2D6F5']];
  var SET = {}, WIE_LABEL = {};
  function setVan(pr) {
    if (SET[pr.slug]) return SET[pr.slug];
    var x = ((window.LK_VOORWIE && window.LK_VOORWIE.personen) || []).filter(function (y) { return y.slug === pr.slug; })[0];
    if (x) { var o = {}; x.ids.forEach(function (id) { o[id] = 1; }); return (SET[pr.slug] = o); }
    /* voorwie.js is er nog niet (wordt geladen): even de labels van de cadeaus, daarna opnieuw tekenen */
    if (!WIE_LABEL[pr.wie]) { var l = {}; K.ALLES.forEach(function (p) { if (wieVan(p, pr.wie)) l[p.id] = 1; }); WIE_LABEL[pr.wie] = l; }
    return WIE_LABEL[pr.wie];
  }
  function persVan(wie) { return PERS.filter(function (x) { return x.wie === wie; })[0] || PERS[0]; }
  function gangWieOk(gw, wie) {
    if (!gw || !wie) return true;
    if (gw === 'volw') return /^(haar|hem|collega|opa-oma)$/.test(wie);
    return gw === wie;
  }
  function tekstBedrag(max) { return max ? 'tot € ' + max : ''; }

  var CACHE = {}, NV = window.LK && window.LK.nova && window.LK.nova.aan() ? window.LK.nova : null;
  function staat(wie, max) {
    var sleutel = wie + '|' + max + '|' + (window.LK_VOORWIE ? 1 : 0); if (CACHE[sleutel]) return CACHE[sleutel];
    var pr = persVan(wie), set = pr.slug ? setVan(pr) : null, ptop = pr.slug ? (K.TOP['/voor/' + pr.slug] || []) : [];
    var pIdx = {}; ptop.forEach(function (id, i) { if (pIdx[id] === undefined) pIdx[id] = i; });
    var alleUit = {};
    var winkels = WINKELS.map(function (w) {
      var alle = {}, gangen = [];
      w.gangen.forEach(function (g) {
        if (!gangWieOk(g.wie, wie)) return;
        var l = g.basis.filter(function (p) { return (!max || p.prijs <= max) && (!set || set[p.id]); });
        if (NV && (g.ook || g.top)) { /* DARK NOVA (proef): een themagang (Sinterklaas, Kerst, schoen) volgt dezelfde toelating als de pagina zelf */
          var gp = g.top || ('/c/' + g.ook); if (pr.slug) gp += (gp.indexOf('?') === -1 ? '?' : '&') + 'voor=' + pr.slug;
          var gc = NV.ctx(gp); if (gc) { if (window.LK_NOVA_KMUIT) l = window.LK_NOVA_KMUIT(l, gp); l = NV.filter(l, gc); }
        }
        if (set) { /* wat met de hand voor deze persoon gekozen is eerst */
          var voor = l.filter(function (p) { return pIdx[p.id] !== undefined; }).sort(function (x, y) { return pIdx[x.id] - pIdx[y.id]; });
          l = spreid(voor.concat(l.filter(function (p) { return pIdx[p.id] === undefined; })));
        }
        if (window.LK.cz) l = window.LK.cz.schap(l, w.id, g.naam); if (window.LK_ADVENT_ACHTER && !/advent/i.test(g.naam || "")) l = window.LK_ADVENT_ACHTER(l, w.id); /* CADEAUZIEL (24-11-2026): de volgorde van Nova in deze afdeling */
        if (l.length < 2) return;
        gangen.push({ g: g, lijst: l });
        l.forEach(function (p) { alle[p.id] = p; });
      });
      var ps = Object.keys(alle).map(function (id) { return alle[id]; });
      var raam = [], g2 = {};
      for (var r = 0; r < 12 && raam.length < 4; r++) gangen.forEach(function (x) { var p = x.lijst[r]; if (p && !g2[p.id] && raam.length < 4) { g2[p.id] = 1; raam.push(p); } });
      var open = ps.length >= 4 && raam.length >= 4;
      if (open) ps.forEach(function (p) { alleUit[p.id] = 1; });
      return { w: w, gangen: gangen, aantal: ps.length, van: ps.reduce(function (m, p) { return Math.min(m, p.prijs); }, 1e9), raam: raam, open: open };
    });
    var open = winkels.filter(function (x) { return x.open; }), dicht = winkels.filter(function (x) { return !x.open; });
    /* VOLGORDE PER PERSOON (26-11-2026, Marius: 'als je op voor haar en voor hem en voor wie dan ook klikt, zet de grappige cadeaus
       bovenaan en de belevenissen, en zoek uit welke je het beste voor onze site bovenaan kan zetten'). Eerst de Grappenmaker en het
       Uitjesbureau, dan de seizoenswinkels (Sint, Kerst), dan per persoon wat het meest verkoopt en gezocht wordt: eigen verkopen
       (belevenis, HEMA-hoodie en -pyjama, lampjes en warmtekussens van Ditverzinjeniet, 3D-pen, truffels), TikTok (goedkoop, knus,
       lampjes, tieners) en de verlanglijstjes van Lootjestrekken (vrouwen: verzorging, boek, keuken; mannen: drank, verzorging,
       gereedschap, kookboek, geur; opa en oma: puzzels, vogelhuisjes, boek). Een winkel die hier niet staat komt erachter, op aantal.
       Oude volgorde (seizoen, dan aantal): window.LK_STRAAT_VOLGORDE = false. */
    var VOLG = {
      '': [],
      haar: ['woonwinkel', 'parfumerie', 'koffiehuis', 'boetiek', 'spellenwinkel', 'boekhandel', 'hobbywinkel', 'cadeausuper', 'kookwinkel', 'elektronicazaak', 'gamewinkel'],
      hem: ['elektronicazaak', 'sportwinkel', 'koffiehuis', 'parfumerie', 'gamewinkel', 'hobbywinkel', 'spellenwinkel', 'woonwinkel', 'boetiek', 'cadeausuper', 'boekhandel', 'kookwinkel'],
      kind: ['speelgoedwinkel', 'gamewinkel', 'spellenwinkel', 'hobbywinkel', 'woonwinkel', 'boekhandel', 'cadeausuper', 'koffiehuis', 'boetiek', 'sportwinkel', 'elektronicazaak'],
      tiener: ['gamewinkel', 'woonwinkel', 'elektronicazaak', 'parfumerie', 'boetiek', 'spellenwinkel', 'hobbywinkel', 'cadeausuper', 'koffiehuis', 'speelgoedwinkel', 'sportwinkel'],
      'opa-oma': ['spellenwinkel', 'koffiehuis', 'woonwinkel', 'boekhandel', 'tuincentrum', 'hobbywinkel', 'cadeausuper', 'parfumerie', 'kookwinkel'],
      collega: ['cadeausuper', 'koffiehuis', 'woonwinkel', 'spellenwinkel', 'parfumerie', 'hobbywinkel', 'boekhandel', 'elektronicazaak', 'kookwinkel'],
      baby: ['speelgoedwinkel', 'boetiek', 'woonwinkel', 'boekhandel', 'cadeausuper']
    };
    var VOOR = ['grappenmaker', 'uitjesbureau'];
    function rang(w) {
      if (window.LK_STRAAT_VOLGORDE === false) return w.seizoen ? 0 : 1000;
      var i = VOOR.indexOf(w.id); if (i !== -1) return i;
      if (w.seizoen) return 10 + WINKELS.indexOf(w);
      var l = VOLG[wie] || [], j = l.indexOf(w.id); return j !== -1 ? 100 + j : 1000;
    }
    if (wie || max) open.sort(function (a, b) {
      var ra = rang(a.w), rb = rang(b.w);
      if (ra !== rb) return ra - rb;
      if (a.w.seizoen && b.w.seizoen) return WINKELS.indexOf(a.w) - WINKELS.indexOf(b.w);
      return b.aantal - a.aantal;
    });
    /* De etalage bovenaan: de beste cadeaus uit de handgekozen top van deze persoon */
    var bron = pr.slug ? ptop : K.uniek([].concat(inSeizoen(['10-15', '12-05']) ? (K.TOP['/c/cadeaus/sinterklaas'] || []).slice(0, 24) : [], K.TOP['/collectie/toppers-van-nu'] || [], K.TOP['/collectie/grappige-cadeaus'] || []).map(function (id) { return K.PER[id]; })).map(function (p) { return p.id; });
    var etalage = [], ge = {};
    bron.forEach(function (id) {
      var p = K.PER[id]; if (!p || ge[id]) return;
      if (max && p.prijs > max) return;
      if (set && !set[id]) return;
      if (p.drank || K.drank(p) || GROF.test(p.titel) || p.prijs < 3) return;
      ge[id] = 1; etalage.push(p);
    });
    var et = spreid(etalage);
    if (NV) { /* DARK NOVA (proef): de etalage van de straat krijgt dezelfde toelating en spreiding als de lijsten */
      var ep = pr.slug ? '/voor/' + pr.slug : '/', ec = NV.ctx(ep);
      if (window.LK_NOVA_KMUIT && pr.slug) et = window.LK_NOVA_KMUIT(et, ep);
      et = NV.spreid(NV.filter(et, ec, window.LK_NOVA_LOG), ec, window.LK_NOVA_LOG);
    }
    var CZ = window.LK.cz, czIds = CZ && CZ.ids(pr.slug ? '/voor/' + pr.slug : (max ? '/#tot-' + max : '/'));
    if (czIds) { /* CADEAUZIEL (24-11-2026): de etalage zoals Nova hem koos. Alleen cadeaus die door dezelfde regels komen als de etalage (bedrag, persoon, geen drank of grove grap). */
      var inEt = {}; et.forEach(function (p) { inEt[p.id] = 1; });
      var czC = NV ? NV.ctx(pr.slug ? '/voor/' + pr.slug : '/') : null;
      var erbij = czIds.map(function (id) { return K.PER[id]; }).filter(function (p) {
        return p && !inEt[p.id] && (!max || p.prijs <= max) && (!set || set[p.id]) && !p.drank && !K.drank(p) && !GROF.test(p.titel) && p.prijs >= 3 && (!czC || NV.filter([p], czC).length);
      });
      et = CZ.orde(et.concat(erbij), czIds);
    }
    var ETK = window.LK.etalage; /* ETALAGEKEURMEESTER (proef, 29-11-2026): Nova's keuze voor deze straat vooraan en de regels tegen eentonigheid. Wat Nova koos en nog niet in de etalage stond mag erbij als het door dezelfde regels komt. */
    if (ETK && ETK.aan()) {
      var etC = NV ? NV.ctx(pr.slug ? '/voor/' + pr.slug : '/') : null;
      et = ETK.lijst(et, pr.slug ? '/voor/' + pr.slug : (max ? '/#tot-' + max : '/'), function (id) {
        var p = K.PER[id];
        return p && (!max || p.prijs <= max) && (!set || set[p.id]) && !p.drank && !K.drank(p) && !GROF.test(p.titel) && p.prijs >= 3 && (!etC || NV.filter([p], etC).length) ? p : null;
      });
    }
    if (window.LK_ADVENT_ACHTER) et = window.LK_ADVENT_ACHTER(et); /* 11-12-2026: adventskalenders na 3 december achteraan (app.js) */
    /* ETALAGE HOMEPAGE (2-12-2026, Marius: 'haal dit weg, dit heb ik niet gekozen; we bieden geen beste aan; doe dan de biercheque en dat tegeltje'):
       zonder gekozen persoon staan in de etalage alleen de biercheques en het Delfts blauwe fototegeltje van Make Me Famous (Sinterklaas-cheque tot en met 5 december).
       Ze zijn met de hand gekozen, dus de drankregel van de etalage geldt hier niet. Terug naar de oude etalage: window.LK_HOME_ETALAGE_HAND = false. */
    if (!pr.slug && window.LK_HOME_ETALAGE_HAND !== false) {
      /* 22:10 (Marius: 'doe gouden snaai en auto erbij'): ook de Gouden Snaai-lamp en de Lamborghini-race, allebei verkocht */
      var hand = ['dvzn-746890', 'mmf-63b16f5c97', 'dk-9393c6d57b', 'goodfu-f6ece9f6bc', 'dvzn-8cd9a3bdbb', 'cg-useless-box', 'hema-efaa95f521', 'cg-rocking-whisky-glazen', 'cg-f41fe38476', 'mega-cf15325c3b', 'dvzn-228023']; /* 1-1-2027: verkochte cadeaus van december erbij; de eerste acht die te koop zijn, de rest is reserve */ // 22-12: tijdelijk geen Biercheque op de homepage
      var handL = hand.map(function (id) { return K.PER[id]; }).filter(function (p) { return p && (!max || p.prijs <= max); }).slice(0, 8);
      /* 13-12-2026 (visuele inspectie: 'Tot € 15' gaf maar 2 tips): met een bedrag vullen de gewone tips onder dat bedrag aan */
      if (max && handL.length < 8) { var inH = {}; handL.forEach(function (p) { inH[p.id] = 1; }); handL = handL.concat(et.filter(function (p) { return !inH[p.id] && p.prijs <= max; })).slice(0, Math.max(8, handL.length)); }
      et = handL;
    }
    var uit = { pr: pr, max: max, open: open, dicht: dicht, totaal: Object.keys(alleUit).length, etalage: et };
    CACHE[sleutel] = uit; return uit;
  }

  /* Voor tests: de winkels en de berekening per persoon zijn van buiten te lezen. */
  window.LK_STRAAT = { winkels: WINKELS, staat: function (wie, max) { return staat(wie || '', max || 0); }, pers: PERS, gangIcoon: gangIcoon, rond: rond };

  /* ===== Adressen: #voor-tiener-tot-25, #winkel-gamewinkel-voor-tiener-tot-25, #tot-10 ===== */
  function adres(winkelId, wie, max) {
    var d = [];
    if (winkelId) d.push('winkel-' + winkelId);
    if (wie) d.push('voor-' + wie);
    if (max) d.push('tot-' + max);
    return '#' + (d.join('-') || 'straat');
  }
  function leesAdres() {
    var h = (location.hash || '').slice(1).replace(/\/$/, ''); /* netteLinks zet soms een / achter /#winkel-… */
    if (WINKELS.some(function (w) { return w.id === h; })) return { winkel: h, wie: '', max: 0 };
    var m = h.match(/^(?:winkel-([a-z]+))?-?(?:voor-(opa-oma|haar|hem|kind|tiener|collega|baby))?-?(?:tot-(\d+))?$/) || [];
    var max = +(m[3] || 0); if ([0, 10, 15, 25, 50].indexOf(max) === -1) max = 0;
    return { winkel: m[1] || '', wie: m[2] || '', max: max };
  }

  /* Beelden van Nova (NOVA-BOUTIQUE), map /images/straat/ */
  var NB = '/images/straat/';
  var NOVA_GEVEL = { kiosk: 1, pakjeshuis: 1, kerstmarkt: 1, speelgoedwinkel: 1, gamewinkel: 1, grappenmaker: 1, cadeausuper: 1, koffiehuis: 1, woonwinkel: 1, parfumerie: 1, elektronicazaak: 1,
    spellenwinkel: 1, boetiek: 1, sportwinkel: 1, boekhandel: 1, hobbywinkel: 1, kookwinkel: 1, slijterij: 1, tuincentrum: 1, uitjesbureau: 1, christelijk: 1, cadeauloket: 1 };
  var NOVA_CAT = { speelgoed: 1, 'spellen-puzzels': 1, elektronica: 1, 'mode-sieraden': 1, 'beauty-verzorging': 1, wonen: 1, 'koken-tafelen': 1, 'eten-drinken': 1, hobby: 1,
    'sport-outdoor': 1, 'tuin-klussen': 1, 'boeken-media': 1, dieren: 1, belevenissen: 1, christelijk: 1 };
  var NOVA_ROND = {};
  ('voor-iedereen voor-haar voor-hem voor-kinderen voor-tieners voor-opa-oma voor-collega voor-baby chr-bijbels-psalmboeken chr-boeken-muziek chr-doop-belijdenis chr-kerst chr-sieraden chr-voor-kinderen chr-wanddecoratie-teksten ' +
    'col-aanbiedingen col-adventskalenders col-black-friday col-brievenbuscadeaus col-cadeaupakketten col-grappige-cadeaus col-kortingscodes col-op-tijd-voor-pakjesavond col-originele-cadeaus col-persoonlijke-cadeaus col-schoencadeautjes col-toppers-van-nu ' +
    'cad-baby-kraam cad-collega cad-grappig cad-kerst cad-met-naam cad-onder-15 cad-opa-oma cad-schoencadeautjes cad-sint-onder-15 cad-sinterklaas cad-voor-haar cad-voor-hem cad-voor-kinderen').split(' ').forEach(function (n) { NOVA_ROND[n] = 1; });
  function novaRond(naam) { return NB + 'rond/' + naam + '-klein.webp'; }
  function rond(ic) {
    if (!ic) return '';
    if (/^nova:/.test(ic)) return novaRond(ic.slice(5));
    var m = /images\/sub\/rond\/((?:voor|chr|col|cad)-[a-z0-9-]+)\.webp$/.exec(ic);
    if (m && NOVA_ROND[m[1]]) return novaRond(m[1]);
    if (!/\.webp$/.test(ic)) return NOVA_CAT[ic] ? novaRond('cat-' + ic) : '/images/categorieen/rond/cat-' + ic + '.webp';
    return '/' + ic;
  }
  /* Boutique-rondje per afdeling. Waar Nova nog geen eigen rondje maakte, het best passende uit haar set (tijdelijk).
     Komt er een eigen rondje 'afd-<winkel>-<naam>', zet het dan hier. */
  var GANG_NB = {
    'koffiehuis|Koek & stroopwafels': 'icoon-eten-drinken-lekkernijen', 'koffiehuis|Koffie & thee': 'gel-beterschap', 'koffiehuis|Snoep & drop': 'gel-uitdeelcadeautjes',
    'tuincentrum|Bloemen': 'gel-moederdag', 'grappenmaker|Voor een collega': 'cad-collega', 'grappenmaker|Voor hem': 'cad-voor-hem', 'grappenmaker|Voor haar': 'cad-voor-haar', 'grappenmaker|Voor kinderen': 'cad-voor-kinderen'
  };
  /* Eigen rondjes van Nova per afdeling (NOVA-BOUTIQUE-007 en 008, 21-11-2026; 009/010 op 22-11: tassen, balsport, water & winter, tuingereedschap): rond/icoon-<afdeling>-<groep> */
  var NOVA_AFD = {};
  ('beauty-verzorging/bad-huid-spa beauty-verzorging/giftsets beauty-verzorging/make-up-haar beauty-verzorging/parfum beauty-verzorging/scheren-baard ' +
   'belevenissen/avontuur-snelheid belevenissen/uitjes-natuur belevenissen/water-strand belevenissen/workshops-escape-proeven ' +
   'boeken-media/boeken boeken-media/kinderboeken boeken-media/muziek-films dieren/andere-dieren dieren/hond dieren/kat ' +
   'elektronica/audio elektronica/foto-video elektronica/gadgets elektronica/gaming elektronica/smartwatches elektronica/tablets-tv-slim-wonen ' +
   'eten-drinken/alcoholvrij eten-drinken/bier-sterke-drank eten-drinken/cadeaupakketten eten-drinken/chocolade-snoep eten-drinken/drankaccessoires eten-drinken/lekkernijen eten-drinken/wijn-bubbels ' +
   'hobby/handwerken hobby/modelbouw hobby/muziek-maken hobby/papier-planners hobby/rc-auto-s hobby/schilderen-tekenen hobby/zelf-maken ' +
   'koken-tafelen/koffie-thee-zetten koken-tafelen/koken-bakken koken-tafelen/mokken-glazen koken-tafelen/tafelen-borrel ' +
   'mode-sieraden/accessoires mode-sieraden/horloges mode-sieraden/kleding mode-sieraden/schoenen-sloffen mode-sieraden/sieraden ' +
   'speelgoed/baby-peuter speelgoed/bouwen speelgoed/buiten-spelen speelgoed/knutselen speelgoed/leren-ontdekken speelgoed/poppen-knuffels speelgoed/rollenspel-verkleden speelgoed/speelfiguren-voertuigen ' +
   'spellen-puzzels/bordspellen spellen-puzzels/breinbrekers-escape spellen-puzzels/kaart-partyspellen spellen-puzzels/kinderspellen spellen-puzzels/puzzels ' +
   'sport-outdoor/balsport-spel sport-outdoor/darts sport-outdoor/fietsen-steps sport-outdoor/fitness-yoga sport-outdoor/outdoor-avontuur sport-outdoor/water-wintersport tuin-klussen/buiten-leven tuin-klussen/klussen tuin-klussen/tuin-planten tuin-klussen/tuingereedschap mode-sieraden/tassen-portemonnees ' +
   'wonen/foto-persoonlijk wonen/kaarsen-geur wonen/kerstdecoratie wonen/verlichting wonen/woondecoratie wonen/woontextiel').split(' ').forEach(function (n) { NOVA_AFD[n] = 1; });
  function gangIcoon(w, x) {
    var g = x.g;
    if (GANG_NB[w.id + '|' + g.naam]) return novaRond(GANG_NB[w.id + '|' + g.naam]);
    if (g.hoek && x.lijst[0]) return K.klein(x.lijst[0]);
    var y = g.g ? [].concat(g.g)[0] : (g.v ? g.v[0].split('/').slice(0, 2).join('/') : '');
    if (NOVA_AFD[y]) return novaRond('icoon-' + y.replace('/', '-'));
    if (g.ic) return rond(g.ic);
    return y ? '/images/sub/iconen/icoon-' + y.replace('/', '-') + '.webp' : novaRond('winkel-' + w.id);
  }
  /* NACHT (voorbeeld 23-11-2026, Marius: 'ik wil heel de site anders, dit is te oudbollig'; koos een cadeauboulevard bij nacht in goud en ijsblauw).
     Alleen met de klasse nacht op <html> (testlink ?proef=nacht). */
  function nacht() { return /(^| )nacht( |$)/.test(document.documentElement.className); }
  /* Winkels waarvan de nieuwe nachtgevel en -binnenkant al binnen zijn (images/straat/nacht/) */
  var NACHT_KLAAR = { boekhandel: 1, boetiek: 1, cadeauloket: 1, cadeausuper: 1, christelijk: 1, elektronicazaak: 1, gamewinkel: 1, grappenmaker: 1, hobbywinkel: 1, kerstmarkt: 1, kiosk: 1, koffiehuis: 1, kookwinkel: 1, pakjeshuis: 1, parfumerie: 1, slijterij: 1, speelgoedwinkel: 1, spellenwinkel: 1, sportwinkel: 1, tuincentrum: 1, uitjesbureau: 1, woonwinkel: 1 };
  function nb(id) { return nacht() && NACHT_KLAAR[id] ? NB + 'nacht/' : NB; }
  function getal(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

  /* Gevel van Nova: beeld met doorzichtig etalagevak; de code zet naam, aantal, cadeaus en deur erop */
  var GV_SIZES = '(min-width:1000px) 270px, (min-width:700px) 31vw, 46vw';
  function gvBeeld(id) {
    return '<img class="gv-beeld" src="' + nb(id) + 'gevel-' + id + '-klein.webp" srcset="' + nb(id) + 'gevel-' + id + '-klein.webp 300w, ' + nb(id) + 'gevel-' + id + '.webp 600w" sizes="' + GV_SIZES + '" alt="" loading="lazy" decoding="async">';
  }
  function gvBord(naam) { return '<span class="gv-bord' + (naam.length > 19 ? ' sh-lang' : '') + '">' + esc(naam) + '</span>'; }
  /* Wat voor winkel het is, in gewone woorden (21-11-2026, Marius: 'alles te klein, het is moeilijk te zien wat voor winkel het is').
     Op de telefoon staat dit groot naast de gevel, op de computer eronder. */
  var WAT = { pakjeshuis: 'Sinterklaas', kerstmarkt: 'Kerst', speelgoedwinkel: 'Speelgoed', gamewinkel: 'Games & fans', grappenmaker: 'Grappige cadeaus',
    cadeausuper: 'Alles tot € 15', koffiehuis: 'Lekkers, koffie & thee', woonwinkel: 'Wonen & lampjes', parfumerie: 'Geur & verwennen',
    elektronicazaak: 'Elektronica & gadgets', spellenwinkel: 'Spellen & puzzels', boetiek: 'Sieraden, horloges & tassen', sportwinkel: 'Sport & buiten',
    boekhandel: 'Boeken, muziek & films', hobbywinkel: 'Hobby & zelf maken', kookwinkel: 'Koken & tafelen', slijterij: 'Wijn & drank',
    tuincentrum: 'Tuin, planten & dieren', uitjesbureau: 'Belevenissen & uitjes', christelijk: 'Christelijke cadeaus', kiosk: 'Cadeaugidsen' };
  /* Onder de gevel: groot in gewone woorden wat voor winkel het is, daaronder de vanaf-prijs. Zin en knop staan al op de gevel zelf. */
  function gvTekst(wat, zin, van, knop, dicht) {
    return '<span class="gv-onder' + (dicht ? ' gv-dicht' : '') + '"><b class="gv-wat">' + esc(wat) + '</b>' + (van ? '<span class="gv-tel">' + esc(van) + '</span>' : '') + '</span>';
  }
  /* Afdelingen in een winkel: dunne balkjes op één rij om opzij te vegen (21-11-2026, Marius: 'zet ze in een zijwaarts scrollende balk,
     dan kom je sneller bij de producten'; grote tegels gaven het gevoel dat je eerst moest kiezen). Rechts een zachte rand met pijltje als er meer is. */
  function wegwijzer(kop, links) {
    return '<nav class="plattegrond" aria-label="' + esc(kop) + '"><h2>' + esc(kop) + '</h2><div class="wegwijzer-rij"><div class="wegwijzer" data-sh-veeg>' + links.join('') + '</div>' +
      '<button class="veeg-pijl" type="button" data-sh-veegpijl aria-label="Meer ' + esc(kop.toLowerCase()) + '" hidden>›</button></div></nav>';
  }
  function gevelNova(x, st) {
    var w = x.w;
    if (!x.open) {
      var zin = st.pr.wie ? 'Niets ' + st.pr.tekst + (st.max ? ' ' + tekstBedrag(st.max) : '') : 'Niets ' + tekstBedrag(st.max);
      return '<a class="gevel nova dicht" href="' + adres(w.id, '', 0) + '" style="--k:' + w.k + '" aria-label="' + esc(w.naam + ': ' + zin + '. Toch kijken') + '">' +
        '<span class="gv"><span class="gv-raam toe"><b>' + esc(zin) + '</b></span>' + gvBeeld(w.id) + gvBord(w.naam) +
        '<span class="gv-deur">Toch kijken</span></span><span class="stoep"></span>' + gvTekst(WAT[w.id] || w.naam, zin, 'Rolluik dicht', 'Toch kijken', true) + '</a>';
    }
    return '<a class="gevel nova" href="' + adres(w.id, st.pr.wie, st.max) + '" style="--k:' + w.k + '" aria-label="' + esc(w.naam + ': ' + w.zin) + '">' +
      '<span class="gv"><span class="gv-raam">' + x.raam.map(function (p) { return '<span><img loading="lazy" decoding="async" src="' + K.klein(p) + '" alt=""></span>'; }).join('') + '</span>' +
      gvBeeld(w.id) + gvBord(w.naam) + '<span class="gv-deur">Naar binnen</span>' +
      (w.label ? '<span class="gv-label">' + esc(w.label) + '</span>' : '') + '</span><span class="stoep"></span>' +
      gvTekst(WAT[w.id] || w.naam, w.zin, 'vanaf ' + euro(x.van), 'Naar binnen') + '</a>';
  }
  /* Het Cadeauloket: de kieshulp (VONK) als eerste gevel van de straat */
  function loket(st) {
    var q = st.pr.wie && st.pr.wie !== 'baby' ? '?voor=' + st.pr.wie : '';
    return '<a class="gevel nova loket-gevel" href="' + ['', 'vonk', ''].join('/') + q + '" style="--k:#C9962E" aria-label="De Keuzehulp: weet je het niet? Beantwoord drie vragen en krijg meteen ideeën">' +
      '<span class="gv"><span class="gv-raam loket"><img src="' + NB + 'rond/winkel-cadeauloket-klein.webp" alt="" loading="lazy"><b>Drie vragen, meteen ideeën</b></span>' +
      gvBeeld('cadeauloket') + gvBord('De Keuzehulp') + '<span class="gv-deur">Naar de Keuzehulp</span></span><span class="stoep"></span>' +
      gvTekst('Weet je het niet?', 'Beantwoord drie vragen en krijg meteen cadeau-ideeën.', 'De Keuzehulp van LeukeKeuze', 'Naar de Keuzehulp') + '</a>';
  }

  function gevel(x, st) {
    var w = x.w;
    if (NOVA_GEVEL[w.id]) return gevelNova(x, st);
    if (!x.open) {
      var zin = st.pr.wie ? 'Niets ' + st.pr.tekst + (st.max ? ' ' + tekstBedrag(st.max) : '') : 'Niets ' + tekstBedrag(st.max);
      return '<a class="gevel dicht" href="' + adres(w.id, '', 0) + '" style="--k:' + w.k + '" aria-label="' + esc(w.naam + ': ' + zin + '. Toch kijken') + '">' +
        '<span class="luifel"></span><span class="pui"><span class="bord">' + esc(w.naam) + '</span>' +
        '<span class="rolluik"><span>' + esc(zin) + '</span></span>' +
        '<span class="sh-aantal">Rolluik dicht</span><span class="deur"><b class="deurtje">Toch kijken</b></span></span><span class="stoep"></span></a>';
    }
    return '<a class="gevel" href="' + adres(w.id, st.pr.wie, st.max) + '" style="--k:' + w.k + '" aria-label="' + esc(w.naam + ': ' + w.zin) + '">' +
      '<span class="luifel"></span><span class="pui">' +
      (w.label ? '<span class="sh-seizoen">' + esc(w.label) + '</span>' : '') +
      '<span class="bord">' + esc(w.naam) + '</span><span class="sh-aantal">' + getal(x.aantal) + ' cadeaus</span>' +
      '<span class="raam">' + x.raam.map(function (p) { return '<span><img loading="lazy" src="' + K.klein(p) + '" alt=""></span>'; }).join('') + '</span>' +
      '<span class="deur"><b class="deurtje">Naar binnen</b></span>' +
      '</span><span class="stoep"></span></a>';
  }

  /* Kaartjes zoals in de testversie (21-11-2026, Marius: 'ik wil dat het is zoals op de testversie'): foto, naam, prijs in de kleur van de winkel, 'bij …'.
     30-11-2026 (Marius: 'die 30 procent is dwars door der hoofd'): op de foto alleen een klein '-30%' in de hoek; 'Echt lager' staat naast de oude prijs.
     Tik = het warme venster met foto, uitleg en de knop naar de winkel (die telt als klik, zie blad hieronder). */
  function kaart(p) {
    /* Korting alleen zoals de rest van de site hem toont: oudePrijs staat alleen in de lijst als hij klopt (vers, echte van-prijs of eigen prijsgeschiedenis) */
    var kort = p.oudePrijs > p.prijs ? Math.round((1 - p.prijs / p.oudePrijs) * 100) : 0;
    var echt = kort && p.laag30 && window.LK_ECHT_LAGER !== false;
    return '<a class="pk" href="/p/' + esc(p.id) + '/" data-sh-blad="' + esc(p.id) + '">' + /* een link: werkt ook al voordat de site helemaal geladen is */
      /* 26-11-2026: tussen de onderdelen een spatie (in de flexkaart onzichtbaar) en de foto met de naam als alt, zodat programma's die de pagina
         uitlezen naam, prijs en winkel niet aan elkaar plakken; de oude prijs heet voor hen 'was', zodat hij niet als losse prijs telt. */
      '<span class="pk-foto"><img loading="lazy" src="' + K.klein(p) + '" alt="">' /* 3-12-2026 (klanttest): de naam staat al in dezelfde link, dus de foto is versiering (anders leest een voorleesprogramma de naam twee keer) */ + '' + (kort >= 5 ? '<span class="pk-korting' + (echt ? ' echt' : '') + '">-' + kort + '%</span>' : '') + '</span> ' +
      '<span class="pk-t">' + esc(p.titel) + '</span> ' +
      '<span class="pk-p">' + euro(p.prijs) + '</span> ' + (kort ? '<span class="pk-oudrij"><s class="pk-oud"><span class="sr-only">was </span>' + euro(p.oudePrijs) + '</s>' + (echt ? ' <span class="pk-echt">Echt lager</span>' : '') + '</span> ' : '') +
      '<span class="pk-w">bij ' + esc(p.shop || '') + (p.mnd ? ' · vanaf ' + p.mnd + ' mnd' : '') + '</span>' + (window.LK && LK.sterHtml && LK.sterHtml(p) ? ' <span class="pk-ster">' + LK.sterHtml(p) + '</span>' : '') + '</a>';
  }

  var PER_KEER = 8, MAX_IN_GANG = 16, STAP = 8; /* 29-11-2026 (Marius: 'er worden nog steeds 4 cadeaus getoond, ik wilde er meer, ik zei 12 maar 8 is ook goed'): meteen 8, daarna nog 8 (tot 16). Was: 4, daarna 12. */
  function prijsPar(max) { return max === 50 ? 'r0-50' : 'tot' + max; } /* ?prijs=tot50 betekent in de oude lijst €25-50 (LK_PRIJS_OUD); r0-50 = tot €50 */
  /* Doorgaan naar de volledige collectie: persoon en bedrag gaan mee, zoals de gewone site ze kent (?voor=, ?prijs=tot..) */
  function metKeuze(naar, st) {
    var d = [];
    if (st.pr.slug && /^\/(c|collectie)\//.test(naar) && naar.indexOf('voor=') === -1) d.push('voor=' + st.pr.slug);
    if (st.max && /^\/(c|collectie|voor)\//.test(naar) && naar.indexOf('prijs=') === -1) d.push('prijs=' + prijsPar(st.max));
    return d.length ? naar + (naar.indexOf('?') === -1 ? '?' : '&') + d.join('&') : naar;
  }

  function kiezer(st, h1) {
    var h = '<section class="kies" aria-label="Voor wie en hoeveel">' + (h1 ? '<h1>Voor wie zoek je een cadeau?</h1>' : '<h2>Voor wie zoek je?</h2>') + '<div class="kies-wie">' +
      PERS.map(function (x) {
        var aan = x.wie === st.pr.wie;
        return '<a href="' + adres('', x.wie, st.max) + '" data-sh-kies class="' + (aan ? 'sh-aan' : '') + '"' + (aan ? ' aria-current="true"' : '') + '>' +
          '<span class="kr"><img src="' + novaRond(x.ic) + '" alt="" loading="lazy"></span><span class="kn">' + esc(x.knop) + '</span></a>';
      }).join('') + '</div><h2>Hoeveel mag het kosten?</h2><div class="kies-geld">' +
      BEDRAG.map(function (b) {
        var aan = b[0] === st.max;
        return '<a href="' + adres('', st.pr.wie, b[0]) + '" data-sh-kies class="' + (aan ? 'sh-aan' : '') + '"' + (aan ? ' aria-current="true"' : '') + ' style="--m:' + b[2] + '">' +
          '<span class="sh-munt">' + (b[0] ? '<small>tot</small>' + esc(b[1]) : 'Elk<br>bedrag') + '</span></a>';
      }).join('') + '</div></section>';
    return h;
  }

  /* Meteen naar een afdeling of gelegenheid (bestaande pagina's, met de rondjes van Nova) */
  var AFD = ['speelgoed', 'spellen-puzzels', 'elektronica', 'mode-sieraden', 'beauty-verzorging', 'wonen', 'koken-tafelen', 'eten-drinken',
    'hobby', 'sport-outdoor', 'tuin-klussen', 'boeken-media', 'dieren', 'belevenissen', 'christelijk'];
  var GEL_PAD = { kerst: 'c/cadeaus/kerst', sinterklaas: 'c/cadeaus/sinterklaas', geboorte: 'c/cadeaus/baby-kraam', valentijn: 'c/valentijn', 'doop-belijdenis': 'c/christelijk/doop-belijdenis-kinderen' };
  var GEL_VOLG = ['sinterklaas', 'kerst', 'verjaardag', 'bedankt', 'housewarming', 'geslaagd', 'beterschap', 'jubileum', 'juf-meester', 'afscheid-pensioen', 'geboorte', 'doop-belijdenis', 'uitdeelcadeautjes', 'moederdag', 'vaderdag', 'valentijn'];
  function pad(p) { return '/' + p + '/'; }
  /* Collecties: [slug, korte naam, rondje van Nova]; een collectie met een seizoen staat er alleen in dat seizoen */
  var COL = [['toppers-van-nu', 'Toppers van nu', 'col-toppers-van-nu'], ['grappige-cadeaus', 'Grappige cadeaus', 'col-grappige-cadeaus'],
    ['originele-cadeaus', 'Originele cadeaus', 'col-originele-cadeaus'], ['persoonlijke-cadeaus', 'Met naam of foto', 'col-persoonlijke-cadeaus'],
    ['kleine-cadeautjes', 'Kleine cadeautjes', 'cad-onder-15'], ['schoencadeautjes', 'Schoencadeautjes', 'col-schoencadeautjes'],
    ['op-tijd-voor-pakjesavond', 'Nog op tijd', 'col-op-tijd-voor-pakjesavond'], ['black-friday', 'Black Friday', 'col-black-friday'],
    ['adventskalenders', 'Adventskalenders', 'col-adventskalenders'], ['cadeaupakketten', 'Cadeaupakketten', 'col-cadeaupakketten'],
    ['brievenbuscadeaus', 'Brievenbuscadeaus', 'col-brievenbuscadeaus'], ['aanbiedingen', 'Aanbiedingen', 'col-aanbiedingen'],
    ['kortingscodes', 'Kortingscodes', 'col-kortingscodes']];
  /* Handig: [adres, naam, rondje van Nova, seizoen, extern] */
  var HANDIG = [[pad('lootjes-trekken'), 'Lootjes trekken', 'h-lootjes-trekken'], [pad('sint-rijmmachine'), 'Sint-gedicht', 'h-sint-gedicht', ['10-15', '12-05']],
    [pad('gids/surprise-maken'), 'Surprise maken', 'h-surprise-maken', ['10-15', '12-05']], [pad('vonk'), 'Keuzehulp', 'h-kieshulp'],
    [pad('favorieten'), 'Mijn lijstje', 'h-verlanglijstje'], [pad('zoek'), 'Zelf zoeken', 'h-zelf-zoeken'],
    [pad('tiktok'), 'Gezien op TikTok', 'h-tiktok'], ['https://www.amazon.nl/shop/leukekeuze?tag=leukekeuze-21', 'Onze lijsten op Amazon', 'h-amazon-lijsten', null, true]];
  /* Lange namen breken netjes af op een vaste plek (zachte streepjes) */
  /* Lange namen breken netjes af op een vaste plek (zachte streepjes) */
  var AFBR = { Uitdeelcadeautjes: 'Uitdeel\u00ADcadeau\u00ADtjes', Housewarming: 'House\u00ADwarming', Belevenissen: 'Beleve\u00ADnissen', Elektronica: 'Elektro\u00ADnica', Schoencadeautjes: 'Schoen\u00ADcadeau\u00ADtjes', Aanbiedingen: 'Aan\u00ADbiedingen', Kortingscodes: 'Kortings\u00ADcodes', Sinterklaas: 'Sinter\u00ADklaas', Beterschap: 'Beter\u00ADschap', cadeautjes: 'cadeau\u00ADtjes', Brievenbuscadeaus: 'Brieven\u00ADbus\u00ADcadeaus', Adventskalenders: 'Advents\u00ADkalenders', Cadeaupakketten: 'Cadeau\u00ADpakketten', Verjaardag: 'Verjaar\u00ADdag', Christelijk: 'Christe\u00ADlijk',
    Koffiezetten: 'Koffie\u00ADzetten', theepotten: 'thee\u00ADpotten', partyspellen: 'party\u00ADspellen', Breinbrekers: 'Brein\u00ADbrekers',
    Smartwatches: 'Smart\u00ADwatches', Delicatessen: 'Delica\u00ADtessen', 'Accessoires': 'Acces\u00ADsoires', portemonnees: 'porte\u00ADmonnees',
    'Bestuurbare': 'Bestuur\u00ADbare', gereedschap: 'gereed\u00ADschap', Kinderboeken: 'Kinder\u00ADboeken', proeverijen: 'proeve\u00ADrijen',
    Chocoladeletters: 'Chocolade\u00ADletters', Kerstcadeaus: 'Kerst\u00ADcadeaus', stroopwafels: 'stroop\u00ADwafels', belijdenis: 'belijde\u00ADnis',
    Cadeausets: 'Cadeau\u00ADsets', Bordspellen: 'Bord\u00ADspellen', Modelbouw: 'Model\u00ADbouw', Koptelefoons: 'Kop\u00ADtelefoons', 'paraplu’s': 'para\u00ADplu’s',
    Sinterklaascadeau: 'Sinterklaas\u00ADcadeau', Sinterklaascadeaus: 'Sinterklaas\u00ADcadeaus', Sinterklaasgedicht: 'Sinterklaas\u00ADgedicht', hondenliefhebber: 'honden\u00ADliefhebber',
    Afscheidscadeau: 'Afscheids\u00ADcadeau', Adventskalender: 'Advents\u00ADkalender', schoonmoeder: 'schoon\u00ADmoeder', schoonvader: 'schoon\u00ADvader',
    huwelijksjubileum: 'huwelijks\u00ADjubileum', Valentijnscadeau: 'Valentijns\u00ADcadeau', schoonouders: 'schoon\u00ADouders', Kerstcadeau: 'Kerst\u00ADcadeau',
    Chocolade: 'Choco\u00ADlade', brievenbus: 'brieven\u00ADbus', volwassenen: 'volwas\u00ADsenen', Tieners: 'Tie\u00ADners', Pakketten: 'Pak\u00ADketten' };
  function afbr(t) { return esc(t).split(' ').map(function (w) { return AFBR[w] || w; }).join(' '); }
  function rondje(href, beeld, naam, buiten) { return '<a href="' + href + '"' + (buiten ? ' target="_blank" rel="sponsored noopener"' : '') + '><span class="kr"><img src="' + beeld + '" alt="" loading="lazy"></span><span class="kn">' + esc(naam).split(' ').map(function (w) { return AFBR[w] || w; }).join(' ') + '</span></a>'; }
  function snel() {
    var cats = window.LK_CATEGORIEEN || [], gels = window.LK_GELEGENHEDEN || [], cols = window.LK_COLLECTIES || [], verb = window.LK_COLLECTIE_VERBORGEN || [];
    var naamCat = function (s) { var c = cats.filter(function (x) { return x.slug === s; })[0]; return c ? (c.kort || c.naam) : s; };
    var g = GEL_VOLG.map(function (s) { return gels.filter(function (x) { return x.slug === s; })[0]; }).filter(function (x) { return x && inSeizoen(x.seizoen); });
    /* EERSTE INDRUK (11-12-2026): de categorieën staan al bovenaan; dit overzicht is ingeklapt (was 1.600 px op de telefoon). Uit: window.LK_SNEL_DICHT = false */
    var dicht = window.LK_SNEL_DICHT !== false;
    return '<section class="snel' + (dicht ? ' snel-dicht' : '') + '" aria-label="Meteen naar een afdeling, gelegenheid of collectie">' + (dicht ? '<details><summary>Alle afdelingen, gelegenheden en collecties</summary>' : '') + '<h2>Liever meteen naar een afdeling?</h2><div class="kies-wie">' +
      AFD.map(function (s) { return rondje(pad('c/' + s), novaRond('cat-' + s), naamCat(s)); }).join('') +
      rondje(pad('categorieen'), novaRond('h-alle-categorieen'), 'Alle producten') +
      '</div><h2>Of zoek op gelegenheid</h2><div class="kies-wie">' +
      g.map(function (x) { return rondje(pad(GEL_PAD[x.slug] || 'gelegenheid/' + x.slug), novaRond('gel-' + x.slug), x.naam); }).join('') +
      '</div><h2>Onze collecties</h2><div class="kies-wie">' +
      COL.filter(function (c) { var x = cols.filter(function (y) { return y.slug === c[0]; })[0]; return x && verb.indexOf(c[0]) === -1 && inSeizoen(x.seizoen); })
        .map(function (c) { return rondje(pad('collectie/' + c[0]), novaRond(c[2]), c[1]); }).join('') +
      '</div><h2>Handig</h2><div class="kies-wie">' +
      HANDIG.filter(function (x) { return inSeizoen(x[3]); }).map(function (x) { return rondje(x[0], novaRond(x[2]), x[1], x[4]); }).join('') + '</div>' + (dicht ? '</details>' : '') + '</section>';
  }

  /* ===== KRAAMPJES (testversie 22-11-2026, alleen met ?proef=kraampjes; uit: ?proef=kraampjes-uit) =====
     Marius: 'ik dacht dat als je naar beneden scrolt je automatisch per 4 van de winkels ziet, een blokje van 4 van dit en een blokje van 4
     van dat, om minder te tikken en al een verscheidenheid van producten te zien zonder op een kraampje te drukken; 4 of 5 open kraampjes
     direct als producten van 4 en daaronder misschien nog meer: kijk in deze winkels'.
     Onder de etalage staan de eerste vijf open winkels als open kraampje: luifel in de kleur van de winkel, wat voor winkel het is en vier
     cadeaus (elk uit een andere afdeling van die winkel), 'Laat er nog 4 zien' (tot 12) en 'Naar binnen'. Geen cadeau twee keer:
     niet uit de etalage en niet uit een kraampje erboven. Daaronder 'Kijk ook in deze winkels' met de gevels van de rest.
     16:19 (Marius: 'we zouden het zo doen dat ze niet meer hoeven te klikken en we iedere categorie zouden zien als je naar beneden scrolt'):
     alle open winkels staan open (niet alleen de eerste vijf); onderaan alleen nog het Cadeauloket, de Kiosk en winkels met te weinig cadeaus. */
  var KRAAM_AANTAL = Infinity, KRAAM = [];
  /* 16:29 (Marius bij een schermafbeelding van een open kraampje: 'zo wil ik het hebben als je op voor hem klikt of voor haar en dat je dan
     kan scrollen en alle winkels zo ziet'): live voor iedereen zodra er een persoon gekozen is (/voor/hem, /voor/haar, /#voor-…).
     De homepage zonder keuze houdt de gevels. Zelf vergelijken: ?proef=kraampjes-uit (gevels) of ?proef=kraampjes (ook zonder keuze open). */
  function kraamAan(st) {
    if (window.LK_KRAAM === true) return true;
    if (window.LK_KRAAM === false) return false;
    var v = null;
    try {
      if (/[?&]proef=kraampjes-uit\b/.test(location.search)) localStorage.setItem('lkkraam', '0');
      else if (/[?&]proef=kraampjes\b/.test(location.search)) localStorage.setItem('lkkraam', '1');
      v = localStorage.getItem('lkkraam');
    } catch (e) {}
    if (v === '0') return false;
    if (v === '1') return true;
    return !!(st && st.pr && st.pr.wie);
  }
  function kraamLijst(x, al) {
    var uit = [], rij = {};
    for (var r = 0; r < 40 && uit.length < MAX_IN_GANG; r++) x.gangen.forEach(function (y) {
      var p = y.lijst[r];
      if (!p || al[p.id] || rij[p.id] || uit.length >= MAX_IN_GANG) return;
      if (p.drank || K.drank(p) || GROF.test(p.titel)) return;
      rij[p.id] = 1; uit.push(p);
    });
    var ETK = window.LK && window.LK.etalage; /* ETALAGEKEURMEESTER (proef) */
    return ETK && ETK.aan() ? ETK.rij(uit, location.pathname, MAX_IN_GANG) : uit;
  }
  function kraampjes(st) {
    var al = {}, kr = [], rest = [];
    st.etalage.slice(0, MAX_IN_GANG).forEach(function (p) { al[p.id] = 1; });
    st.open.forEach(function (x) {
      if (kr.length >= KRAAM_AANTAL) { rest.push(x); return; }
      var l = kraamLijst(x, al);
      if (l.length < 4) { rest.push(x); return; }
      l.forEach(function (p) { al[p.id] = 1; });
      kr.push({ x: x, lijst: l });
    });
    KRAAM = kr.map(function (k) { return k.lijst; });
    var h = '<h2 class="straat-titel">' + (st.pr.wie || st.max ? 'Rondkijken in de winkels ' + esc(st.pr.wie ? st.pr.tekst : '') + (st.max ? ' ' + esc(tekstBedrag(st.max)) : '') : 'Rondkijken in de straat') + '</h2>' +
      '<p class="kraam-uitleg">Van elke winkel acht cadeaus. Scroll verder, of loop een winkel binnen voor de rest.</p>';
    h += kr.map(function (k, n) {
      var w = k.x.w, ic = NOVA_GEVEL[w.id] ? NB + 'rond/winkel-' + w.id + '-klein.webp' : '';
      return '<section class="gang top-etalage kraam" style="--k:' + w.k + '"><span class="luifel" aria-hidden="true"></span>' +
        '<div class="gang-kop">' + (ic ? '<img src="' + ic + '" alt="" loading="lazy">' : '') +
        '<div><small>' + esc(w.naam) + (w.label ? ' · ' + esc(w.label) : '') + '</small><h2>' + esc(WAT[w.id] || w.naam) + '</h2>' +
        '<span class="kraam-van">' + getal(k.x.aantal) + ' cadeaus, vanaf ' + euro(k.x.van) + '</span></div></div>' +
        '<div class="sh-schap" data-sh-schap="r' + n + '">' + k.lijst.slice(0, PER_KEER).map(kaart).join('') + '</div>' +
        '<div class="gang-voet">' + (k.lijst.length > PER_KEER ? '<button class="sh-meer" type="button" data-sh-meer="r' + n + '">Laat er nog ' + Math.min(STAP, Math.min(k.lijst.length, MAX_IN_GANG) - PER_KEER) + ' zien</button>' : '') +
        '<a class="naar" href="' + adres(w.id, st.pr.wie, st.max) + '">Naar binnen bij ' + esc(w.naam) + ' ›</a></div></section>';
    }).join('');
    h += '<div class="lampjes" aria-hidden="true"></div><h2 class="straat-titel">Kijk ook in deze winkels</h2>';
    h += '<section class="straat" aria-label="Meer winkels">' + loket(st) + rest.map(function (x) { return gevel(x, st); }).join('') + kioskGevel(st) + '</section>';
    return h;
  }
  function straat(st, opt) {
    opt = opt || {};
    var naam = st.pr.wie ? 'De straat ' + st.pr.tekst : 'De Cadeaustraat';
    if (TITEL0) document.title = st.pr.wie ? 'Cadeaus ' + st.pr.tekst + ' – LeukeKeuze' : TITEL0;
    var keuze = [st.pr.wie ? st.pr.knop : '', tekstBedrag(st.max)].filter(Boolean).join(' · ');
    /* COMBI (22-11-2026, voorbeeld): app.js kan boven de straat en onder de keuze voor wie iets zetten (de keuze cadeau of product, lootjes en rijmmachine) */
    var haak = function (n) { return typeof window[n] === 'function' ? window[n]() : ''; };
    var boven = haak('LK_STRAAT_BOVEN'), naKies = haak('LK_STRAAT_NA_KIES');
    /* 22-11-2026 (Marius: 'als je op voor haar klikt blijf je op de home page en zie je niet de winkel voor haar'):
       de straat voor een persoon (/voor/haar) begint meteen met 'De straat voor haar' en zijn winkels, niet met het welkomstbord
       van de homepage. Wie iemand anders wil kiezen, vindt de keuze onder de winkels ('andere keuze' springt erheen). */
    var kh = opt.voor ? 'h1' : 'h2';
    var kop = '<section class="straat-kop" id="straat-kop"><' + kh + '>' + esc(st.pr.wie ? naam : 'Alle winkels') + (st.max ? ' <span>' + esc(tekstBedrag(st.max)) + '</span>' : '') + '</' + kh + '>' +
      '<p class="stand"><b>' + st.open.length + ' winkels met cadeaus' + (st.pr && st.pr.wie ? ' voor deze keuze' : '') + '</b>' + (st.totaal > 150 ? '' : '<span class="st-sep" aria-hidden="true">·</span>' + getal(st.totaal) + ' cadeaus') +
      (keuze ? '<span class="st-sep" aria-hidden="true">·</span><button type="button" class="link" data-sh-naar-kies>andere keuze</button><span class="st-sep" aria-hidden="true">·</span><a href="#straat" data-sh-kies>alles tonen</a>' : '') + '</p></section>'; /* 30-11-2026: netjes op één lijn, met puntjes ertussen (flex in straat.css, 'NETJES') */
    /* ULTIEM (30-11-2026): op /voor/haar staan de bedragen meteen onder de kop (eerst alleen onderaan, en die gingen naar de homepage) */
    var geld = opt.voor && opt.slug && window.LK_ULT_AAN ? '<nav class="ult-geld" aria-label="Bedrag"><span>Bedrag</span><div>' + BEDRAG.map(function (b) {
      var aan = b[0] === st.max;
      return '<a href="/voor/' + opt.slug + '/' + (b[0] ? '?prijs=' + prijsPar(b[0]) : '') + '"' + (aan ? ' class="aan" aria-current="true"' : '') + '>' + (b[0] ? 'Tot € ' + b[0] : 'Alles') + '</a>';
    }).join('') + '</div></nav>' : '';
    var ult = !!window.LK_ULT_AAN;
    var welkom = '<section class="welkom nova' + (ult ? ' ult-welkom' : '') + '"><div class="sh-hero"><picture><source media="(min-width:700px)" srcset="' + NB + (nacht() ? 'straat-nacht-computer' : 'straat-hero-computer') + '.webp?v=2411">' +
      '<img src="' + NB + (nacht() ? 'straat-nacht-telefoon' : 'straat-hero-telefoon') + '.webp?v=2411" alt=""' + (ult ? ' loading="lazy"' : ' fetchpriority="high"') + '></picture>' +
      '<' + (ult ? 'h2' : 'h1') + ' class="straatbord"><small>Welkom in de</small>Cadeaustraat</' + (ult ? 'h2' : 'h1') + '></div><div class="lampjes" aria-hidden="true"></div>' +
      '<p>' + (ult ? 'Loop een winkel binnen: elke winkel heeft zijn eigen soort cadeaus, met de mooiste vooraan.' : 'Kies voor wie je zoekt. De straat zet dan alleen de winkels en cadeaus voor die persoon klaar.') + '</p></section>';
    /* ULTIEM (30-11-2026): op de homepage eerst de categorieën, dan meteen de vraag voor wie en hoeveel, dan pas het welkomstbord van de straat */
    var h = opt.voor ? '<a class="terug" href="/">‹ Naar de hele Cadeaustraat</a>' + kop + geld :
      ult ? (window.LK_ETALAGE_EERST === true || opt.voor ? boven : boven + kiezer(st, true) + naKies + welkom + kop) : boven + welkom + kiezer(st) + naKies + kop;
    /* 20-12-2026 (keuring Marius): op de homepage staat de etalage 'Onze tips' vóór het welkomstbord en 'Alle winkels' (was helemaal onderaan) */
    /* 1-1-2027 (Marius): weer de volgorde van half december: eerst voor wie, seizoen en welkom, dan de etalage. Andersom: window.LK_ETALAGE_EERST = true. */
    var etVoor = ult && !opt.voor && window.LK_ETALAGE_EERST === true;
    if (st.etalage.length) {
      h += '<section class="gang top-etalage"><div class="gang-kop"><img src="' + novaRond(st.pr.ic) + '" alt="" loading="lazy">' +
        '<div><small>De etalage</small><h2>' + esc(st.pr.wie ? 'Onze tips ' + st.pr.tekst : 'Onze tips van dit moment') /* 2-12-2026 (Marius: 'we bieden geen beste aan'): was 'Onze beste cadeaus …' */ + (st.max ? ' ' + esc(tekstBedrag(st.max)) : '') + '</h2></div></div>' +
        '<div class="sh-schap" data-sh-schap="top">' + st.etalage.slice(0, PER_KEER).map(kaart).join('') + '</div>' +
        '<div class="gang-voet">' + (st.etalage.length > PER_KEER ? '<button class="sh-meer" type="button" data-sh-meer="top">Laat er nog ' + Math.min(STAP, Math.min(st.etalage.length, MAX_IN_GANG) - PER_KEER) + ' zien</button>' : '') +
        '</div></section>'; /* 22-11-2026 (Marius: 'ik heb niet gevraagd om een knop naar alle cadeaus'): geen link 'Alle cadeaus voor …' meer; je bent al in de straat voor die persoon */
    }
    if (etVoor) h += kiezer(st, true) + naKies + welkom + kop; /* 20-12-2026: de etalage direct na categorieën en uitleg, daarna voor wie */
    h += haak('LK_STRAAT_NA_ETALAGE');
    if (kraamAan(st)) h += kraampjes(st);
    else {
    h += '<div class="lampjes" aria-hidden="true"></div><h2 class="straat-titel">' + (st.pr.wie || st.max ? 'Deze winkels hebben iets ' + esc(st.pr.wie ? st.pr.tekst : '') + (st.max ? ' ' + esc(tekstBedrag(st.max)) : '') : 'Loop een winkel binnen') + '</h2>';
    h += '<section class="straat" aria-label="Open winkels">' + loket(st) + st.open.map(function (x) { return gevel(x, st); }).join('') + kioskGevel(st) + '</section>';
    }
    if (st.dicht.length) h += '<details class="dicht-blok"><summary>Rolluik dicht bij ' + st.dicht.length + (st.dicht.length === 1 ? ' winkel' : ' winkels') + ' <b><span class="toon">Toon ›</span><span class="verberg">Verberg</span></b></summary>' +
      '<section class="straat" aria-label="Gesloten winkels">' + st.dicht.map(function (x) { return gevel(x, st); }).join('') + '</section></details>';
    if (opt.voor) h += kiezer(st);
    h += haak('LK_STRAAT_ONDER');
    h += snel();
    return h;
  }

  function winkel(x, st) {
    var w = x.w;
    document.title = w.naam + ' – LeukeKeuze';
    var keuze = [st.pr.wie ? st.pr.tekst : '', tekstBedrag(st.max)].filter(Boolean).join(' ');
    var lijst = st.open, i = lijst.indexOf(x), buren = [];
    for (var n = 1; n < lijst.length && buren.length < 2; n++) { var b = lijst[(Math.max(i, 0) + n) % lijst.length]; if (b !== x) buren.push(b); }
    var h = '<a class="terug" href="' + adres('', st.pr.wie, st.max) + '">‹ Terug naar de straat' + (st.pr.wie ? ' ' + esc(st.pr.tekst) : '') + '</a><div class="lampjes" aria-hidden="true"></div>' +
      '<section class="binnen-kop gevel' + (NOVA_GEVEL[w.id] ? ' nova' : '') + '" style="--k:' + w.k + '"><span class="luifel"></span>' +
      (NOVA_GEVEL[w.id] ? '<span class="ik"><picture><source media="(min-width:700px)" srcset="' + nb(w.id) + 'interieur-' + w.id + '.webp">' +
        '<img src="' + nb(w.id) + 'interieur-' + w.id + '-telefoon.webp" alt=""></picture><img class="embleem" src="' + novaRond('winkel-' + w.id) + '" alt=""></span>' : '') +
      '<div class="pui">' +
      '<h1>' + esc(w.naam) + '</h1><p>' + esc(w.zin) + '</p>' +
      (keuze ? '<p class="filter">Je ziet alleen cadeaus <b>' + esc(keuze) + '</b> · <a href="' + adres(w.id, '', 0) + '">alles in deze winkel</a></p>' : '') +
      (x.aantal ? '<p class="tel">Cadeaus vanaf ' + euro(x.van) + '</p>' : '') +
      (w.let ? '<p class="let">' + esc(w.let) + '</p>' : '') +
      (w.extra ? '<div class="sh-extra">' + w.extra.map(function (e) { return '<a href="' + e[1] + '">' + (e[2] ? '<img src="' + novaRond(e[2]) + '" alt="">' : '') + esc(e[0]) + '</a>'; }).join('') + '</div>' : '') +
      '</div></section>';
    if (!x.gangen.length) {
      return h + '<p class="sh-leeg">Hier liggen geen cadeaus ' + esc(keuze) + '. <a href="' + adres(w.id, '', 0) + '">Bekijk alles in deze winkel</a>.</p>';
    }
    h += wegwijzer('Afdelingen', x.gangen.map(function (y, n) { return '<a href="' + adres(w.id, st.pr.wie, st.max) + '" data-sh-gang="' + n + '">' + esc(y.g.naam) + ' <small>' + y.lijst.length + '</small></a>'; }));
    x.gangen.forEach(function (y, n) {
      var naar = w.super ? w.naar : naarVan(y.g);
      naar = metKeuze(naar, st);
      h += '<section class="gang" id="gang-' + n + '"><div class="gang-kop"><img src="' + gangIcoon(w, y) + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">' +
        '<div><small>Afdeling ' + (n + 1) + '</small><h2>' + afbr(y.g.naam) + '</h2></div></div>' +
        '<div class="sh-schap" data-sh-schap="' + n + '">' + y.lijst.slice(0, PER_KEER).map(kaart).join('') + '</div>' +
        '<div class="gang-voet">' + (y.lijst.length > PER_KEER ? '<button class="sh-meer" type="button" data-sh-meer="' + n + '">Laat er nog ' + Math.min(STAP, Math.min(y.lijst.length, MAX_IN_GANG) - PER_KEER) + ' zien</button>' : '') +
        '<a class="naar" href="' + naar + '">Alles uit deze afdeling ›</a></div></section>';
    });
    if (buren.length) h += '<section class="sh-verder"><h2>Verder in de straat</h2><div class="straat">' + buren.map(function (y) { return gevel(y, st); }).join('') + '</div>';
    h += '<a class="terug" href="' + adres('', st.pr.wie, st.max) + '">‹ Terug naar het begin van de straat</a>' + (buren.length ? '</section>' : '');
    return h;
  }

  var GIDS = {'schoencadeautjes':['Schoencadeautjes voor Sinterklaas','bol-9300000265640005'],
    'sinterklaascadeau-man':['Sinterklaascadeau voor een man of vader','dvzn-c15dcffb40'],
    'sinterklaascadeau-vrouw':['Sinterklaascadeau voor een vrouw of moeder','dvzn-29043e5ee8'],
    'surprise-maken':['Surprise ideeën','cl-amsterdam-meng'],
    'sinterklaasgedicht-maken':['Sinterklaasgedicht maken','bol-9300000039602281'],
    'adventskalender-kiezen':['Adventskalender kopen','bol-9300000186028245'],
    'kerstcadeau-kind':['Kerstcadeau voor een kind','woewoe-6e48434b3c'],
    'kerstcadeau-moeder':['Kerstcadeau voor je moeder','parfum-6aae891b32'],
    'kerstcadeau-vader':['Kerstcadeau voor je vader','dvzn-648493'],
    'kerstcadeau-vriendin':['Kerstcadeau voor je vriendin','dvzn-779391'],
    'kerstcadeau-vriend':['Kerstcadeau voor je vriend','bol-9300000252617200'],
    'klein-cadeau-man':['Klein cadeau voor een man','dvzn-c15dcffb40'],
    'klein-cadeautje-vrouw':['Klein cadeautje voor een vrouw','hema-efaa95f521'],
    'cadeau-10-euro':['Cadeau van 10 euro','lego-60312'],
    'cadeau-15-euro':['Cadeau van 15 euro','cg-chocolade-game-controller'],
    'cadeau-voor-opa':['Cadeau voor opa','dg-311a752fd8'],
    'cadeau-voor-vriend':['Cadeau voor je vriend','dvzn-648493'],
    'cadeau-voor-man':['Cadeau voor een man','dvzn-63fc8fc0bd'],
    'cadeau-voor-vrouw':['Cadeau voor een vrouw','parfum-45dbbae7b4'],
    'afscheidscadeau-collega':['Afscheidscadeau voor een collega','amz-9465708399'],
    'kerstcadeau-ideeen':['Kerstcadeau ideeën','dvzn-746890'],
    'cadeau-16-jaar':['Cadeau 16 jaar','dvzn-87965e50f5'],
    'cadeau-voor-schoonouders':['Cadeau voor je schoonvader of schoonmoeder','cl-12413'],
    'cadeau-25-euro':['Cadeau van 25 euro','dvzn-82c9fc5824'],
    'cadeau-50-euro':['Cadeau van 50 euro','dvzn-195987'],
    'cadeau-voor-broer':['Cadeau voor je broer','lego-77243'],
    'cadeau-50-jaar':['Cadeau 50 jaar','massa-8de12f27af'],
    'black-friday-2026':['Black Friday 2026','cl-airpods5'],
    'cadeau-18-jaar':['Cadeau 18 jaar','bol-9300000303263562'],
    'cadeau-zwangere-vrouw':['Cadeau voor een zwangere vrouw','sp-zwangerschapsdagboek'],
    'cadeau-13-jaar':['Cadeau 13 jaar','cl-minecraft'],
    'cadeau-14-jaar':['Cadeau 14 jaar','bol-9300000303263562'],
    'cadeau-30-jaar':['Cadeau 30 jaar','massa-9195e5bedc'],
    'cadeau-40-jaar':['Cadeau 40 jaar','dk-85478160d2'],
    'cadeau-60-jaar':['Cadeau 60 jaar','fs-crosley-tribute'],
    'cadeau-voetballer':['Cadeau voor een voetballer','cl-adidas-bal'],
    'kerstcadeau-ouders':['Kerstcadeau voor je ouders of schoonouders','mmf-63b16f5c97'],
    'kerstpakket-ideeen':['Kerstpakket ideeën','dk-00044934'],
    'cadeau-kind-1-jaar':['Cadeau voor een kind van 1 jaar','cl-vtech-speeltafel'],
    'cadeau-kind-2-jaar':['Cadeau voor een kind van 2 jaar','cl-duplo-10421'],
    'cadeau-kind-3-jaar':['Cadeau voor een kind van 3 jaar','cl-k-miele'],
    'cadeau-kind-4-jaar':['Cadeau voor een kind van 4 jaar','dg-73874cdb55'],
    'cadeau-kind-5-jaar':['Cadeau voor een kind van 5 jaar','lego-60312'],
    'cadeau-kind-6-jaar':['Cadeau voor een kind van 6 jaar','bol-9300000237345467'],
    'cadeau-kind-7-jaar':['Cadeau voor een kind van 7 jaar','lego-72045'],
    'cadeau-kind-8-jaar':['Cadeau voor een kind van 8 jaar','cl-bol-gravitrax-start'],
    'cadeau-kind-9-jaar':['Cadeau voor een kind van 9 jaar','cl-ko-kristal'],
    'cadeau-kind-10-jaar':['Cadeau voor een kind van 10 jaar','lego-77243'],
    'cadeau-kind-11-jaar':['Cadeau voor een kind van 11 jaar','cl-minecraft'],
    'cadeau-kind-12-jaar':['Cadeau voor een kind van 12 jaar','cl-hitster'],
    'kerstcadeau-tiener':['Kerstcadeau voor een tiener','tt-dvzn-d0fc92f962'],
    'noodpakket-checklist':['Noodpakket samenstellen','bol-9300000184877600'],
    'sinterklaascadeau-ideeen':['Sinterklaascadeau ideeën','dvzn-746890'],
    'sinterklaas-onder-10':['Sinterklaascadeaus onder de €10','bol-9300000157956217'],
    'speelgoed-van-het-jaar-2026':['Speelgoed van het Jaar 2026','bol-9300000246863962'],
    'sinterklaas-voor-volwassenen':['Sinterklaascadeaus voor volwassenen','cl-jvh-sint'],
    'kerstcadeau-onder-25':['Kerstcadeaus onder de €25','bol-9300000238623285'],
    'verlanglijstje-maken':['Verlanglijstje maken','cl-instax12'],
    'kerstcadeau-voor-haar':['Kerstcadeau voor een vrouw','parfum-45dbbae7b4'],
    'kerstcadeau-voor-hem':['Kerstcadeau voor een man','dvzn-332357'],
    'kerstcadeau-collega':['Kerstcadeau voor een collega of het hele team','bol-9300000237452859'],
    'kerststal-kopen':['Kerststal kopen','bol-9300000161906004'],
    'hypes-2026':['De hypes van 2026','bol-9300000236575345'],
    'virale-cadeaus-2026':['Virale cadeaus 2026','bol-9300000243481710'],
    'geuren-trends-2026':['Geuren die nu hot zijn','bol-9300000170836066'],
    'sinterklaas-onder-15':['Sinterklaascadeaus onder de €15','cl-kpop'],
    'cadeau-voor-collega':['Cadeau voor een collega','dvzn-c15dcffb40'],
    'cadeau-voor-pensioen':['Cadeau voor pensioen','bol-9300000171232502'],
    'cadeau-voor-vriendin':['Cadeau voor je vriendin','bol-9300000131876375'],
    'cadeau-voor-moeder':['Cadeau voor je moeder','cl-myka-mama'],
    'cadeau-voor-vader':['Cadeau voor je vader','bol-9300000083266771'],
    'cadeau-voor-oma':['Cadeau voor oma','cl-17724'],
    'cadeau-voor-zus':['Cadeau voor je zus','bol-9300000147583964'],
    'kraamcadeau':['Kraamcadeau','knufk-bambam-pakket'],
    'babyshower-cadeau':['Babyshower cadeau','bol-9300000136627314'],
    'housewarming-cadeau':['Housewarming cadeau','dvzn-530181'],
    'cadeau-hondenliefhebber':['Cadeau voor een hondenliefhebber','dvzn-358202'],
    'valentijnscadeau-voor-haar':['Valentijnscadeau voor haar','bp-l087'],
    'valentijnscadeau-voor-hem':['Valentijnscadeau voor hem','smartp-11ee960dc1'],
    'valentijn-samen-doen':['Wat te doen met Valentijn','dvzn-39715618c8'],
    'cadeau-1-jaar-samen':['Cadeau voor 1 jaar samen','ww-kaj73364965349'],
    'cadeau-trouwdag-jubileum':['Cadeau voor je trouwdag of huwelijksjubileum','lego-31214'],
    'kinderbijbel-kiezen':['Kinderbijbel kiezen','bol-9300000235874233'],
    'belevenis-cadeau':['Belevenis cadeau geven','dk-35d0e56982'],
    'kerstcadeau-opa-oma':['Kerstcadeau voor opa en oma',''],
    'sfeerlicht-donkere-avonden':['Sfeerlicht voor donkere avonden','']};
  /* De Kiosk (21-11-2026, punt van Nova): alle cadeaugidsen als rekken met tijdschriften. Gevel van Nova (NOVA-BOUTIQUE-007). */
  var KIOSK = { id: 'kiosk', naam: 'De Kiosk', zin: 'Onze cadeaugidsen: per persoon, per leeftijd, per bedrag en voor elk moment.', k: '#6F8F9C',
    gevel: 'kiosk', rekken: [
      { naam: 'Sinterklaas', ic: 'gel-sinterklaas', seizoen: ['10-15', '12-05'], gidsen: ['sinterklaascadeau-ideeen', 'schoencadeautjes', 'sinterklaas-onder-10', 'sinterklaas-onder-15', 'sinterklaascadeau-man', 'sinterklaascadeau-vrouw', 'sinterklaas-voor-volwassenen', 'surprise-maken', 'sinterklaasgedicht-maken'] },
      { naam: 'Kerst', ic: 'gel-kerst', seizoen: ['11-01', '12-26'], gidsen: ['kerstcadeau-ideeen', 'kerstcadeau-voor-haar', 'kerstcadeau-voor-hem', 'kerstcadeau-moeder', 'kerstcadeau-vader', 'kerstcadeau-vriendin', 'kerstcadeau-vriend', 'kerstcadeau-ouders', 'kerstcadeau-kind', 'kerstcadeau-tiener', 'kerstcadeau-opa-oma', 'kerstcadeau-collega', 'kerstcadeau-onder-25', 'kerstpakket-ideeen', 'adventskalender-kiezen', 'kerststal-kopen'] },
      { naam: 'Deals en trends', ic: 'col-toppers-van-nu', gidsen: ['black-friday-2026', 'hypes-2026', 'virale-cadeaus-2026', 'speelgoed-van-het-jaar-2026', 'geuren-trends-2026', 'sfeerlicht-donkere-avonden'] },
      { naam: 'Per persoon', ic: 'voor-iedereen', gidsen: ['cadeau-voor-vrouw', 'cadeau-voor-man', 'cadeau-voor-moeder', 'cadeau-voor-vader', 'cadeau-voor-vriendin', 'cadeau-voor-vriend', 'cadeau-voor-zus', 'cadeau-voor-broer', 'cadeau-voor-oma', 'cadeau-voor-opa', 'cadeau-voor-collega', 'cadeau-voor-schoonouders', 'cadeau-zwangere-vrouw', 'cadeau-voetballer', 'cadeau-hondenliefhebber', 'klein-cadeautje-vrouw', 'klein-cadeau-man'] },
      { naam: 'Kinderen per leeftijd', ic: 'voor-kinderen', gidsen: ['cadeau-kind-1-jaar', 'cadeau-kind-2-jaar', 'cadeau-kind-3-jaar', 'cadeau-kind-4-jaar', 'cadeau-kind-5-jaar', 'cadeau-kind-6-jaar', 'cadeau-kind-7-jaar', 'cadeau-kind-8-jaar', 'cadeau-kind-9-jaar', 'cadeau-kind-10-jaar', 'cadeau-kind-11-jaar', 'cadeau-kind-12-jaar'] },
      { naam: 'Tieners & volwassenen', ic: 'voor-tieners', gidsen: ['cadeau-13-jaar', 'cadeau-14-jaar', 'cadeau-16-jaar', 'cadeau-18-jaar', 'cadeau-30-jaar', 'cadeau-40-jaar', 'cadeau-50-jaar', 'cadeau-60-jaar'] },
      { naam: 'Per bedrag', ic: 'cad-onder-15', gidsen: ['cadeau-10-euro', 'cadeau-15-euro', 'cadeau-25-euro', 'cadeau-50-euro'] },
      { naam: 'Voor elk moment', ic: 'gel-verjaardag', gidsen: ['kraamcadeau', 'babyshower-cadeau', 'housewarming-cadeau', 'afscheidscadeau-collega', 'cadeau-voor-pensioen', 'cadeau-trouwdag-jubileum', 'cadeau-1-jaar-samen', 'belevenis-cadeau', 'valentijnscadeau-voor-haar', 'valentijnscadeau-voor-hem', 'valentijn-samen-doen', 'kinderbijbel-kiezen', 'verlanglijstje-maken', 'noodpakket-checklist'] }
    ] };
  var GIDS_SEIZOEN = { 'black-friday-2026': ['11-01', '12-01'], 'valentijnscadeau-voor-haar': ['01-01', '02-14'], 'valentijnscadeau-voor-hem': ['01-01', '02-14'], 'valentijn-samen-doen': ['01-01', '02-14'], 'adventskalender-kiezen': ['10-15', '12-24'] };
  /* Welke gidsen bij een persoon horen (op het adres van de gids) */
  var GIDS_WIE = { haar: /vrouw|moeder|vriendin|zus|oma|zwangere|voor-haar|ouders|^cadeau-(30|40|50|60)-jaar/, hem: /(^|-)man$|vader|vriend$|broer|opa|voetballer|voor-hem|ouders|^cadeau-(30|40|50|60)-jaar/,
    kind: /kind-|schoencadeautjes|sinterklaas-onder-10|speelgoed-van-het-jaar|kinderbijbel|adventskalender|kerstcadeau-kind/, tiener: /1[3468]-jaar|tiener|hypes|virale|sfeerlicht/,
    'opa-oma': /opa|oma|pensioen|schoonouders|ouders|trouwdag/, collega: /collega|10-euro|15-euro|sinterklaas-onder-15|klein-cadeau/, baby: /kraam|babyshower|kind-1-jaar|kind-2-jaar|zwangere/ };
  function gidsOk(slug, st) {
    if (!GIDS[slug] || !inSeizoen(GIDS_SEIZOEN[slug])) return false;
    if (st && st.pr.wie && GIDS_WIE[st.pr.wie] && !GIDS_WIE[st.pr.wie].test(slug)) return false;
    return true;
  }
  function kioskRekken(st) {
    return KIOSK.rekken.filter(function (r) { return inSeizoen(r.seizoen); }).map(function (r) {
      return { r: r, gidsen: r.gidsen.filter(function (sl) { return gidsOk(sl, st); }) };
    }).filter(function (x) { return x.gidsen.length; });
  }
  function gidsBeeld(sl) { var p = GIDS[sl] && K.PER[GIDS[sl][1]]; return p ? K.klein(p) : ''; }
  function gidsKaart(sl) {
    var b = gidsBeeld(sl);
    return '<a class="gids-k" href="' + pad('gids/' + sl) + '"><span class="gk-foto">' + (b ? '<img loading="lazy" src="' + b + '" alt="">' : '<img class="gk-leeg" loading="lazy" src="' + novaRond('winkel-kiosk') + '" alt="">') + '</span>' +
      '<span class="gk-t">' + afbr(GIDS[sl][0]) + '</span><span class="gk-l">Lees de gids ›</span></a>';
  }
  function kioskGevel(st) {
    var rek = kioskRekken(st), raam = [];
    rek.forEach(function (x) { x.gidsen.forEach(function (sl) { if (raam.length < 4 && gidsBeeld(sl) && raam.indexOf(sl) === -1) raam.push(sl); }); });
    if (raam.length < 4) return '';
    var w = KIOSK;
    return '<a class="gevel nova" href="' + adres('kiosk', st.pr.wie, st.max) + '" style="--k:' + w.k + '" aria-label="De Kiosk: onze cadeaugidsen">' +
      '<span class="gv"><span class="gv-raam kiosk">' + raam.map(function (sl) { return '<span><img loading="lazy" decoding="async" src="' + gidsBeeld(sl) + '" alt=""></span>'; }).join('') + '</span>' +
      gvBeeld(w.gevel) + gvBord(w.naam) + '<span class="gv-deur">Naar binnen</span></span><span class="stoep"></span>' + gvTekst(WAT.kiosk, w.zin, 'Alle cadeaugidsen', 'Naar binnen') + '</a>';
  }
  function kiosk(st) {
    var w = KIOSK, rek = kioskRekken(st);
    document.title = w.naam + ' – LeukeKeuze';
    var h = '<a class="terug" href="' + adres('', st.pr.wie, st.max) + '">‹ Terug naar de straat' + (st.pr.wie ? ' ' + esc(st.pr.tekst) : '') + '</a><div class="lampjes" aria-hidden="true"></div>' +
      '<section class="binnen-kop gevel nova kiosk-kop" style="--k:' + w.k + '"><span class="luifel"></span><span class="ik ik-leeg"><img class="embleem" src="' + novaRond('winkel-kiosk') + '" alt=""></span>' +
      '<div class="pui"><h1>' + esc(w.naam) + '</h1><p>' + esc(w.zin) + '</p>' +
      (st.pr.wie ? '<p class="filter">Je ziet alleen gidsen <b>' + esc(st.pr.tekst) + '</b> · <a href="' + adres('kiosk', '', 0) + '">alle gidsen</a></p>' : '') + '</div></section>';
    h += wegwijzer('Rekken', rek.map(function (x, n) { return '<a href="' + adres('kiosk', st.pr.wie, st.max) + '" data-sh-gang="' + n + '">' + esc(x.r.naam) + ' <small>' + x.gidsen.length + '</small></a>'; }));
    rek.forEach(function (x, n) {
      h += '<section class="gang" id="gang-' + n + '"><div class="gang-kop"><img src="' + novaRond(x.r.ic) + '" alt="" loading="lazy"><div><small>Rek ' + (n + 1) + '</small><h2>' + afbr(x.r.naam) + '</h2></div></div>' +
        '<div class="sh-schap" data-sh-schap="k' + n + '">' + x.gidsen.slice(0, PER_KEER).map(gidsKaart).join('') + '</div>' +
        (x.gidsen.length > PER_KEER ? '<div class="gang-voet"><button class="sh-meer" type="button" data-sh-kmeer="' + n + '">Laat er nog ' + Math.min(STAP, x.gidsen.length - PER_KEER) + ' zien</button></div>' : '') + '</section>';
    });
    h += '<a class="terug" href="' + adres('', st.pr.wie, st.max) + '">‹ Terug naar het begin van de straat</a>';
    return h;
  }

  var huidig = null;
  function render() {
    var a = leesAdres(), st = staat(a.wie, a.max);
    var x = a.winkel ? st.open.concat(st.dicht).filter(function (y) { return y.w.id === a.winkel; })[0] : null;
    huidig = x ? { x: x, st: st } : { st: st };
    if (a.winkel === 'kiosk') { huidig = { kiosk: kioskRekken(st), st: st }; return { html: '<div class="sh"><div class="sh-binnen" style="--k:' + KIOSK.k + '">' + kiosk(st) + '</div></div>', binnen: true }; }
    return { html: '<div class="sh">' + (x ? '<div class="sh-binnen" style="--k:' + x.w.k + '">' + winkel(x, st) + '</div>' : straat(st)) + '</div>', binnen: !!x };
  }
  /* ===== WINKELSTIJL (21-11-2026, Marius: 'elke categorie moet een winkel worden, zodat je elke soort cadeau kunt zien als je scrolt,
     in plaats van bovenaan die suffe knoppen'). Elke pagina met cadeaus (afdeling, groep, soort, onderwerp van Voor wie, gelegenheid, collectie)
     ziet eruit als een winkel in de straat: bovenaan de winkel (interieur van Nova, of een luifel met het rondje), dan de soorten op één rij
     om opzij te vegen, dan de etalage (de handgekozen top van die pagina) en per soort vier cadeaus. Onderaan de hele lijst met sorteren en
     filteren (?alles=1). De lijst en de volgorde komen van app.js (vaste top, keurmeester, drank, smal): er verandert niets aan wélke cadeaus
     ergens staan, alleen hoe je ze ziet. Zelfde adressen; zoekmachines krijgen de pagina's zoals ze waren. ===== */
  var AFD_WINKEL = { speelgoed: 'speelgoedwinkel', 'spellen-puzzels': 'spellenwinkel', elektronica: 'elektronicazaak', 'mode-sieraden': 'boetiek',
    'beauty-verzorging': 'parfumerie', wonen: 'woonwinkel', 'koken-tafelen': 'kookwinkel', 'eten-drinken': 'koffiehuis', hobby: 'hobbywinkel',
    'sport-outdoor': 'sportwinkel', 'tuin-klussen': 'tuincentrum', 'boeken-media': 'boekhandel', dieren: 'tuincentrum', belevenissen: 'uitjesbureau', christelijk: 'christelijk',
    'cadeaus/sinterklaas': 'pakjeshuis', 'cadeaus/sint-onder-15': 'cadeausuper', 'cadeaus/kerst': 'kerstmarkt', 'cadeaus/onder-15': 'cadeausuper', 'cadeaus/onder-10': 'cadeausuper',
    'cadeaus/grappig': 'grappenmaker', 'eten-drinken/wijn-bubbels': 'slijterij', 'eten-drinken/bier-sterke-drank': 'slijterij', 'eten-drinken/alcoholvrij': 'slijterij',
    'eten-drinken/drankaccessoires': 'slijterij', 'elektronica/gaming': 'gamewinkel',
    'spellen-puzzels/pokemon-verzamelkaarten': 'gamewinkel', 'speelgoed/hello-kitty': 'gamewinkel', 'speelgoed/kpop-demon-hunters': 'gamewinkel', 'speelgoed/one-piece-anime': 'gamewinkel',
    'gelegenheid/sinterklaas': 'pakjeshuis', 'gelegenheid/kerst': 'kerstmarkt', 'collectie/schoencadeautjes': 'pakjeshuis', 'collectie/op-tijd-voor-pakjesavond': 'pakjeshuis',
    'collectie/grappige-cadeaus': 'grappenmaker', 'collectie/kleine-cadeautjes': 'cadeausuper' };
  function winkelVan(sleutels) { for (var i = 0; i < sleutels.length; i++) { var id = AFD_WINKEL[sleutels[i]]; if (id) { var w = WINKELS.filter(function (x) { return x.id === id; })[0]; if (w) return w; } } return null; }
  function catVan(afd) { return (window.LK_CATEGORIEEN || []).filter(function (c) { return c.slug === afd; })[0] || null; }
  function subVan(afd, groep) { var c = catVan(afd); return c && c.subs ? c.subs.filter(function (x) { return x.slug === groep; })[0] || null : null; }
  function groepIcoon(afd, groep) {
    if (NOVA_AFD[afd + '/' + groep]) return novaRond('icoon-' + afd + '-' + groep);
    var sb = subVan(afd, groep); return sb && sb.beeld ? '/' + sb.beeld : '';
  }
  /* Een lijst met cadeaus uit allerlei hoeken in soorten delen: per groep van de site, in de volgorde waarin ze in de lijst opduiken
     (dus de soort met de beste handgekozen cadeaus eerst), alleen soorten met minstens 4 cadeaus, hooguit 18. */
  function deelPerGroep(lijst) {
    var idx = {}, uit = [];
    lijst.forEach(function (p) {
      if (!p.afd || !p.groep) return;
      var k = p.afd + '/' + p.groep;
      if (!idx[k]) { var sb = subVan(p.afd, p.groep); if (!sb) return; idx[k] = { naam: sb.naam, naar: '/c/' + k + '/', ic: groepIcoon(p.afd, p.groep), lijst: [], los: true }; uit.push(idx[k]); }
      idx[k].lijst.push(p);
    });
    return uit.filter(function (x) { return x.lijst.length >= 3; }).slice(0, 30); /* 13-12-2026 (inspectie 2): meer soorten, kleinere restbak (was: minstens 4, hooguit 18) */
  }
  var WS_KLEUR = '#8F6620';
  function winkelKop(o, w) {
    var k = w ? w.k : (o.kleur || WS_KLEUR);
    var ik = w ? '<span class="ik"><picture><source media="(min-width:700px)" srcset="' + nb(w.id) + 'interieur-' + w.id + '.webp"><img src="' + nb(w.id) + 'interieur-' + w.id + '-telefoon.webp" alt=""></picture>' +
        '<img class="embleem" src="' + novaRond('winkel-' + w.id) + '" alt=""></span>'
      : (function () { var lp = location.pathname, r = /last-minute-kerstcadeau/.test(lp) ? '/images/straat/kerst-envelop.webp' : /op-tijd-voor-kerst/.test(lp) ? '/images/straat/kerst-pakjes.webp' : o.rond || (/kerst/.test(lp) ? '/images/sub/rond/gel-kerst.webp' : ''); /* 13-12-2026: embleem uit het ontwerp van Marius */ return '<span class="ik ik-leeg">' + (r ? '<img class="embleem" src="' + r + '" alt="" onerror="this.style.display=\'none\'">' : '') + '</span>'; })();
    var label = (w && (!o.label || /^(Gelegenheid|Collectie)$/.test(o.label))) ? w.naam : (o.label || '');
    var kerstKop = window.LK_KERST_KOP !== false && /kerst|last-minute/.test(location.pathname) && new Date() < new Date(2026, 11, 27); /* 13-12-2026 (ontwerp Marius): dennentakken, lampjes en kerstbal in de kop van de kerstpagina's */
    return '<section class="binnen-kop gevel nova ws-kop' + (w ? '' : ' ws-licht') + (kerstKop ? ' ws-kerst' : '') + '" style="--k:' + k + '"><span class="luifel"></span>' + ik +
      '<div class="pui">' + (label ? '<p class="in-winkel">' + esc(label) + '</p>' : '') + '<h1>' + esc(o.h1) + '</h1>' +
      (o.tekst ? (function () { /* 13-12-2026 (visuele inspectie: intro eindigde op de telefoon met 'games en..'): op de telefoon alleen de eerste zin, de rest op de computer */
        var t = String(o.tekst).replace(/\s*(Kies|Klik|Tik) (hieronder|een|op)[^.!?]*[.!?]/g, '').trim(), m = t.match(/^[^.!?]{10,}?[.!?](\s|$)/);
        return m && m[0].length < t.length ? '<p>' + esc(m[0].trim()) + '<span class="ws-rest"> ' + esc(t.slice(m[0].length).trim()) + '</span></p>' : '<p>' + esc(t) + '</p>';
      })() : '') +
      '<p class="tel">' + (o.totaal > 150 ? 'Uitgezocht om te geven' : getal(o.totaal) + ' cadeaus') + (o.van < 1e9 ? ' · vanaf ' + euro(o.van) : '') + '</p>' + /* 24-11-2026 (Nova): '3.201 cadeaus' voelt als een supermarkt, niet als een boutique */
      (w && w.let ? '<p class="let">' + esc(w.let) + '</p>' : '') +
      (w && w.extra && o.extra !== false ? '<div class="sh-extra">' + w.extra.map(function (e) { return '<a href="' + e[1] + '">' + (e[2] ? '<img src="' + novaRond(e[2]) + '" alt="">' : '') + esc(e[0]) + '</a>'; }).join('') + '</div>' : '') +
      '</div></section>';
  }
  /* SOORTMIX (3-12-2026, werklijst klanttest S09 en de groepen C02 t/m C80): in de eerste 8 van de etalage van een afdeling of groep staan minstens 3
     verschillende soorten (vakjes, of groepen op een afdeling) als die er zijn. Bij Bouwen dus niet alleen LEGO en DUPLO, maar ook knikkerbanen of
     magnetisch bouwen. De eerste 3 (de handgekozen toppers) blijven staan. Ontbreekt een soort, dan komt zijn beste cadeau (volgens de volgorde van de
     pagina) op plek 5, daarna 7; daarvoor schuift het laatste cadeau van een soort die er al vaker staat net achter de eerste 8. Er gaat niets weg en er
     komt niets bij van een andere pagina. Uit: window.LK_SOORTMIX = false. */
  function soortMix(et, delen, lijst) {
    if (window.LK_SOORTMIX === false || !et || et.length < 8 || !delen || delen.length < 2) return et;
    if (/^\/c\/mode-sieraden\/schoenen-sloffen\/?$/.test(location.pathname)) return et; /* C29: bij Schoenen & sloffen staan de sloffen vooraan, geen sneakers of laarzen erbij halen */
    var deelVan = {}, met = 0;
    delen.forEach(function (d, i) { if (d.lijst && d.lijst.length) met++; (d.lijst || []).forEach(function (p) { if (deelVan[p.id] === undefined) deelVan[p.id] = i; }); });
    var doel = Math.min(3, met); if (doel < 2) return et;
    var r = et.slice(), N = 8, PLEK = [4, 6, 5];
    for (var ronde = 0; ronde < 3; ronde++) {
      var kop = r.slice(0, N), tel = {};
      kop.forEach(function (p) { var i = deelVan[p.id]; if (i !== undefined) tel[i] = (tel[i] || 0) + 1; });
      if (Object.keys(tel).length >= doel) break;
      var kand = null;
      for (var k = 0; k < lijst.length; k++) { var q = lijst[k], qi = deelVan[q.id]; if (qi !== undefined && !tel[qi] && kop.indexOf(q) === -1) { kand = q; break; } }
      if (!kand) break;
      var weg = -1;
      for (var j = N - 1; j >= 3; j--) { var wi = deelVan[r[j].id]; if (wi === undefined || tel[wi] > 1) { weg = j; break; } }
      if (weg === -1) break;
      var oud = r.splice(weg, 1)[0];
      var al = r.indexOf(kand); if (al !== -1) r.splice(al, 1);
      r.splice(PLEK[ronde], 0, kand);
      r.splice(N, 0, oud);
    }
    return r.slice(0, et.length);
  }
  /* o: { sleutels (voor het interieur), label, h1, tekst, rond, kleur, terug: [adres, tekst], lijst (gesorteerd), delen: [{naam, naar, ic, lijst}],
         etalage (true/false), kopDelen ('Soorten'/'Afdelingen'), voor: [{naam, naar, aan}], alles: adres van de lijst met filters, eenLijst (soort-pagina) } */
  function winkelWeergave(o) {
    var w = winkelVan(o.sleutels || []);
    var lijst = o.lijst || [];
    if (!lijst.length) return o.balk ? ultLeeg(o, w) : '';
    var van = lijst.reduce(function (m, p) { return Math.min(m, p.prijs || 1e9); }, 1e9);
    var gangen = [];
    /* ULTIEM (30-11-2026): met een gekozen volgorde (?sort=) één lijst in die volgorde, zonder etalage en soorten */
    if (o.eenLijst || o.plat) gangen.push({ naam: o.eenLijst ? o.h1 : 'Alle cadeaus in deze volgorde', lijst: lijst, ic: o.ic || o.rond || '', een: true });
    else {
      if (o.etalage !== false && lijst.length >= 12) gangen.push({ naam: 'Onze tips' /* 2-12-2026: was 'Onze beste keuzes' */, lijst: o.soortMix ? soortMix(lijst.slice(0, MAX_IN_GANG), o.delen || [], lijst) : lijst.slice(0, MAX_IN_GANG), ic: o.rond || '', top: true });
      (o.delen || []).forEach(function (d) { if (d.lijst && d.lijst.length >= (d.min || 3)) gangen.push(d); });
      /* 22-11-2026: wat al in de etalage staat, staat in zijn soort achteraan, zodat je in elke soort eerst cadeaus ziet die je nog niet zag.
         Er gaat niets weg: het aantal per soort blijft gelijk. */
      /* 6-12-2026 (Marius: 'onze tips zijn niet beter, zet die onderaan; ze moeten eerst de echte cadeaus zien'): op Kerst eerst de soorten
         (Kerst, kerstspullen ...), 'Onze tips' onderaan. Uit: window.LK_TIPS_ONDER = false. */
      var tipsOnder = window.LK_TIPS_ONDER !== false && gangen.length > 1 && gangen[0].top; /* 6-12-2026 ('ja andere ook'): op alle winkelpagina's */
      if (tipsOnder) {
        var tipG = gangen.shift(), alGezien = {};
        gangen.forEach(function (x) { x.lijst.slice(0, PER_KEER).forEach(function (p) { alGezien[p.id] = 1; }); });
        /* 13-12-2026 (inspectie 2: 'exacte duplicaten in Onze tips'): wat al bovenaan een soort staat, staat niet nog eens in Onze tips */
        var nieuweTips = tipG.lijst.filter(function (p) { return !alGezien[p.id]; }).concat(lijst.filter(function (p) { return !alGezien[p.id] && tipG.lijst.indexOf(p) === -1; }));
        var gzTip = {}; tipG = Object.assign({}, tipG, { lijst: nieuweTips.filter(function (p) { if (gzTip[p.id]) return false; gzTip[p.id] = 1; return true; }).slice(0, MAX_IN_GANG) });
        if (tipG.lijst.length >= 4) gangen.push(tipG);
      }
      else if (gangen.length && gangen[0].top) {
        var inEt = {}; gangen[0].lijst.forEach(function (p) { inEt[p.id] = 1; });
        gangen = gangen.map(function (x) {
          if (x.top) return x;
          var nieuw = x.lijst.filter(function (p) { return !inEt[p.id]; });
          return nieuw.length ? Object.assign({}, x, { lijst: nieuw.concat(x.lijst.filter(function (p) { return inEt[p.id]; })) }) : x; /* 24-11: ook bij een kleine soort achteraan, nooit meer vooraan dubbel */
        });
      }
    }
    /* 13-12-2026 (visuele inspectie): de soorten tellen samen op tot 'Alle …': wat in geen soort past, staat in 'Overige cadeaus' */
    if (!o.eenLijst && !o.plat && window.LK_OVERIG !== false) {
      var inSoort = {}, nSoort = 0; gangen.forEach(function (x) { if (!x.top) { nSoort++; x.lijst.forEach(function (p) { inSoort[p.id] = 1; }); } });
      var rest = lijst.filter(function (p) { return !inSoort[p.id]; });
      if (nSoort && rest.length) { var og = { naam: 'Overige cadeaus', lijst: rest, ic: o.rond || '', overig: true }, ti = gangen.length && gangen[gangen.length - 1].top ? gangen.length - 1 : gangen.length; gangen.splice(ti, 0, og); }
    }
    /* 13-12-2026 (inspectie 2: 'Hello Kitty en Nijntje bovenin gaming tieners'): op Voor tieners staat kinderspul achteraan zijn soort */
    if (/^\/voor\/tieners/.test(location.pathname)) gangen = gangen.map(function (x) {
      var kids = /gaming/.test(location.pathname) ? /nijntje|\bkinder|\bkids\b|peuter|\bbaby|hello kitty/i : /nijntje|\bkinder|\bkids\b|peuter|\bbaby/i;
      if (!x.lijst.some(function (p) { return kids.test(p.titel); })) return x;
      return Object.assign({}, x, { lijst: x.lijst.filter(function (p) { return !kids.test(p.titel); }).concat(x.lijst.filter(function (p) { return kids.test(p.titel); })) });
    });
    /* 13-12-2026 (visuele inspectie: 'sieraden van € 550 en € 750 horen niet vooraan in een kerstlijst'): buiten de sieradenhoek staan sieraden en horloges boven € 200 achteraan hun soort */
    if (!/^\/c\/mode-sieraden/.test(location.pathname)) gangen = gangen.map(function (x) {
      var duur = function (p) { return p.afd === 'mode-sieraden' && p.prijs > 200 && /sieraden|horloge/.test((p.groep || '') + ' ' + (p.vak || '')); };
      if (!x.lijst.some(duur)) return x;
      return Object.assign({}, x, { lijst: x.lijst.filter(function (p) { return !duur(p); }).concat(x.lijst.filter(duur)) });
    });
    if (o.balk && (!gangen.length || (gangen.length === 1 && gangen[0].top))) gangen = [{ naam: 'Alle cadeaus', lijst: lijst, ic: o.rond || '', een: true }]; /* ULTIEM: weinig cadeaus over met een keuze: één lijst */
    if (!gangen.length || (gangen.length === 1 && gangen[0].top)) return '';
    var nvW = window.LK && window.LK.nova && window.LK.nova.aan() ? window.LK.nova : null, nvC = nvW && nvW.ctx(location.pathname + location.search);
    if (nvC && (nvC.soort === 'breed' || nvC.soort === 'onderwerp')) gangen = gangen.map(function (x) { return x.top || x.een ? x : Object.assign({}, x, { lijst: nvW.varieer(x.lijst, PER_KEER) }); }); /* DARK NOVA (proef); 29-11: eerste 8 verschillend (was 4) */
    var ETW = window.LK && window.LK.etalage; /* ETALAGEKEURMEESTER (proef): ook in elke soort de regels tegen eentonigheid */
    if (ETW && ETW.aan()) gangen = gangen.map(function (x) { return x.top || x.een ? x : Object.assign({}, x, { lijst: ETW.rij(x.lijst, location.pathname, MAX_IN_GANG) }); });
    huidig = { afd: gangen };
    var h = (o.terug ? '<a class="terug" href="' + o.terug[0] + '">‹ ' + esc(o.terug[1]) + '</a>' : '') + '<div class="lampjes" aria-hidden="true"></div>' +
      winkelKop({ label: o.label, h1: o.h1 + (o.h1Erbij || ''), tekst: o.tekst, rond: o.rond, kleur: o.kleur, totaal: o.totaal || lijst.length, van: van, extra: o.extra }, w);
    if (o.balk) h += o.balk; /* ULTIEM (30-11-2026): Voor wie, Bedrag en Volgorde, blijft staan als je scrolt (app.js ultBalk) */
    if (o.boven) h += '<div class="ws-boven">' + o.boven + '</div>';
    var kerstPad = location.pathname.replace(/\/$/, '');
    if (kerstPad === '/c/cadeaus/kerst' || kerstPad === '/collectie/last-minute-kerstcadeau') {
      var aantal = o.eenLijst || o.plat ? 12 : PER_KEER;
      var zichtbaar = new Set();
      gangen.forEach(function (gang) {
        gang.lijst.slice(0, aantal).forEach(function (p) { zichtbaar.add(p.id); });
      });
      var tip = lijst.find(function (p) { return p.prijs && p.beeld && !zichtbaar.has(p.id) && p.shop !== 'Amazon' && !p.voorbeeld; });
      if (tip) {
        h += toonKeuzes([tip], kerstPad === '/c/cadeaus/kerst' ? 'Uitgelicht voor kerst' : 'Cadeau per e-mail');
      }
    }
    h += top5(lijst);
    if (o.voor && o.voor.length && !o.balk) h += wegwijzer('Voor wie', o.voor.map(function (x) { return '<a href="' + x.naar + '"' + (x.aan ? ' aria-current="page" class="ws-aan"' : '') + '>' + esc(x.naam) + '</a>'; }));
    if (o.buren && o.buren.length) h += wegwijzer(o.kopDelen || 'Soorten', o.buren.map(function (x) { return '<a href="' + x.naar + '"' + (x.aan ? ' aria-current="page" class="ws-aan"' : '') + '>' + esc(x.naam) + (x.n ? ' <small>' + x.n + '</small>' : '') + '</a>'; }));
    else {
      var gs = gangen.map(function (x, n) { return x.top ? '' : '<a href="' + (x.naar || location.pathname + '#gang-' + n) + '" data-sh-gang="' + n + '">' + esc(x.naam) + ' <small>' + x.lijst.length + '</small></a>'; }).filter(Boolean);
      if (gs.length > 1) h += wegwijzer(o.kopDelen || 'Soorten', gs);
    }
    var max = o.eenLijst || o.plat ? 1e9 : MAX_IN_GANG, perKeer = o.eenLijst || o.plat ? 12 : PER_KEER, nr = 0;
    gangen.forEach(function (x, n) {
      if (!x.top && !x.een) nr++;
      var klein = x.top ? 'De etalage' : x.een ? '' : (o.kopDelen === 'Afdelingen' ? 'Afdeling ' : 'Soort ') + nr;
      h += '<section class="gang' + (x.top ? ' ws-etalage' : '') + '" id="gang-' + n + '"><div class="gang-kop">' + (x.ic ? '<img src="' + x.ic + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">' : '') +
        '<div>' + (klein ? '<small>' + esc(klein) + '</small>' : '') + '<h2>' + afbr(x.naam) + '</h2></div></div>' +
        '<div class="sh-schap" data-sh-schap="a' + n + '">' + x.lijst.slice(0, perKeer).map(kaart).join('') + '</div>' +
        '<div class="gang-voet">' + (x.lijst.length > perKeer && perKeer < max ? '<button class="sh-meer" type="button" data-sh-meer="a' + n + '" data-sh-max="' + (x.een ? 'alles' : '') + '">Laat er nog ' + Math.min(x.een ? perKeer : STAP, Math.min(x.lijst.length, max) - perKeer) + ' zien</button>' : '') +
        (x.naar && !x.top ? '<a class="naar" href="' + x.naar + '">' + (x.los ? 'Alles uit ' + esc(x.naam) : 'Alle ' + getal(x.lijst.length) + ' uit ' + esc(x.naam)) + ' ›</a>' : '') + '</div></section>';
      if (x.top && o.naEtalage) h += '<div class="ws-extra">' + o.naEtalage + '</div>';
    });
    if (o.onder) h += '<div class="ws-extra ws-onder">' + o.onder + '</div>';
    if (o.alles) h += '<p class="alles-lijst"><a href="' + o.alles + '">Alle ' + getal(o.totaal || lijst.length) + ' cadeaus in één lijst, met sorteren en filteren ›</a></p>';
    h += '<a class="terug" href="/">‹ Terug naar de Cadeaustraat</a>';
    return '<div class="sh ws' + (o.balk ? ' ult' : '') + '"><div class="sh-binnen" style="--k:' + (w ? w.k : (o.kleur || WS_KLEUR)) + '">' + h + '</div></div>';
  }
  /* ONZE 5 KEUZES (13-12-2026, voorstel Muse, GO Marius): op de pagina's waar bezoekers via ChatGPT binnenkomen eerst vijf grote cadeaus
     met een zin waarom en de knop 'Bekijk bij <winkel>'. Kiezen uit 5 is makkelijker dan uit honderden. Uit de volgorde van de pagina zelf
     (vaste top eerst), elk uit een ander vakje, met een eigen reden (kort of waarom), onder de € 40 (geen dure dingen vooraan).
     Alleen op het kale adres (geen keuze in de balk). Uit: window.LK_TOP5 = false. Telling: klik zoals elke knop (kaart-koop met data-id). */
  var TOP5 = { '/voor/tieners/gaming-gadgets': 'Onze 5 keuzes voor gamers', '/c/cadeaus/grappig': 'Onze 5 grappigste keuzes', '/collectie/grappige-cadeaus': 'Onze 5 grappigste keuzes', '/collectie/originele-cadeaus': 'Onze 5 originele keuzes', '/voor/tieners': 'Onze 5 keuzes voor tieners', '/voor/tieners/kamer': 'Onze 5 keuzes voor de tienerkamer', '/collectie/op-tijd-voor-kerst': 'Onze 5 keuzes voor kerst' };
  var TOP5_IDS = { '/collectie/op-tijd-voor-kerst': ['dvzn-647292', 'cadeau-fbccab6a9f', 'parfum-b45c759251', 'yoursu-0ed9dfed31', 'dvzn-347250', 'cadeau-c71203ef5d'] };
  var TOP5_REDEN = { 'parfum-b45c759251': 'Een geurkaars van Ipuro (270 gram) met de geur Shooting Star, sfeervol voor een winteravond.', 'yoursu-0ed9dfed31': 'Vijf repen Tony\'s Chocolonely met naam en foto op de verpakking. YourSurprise verstuurt ook dit soort cadeaus voor 16:00 nog dezelfde dag.' };
  function top5(lijst) {
    if (window.LK_TOP5 === false || location.search) return '';
    var kop = TOP5[location.pathname.replace(/\/$/, '')]; if (!kop) return '';
    var gekozen = [], vak = {};
    /* 13-12-2026 (opdracht Marius/Muse): op 'Nog op tijd voor kerst' vijf met de hand gekozen cadeaus van vijf snelle winkels; staat er een niet meer in de lijst, dan vult de gewone keuze aan. */
    var hand = TOP5_IDS[location.pathname.replace(/\/$/, '')];
    if (hand) { var inL = {}; lijst.forEach(function (x) { inL[x.id] = x; }); lijst = hand.map(function (id) { return inL[id]; }).filter(Boolean).concat(lijst); }
    /* 13-12-2026 (inspectie 2): op 'Nog op tijd' per keuze wat de winkel zelf over de bezorging zegt (BEZORG_INFO in app.js, met datum) */
    function reden(p) { var t = String(p.kort || p.waarom || TOP5_REDEN[p.id] || '').trim(); if (!t) return ''; var m = t.match(/^[^.!?]{12,140}[.!?]/); return m ? m[0] : (t.length > 140 ? t.slice(0, 137).replace(/\s+\S*$/, '') + '…' : t); }
    for (var i = 0; i < lijst.length && gekozen.length < 5; i++) {
      var p = lijst[i], v = p.vak || p.sub || p.groep || p.id;
      if (!p.prijs || p.prijs > 40 || p.shop === 'Amazon' /* prijs niet dagelijks na te kijken */ || vak[v] || !reden(p) || /elektrische-steps|elektrische-fietsen|op-brandstof/.test((p.vak || '') + ' ' + (p.sub || ''))) continue;
      vak[v] = 1; gekozen.push(p);
    }
    if (gekozen.length < 5) return '';
    return toonKeuzes(gekozen, kop, hand, reden);
  }
  /* SEIZOEN BOVENAAN (20-12-2026, keuring Marius: 'het eerste scherm van de homepage verkoopt niets'): op de homepage eerst cadeaus die nu nog kunnen.
     Tot en met 21-12 de hand-keuzes van 'Nog op tijd voor kerst', 22 t/m 24-12 cadeaus die per mail komen, daarna niets. Uit: window.LK_HOME_SEIZOEN_UIT = true. */
  window.LK_HOME_SEIZOEN = function () {
    window.LK_HOME_SEIZOEN_NAAR = null;
    if (window.LK_HOME_SEIZOEN_UIT) return '';
    var d = new Date(), md = (d.getMonth() + 1) * 100 + d.getDate(), ids, kop, naar, tekst;
    if (md >= 1206 && md <= 1221) { ids = TOP5_IDS['/collectie/op-tijd-voor-kerst']; kop = 'Nog op tijd voor kerst'; naar = '/collectie/op-tijd-voor-kerst/'; tekst = 'Alle cadeaus die nog op tijd komen'; }
    else if (md >= 1222 && md <= 1226) { ids = ['goodfu-eec7b1df9d', 'dk-9393c6d57b', 'dk-1a1d8d2d06', 'goodfu-d70c1a19e4', 'dk-15d8cc0fbd']; kop = md <= 1224 ? 'Te laat om te bestellen? Geef het per mail' : 'Te laat? Cadeaubon of uitje per mail'; naar = '/collectie/last-minute-kerstcadeau/'; tekst = 'Alle cadeaus per mail'; }
    else if (window.LK_HOME_VERJAARDAG === true && (md >= 1227 || md <= 115)) { /* uit sinds 30-12-2026: Marius wil hier de banner */
      /* 27-12 t/m 15-1: kerst is voorbij, dan verjaardagen: vier uit de vaste top van Verjaardag, elk uit een ander vakje, onder de € 60 */
      var vt = (window.LK_TOPVAST && window.LK_TOPVAST['/gelegenheid/verjaardag']) || [], vk = {}, al = Object.create(null);
      LK.zichtbaar().forEach(function (p) { if (p.prijs > 0) al[p.id] = p; });
      ids = vt.filter(function (id) { var p = al[id]; if (!p || p.prijs > 60 || !p.beeld || vk[p.vak]) return false; vk[p.vak] = 1; return true; }).slice(0, 4);
      kop = 'Jarig in de nieuwe week?'; naar = '/gelegenheid/verjaardag/'; tekst = 'Alle verjaardagscadeaus';
    }
    else return '';
    var aanbod = Object.create(null); LK.zichtbaar().forEach(function (p) { if (p.prijs > 0) aanbod[p.id] = p; });
    var lijst = ids.map(function (id) { return aanbod[id]; }).filter(Boolean);
    window.LK_HOME_SEIZOEN_NAAR = null;
    if (lijst.length < 3) return '';
    window.LK_HOME_SEIZOEN_NAAR = naar;
    return '<section class="gang cb-seizoen-top" data-tel="homeseizoen"><h2>' + esc(kop) + '</h2><div class="sh-schap">' + lijst.slice(0, 4).map(kaart).join('') + '</div><p class="cb-seizoen-meer"><a href="' + naar + '">' + tekst + ' ›</a></p></section>';
  };
  var RECENT_NU = null;
  try { fetch('/assets/data/recent-verkocht.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { if (d && Array.isArray(d.dagen) && d.dagen.length) RECENT_NU = d.dagen; }).catch(function () {}); } catch (e) {}
  window.LK_RECENT = function () {
    // Alleen bevestigde artikelen, nieuwste verkoopdag eerst. Geen klikreferenties.
    /* 20-12-2026: de prijswacht op de laptop zet elke dag de verkopen van de laatste 7 dagen in assets/data/recent-verkocht.json; zonder dat bestand deze lijst */
    var dagen = RECENT_NU || [
      ['2026-12-19', ['nedg-12936ebf4d']],
      ['2026-12-18', ['megaga-b0f9c25fe7', 'hema-8c25c71c2b']],
      ['2026-12-16', ['dvzn-228023']],
      ['2026-12-15', ['topdri-09b2bf7e22', 'mega-cf15325c3b']],
      ['2026-12-14', ['bol-9300000246164481', 'dk-9393c6d57b', 'cg-f41fe38476', 'dk-00007580']],
      ['2026-12-13', ['cg-rocking-whisky-glazen', 'cg-useless-box']],
      ['2026-12-09', ['cg-useless-box']]
    ];
    var vandaag = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam' }).format(new Date());
    var nu = Date.parse(vandaag), aanbod = Object.create(null), producten = [];
    LK.zichtbaar().forEach(function (p) { if (p.prijs > 0 && p.status === 'goedgekeurd') aanbod[p.id] = p; });
    dagen.forEach(function (rij) {
      var tijd = nu - Date.parse(rij[0]);
      if (!(tijd >= 0 && tijd < 7 * 86400000)) return;
      rij[1].forEach(function (id) { if (aanbod[id]) { producten.push(aanbod[id]); delete aanbod[id]; } });
    });
    /* 20-12-2026: compact, vier kaartjes zoals de rest van de straat (was een lange lijst grote kaarten) */
    return producten.length ? '<section class="gang cb-seizoen-top cb-recent"><h2>Recent verkocht via LeukeKeuze</h2><div class="sh-schap">' + producten.slice(0, 4).map(kaart).join('') + '</div></section>' : '';
  };
  function toonKeuzes(gekozen, kop, hand, reden) {
    function bz(p) {
      if (!hand) return '';
      if (p.shop === 'Cadeau.nl') return 'Snelle verzending: controleer de optie vóór 22.45 uur.';
      if (p.shop === 'Ditverzinjeniet') return 'Standaardlevering: 1 tot 2 werkdagen.';
      if (p.shop === 'YourSurprise') return 'Met naam of foto? Controleer de maaktijd en bezorgdatum.';
      return 'Controleer de bezorgdatum bij het afrekenen.';
    }
    var e2 = window.LK.esc;
    return '<section class="top5" aria-label="' + e2(kop) + '"><h2>' + e2(kop) + '</h2><ol>' + gekozen.map(function (p, n) {
      return '<li class="top5-kaart"><a class="top5-beeld" href="/p/' + e2(p.id) + '/" tabindex="-1" aria-hidden="true">' + (window.LK.productBeeld ? window.LK.productBeeld(p) : '') + '<span class="top5-nr">' + (n + 1) + '</span></a>' +
        '<div class="top5-tekst"><h3><a href="/p/' + e2(p.id) + '/">' + e2(p.titel) + '</a></h3>' + (reden ? '<p class="top5-waarom"><b>Waarom:</b> ' + e2(reden(p)) + '</p>' : '') +
        '<div class="top5-prijsrij"><p class="top5-prijs">' + window.LK.euro(p.prijs) + '</p>' +
        '<button class="hartje top5-bewaar" type="button" data-fav="' + e2(p.id) + '" aria-pressed="' + (LK.isFavoriet && LK.isFavoriet(p.id) ? 'true' : 'false') + '" aria-label="' + (LK.isFavoriet(p.id) ? 'Haal van je verlanglijstje' : 'Zet op je verlanglijstje') + '">' + icn('hart') + '<span class="bw-t">' + (LK.isFavoriet(p.id) ? 'Bewaard' : 'Bewaren') + '</span></button></div>' +
        (bz(p) ? '<p class="top5-bezorg">' + e2(bz(p)) + '</p>' : '') +
        '<div class="top5-acties"><a class="kaart-koop top5-knop" data-id="' + e2(p.id) + '" href="/p/' + e2(p.id) + '/?naar=winkel" target="_blank" rel="sponsored nofollow noopener" aria-label="' + e2(LK.koopLabel(p.titel, p.shop, p.prijs)) + '">Bekijk bij ' + e2(p.shop) + ' ' + icn('pijl') + '</a></div></div></li>';
    }).join('') + '</ol>' + (TOP5_IDS[location.pathname.replace(/\/$/, '')] ? '<p class="top5-noot">Bezorging zoals de winkel het zelf zegt; de bezorgdatum bij de winkel is leidend.</p>' : '') + '</section>';
  }
  /* ULTIEM: met deze keuze geen cadeaus op deze pagina. De balk blijft staan, met de kruisjes om een keuze weg te halen. */
  function ultLeeg(o, w) {
    return '<div class="sh ws ult"><div class="sh-binnen" style="--k:' + (w ? w.k : (o.kleur || WS_KLEUR)) + '">' + (o.terug ? '<a class="terug" href="' + o.terug[0] + '">‹ ' + esc(o.terug[1]) + '</a>' : '') +
      winkelKop({ label: o.label, h1: o.h1 + (o.h1Erbij || ''), tekst: '', rond: o.rond, kleur: o.kleur, totaal: 0, van: 1e9, extra: false }, w) + o.balk +
      '<p class="sh-leeg ult-leeg">Met deze keuze hebben we hier geen cadeaus. Haal een keuze weg met het kruisje, of kies een ander bedrag.</p></div></div>';
  }
  /* Afdeling, groep of soort van de site (/c/…) */
  function afdPagina(c, s, v, lijst, pad, extra) {
    pad = String(pad).replace(/\/?$/, '/');
    var hz = window.LK && window.LK.hoortBij;
    var o = { lijst: lijst, h1: (v || s || c).naam, alles: pad + '?alles=1' };
    var sleutels = [c.slug + (s ? '/' + s.slug : ''), c.slug];
    if (v) {
      var vakken = (s.vakjes || []).filter(function (x) { return x.slug === v.slug || (hz && window.LK.zichtbaar().some(function (p) { return hz(p, c.slug, s.slug, x.slug); })); });
      o.eenLijst = true; o.label = s.naam; o.terug = ['/c/' + c.slug + '/' + s.slug + '/', 'Terug naar ' + s.naam]; o.etalage = false;
      o.tekst = v.tekst || ''; o.ic = v.beeld ? '/' + v.beeld : groepIcoon(c.slug, s.slug);
      if (v.faq && window.LK_GIDSFAQ) o.onder = window.LK_GIDSFAQ(v); /* 24-11-2026: vragen onderaan het vakje (Google-herstel) */
      o.buren = vakken.map(function (x) { return { naam: x.naam, naar: '/c/' + c.slug + '/' + s.slug + '/' + x.slug + '/', aan: x.slug === v.slug }; });
    } else if (s) {
      o.terug = ['/c/' + c.slug + '/', 'Terug naar ' + c.naam]; o.label = c.naam; o.tekst = s.tekst || '';
      if (s.vakjes && s.vakjes.length && hz) o.delen = s.vakjes.map(function (x) { return { naam: x.naam, naar: pad + x.slug + '/', ic: x.beeld ? '/' + x.beeld : '', lijst: lijst.filter(function (p) { return hz(p, c.slug, s.slug, x.slug); }) }; });
      else o.delen = deelPerGroep(lijst);
      if (!o.delen.filter(function (d) { return d.lijst.length >= 3; }).length) o.delen = deelPerGroep(lijst);
      o.soortMix = true; /* S09: minstens 3 soorten in de eerste 8 van de etalage */
    } else {
      o.terug = ['/', 'Naar de Cadeaustraat']; o.tekst = c.tekst || ''; o.kopDelen = 'Afdelingen'; o.soortMix = true; /* S09 */
      o.delen = (c.subs || []).filter(function (x) { return !x.verborgen; }).map(function (x) { return { naam: x.naam, naar: pad + x.slug + '/', ic: groepIcoon(c.slug, x.slug) || (x.beeld ? '/' + x.beeld : ''), lijst: hz ? lijst.filter(function (p) { return hz(p, c.slug, x.slug); }) : [] }; });
    }
    if (c.slug === 'belevenissen' && window.LK_NW_BALK) o.boven = (o.boven || '') + window.LK_NW_BALK(); /* 30-11-2026: balk naar /nachtje-weg/ */
    o.sleutels = sleutels; o.rond = (c.rond ? '/' + c.rond : '');
    /* ALLE NAMEN (28-11-2026): onderaan een soort of groep de namen van alle cadeaus op een rij, ingeklapt (zie alleNamenVoor in app.js) */
    if (window.LK_ALLE_NAMEN_VOOR) o.onder = (o.onder || '') + window.LK_ALLE_NAMEN_VOOR(c, s, v, lijst);
    var w = winkelVan(sleutels); if (w && !o.label) o.label = w.naam; else if (w && !v && s) o.label = w.naam + ' · ' + c.naam;
    if (extra) { o.balk = extra.balk || ''; o.plat = !!extra.plat; o.h1Erbij = extra.h1Erbij || ''; if (extra.gefilterd) o.onder = ''; } /* ULTIEM: met een keuze geen lange namenlijst onderaan */
    return winkelWeergave(o);
  }
  /* Onderwerp van Voor wie (/voor/haar/wonen-sfeer), gelegenheid, collectie (ook per persoon) */
  function lijstPagina(o) {
    if (o.rondNaam && !o.rond) o.rond = novaRond(o.rondNaam);
    /* 1-1-2027: een collectie mag zelf zijn soorten noemen (`delen` in data.js: naam, rondje en woorden in de titel; zonder woorden = de rest),
       zodat boven oranje hoedjes niet 'Woondecoratie' staat. */
    if (o.delenVast) {
      var rest = o.lijst.slice(), per = {};
      o.delenVast.forEach(function (d, i) { if (!d.re) return; per[i] = rest.filter(function (p) { return d.re.test(p.titel); }); rest = rest.filter(function (p) { return !d.re.test(p.titel); }); });
      o.delen = o.delenVast.map(function (d, i) { return { naam: d.naam, naar: '', ic: d.ic, lijst: d.re ? per[i] : rest, los: true }; }).filter(function (d) { return d.lijst.length; });
    } else o.delen = deelPerGroep(o.lijst);
    return winkelWeergave(o);
  }
  function meer(m) {
    var n = m.getAttribute('data-sh-meer');
    if (/^a\d+$/.test(n) && huidig && huidig.afd) {
      var alles = m.getAttribute('data-sh-max') === 'alles', amax = alles ? 1e9 : MAX_IN_GANG, astap = alles ? 12 : STAP;
      var al = huidig.afd[+n.slice(1)].lijst, as = document.querySelector('[data-sh-schap="' + n + '"]'), anu = as.children.length;
      as.insertAdjacentHTML('beforeend', al.slice(anu, Math.min(anu + astap, amax)).map(kaart).join(''));
      var aover = Math.min(al.length, amax) - as.children.length;
      if (aover > 0) m.textContent = 'Laat er nog ' + Math.min(astap, aover) + ' zien'; else m.remove();
      return;
    }
    var lijst = n === 'top' ? huidig.st.etalage : /^r\d+$/.test(n) ? KRAAM[+n.slice(1)] : huidig.x.gangen[+n].lijst, schap = document.querySelector('[data-sh-schap="' + n + '"]');
    var nu = schap.children.length, erbij = lijst.slice(nu, Math.min(nu + STAP, MAX_IN_GANG));
    schap.insertAdjacentHTML('beforeend', erbij.map(kaart).join(''));
    var over = Math.min(lijst.length, MAX_IN_GANG) - schap.children.length;
    if (over > 0) m.textContent = 'Laat er nog ' + Math.min(STAP, over) + ' zien'; else m.remove();
  }
  function kmeer(km) {
    var kn = +km.getAttribute('data-sh-kmeer'), kl2 = huidig.kiosk[kn].gidsen, ks = document.querySelector('[data-sh-schap="k' + kn + '"]'), nu0 = ks.children.length;
    ks.insertAdjacentHTML('beforeend', kl2.slice(nu0, nu0 + STAP).map(gidsKaart).join(''));
    var over0 = kl2.length - ks.children.length;
    if (over0 > 0) km.textContent = 'Laat er nog ' + Math.min(STAP, over0) + ' zien'; else km.parentNode.remove();
  }
  /* WINKELSTIJL voor de Voor wie-pagina's (voorbeeld): /voor/haar is de straat voor haar. De links naar de winkels gaan naar de straat op de homepage. */
  function voorPagina(wie, max, slug) {
    var st = staat(wie, max || 0); huidig = { st: st };
    return '<div class="sh">' + straat(st, { voor: true, slug: slug }).replace(/href="#/g, 'href="/#') + '</div>';
  }
  return { render: render, meer: meer, kmeer: kmeer, adres: leesAdres, afd: afdPagina, voor: voorPagina, lijst: lijstPagina, kaart: kaart };
  }

  var S = null, TITEL0 = '';
  var VW = null; /* voorwie.js: welke cadeaus op welke Voor wie-pagina staan (420 kB, alleen als iemand een persoon kiest) */
  function laadVoorwie(klaar) {
    if (window.LK_VOORWIE) return;
    if (!VW) { VW = document.createElement('script'); VW.src = '/assets/data/voorwie.js'; VW.async = true; document.head.appendChild(VW); }
    VW.addEventListener('load', klaar, { once: true });
  }
  function aan() {
    if (window.LK_STRAAT_AAN === false) return false;
    try { if (/[?&]proef=straat-uit\b/.test(location.search)) sessionStorage.setItem('lkstraat-uit', '1'); if (/[?&]proef=straat\b(?!-)/.test(location.search)) sessionStorage.removeItem('lkstraat-uit'); if (sessionStorage.getItem('lkstraat-uit')) return false; } catch (e) {}
    return true;
  }
  function tel(pad, titel) { try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: pad, title: titel, event: true }); } catch (e) {} }
  /* 22-11-2026 (Marius: 'als je op voor haar klikt blijf je op de home page en zie je niet de winkel voor haar'):
     kom je op de homepage binnen met een keuze in het adres (/#voor-haar: een link van een andere pagina, of de pagina opnieuw geladen),
     dan meteen naar 'De straat voor haar'. Met de terugknop niet: dan kom je terug waar je was. */
  var kopNaStart = (function () {
    try { var n = performance.getEntriesByType('navigation')[0]; if (n && n.type === 'back_forward') return false; } catch (e) {}
    return /^#(?:voor-|tot-)/.test(location.hash);
  })();
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="/#voor-"],a[href^="/#tot-"]');
    if (a && location.pathname !== '/' && !(e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) kopNaStart = true;
  }, true);
  function kopNaRender() {
    if (!kopNaStart) return;
    kopNaStart = false;
    var gezet = -1;
    var naarKop = function () {
      var a = S && S.adres(), k = document.getElementById('straat-kop');
      if (!k || !opHome() || !a || a.winkel) return;
      k.scrollIntoView({ block: 'start' }); gezet = window.scrollY;
    };
    setTimeout(naarKop, 60);
    /* nog één keer als er boven de straat iets later is ingeladen (plaatjes), maar alleen als je zelf nog niet hebt gescrold */
    setTimeout(function () { if (gezet >= 0 && Math.abs(window.scrollY - gezet) < 4) naarKop(); }, 900);
  }
  /* app.js vraagt hier de homepage op (home()). Leeg = de oude homepage. */
  window.LK_STRAAT_HOME = {
    aan: aan,
    kaart: function (p) { return S && S.kaart ? S.kaart(p) : ''; }, /* 25-11-2026: het Black Friday-bord bovenaan de homepage gebruikt dezelfde kaartjes */
    html: function () {
      if (!aan() || !window.LK_PRODUCTEN || !(window.LK && window.LK.productKaart)) return '';
      if (window.LK_DEEL) { /* SNEL: nog maar een deel van de lijst (pak van een andere pagina); de straat heeft alles nodig */
        if (window.LK_LAAD_VOL) window.LK_LAAD_VOL();
        window.addEventListener('lk-volledig', function () { S = null; if (location.pathname === '/' && window.LK && window.LK.ga) window.LK.ga('/' + location.search + location.hash, true); }, { once: true });
        return '';
      }
      TITEL0 = document.title; /* app.js heeft net de titel van de homepage gezet */
      if (!S || S._deel) { S = maak(); S._deel = false; } /* de straat altijd met de hele lijst */
      var a = S.adres();
      if (a.wie && !window.LK_VOORWIE) laadVoorwie(herteken);
      var r = S.render();
      if (!r.binnen) kopNaRender();
      return r.html;
    }
  };
  /* WINKELSTIJL voor afdelingen en groepen: voorbeeld, alleen met ?proef=winkelstijl (uit: ?proef=winkelstijl-uit). Nog niet voor iedereen. */
  /* WINKELSTIJL staat aan voor alle bezoekers. Zelf de oude pagina's zien: ?proef=winkelstijl-uit (in dat tabblad; weer aan: ?proef=winkelstijl).
     Helemaal uit: window.LK_WINKELSTIJL = false. */
  /* BREED (29-11-2026, GO Marius): lagere winkelkop op computer en tablet in de breedte, voor iedereen. Vergelijken: ?proef=breed-uit zet html.breed-uit
     (blijft in dit tabblad; weer aan: ?proef=breed); helemaal uit: window.LK_BREED = false. CSS: blok BREED onderaan straat.css. */
  (function () { try { var q = location.search; if (/[?&]proef=breed-uit\b/.test(q)) sessionStorage.setItem('lkbreed', '0'); else if (/[?&]proef=breed\b/.test(q)) sessionStorage.removeItem('lkbreed');
    if (sessionStorage.getItem('lkbreed') === '0' || window.LK_BREED === false) document.documentElement.classList.add('breed-uit'); } catch (e) {} })();
  function winkelstijl() {
    if (!aan() || window.LK_WINKELSTIJL === false) return false;
    try { if (/[?&]proef=winkelstijl-uit\b/.test(location.search)) sessionStorage.setItem('lkws-uit', '1'); else if (/[?&]proef=winkelstijl\b/.test(location.search)) sessionStorage.removeItem('lkws-uit');
      return !sessionStorage.getItem('lkws-uit'); } catch (e) { return true; }
  }
  /* Een winkel-pagina kan al getekend worden met het kleine productbestand van die pagina (pak, LK_DEEL): de winkel gebruikt alleen de cadeaus
     van die pagina. De straat zelf (homepage) wacht op de hele lijst; daarom maken we de straat opnieuw zodra die er is. */
  function zorgS() { var deel = !!window.LK_DEEL; if (!S || S._deel !== deel) { S = maak(); S._deel = deel; } return S; }
  var VOOR_WIE = { haar: 'haar', hem: 'hem', kinderen: 'kind', tieners: 'tiener', 'opa-oma': 'opa-oma', collega: 'collega', baby: 'baby' };
  window.LK_STRAAT_VOOR = {
    html: function (slug, max) {
      if (!winkelstijl() || !VOOR_WIE[slug] || !window.LK_PRODUCTEN) return '';
      if (!window.LK_VOORWIE && !navigator.webdriver) { laadVoorwie(function () { if (window.LK && window.LK.ga) window.LK.ga(location.pathname + location.search, true); }); }
      zorgS();
      return S.voor(VOOR_WIE[slug], max || 0, slug);
    }
  };
  window.LK_STRAAT_AFD = {
    html: function (c, s, v, lijst, pad) {
      if (!winkelstijl() || !window.LK_PRODUCTEN) return '';
      zorgS();
      return S.afd(c, s, v, lijst, pad, arguments[5]);
    }
  };
  window.LK_STRAAT_LIJST = {
    html: function (o) {
      if (!winkelstijl() || !window.LK_PRODUCTEN) return '';
      zorgS();
      return S.lijst(o);
    }
  };
  function opHome() { return (location.pathname === '/' || location.pathname === '') && document.querySelector('#app > .sh'); }
  function herteken() { if (!S || !opHome()) return; var y = window.scrollY; document.getElementById('app').innerHTML = S.render().html; window.scrollTo(0, y); }
  /* Bovenaan de straat alleen het logo en het zoekvak, zoals in de testversie (21-11-2026, Marius: 'IK WIL NIKS MEER VAN DE OUDE SITE').
     html.sh-thuis staat er al vóór de app start (stukje in de kop van sjabloon.html) en volgt daarna of de straat in #app staat. */
  function kopZetten() {
    var thuis = !!document.querySelector('#app > .sh');
    /* COMBI (22-11-2026, voorbeeld): de kop zoals hij was, dus geen lichte straatkop (zie sjabloon.html) */
    var combi = /(^| )combi( |$)/.test(document.documentElement.className);
    document.documentElement.classList.toggle('sh-thuis', thuis && !combi);
    /* Alleen voor bezoekers met de nieuwe opzet (wz-v, gezet in de kop van sjabloon.html); zoekmachines houden de kop zoals hij was */
    var mens = /(^| )wz-v( |$)/.test(document.documentElement.className);
    document.documentElement.classList.toggle('sh-kop', mens && winkelstijl() && !combi);
    if (thuis) veegPijlen();
  }
  /* Afdelingen opzij vegen: pijltje rechts zolang er nog meer staat */
  function veegPijlen() {
    var rijen = document.querySelectorAll('#app .sh [data-sh-veeg]');
    for (var i = 0; i < rijen.length; i++) {
      var r = rijen[i], b = r.parentNode.querySelector('[data-sh-veegpijl]'), meer = r.scrollWidth - r.clientWidth - r.scrollLeft > 8;
      if (b) b.hidden = !meer;
      r.parentNode.classList.toggle('sh-veeg-meer', meer);
    }
  }
  document.addEventListener('scroll', function (e) { var t = e.target; if (t && t.nodeType === 1 && t.hasAttribute('data-sh-veeg')) veegPijlen(); }, true);
  window.addEventListener('resize', veegPijlen);
  function kijkApp() {
    var appEl = document.getElementById('app');
    if (!appEl) return;
    kopZetten();
    if (window.MutationObserver) {
      new MutationObserver(kopZetten).observe(appEl, { childList: true });
    }
  }
  if (document.getElementById('app')) kijkApp(); else document.addEventListener('DOMContentLoaded', kijkApp);
  /* Het warme venster (zoals in de testversie). De knop is een gewone kaart-knop van de site (a.kaart-koop met data-id),
     dus app.js telt hem als klik/<winkel>/<id> en hij loopt via /p/<id>/?naar=winkel met dezelfde partnerlink als de productpagina. */

  /* NOVA - Vergrootglas: alleen de echte productfoto, nooit een koopklik. */
  var fotoDialoog = null, fotoStap = false, fotoTerug = false, fotoBron = null;
  var fotoSchaal = 1, fotoX = 0, fotoY = 0, fotoPunten = new Map(), fotoGebaar = null;
  function fotoKnoppen(root) {
    if (!root || window.LK_VERGROOTGLAS === false || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
    root.querySelectorAll('.k-foto img, .product-beeld img').forEach(function (img) {
      if (img.getAttribute('data-lk-foto-klik') === '1') return;
      img.setAttribute('data-lk-foto-klik', '1');
      img.setAttribute('tabindex', '0');
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', 'Vergroot productfoto' + (img.alt ? ': ' + img.alt : ''));
      img.setAttribute('aria-haspopup', 'dialog');
    });
  }
  function fotoMaak() {
    var d = document.createElement('dialog'); d.className = 'lk-foto-dialoog'; d.setAttribute('aria-label', 'Productfoto vergroten');
    d.innerHTML = '<div class="lk-foto-vlak"><img alt="" draggable="false" referrerpolicy="no-referrer"></div><button class="lk-foto-sluit" type="button" data-foto-sluit aria-label="Foto sluiten"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><p class="lk-foto-melding" role="status" hidden></p>';
    document.body.appendChild(d); fotoDialoog = d;
    var vlak = d.querySelector('.lk-foto-vlak'), img = vlak.querySelector('img');
    function schaal(n, mx, my) {
      n = Math.max(1, Math.min(4, n)); var f = n / fotoSchaal;
      fotoX = mx - (mx - fotoX) * f; fotoY = my - (my - fotoY) * f;
      fotoSchaal = n; fotoTeken();
    }
    function midden(e) { var r = vlak.getBoundingClientRect(); return {x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2}; }
    function gebaar() {
      var pts = Array.from(fotoPunten.values());
      if (!pts.length) return null;
      if (pts.length === 1) return { x:pts[0].x,y:pts[0].y,afstand:0 };
      return { x:(pts[0].x+pts[1].x)/2,y:(pts[0].y+pts[1].y)/2,afstand:Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y) };
    }
    vlak.addEventListener('pointerdown', function(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (fotoPunten.size >= 2) return;
      fotoPunten.set(e.pointerId,midden(e)); fotoGebaar=gebaar();
      try { vlak.setPointerCapture(e.pointerId); } catch(x) {}
    });
    vlak.addEventListener('pointermove', function(e) {
      if (!fotoPunten.has(e.pointerId)) return;
      fotoPunten.set(e.pointerId,midden(e)); var g=gebaar(), oud=fotoGebaar;
      if (g && oud) {
        if (g.afstand && oud.afstand) schaal(fotoSchaal*g.afstand/oud.afstand,oud.x,oud.y);
        fotoX+=g.x-oud.x; fotoY+=g.y-oud.y; fotoTeken();
      }
      fotoGebaar=g;
    });
    function einde(e) { fotoPunten.delete(e.pointerId); fotoGebaar=gebaar(); }
    ['pointerup','pointercancel','lostpointercapture'].forEach(function(n){vlak.addEventListener(n,einde);});
    vlak.addEventListener('wheel',function(e){e.preventDefault();var m=midden(e);schaal(fotoSchaal*Math.exp(-e.deltaY*.002),m.x,m.y);},{passive:false});
    vlak.addEventListener('dblclick',function(e){var m=midden(e);schaal(fotoSchaal>1?1:2,m.x,m.y);});
    d.addEventListener('click',function(e){
      if(e.target.closest('[data-foto-sluit]')) fotoSluiten();
    });
    d.addEventListener('cancel',function(e){e.preventDefault();fotoSluiten();});
    img.addEventListener('error',function(){d.querySelector('.lk-foto-melding').textContent='De productfoto kon niet worden geladen.';d.querySelector('.lk-foto-melding').hidden=false;});
    img.addEventListener('load',function(){d.querySelector('.lk-foto-melding').hidden=true;});
    window.addEventListener('resize',function(){if(d.open)fotoTeken();});
  }
  function fotoTeken() {
    var d=fotoDialoog, vlak=d.querySelector('.lk-foto-vlak'), img=vlak.querySelector('img');
    var bx=vlak.clientWidth*(fotoSchaal-1)/2, by=vlak.clientHeight*(fotoSchaal-1)/2;
    fotoX=Math.max(-bx,Math.min(bx,fotoX)); fotoY=Math.max(-by,Math.min(by,fotoY));
    img.style.transform='translate('+fotoX+'px,'+fotoY+'px) scale('+fotoSchaal+')';
  }
  function fotoOpenen(img, bron) {
    if(!img || window.LK_VERGROOTGLAS===false || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
    if(!fotoDialoog)fotoMaak();
    if(fotoDialoog.open)return;
    var d=fotoDialoog, doel=d.querySelector('img');
    var src=img.getAttribute('src') || img.currentSrc;
    if(!src)return;
    // Local originals are 640w; external photos keep their supplied URL.
    if(!/^https?:\/\//i.test(src))src=src.replace(/-klein\.webp(?=$|\?)/,'.webp');
    fotoBron=bron; fotoSchaal=1; fotoX=0; fotoY=0; fotoPunten.clear(); fotoGebaar=null;
    doel.alt=img.alt||'Productfoto'; d.querySelector('.lk-foto-melding').hidden=true; doel.src=src;
    d.showModal(); fotoTeken(); d.querySelector('[data-foto-sluit]').focus();
    try {history.pushState(Object.assign({},history.state||{},{lkFoto:1}),'',location.href);fotoStap=true;} catch(e){}
  }
  function fotoDicht() {
    if(!fotoDialoog||!fotoDialoog.open)return;
    fotoDialoog.close();fotoPunten.clear();fotoGebaar=null;
    if(fotoBron && fotoBron.isConnected)fotoBron.focus({preventScroll:true});fotoBron=null;
  }
  function fotoSluiten(){
    fotoDicht();
    if(fotoStap){fotoStap=false;fotoTerug=true;history.back();}
  }
  document.addEventListener('click',function(e){
    var t=e.target, img=t.matches&&t.matches('.k-foto img,.product-beeld img')?t:null;
    if(!img||!window.HTMLDialogElement||!HTMLDialogElement.prototype.showModal||window.LK_VERGROOTGLAS===false)return;
    if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();e.stopImmediatePropagation();
    fotoOpenen(img,img);
  },true);
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&fotoDialoog&&fotoDialoog.open){e.preventDefault();e.stopImmediatePropagation();fotoSluiten();}
    var t=e.target;
    if ((e.key==='Enter'||e.key===' ') && t.matches && t.matches('img[data-lk-foto-klik="1"]') && window.LK_VERGROOTGLAS!==false && !(fotoDialoog&&fotoDialoog.open)) {
      e.preventDefault();e.stopImmediatePropagation();fotoOpenen(t,t);
    }
  },true);
  function fotoApp(){
    var app=document.getElementById('app');if(!app)return;
    fotoKnoppen(app);
    if(window.MutationObserver)new MutationObserver(function(){fotoKnoppen(app);}).observe(app,{childList:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fotoApp);else fotoApp();

  var blad = null, bladStap = false;
  function icn(n) { return window.LK && window.LK.icoon ? window.LK.icoon(n) : ''; }
  function openBlad(id, kleur) {
    var p = window.LK && window.LK.vind ? window.LK.vind(id) : null; if (!p) return;
    if (!blad) { blad = document.createElement('div'); blad.className = 'k-blad'; blad.hidden = true; document.body.appendChild(blad);
      blad.addEventListener('click', function (e) {
        if (e.target === blad || e.target.closest('[data-sluit-blad]')) { sluitBlad(); return; }
        /* 30-11-2026 (Marius: 'als je op Bekijk dit cadeau drukt blijft het schermpje ervoor staan en als je die wegklikt gaat alles weg'):
           een link in het venster naar een pagina van de site (Bekijk dit cadeau, Alles over dit cadeau) gaat via de router van app.js,
           dus het venster (dat aan <body> hangt) bleef over de productpagina staan, en sluiten deed history.back() = terug naar de lijst.
           Nu gaat het venster eerst dicht, zonder terug te gaan; de link opent daarna gewoon de productpagina. */
        var ka = e.target.closest('[data-k-ander]');
        if (ka && !(e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) { e.preventDefault(); openBlad(ka.getAttribute('data-k-ander'), blad.style.getPropertyValue('--k')); tel('straat/venster-lijkt/' + ka.getAttribute('data-k-ander'), 'Venster: lijkt hierop'); return; }
        var a = e.target.closest('a[href]');
        if (a && a.getAttribute('target') !== '_blank') { verbergBlad(); bladStap = false; }
      }); }
    /* VENSTER 5 (2-12-2026, Marius koos voorbeeld 5 uit vijf: 'Venster met Lijkt hierop'; 'Koop nu' op de knop):
       geen gestreepte luifel meer, foto links met naam en prijs, altijd uitleg, 'Koop nu', 'Meer over dit cadeau' en vier cadeaus die erop lijken.
       De uitleg en de echte winkellink komen uit de gebouwde productpagina (/p/<id>/), die we op de achtergrond ophalen:
       daarna gaat 'Koop nu' meteen naar de winkel (eerst liep de knop via onze productpagina: die laadde dan eerst, 'het wordt 2 keer geladen').
       De achterkant staat stil zolang het venster open is (zetSlot). Terug: window.LK_VENSTER_OUD = true. */
    var e2 = window.LK.esc, fav = window.LK.isFavoriet(p.id), pp = '/p/' + e2(p.id) + '/';
    var geenKnop = /elektrische-steps|elektrische-fietsen|op-brandstof/.test((p.vak || '') + ' ' + (p.sub || ''));
    var oud = window.LK_VENSTER_OUD === true;
    var knop = geenKnop ? '<a class="k-knop" href="' + pp + '">Bekijk dit cadeau ' + icn('pijl') + '</a>'
      : '<a class="k-knop kaart-koop" data-id="' + e2(p.id) + '" href="' + pp + '?naar=winkel" target="_blank" rel="sponsored nofollow noopener" aria-label="' + e2(LK.koopLabel(p.titel, p.shop, p.prijs)) + '">Bekijk bij ' + e2(p.shop) + ' ' + icn('pijl') + '</a>';
    blad.style.setProperty('--k', kleur || '#8F6620'); blad.style.setProperty('--kd', 'color-mix(in srgb,' + (kleur || '#8F6620') + ' 72%,#000)');
    var hart = '<button class="hartje k-hart" type="button" data-fav="' + e2(p.id) + '" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Haal van je verlanglijstje' : 'Zet op je verlanglijstje') + '">' + icn('hart') + '<span class="bw-t">Bewaren</span></button>'; /* 13-12-2026: het hartje heeft een woord (inspectie 2) */
    var uitleg = p.waarom || p.kort || '';
    if (oud) {
      blad.innerHTML = '<div class="k-doos" role="dialog" aria-modal="true" aria-label="' + e2(p.titel) + '"><div class="k-greep"></div>' +
        '<button class="k-sluit" type="button" data-sluit-blad aria-label="Sluiten">' + icn('sluit') + '</button>' +
        '<div class="k-foto">' + window.LK.productBeeld(p, true) + '</div><h3>' + e2(p.titel) + '</h3>' + (window.LK.sterHtml ? window.LK.sterHtml(p, true) : '') + (uitleg ? '<p>' + e2(uitleg) + '</p>' : '') +
        '<div class="k-onder"><span class="k-prijs">' + window.LK.euro(p.prijs) + '</span>' + hart + knop + '</div>' +
        '<p class="k-klein">De prijs kan bij de winkel net anders zijn. <a href="' + pp + '">Alles over dit cadeau</a></p></div>';
    } else {
      blad.innerHTML = '<div class="k-doos k5" role="dialog" aria-modal="true" aria-label="' + e2(p.titel) + '"><div class="k-greep"></div>' +
        '<button class="k-sluit" type="button" data-sluit-blad aria-label="Sluiten">' + icn('sluit') + '</button>' +
        '<div class="k-kop"><div class="k-foto">' + window.LK.productBeeld(p, true) + '</div><div class="k-info">' +
        '<div class="k-winkel">' + e2(p.shop || '') + '</div><h3>' + e2(p.titel) + '</h3>' + (window.LK.sterHtml && window.LK.sterHtml(p) ? '<div class="k-ster">' + window.LK.sterHtml(p) + '</div>' : '') +
        '<div class="k-prijsrij"><span class="k-prijs">' + window.LK.euro(p.prijs) + '</span>' + hart + '</div></div></div>' +
        '<p class="k-uitleg"' + (uitleg ? '' : ' data-k-laadt') + '>' + (uitleg ? e2(uitleg) : 'Even kijken wat we over dit cadeau weten…') + '</p>' +
        '<p class="k-voorwie" hidden></p>' + knop +
        '<p class="k-klein">Je koopt bij ' + e2(p.shop || 'de winkel') + '. De prijs kan daar net anders zijn. <a href="' + pp + '">Meer over dit cadeau ›</a></p>' +
        lijktHierop(p) + '</div>';
      vulBlad(p);
    }
    fotoKnoppen(blad);
    blad.hidden = false; zetSlot(true); var dz = blad.querySelector('.k-doos'); if (dz) dz.scrollTop = 0;
    /* eigen stap in de geschiedenis: de terugknop van de telefoon sluit eerst het venster */
    if (!bladStap) { try { history.pushState({ kblad: 1 }, '', location.href); bladStap = true; } catch (e) {} }
    tel('straat/venster/' + (p.shop || 'winkel') + '/' + p.id, 'Cadeaustraat: venster');
    /* ULTIEM (30-11-2026): wat je in het venster bekijkt, komt bij 'Laatst bekeken' op de homepage (alleen op dit apparaat) */
    try { var lb = JSON.parse(localStorage.getItem('lk-bekeken') || '[]'); lb = (Array.isArray(lb) ? lb : []).filter(function (x) { return x !== p.id; }); lb.unshift(p.id); localStorage.setItem('lk-bekeken', JSON.stringify(lb.slice(0, 12))); } catch (e) {}
  }
  function verbergBlad() { if (!blad) return; blad.hidden = true; blad.innerHTML = ''; zetSlot(false); }
  /* De achterkant stil zetten (2-12-2026, Marius: 'als ik met de knop schuif gaat de achterkant bewegen'): overflow:hidden op <body> houdt een
     telefoon niet tegen, dus de pagina zelf vastzetten op zijn plek en bij sluiten terug naar dezelfde hoogte. */
  var slotY = 0, slotAan = false;
  function zetSlot(aan) {
    var b = document.body;
    if (aan && !slotAan) { slotY = window.scrollY || 0; slotAan = true; b.style.position = 'fixed'; b.style.top = -slotY + 'px'; b.style.left = '0'; b.style.right = '0'; b.style.width = '100%'; b.style.overflow = 'hidden'; }
    else if (!aan && slotAan) { slotAan = false; b.style.position = ''; b.style.top = ''; b.style.left = ''; b.style.right = ''; b.style.width = ''; b.style.overflow = ''; window.scrollTo(0, slotY); }
  }
  /* Uitleg, 'voor wie' en de echte winkellink uit de gebouwde productpagina. Eén keer per cadeau ophalen; mislukt het, dan blijft de knop via /p/<id>/?naar=winkel gaan. */
  var BLAD_INFO = {};
  function vulBlad(p) {
    function zet(info) {
      if (!blad || blad.hidden) return;
      var doos = blad.querySelector('.k-doos'); if (!doos || doos.getAttribute('aria-label') !== p.titel) return;
      var u = doos.querySelector('.k-uitleg');
      if (u && info.uitleg && (u.hasAttribute('data-k-laadt') || info.uitleg.length > u.textContent.length)) { u.textContent = info.uitleg; u.removeAttribute('data-k-laadt'); }
      else if (u && u.hasAttribute('data-k-laadt')) { u.textContent = 'Meer over dit cadeau lees je op de pagina van het cadeau en bij de winkel.'; u.removeAttribute('data-k-laadt'); }
      var vw = doos.querySelector('.k-voorwie');
      if (vw && (info.voor || info.niet)) { vw.innerHTML = (info.voor ? '<b>Voor wie:</b> ' + window.LK.esc(info.voor) : '') + (info.niet && window.LK_VENSTER_NIET !== false ? (info.voor ? '<br>' : '') + '<b>Liever niet als:</b> ' + window.LK.esc(info.niet) : ''); vw.hidden = false; } /* 13-12-2026: ook de afrader (Liever niet als), uit: window.LK_VENSTER_NIET = false */
      var k = doos.querySelector('a.kaart-koop');
      if (k && info.link) k.setAttribute('data-uit', info.link); /* ROBOTS BUITEN 18-12-2026: echte link pas bij een echte tik */
    }
    if (BLAD_INFO[p.id]) { zet(BLAD_INFO[p.id]); return; }
    if (!window.fetch || !window.DOMParser) return;
    fetch('/p/' + encodeURIComponent(p.id) + '/').then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      var info = {};
      if (t) {
        var d = new DOMParser().parseFromString(t, 'text/html');
        var w = d.querySelector('#app .waarom p'); if (w) info.uitleg = w.textContent.trim();
        d.querySelectorAll('#app .advies dt').forEach(function (dt) { if (/voor wie/i.test(dt.textContent) && dt.nextElementSibling) info.voor = dt.nextElementSibling.textContent.trim(); if (/liever niet/i.test(dt.textContent) && dt.nextElementSibling) info.niet = dt.nextElementSibling.textContent.trim(); });
        var a = d.querySelector('#app a[data-winkel][data-uit^="http"]') || d.querySelector('#app a[data-winkel][href^="http"]'); if (a) info.link = a.getAttribute('data-uit') || a.getAttribute('href');
      }
      BLAD_INFO[p.id] = info; zet(info);
    }).catch(function () { BLAD_INFO[p.id] = {}; zet({}); });
  }
  /* Vier cadeaus die erop lijken: zelfde vakje (anders dezelfde groep), prijs dichtbij, geen drank (behalve bij drank), geen grove grap. */
  function lijktHierop(p) {
    var L = window.LK && window.LK.zichtbaar ? window.LK.zichtbaar() : []; if (!L || !L.length) return '';
    var drank = /wijn|whisk|gin|bier|champagne|prosecco|rum|port|dranken/.test((p.vak || '') + ' ' + (p.groep || '') + ' ' + (p.cat || ''));
    var GRF = /\b(fuck|f\*ck|kut|lul|piemel|pik|seks|sex|tieten|borsten|middelvinger|shit|bitch|klootzak)\b/i; /* zelfde als GROF bovenaan (die staat in een andere functie) */
    function ok(q) { return q.id !== p.id && q.beeld && q.prijs >= 3 && !GRF.test(q.titel || '') && (drank || !(q.drank || /wijn|whisk|gin|bier|champagne|prosecco|rum|port/.test((q.vak || '') + ' ' + (q.groep || '')) || q.cat === 'dranken')); }
    var zelfde = L.filter(function (q) { return q.vak && q.vak === p.vak && q.groep === p.groep && ok(q); });
    if (zelfde.length < 4) zelfde = zelfde.concat(L.filter(function (q) { return q.groep && q.groep === p.groep && q.afd === p.afd && q.vak !== p.vak && ok(q); }));
    var lp = Math.log(Math.max(p.prijs || 10, 1)), gezien = {}, kop = {}, uit = [];
    zelfde.sort(function (a, b) { return Math.abs(Math.log(Math.max(a.prijs, 1)) - lp) - Math.abs(Math.log(Math.max(b.prijs, 1)) - lp); });
    zelfde.forEach(function (q) {
      if (uit.length >= 4 || gezien[q.id]) return;
      var k2 = (q.titel || '').toLowerCase().split(/\s+/).slice(0, 2).join(' '); if (kop[k2]) return;
      gezien[q.id] = 1; kop[k2] = 1; uit.push(q);
    });
    if (uit.length < 2) return '';
    var e2 = window.LK.esc;
    return '<h4 class="k-h">Lijkt hierop</h4><div class="k-rij">' + uit.map(function (q) {
      return '<a class="k-ander" href="/p/' + e2(q.id) + '/" data-k-ander="' + e2(q.id) + '"><img loading="lazy" src="/' + e2(q.beeld) + '-klein.webp" alt=""><span class="k-at">' + e2(q.titel) + '</span><span class="k-ap">' + window.LK.euro(q.prijs) + '</span></a>';
    }).join('') + '</div>';
  }
  var naSluit = false; /* 2-12-2026: na het sluiten (history.back) niet nog een keer laten tekenen of verspringen: zelfde adres, zelfde plek */
  function sluitBlad() { verbergBlad(); if (bladStap) { bladStap = false; naSluit = true; history.back(); } }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && blad && !blad.hidden) sluitBlad(); });
  /* Terugknop: dit luistert vóór app.js (straat.js laadt eerst). Sluit het venster, of laat een stap binnen de straat (#winkel-…) aan de straat,
     zodat app.js niet denkt dat je de site verlaat ('Tik nog een keer op terug …'). */
  window.addEventListener('popstate', function (e) {
    if (fotoTerug) { fotoTerug=false; e.stopImmediatePropagation(); return; }
    if (fotoDialoog && fotoDialoog.open) { fotoStap=false; fotoDicht(); e.stopImmediatePropagation(); return; }
    if (naSluit) { naSluit = false; e.stopImmediatePropagation(); window.scrollTo(0, slotY); return; }
    if (blad && !blad.hidden) { bladStap = false; verbergBlad(); e.stopImmediatePropagation(); return; }
    if (bladStap) { bladStap = false; e.stopImmediatePropagation(); return; }
    if (S && location.pathname === '/' && location.hash !== vorige && document.querySelector('#app > .sh')) e.stopImmediatePropagation();
  });
  var naarStraat = false;
  /* Logo of 'Home' terwijl je in een winkel staat (/#winkel-…): terug naar het begin van de straat. app.js ziet hetzelfde adres en sluit alleen het menu. */
  document.addEventListener('click', function (e) {
    var h = e.target.closest && e.target.closest('a[href="/"]');
    if (!h || !S || !location.hash || location.pathname !== '/' || !document.querySelector('#app > .sh') || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    POS[location.hash] = window.scrollY;
    try { history.pushState({}, '', '/' + location.search); } catch (x) { return; }
    vorige = '';
    document.getElementById('app').innerHTML = S.render().html;
    window.scrollTo(0, 0);
  });
  document.addEventListener('click', function (e) {
    if (!S || !e.target.closest || !e.target.closest('#app .sh')) return;
    var pb = e.target.closest('[data-sh-blad]');
    if (pb && !(e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) { e.preventDefault(); openBlad(pb.getAttribute('data-sh-blad'), getComputedStyle(pb).getPropertyValue('--k').trim()); return; }
    if (e.target.closest('[data-sh-kies]')) naarStraat = true;
    var km = e.target.closest('[data-sh-kmeer]'); if (km) { S.kmeer(km); return; }
    var m = e.target.closest('[data-sh-meer]'); if (m) { S.meer(m); return; }
    var vp = e.target.closest('[data-sh-veegpijl]');
    if (vp) { var rij = vp.parentNode.querySelector('[data-sh-veeg]'); if (rij) rij.scrollBy({ left: Math.round(rij.clientWidth * 0.7), behavior: 'smooth' }); return; }
    var gw = e.target.closest('[data-sh-gang]');
    if (gw) { e.preventDefault(); var d = document.getElementById('gang-' + gw.getAttribute('data-sh-gang')); if (d) d.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    var nk = e.target.closest('[data-sh-naar-kies]');
    if (nk) { var k = document.querySelector('#app .sh .kies'); if (k) k.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    /* 22-11-2026: een #-adres in de straat (persoon, bedrag, winkel) is een stap binnen de pagina. Stond er iets achter het adres
       (?utm_source=chatgpt.com, ?fbclid=… van TikTok en Instagram), dan liet <base href="/"> de browser de hele pagina opnieuw laden
       en stond je weer bovenaan de homepage. Nu blijft het adres staan en verandert alleen het stukje na #. */
    var ha = e.target.closest('a[href^="#"]');
    if (ha && opHome() && !(e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) {
      var nh = ha.getAttribute('href');
      if (nh.length > 1) {
        e.preventDefault();
        if (nh !== location.hash) location.hash = nh;
        else if (naarStraat) { naarStraat = false; var k0 = document.getElementById('straat-kop'); if (k0) k0.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      }
    }
  });
  /* Terug naar waar je was: met de terugknop kom je weer op dezelfde plek in de straat of winkel */
  var POS = {}, vorige = location.hash, vooruit = false;
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('#app .sh a[href^="#"]'); if (a) vooruit = true; }, true);
  window.addEventListener('hashchange', function () {
    POS[vorige] = window.scrollY;
    var terug = !vooruit; vooruit = false; vorige = location.hash;
    if (!S || !opHome()) return;
    var a = S.adres();
    if (a.wie && !window.LK_VOORWIE) laadVoorwie(herteken);
    var r = S.render(), app = document.getElementById('app');
    app.innerHTML = r.html;
    if (terug) {} else if (a.winkel) tel('straat/winkel/' + a.winkel + (a.wie ? '/voor-' + a.wie : '') + (a.max ? '/tot-' + a.max : ''), 'Cadeaustraat: winkel');
    else if (a.wie || a.max) tel('straat/keuze/' + (a.wie || 'iedereen') + '/' + (a.max ? 'tot-' + a.max : 'elk'), 'Cadeaustraat: keuze');
    if (terug && POS[location.hash] !== undefined) { window.scrollTo(0, POS[location.hash]); naarStraat = false; return; }
    var doel = naarStraat && !r.binnen ? document.getElementById('straat-kop') : null;
    naarStraat = false;
    if (doel) doel.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0);
  });
})();


/* NOVA 9-12-2026 - Winkelmandje (GO Marius).
   Alleen een lokale bestellijst. Geen geld, accounts, bestellingen of persoonsgegevens
   worden door LeukeKeuze verwerkt. Winkellinks blijven de bestaande kaart-koop-route.
   Uitschakelen: window.LK_MANDJE = false. */
(function () {
  'use strict';
  /* 13-12-2026 (Marius: 'mandje weghalen'): het mandje staat uit; het hartje (lijstje) blijft. Weer aan: window.LK_MANDJE = true. */
  if (window.LK_MANDJE !== true || window.LK_BOUW || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  var KEY = 'lk-mandje-v1', mand = [], d, fase = false, focusBron, stap = false, terug = false, gepland = false, bewaard = true;
  var icoon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 11h11.3l2.3-8H6"/><circle cx="9" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/></svg>';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function euro(n) { return Number(n).toLocaleString('nl-NL',{style:'currency',currency:'EUR'}); }
  function idOk(id) { return typeof id==='string' && /^[a-zA-Z0-9_-]{1,140}$/.test(id); }
  function foto(b) {
    if(typeof b!=='string')return '';
    if(/^https:\/\//i.test(b))return b;
    if(/^\/?images\/[a-zA-Z0-9_./-]+$/.test(b) && b.indexOf('..')<0) return '/'+b.replace(/^\//,'').replace(/\.webp$/,'')+'.webp';
    return '';
  }
  function lees() {
    try {
      var a=JSON.parse(localStorage.getItem(KEY)||'[]');
      if(!Array.isArray(a))return [];
      var seen=new Set();
      return a.filter(function(x){if(!x||!idOk(x.id)||seen.has(x.id)||!Number.isFinite(x.prijs)||x.prijs<0)return false;seen.add(x.id);return true;}).slice(0,100).map(function(x){
        return {id:x.id,titel:String(x.titel||'Cadeau').slice(0,300),shop:String(x.shop||'Winkel').slice(0,100),prijs:x.prijs,beeld:foto(x.beeld),n:Math.min(99,Math.max(1,Math.floor(Number(x.n)||1))),klaar:!!x.klaar,keuze:!!x.keuze};
      });
    } catch(e){bewaard=false;return [];}
  }
  function schrijf() {try{localStorage.setItem(KEY,JSON.stringify(mand));bewaard=true;}catch(e){bewaard=false;} bijwerken();}
  function vind(id) {
    if(!window.LK || !LK.vind || !window.LK_PRODUCTEN)return null;
    // Do not trigger an unrelated page redraw for ids absent from the small page pack.
    var mis=window.LK_DEEL_MIS, p=LK.vind(id); if(window.LK_DEEL)window.LK_DEEL_MIS=mis;
    return p||null;
  }
  function mag(p) {return p && p.status==='goedgekeurd' && !p.voorbeeld && p.shop && Number.isFinite(p.prijs) && p.prijs>=0;}
  function keuze(p) {return !!(p && (p.kleuren>1 || (p.varianten||[]).length>1 || (p.maten||[]).length || p.keuzeLabel || /elektrische-steps|elektrische-fietsen|op-brandstof/.test((p.vak||'')+' '+(p.sub||''))));}
  function item(id){return mand.find(function(x){return x.id===id;});}
  function actief(x){var p=vind(x.id);return {p:p,ok:mag(p),onbekend:!p && (!window.LK_PRODUCTEN||window.LK_DEEL),prijs:mag(p)?p.prijs:x.prijs,titel:mag(p)?p.titel:x.titel,shop:mag(p)?p.shop:x.shop,beeld:mag(p)?foto(p.beeld)||x.beeld:x.beeld,keuze:x.keuze||keuze(p)};}
  function aantal(){return mand.reduce(function(n,x){return n+(x.klaar?0:x.n);},0);}
  function knop(id) {
    var b=document.createElement('button');b.type='button';b.className='lk-mand-toe';b.setAttribute('data-mand-toe',id);return b;
  }
  function zetKnop(b) {
    var x=item(b.getAttribute('data-mand-toe')), t=x?(x.klaar?'Besteld':'Bekijk mandje'):'In mandje';
    if(b.getAttribute('data-mand-tekst')!==t){b.setAttribute('data-mand-tekst',t);b.innerHTML=icoon+'<span>'+t+'</span>';b.setAttribute('aria-label',t);}
  }
  function plaats(root) {
    if(!root)return;
    root.querySelectorAll('a.kaart-koop[data-id]').forEach(function(a) {
      if(a.closest('.lk-mand-dialoog'))return;
      var id=a.getAttribute('data-id'), p=vind(id);
      if(!mag(p)||!idOk(id))return;
      var host=a.parentElement;
      if(a.classList.contains('k-knop')) {
        if(a.nextElementSibling && a.nextElementSibling.hasAttribute('data-mand-toe'))return;
        a.after(knop(id)); return;
      }
      if(!host.querySelector(':scope > [data-mand-toe]'))host.appendChild(knop(id));
    });
    root.querySelectorAll('.product-info .product-acties').forEach(function(a){
      var id=(location.pathname.match(/^\/p\/([^/]+)\/?$/)||[])[1];
      if(!idOk(id)||!mag(vind(id))||!a.querySelector('a[data-winkel]'))return;
      if(!a.nextElementSibling||!a.nextElementSibling.hasAttribute('data-mand-toe'))a.after(knop(id));
    });
  }
  function bijwerken() {
    document.querySelectorAll('[data-mand-teller]').forEach(function(e){var t=String(aantal());if(e.textContent!==t)e.textContent=t;e.hidden=aantal()===0;});
    document.querySelectorAll('[data-mand-toe]').forEach(zetKnop);
  }
  function nav() {
    var kop=document.querySelector('.header-rechts'), onder=document.querySelector('.onderbalk'), straat=document.querySelector('.header .binnen');
    [kop,onder,straat].forEach(function(el,i){
      if(!el||(i===2?el.querySelector(':scope > .lk-mand-straat'):el.querySelector('[data-mand-open]')))return;
      var b=document.createElement('button');b.type='button';b.className=i===1?'lk-mand-nav':i===2?'icoonknop lk-mand-nav lk-mand-straat':'icoonknop lk-mand-nav';b.setAttribute('data-mand-open','');b.setAttribute('aria-label','Open winkelmandje');
      b.innerHTML='<span>'+icoon+'</span>'+(i===1?'Mandje':'')+'<span class="teller" data-mand-teller hidden>0</span>';el.appendChild(b);
      if(i===1)el.classList.add('lk-mand-vijf');
      if(i===2)document.documentElement.classList.add('lk-mand-kop-aan');
    });
  }
  function scan() {gepland=false;nav();plaats(document.getElementById('app'));plaats(document.querySelector('.k-blad'));bijwerken();}
  function plan(){if(!gepland){gepland=true;requestAnimationFrame(scan);}}
  function add(id,b) {
    if(item(id)){open(b);return;}
    var p=vind(id);if(!mag(p)||mand.length>=100){if(mand.length>=100)open(b);return;}
    mand.push({id:id,titel:p.titel,shop:p.shop,prijs:p.prijs,beeld:foto(p.beeld),n:1,klaar:false,keuze:keuze(p)});schrijf();
    window.LK?.telWinkelmand?.('mandje/toevoegen', 'Product toegevoegd aan het mandje');
    var st=document.querySelector('.lk-mand-status');if(st)st.textContent=p.titel+' toegevoegd. Je kunt verder winkelen.';
  }
  function maak() {
    d=document.createElement('dialog');d.className='lk-mand-dialoog';d.setAttribute('aria-labelledby','lk-mand-titel');
    d.innerHTML='<div class="lk-mand-kop"><div><span>LEUKEKEUZE</span><h2 id="lk-mand-titel">Mijn winkelmandje</h2></div><button type="button" class="lk-mand-x" data-mand-sluit aria-label="Winkelmandje sluiten"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="lk-mand-inhoud"></div><div class="lk-mand-voet"></div>';
    document.body.appendChild(d);d.addEventListener('cancel',function(e){e.preventDefault();sluit();});
  }
  function regel(x) {
    var a=actief(x), pad='/p/'+encodeURIComponent(x.id)+'/', id=esc(x.id), t=esc(a.titel), b=a.beeld;
    var status=a.onbekend?'Actuele prijs nog niet geladen.':!a.ok?'Niet bevestigd beschikbaar. Bekijk de productpagina.':a.keuze?'Kleur of uitvoering kies je bij het bestellen.':'Prijs en voorraad kunnen bij de winkel wijzigen.';
    var link=a.ok&&!a.keuze?'<a class="lk-mand-bestel kaart-koop" data-id="'+id+'" href="'+pad+'?naar=winkel" target="_blank" rel="sponsored nofollow noopener">Bestel bij '+esc(a.shop)+' →</a>':'<a class="lk-mand-bestel lk-mand-omweg" href="'+pad+'?van=mandje" target="_blank" rel="noopener">Bekijk cadeau →</a>';
    return '<article class="lk-mand-regel'+(x.klaar?' lk-mand-klaar':'')+'"><div class="lk-mand-product">'+(b?'<img src="'+esc(b)+'" alt="" loading="lazy" referrerpolicy="no-referrer">':'')+'<div><a class="lk-mand-productnaam" href="'+pad+'" target="_blank" rel="noopener">'+t+'</a><p>'+(!a.ok?'Laatst gezien: ':'')+euro(a.prijs)+' per stuk</p><p class="lk-mand-klein">'+esc(status)+'</p></div></div>'+
      '<div class="lk-mand-regelacties"><label>Aantal <select data-mand-aantal="'+id+'" aria-label="Aantal '+t+'"'+(x.klaar?' disabled':'')+'>'+Array.from({length:99},function(_,i){var n=i+1;return '<option'+(x.n===n?' selected':'')+'>'+n+'</option>';}).join('')+'</select></label><strong>'+euro(a.prijs*x.n)+'</strong><button type="button" data-mand-weg="'+id+'" aria-label="Verwijder '+t+'">Verwijder</button></div>'+
      (fase?'<div class="lk-mand-bestelrij">'+(x.klaar?'':link)+'<label class="lk-mand-vink"><input type="checkbox" data-mand-klaar="'+id+'"'+(x.klaar?' checked':'')+'> Zelf als besteld markeren</label></div>':x.klaar?'<p class="lk-mand-klein">Als besteld gemarkeerd.</p>':'')+'</article>';
  }
  function teken() {
    if(!d)return;
    var content=d.querySelector('.lk-mand-inhoud'), foot=d.querySelector('.lk-mand-voet'), scroll=content.scrollTop;
    var groepen=new Map(), totaal=0, onbekend=false;
    mand.forEach(function(x){var a=actief(x);if(!groepen.has(a.shop))groepen.set(a.shop,[]);groepen.get(a.shop).push(x);if(!x.klaar){totaal+=Math.round(a.prijs*100)*x.n;if(!a.ok)onbekend=true;}});
    d.querySelector('h2').textContent=fase?'Je besteloverzicht':'Mijn winkelmandje';
    var html='<p class="lk-mand-uitleg">'+(fase?'Open de winkel per cadeau. Voeg daar de artikelen toe en reken bij die winkel af. Kom terug naar dit overzicht en vink zelf af wat je hebt besteld.':'Verzamel al je cadeaus hier en winkel rustig verder. Je bestelt en betaalt later bij de aangesloten winkels.')+'</p>';
    if(!bewaard)html+='<p role="status">Je browser kan dit mandje niet bewaren. Houd deze pagina open.</p>';
    if(!mand.length)html+='<div class="lk-mand-leeg">'+icoon+'<h3>Je mandje is nog leeg</h3><p>Tik op In winkelmandje bij een cadeau dat je wilt bestellen.</p></div>';
    groepen.forEach(function(a,shop){
      var sub=a.reduce(function(n,x){return n+(x.klaar?0:Math.round(actief(x).prijs*100)*x.n);},0);
      html+='<section class="lk-mand-winkel"><h3>'+esc(shop)+'</h3>'+a.map(regel).join('')+'<p class="lk-mand-sub">Nog te bestellen bij deze winkel <strong>'+euro(sub/100)+'</strong></p></section>';
    });
    content.innerHTML=html;content.scrollTop=scroll;
    foot.innerHTML='<div class="lk-mand-totaal"><span>Nog te bestellen: '+aantal()+(aantal()===1?' artikel':' artikelen')+'</span><strong>'+euro(totaal/100)+'</strong></div><p class="lk-mand-klein">'+(onbekend?'Sommige prijzen zijn laatst bekende prijzen. ':'')+'Exclusief eventuele verzendkosten. Je betaalt niet aan LeukeKeuze.</p>'+
      (mand.length&&!fase&&aantal()?'<button class="lk-mand-verder" type="button" data-mand-bestellen>Verder naar bestellen</button>':'')+
      (fase?'<button class="lk-mand-terug" type="button" data-mand-terug>Mandje aanpassen</button>':'')+
      '<button class="lk-mand-terug" type="button" data-mand-sluit>Verder winkelen</button>';
  }
  function open(bron) {
    if(!d)maak();if(d.open)return;
    focusBron=bron;fase=false;teken();d.showModal();d.querySelector('[data-mand-sluit]').focus();
    window.LK?.telWinkelmand?.('mandje/openen', 'Winkelmandje geopend');
    if(window.LK_DEEL&&window.LK_LAAD_VOL)window.LK_LAAD_VOL();
    try{history.pushState(Object.assign({},history.state||{},{lkMand:1}),'',location.href);stap=true;}catch(e){}
  }
  function dicht(){if(!d||!d.open)return;d.close();if(focusBron&&focusBron.isConnected)focusBron.focus({preventScroll:true});focusBron=null;}
  function sluit(){dicht();if(stap){stap=false;terug=true;history.back();}}
  function verander(e) {
    var el=e.target,id=el.getAttribute('data-mand-aantal')||el.getAttribute('data-mand-klaar'),x=item(id);if(!x)return;
    if(el.hasAttribute('data-mand-aantal'))x.n=Math.max(1,Math.min(99,Number(el.value)||1));else x.klaar=el.checked;
    schrijf();teken();
    var nieuw=d.querySelector('['+(el.hasAttribute('data-mand-aantal')?'data-mand-aantal':'data-mand-klaar')+'="'+id+'"]');if(nieuw)nieuw.focus({preventScroll:true});
  }
  function start() {
    mand=lees();var st=document.createElement('span');st.className='lk-mand-status sr-only';st.setAttribute('role','status');st.setAttribute('aria-live','polite');document.body.appendChild(st);
    scan();
    if(window.MutationObserver)new MutationObserver(function(records){if(records.some(function(r){var t=r.target;return t===document.body||(t.closest&&t.closest('#app,.k-blad,.header-rechts,.onderbalk'));}))plan();}).observe(document.body,{childList:true,subtree:true});
    window.addEventListener('lk-producten',function(){plan();if(d&&d.open)teken();});
    window.addEventListener('lk-volledig',function(){plan();if(d&&d.open)teken();});
    window.addEventListener('lk-route',plan);
    window.addEventListener('storage',function(e){if(e.key===KEY){mand=lees();bijwerken();if(d&&d.open)teken();}});
    window.addEventListener('popstate',function(e){if(terug){terug=false;e.stopImmediatePropagation();return;}if(d&&d.open){stap=false;dicht();e.stopImmediatePropagation();}},true);
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&d&&d.open){e.preventDefault();e.stopImmediatePropagation();sluit();}},true);
    document.addEventListener('click',function(e){
      var b=e.target.closest&&e.target.closest('button[data-mand-toe],button[data-mand-open],button[data-mand-sluit],button[data-mand-bestellen],button[data-mand-terug],button[data-mand-weg]');
      if(!b)return;e.preventDefault();e.stopImmediatePropagation();
      if(b.hasAttribute('data-mand-toe'))add(b.getAttribute('data-mand-toe'),b);
      else if(b.hasAttribute('data-mand-open'))open(b);
      else if(b.hasAttribute('data-mand-sluit'))sluit();
      else if(b.hasAttribute('data-mand-bestellen')&&!fase&&aantal()){
        fase=true;teken();d.querySelector('h2').setAttribute('tabindex','-1');d.querySelector('h2').focus();
        window.LK?.telWinkelmand?.('mandje/bestellen', 'Verder naar bestellen');
      }
      else if(b.hasAttribute('data-mand-terug')){fase=false;teken();d.querySelector('[data-mand-bestellen]')?.focus();}
      else if(b.hasAttribute('data-mand-weg')){
        var id=b.getAttribute('data-mand-weg');if(!item(id))return;
        mand=mand.filter(function(x){return x.id!==id;});schrijf();teken();d.querySelector('[data-mand-sluit]').focus();
        window.LK?.telWinkelmand?.('mandje/verwijderen', 'Product verwijderd uit het mandje');
      }
    },true);
    document.addEventListener('change',function(e){if(d&&d.open&&d.contains(e.target)&&(e.target.hasAttribute('data-mand-aantal')||e.target.hasAttribute('data-mand-klaar')))verander(e);});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
