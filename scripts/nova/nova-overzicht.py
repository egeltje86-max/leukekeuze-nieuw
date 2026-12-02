# LeukeKeuze: centrale informatie voor Nova in Google Drive (Claude, 2-12-2026, GO Marius 'Ja' op de opdracht van Nova)
# Maakt elke dag in G:\Mijn Drive\LeukeKeuze voor Nova:
#   NOVA-BEDRIJFSOVERZICHT.json, NOVA-VERDIENSTEN.json, NOVA-BEZOEKERS.json, NOVA-PARTNERS.json, NOVA-WEBSITE.json
#   NOVA-HISTORIE.json (één regel per dag met de kerncijfers, voor trends)
#   geschiedenis\<datum>\ (kopie van de bestanden van die dag)
# NOVA-SEO.json en NOVA-SOCIAL.json maakt dit script NIET: die cijfers komen uit koppelingen van Claude (zie NOVA-START-HIER.md).
# Er gaan GEEN sleutels, tokens of wachtwoorden in. De scripts die iets ophalen lezen zelf hun sleutels; dit script leest alleen hun uitkomst.
# Draaien: python -I nova-overzicht.py   (nova-cijfers.py roept dit aan het eind aan; Taakplanner 'LeukeKeuze cijfers voor Nova', 09:50)
import json, os, subprocess, sys, datetime, collections, shutil

MAP = r'C:\Users\egelt\Documents\LeukeKeuze-Ochtendoverzicht'
SITE = r'C:\Users\egelt\Documents\LeukeKeuze-Zoekindex'
SKK = r'C:\Users\egelt\Desktop\Superkeurkamer LeukeKeuze'
DOEL = r'G:\Mijn Drive\LeukeKeuze voor Nova'
PY = sys.executable
NODE = r'C:\Program Files\nodejs\node.exe'
nu = datetime.datetime.now(); vandaag = nu.date().isoformat()
STEMPEL = nu.strftime('%Y-%m-%d %H:%M')
LOG = os.path.join(MAP, 'nova-cijfers-log.txt')

def log(t):
    with open(LOG, 'a', encoding='utf-8') as f: f.write(STEMPEL + ' [overzicht] ' + t + '\n')

def lees(pad):
    try: return json.load(open(pad, encoding='utf-8'))
    except Exception: return None

def bijgewerkt(pad):
    try: return datetime.datetime.fromtimestamp(os.path.getmtime(pad)).strftime('%Y-%m-%d %H:%M')
    except Exception: return 'onbekend'

def schrijf(naam, data):
    os.makedirs(DOEL, exist_ok=True)
    tmp = os.path.join(MAP, naam + '.tmp')
    with open(tmp, 'w', encoding='utf-8') as f: json.dump(data, f, ensure_ascii=False, indent=1)
    shutil.copyfile(tmp, os.path.join(DOEL, naam))
    g = os.path.join(DOEL, 'geschiedenis', vandaag); os.makedirs(g, exist_ok=True)
    shutil.copyfile(tmp, os.path.join(g, naam)); os.remove(tmp)

# 1. GoatCounter: bezoekers (leest zelf de sleutel)
ok_gc = False
try:
    r = subprocess.run([PY, '-I', os.path.join(MAP, 'bezoekers-gc.py')], cwd=MAP, capture_output=True, timeout=900)
    ok_gc = r.returncode == 0
except Exception as e:
    log('bezoekers-gc fout: ' + type(e).__name__)

V = lees(os.path.join(MAP, 'verdiensten.json')) or {}
AI = lees(os.path.join(MAP, 'ai-verkeer.json')) or {}
GC = lees(os.path.join(MAP, 'bezoekers-gc.json')) or {}
AW = lees(os.path.join(MAP, 'awin-kliks.json')) or {}
X = lees(os.path.join(MAP, 'extra.json')) or {}
COM = lees(os.path.join(SKK, 'data', 'commissie.json')) or {}
CAT = lees(os.path.join(SKK, 'programma', 'partners-catalogus.json')) or []

# 2. producten van de site (zelfde stand als leukekeuze.nl na de laatste update van de kloon)
P = []
try:
    js = r'''
global.window={dispatchEvent(){}};global.Event=function(){};global.document={};
require(process.argv[1]+'/assets/js/producten-lean.js');require(process.argv[1]+'/assets/js/producten-details.js');
let pn={};try{pn=require(process.argv[1]+'/assets/data/prijzen-nu.json');pn=pn.p||pn}catch(e){}
const D=window.LK_DETAILS||{};const out=[];
for(const p of window.LK_PRODUCTEN){const d=D[p.id]||{};const u=d.url||'';let n='onbekend';
if(/bol\.com/.test(u))n='bol';else if(/amazon\./.test(u))n='Amazon';else if(/awin1\.com/.test(u))n='Awin';
else if(/tradetracker|[?&]tt=\d|516846/.test(u))n='TradeTracker';else if(/[?&]si=\d|wi=433339/.test(u))n='Daisycon';else if(/aff=LEUKEKEUZE/.test(u))n='DexterCards';
else if(u)n='direct';
const w=pn[p.id]||{};
out.push({id:p.id,titel:p.titel,prijs:(w.p||p.prijs),winkel:p.shop,netwerk:n,status:(w.w?'uitverkocht (prijswacht)':p.status),stil:!!p.stil,
 afdeling:p.afd||'',groep:p.groep||'',vakje:p.vak||'',voor:(p.voor||[]),gecontroleerd:(w.d||d.gecontroleerd||''),sinds:p.sinds||'',herkomst:p.herkomst||''});}
process.stdout.write(JSON.stringify(out));'''
    r = subprocess.run([NODE, '-e', js, SITE], capture_output=True, timeout=300)
    P = json.loads(r.stdout.decode('utf-8'))
except Exception as e:
    log('producten niet gelezen: ' + type(e).__name__)
LIVE = [p for p in P if p['status'] == 'goedgekeurd']
titel = {p['id']: p['titel'] for p in P}

# 3. verdiensten
AWNAAM = {str(x.get('id')): x.get('naam') for x in (AW.get('programmas') or [])}
def soort(t):
    # 2-12-2026 (keuring): verdiensten.py schrijft 'af' voor afgekeurd; die telden eerst als voorlopig mee.
    s = str(t.get('status', '')).lower().strip()
    if s in ('af', 'afgekeurd', 'afgewezen', 'rejected', 'declined', 'geweigerd', 'cancelled', 'canceled', 'void'): return 'afgekeurd'
    if t.get('uitbetaald'): return 'uitbetaald'
    if s in ('goed', 'goedgekeurd', 'approved', 'accepted'): return 'goedgekeurd'
    return 'voorlopig'

# 2-12-2026 (keuring): winkelnamen van de netwerken gelijk aan de namen op de site (Ditverzinjeniet.nl = Ditverzinjeniet).
import re as _re
def _wsleutel(x): return _re.sub(r'[^a-z0-9]', '', str(x or '').lower().replace('.nl', '').replace('(nl)', ''))
SITEWINKEL = {}
for _p in P:
    if _p.get('winkel'): SITEWINKEL.setdefault(_wsleutel(_p['winkel']), _p['winkel'])
def winkelnaam(wk):
    k = _wsleutel(wk)
    if k in SITEWINKEL: return SITEWINKEL[k]
    if k.endswith('nl') and k[:-2] in SITEWINKEL: return SITEWINKEL[k[:-2]]
    return wk

def bestelling(n, t):
    # bol geeft geen bestelnummer: alles van dezelfde dag via dezelfde klik (ref) is één mandje. Andere netwerken: elke regel is een bestelling.
    if n == 'bol': return 'bol|%s|%s' % (t.get('datum'), t.get('ref'))
    return '%s|%s|%s|%s|%s' % (n, t.get('datum'), t.get('ref'), t.get('omzet'), t.get('bedrag'))
net, verkopen = {}, []
for n, v in (V.get('netwerken') or {}).items():
    if v.get('stand') == 'rapport' and not v.get('transacties'):
        continue
    som = collections.defaultdict(float); aant = collections.Counter(); best = set(); best_af = set()
    for t in v.get('transacties') or []:
        k = soort(t); som[k] += t.get('bedrag') or 0; aant[k] += 1
        wk = t.get('winkel') or ''
        if wk.startswith('Awin-winkel '): wk = AWNAAM.get(wk.split()[-1], wk)
        wk = winkelnaam(wk)
        b = bestelling(n, t)
        (best_af if k == 'afgekeurd' else best).add(b)
        ref = t.get('ref') or 'onbekend'
        verkopen.append({'datum': t.get('datum'), 'netwerk': n, 'winkel': wk, 'bestelling': b,
                         'product_gekocht': t.get('titel') or titel.get(ref, 'onbekend'),
                         'via_klik_op_product_id': ref, 'via_klik_op_product': titel.get(ref, 'onbekend') if ref != 'onbekend' else 'onbekend',
                         'product_id': ref, 'product': t.get('titel') or titel.get(ref, 'onbekend'),
                         'bestelwaarde_eur': t.get('omzet'), 'commissie_eur': round(t.get('bedrag') or 0, 2), 'status': k})
    net[n] = {'stand_ophalen': v.get('stand'),
              'bestellingen': len(best), 'artikelen': sum(aant.values()) - aant['afgekeurd'], 'afgekeurde_regels': aant['afgekeurd'],
              'verkopen': len(best),
              'voorlopig_eur': round(som['voorlopig'], 2), 'goedgekeurd_eur': round(som['goedgekeurd'], 2),
              'uitbetaald_eur': round(som['uitbetaald'], 2), 'afgekeurd_eur': round(som['afgekeurd'], 2),
              'totaal_zonder_afgekeurd_eur': round(som['voorlopig'] + som['goedgekeurd'] + som['uitbetaald'], 2)}
am = X.get('amazon') or {}
net['Amazon'] = {'stand_ophalen': 'met de hand (geen koppeling voor Nederlandse partners)', 'bijgewerkt': am.get('bijgewerkt', 'onbekend'),
                 'deze_maand_inkomsten_eur': am.get('maand_inkomsten', 'onbekend'), 'laatste_30_dagen_eur': am.get('dertig_inkomsten', 'onbekend'),
                 'laatste_30_dagen_kliks': am.get('dertig_kliks', 'onbekend'), 'let_op': 'Bekijk de echte stand zelf in Amazon PartnerNet (Rapportage).'}
verkopen.sort(key=lambda x: x.get('datum') or '')
tot_zonder_am = round(sum(v.get('totaal_zonder_afgekeurd_eur', 0) for k, v in net.items() if k != 'Amazon'), 2)
VERD = {'bron': 'verdiensten.py (TradeTracker, Awin, bol, Daisycon via hun eigen koppelingen) + Amazon met de hand uit extra.json',
        'opgehaald_op': V.get('gemaakt', 'onbekend'), 'dit_bestand_gemaakt': STEMPEL,
        'uitleg': {'voorlopig': 'gemeld, de winkel kan hem nog afkeuren (bijv. retour)', 'goedgekeurd': 'bevestigd, komt bij de volgende uitbetaling',
                   'uitbetaald': 'al overgemaakt', 'afgekeurd': 'telt niet mee',
                   'bestelling': 'Bij bol is één klik vaak een mandje met meer artikelen: product_gekocht is wat er gekocht is, via_klik_op_product is de cadeau-pagina waar de klant op klikte. bestellingen telt mandjes, artikelen telt regels.'},
        'totaal_commissie_zonder_afgekeurd_zonder_amazon_eur': tot_zonder_am,
        'per_netwerk': net, 'verkopen_vandaag': [x for x in verkopen if x.get('datum') == vandaag],
        'verkopen_laatste_7_dagen': [x for x in verkopen if (x.get('datum') or '') >= (nu.date() - datetime.timedelta(days=6)).isoformat()],
        'alle_verkopen': verkopen,
        'kosten_en_vaste_lasten': 'onbekend: niet bekend bij Claude. Marius of Nova kan ze hier zelf noteren in NOVA-OPENSTAANDE-PUNTEN.md.',
        'nettowinst': 'onbekend (kosten zijn niet bekend)'}
schrijf('NOVA-VERDIENSTEN.json', VERD)

# 4. bezoekers
pd = AI.get('per_dag') or []
BEZ = {'bron': 'GoatCounter (bezoekers-gc.py en ai-verkeer.py)', 'opgehaald_op': GC.get('gemaakt', 'onbekend') + ('' if ok_gc else ' (vandaag NIET ververst)'),
       'ai_verkeer_opgehaald_op': AI.get('gemaakt', 'onbekend'), 'dit_bestand_gemaakt': STEMPEL,
       'uitleg': GC.get('uitleg', ''),
       'per_dag_90': GC.get('per_dag_90'),
       'per_dag_30_met_bron': pd,
       'som_30_dagen': {'bezoekers': sum((d.get('bezoekers') or 0) for d in pd),
                        **{b: sum(d.get(b, 0) for d in pd) for b in ('chatgpt', 'gemini', 'claude', 'copilot', 'perplexity', 'google', 'bing')},
                        'kliks_naar_winkel_vanuit_ai': sum(d.get('kliks_winkel_ai', 0) for d in pd)},
       'ai_binnengekomen_op_pagina': AI.get('binnen'), 'ai_doorgeklikt_naar_winkel': AI.get('winkels'),
       'periode_30': GC.get('periode_30'), 'verwijzers_30': GC.get('verwijzers'), 'landen_30': GC.get('landen'),
       'schermgrootte_30': GC.get('apparaten_schermgrootte'), 'systemen_30': GC.get('systemen'), 'browsers_30': GC.get('browsers'),
       'populairste_paginas_30': GC.get('populairste_paginas'), 'kliks_naar_winkel_30': GC.get('kliks_naar_winkel_totaal', 'onbekend'),
       'kliks_per_winkel_30': GC.get('kliks_per_winkel'), 'meest_aangeklikte_producten_30': GC.get('meest_aangeklikte_producten'),
       'andere_gebeurtenissen_30': GC.get('andere_gebeurtenissen'),
       'conversie': 'Een verkoop kun je aan een klik koppelen via het product-id (ref) in NOVA-VERDIENSTEN.json; de netwerken zeggen niet bij elke verkoop welk product het was.',
       'fouten': (GC.get('fouten') or []) + (AI.get('fouten') or [])}
schrijf('NOVA-BEZOEKERS.json', BEZ)

# 5. partners
opsite = collections.Counter(p['winkel'] for p in LIVE)
pnet = collections.Counter((p['netwerk'], p['winkel']) for p in LIVE)
verkocht = collections.Counter(w for w, _b in {(x['winkel'], x['bestelling']) for x in verkopen if x['status'] != 'afgekeurd'})
comm = COM.get('partners') or {}
partners = []
for c in CAT:
    pid = c.get('id'); cm = comm.get(pid) or {}
    partners.append({'id': pid, 'naam': c.get('naam'), 'netwerk': c.get('netwerk'), 'verouderd_of_dicht': bool(c.get('verouderd')), 'uitleg': c.get('uitleg', ''),
                     'feeds_tradetracker': [f.get('naam') for f in (c.get('tt') or [])], 'feed_daisycon': bool(c.get('dc')),
                     'commissie_pct': cm.get('pct') or 'onbekend', 'commissie_bron': cm.get('bron', 'onbekend')})
PART = {'bron': 'Superkeurkamer (partners-catalogus.json, commissie.json), verdiensten.json, de productlijst van de site',
        'partnerlijst_bijgewerkt': bijgewerkt(os.path.join(SKK, 'programma', 'partners-catalogus.json')),
        'commissie_bijgewerkt': COM.get('gemaakt', 'onbekend'), 'dit_bestand_gemaakt': STEMPEL,
        'let_op': 'De lijst is de stand van de Superkeurkamer: partners waar Marius bij is aangesloten en waarvan een feed wordt gelezen. Lopende aanmeldingen en afwijzingen staan alleen in de dashboards van de netwerken. Daisycon geeft geen commissie door aan de koppeling (onbekend).',
        'winkels_op_de_site': [{'winkel': w, 'cadeaus_op_site': n, 'verkopen_ooit': verkocht.get(w, 0)} for w, n in opsite.most_common()],
        'winkels_per_netwerk': [{'netwerk': a, 'winkel': b, 'cadeaus': n} for (a, b), n in sorted(pnet.items(), key=lambda kv: (kv[0][0], -kv[1]))],
        'partners_met_verkopen': [{'winkel': w, 'verkopen': n} for w, n in verkocht.most_common()],
        'awin_programmas': AW.get('programmas'),
        'nooit_gebruiken': ['Daily at Home-winkels (Kado-versturen, Animals Giftshop, Cartoon Megastore, Surprises-winkel, Handpoppen-winkel, Speelgoedpostorder, Bandanawinkel, Bigsizeshirts, Spaarpotten-winkel, Fashionstore): links dood sinds 16-11-2026',
                            'AliExpress', 'Yesgifts (relatiegeschenken per 5 of meer, prijs zonder btw)', 'La Redoute (niet bovenaan, geeft 403)', 'Den Hertog (geen partnercode)', 'Razer, Timberland, Stella McCartney (buitenlandse winkel)'],
        'partners': partners}
schrijf('NOVA-PARTNERS.json', PART)

# 6. website en assortiment
st = collections.Counter(p['status'] for p in P)
afd = collections.Counter(p['afdeling'] or '(geen)' for p in LIVE)
grp = collections.Counter((p['afdeling'], p['groep']) for p in LIVE)
band = collections.Counter()
for p in LIVE:
    x = p['prijs'] or 0
    band['tot 10' if x < 10 else 'tot 25' if x < 25 else 'tot 50' if x < 50 else 'tot 100' if x < 100 else '100 en meer'] += 1
oud = [p for p in LIVE if p['gecontroleerd'] and p['gecontroleerd'] < (nu.date() - datetime.timedelta(days=7)).isoformat()]
WEB = {'bron': 'productlijst van de site (kloon Documents\\LeukeKeuze-Zoekindex, wordt elke ochtend bijgewerkt) + prijzen-nu.json van de prijswacht',
       'kloon_bijgewerkt': bijgewerkt(os.path.join(SITE, 'assets', 'js', 'producten-lean.js')), 'dit_bestand_gemaakt': STEMPEL,
       'cadeaus_te_koop': len(LIVE), 'waarvan_stil': sum(1 for p in LIVE if p['stil']),
       'status_alle_producten': dict(st),
       'per_afdeling': dict(afd.most_common()), 'per_groep': [{'afdeling': a, 'groep': g, 'cadeaus': n} for (a, g), n in grp.most_common()],
       'prijsverdeling_eur': dict(band), 'per_netwerk': dict(collections.Counter(p['netwerk'] for p in LIVE)),
       'prijs_ouder_dan_7_dagen': {'aantal': len(oud), 'per_winkel': dict(collections.Counter(p['winkel'] for p in oud).most_common(20)),
                                   'uitleg': 'De site toont dan ca. bij de prijs. Amazon is niet automatisch na te kijken.'},
       'nieuw_laatste_14_dagen': sum(1 for p in LIVE if p['sinds'] >= (nu.date() - datetime.timedelta(days=14)).isoformat()),
       'best_verkochte_producten': [{'product_id': k, 'product': titel.get(k, 'onbekend'), 'bestellingen_via_deze_klik': n,
                                     'uitleg': 'aantal bestellingen (mandjes) na een klik op dit cadeau; wat er in het mandje zat staat in NOVA-VERDIENSTEN.json'}
                                    for k, n in collections.Counter(ref for ref, _b in {(x['via_klik_op_product_id'], x['bestelling']) for x in verkopen if x['status'] != 'afgekeurd' and x['via_klik_op_product_id'] != 'onbekend'}).most_common(20)],
       'categorieen_en_collecties': 'Zie de menu-indeling op leukekeuze.nl/categorieen; 15 hoofdcategorieën (indeling 4.0).',
       'vonk': 'VONK is de kieshulp (leukekeuze.nl/vonk): 3 vragen (voor wie, leeftijd/bedrag, gelegenheid) en dan een lijst. Draait in de browser van de bezoeker, er is niets aan te onderhouden.'}
schrijf('NOVA-WEBSITE.json', WEB)

# 7. bedrijfsoverzicht en historie
bez30 = BEZ['som_30_dagen']
BEDR = {'dit_bestand_gemaakt': STEMPEL,
        'antwoorden': {
            'hoeveel_verdiend_zonder_amazon_eur': tot_zonder_am, 'amazon': net['Amazon'],
            'vandaag_verkocht': len({x['bestelling'] for x in VERD['verkopen_vandaag'] if x['status'] != 'afgekeurd'}),
            'laatste_7_dagen_verkocht': len({x['bestelling'] for x in VERD['verkopen_laatste_7_dagen'] if x['status'] != 'afgekeurd'}),
            'telwijze_verkopen': 'bestellingen (een bol-mandje telt als 1), afgekeurde niet',
            'bezoekers_laatste_30_dagen': bez30.get('bezoekers'), 'via_chatgpt_30': bez30.get('chatgpt'), 'via_google_30': bez30.get('google'),
            'kliks_naar_winkels_30': GC.get('kliks_naar_winkel_totaal', 'onbekend'),
            'cadeaus_te_koop': len(LIVE),
            'google': 'Zie NOVA-SEO.json (stand van 2-12-2026, niet automatisch) en SITE-GEZONDHEID.txt.',
            'werkt_alles': 'Zie SITE-GEZONDHEID.txt (vier keer per dag bijgewerkt).'},
        'bronnen_en_datums': {'verdiensten': V.get('gemaakt', 'onbekend'), 'bezoekers': GC.get('gemaakt', 'onbekend'), 'ai_verkeer': AI.get('gemaakt', 'onbekend'),
                              'producten': WEB['kloon_bijgewerkt'], 'amazon': am.get('bijgewerkt', 'onbekend'), 'google_en_social': 'NOVA-SEO.json en NOVA-SOCIAL.json: stand 2-12-2026, niet automatisch'}}
schrijf('NOVA-BEDRIJFSOVERZICHT.json', BEDR)

hp = os.path.join(DOEL, 'NOVA-HISTORIE.json')
H = lees(hp) or {'uitleg': 'Eén regel per dag met de kerncijfers, voor trends. Wordt elke dag aangevuld door nova-overzicht.py.', 'dagen': []}
H['dagen'] = [d for d in H.get('dagen', []) if d.get('dag') != vandaag]
gisteren = (nu.date() - datetime.timedelta(days=1)).isoformat()
H['dagen'].append({'dag': vandaag, 'commissie_totaal_zonder_amazon_eur': tot_zonder_am, 'aantal_verkopen_ooit': len({x['bestelling'] for x in verkopen if x['status'] != 'afgekeurd'}), 'aantal_artikelen_ooit': len([x for x in verkopen if x['status'] != 'afgekeurd']),
                   'bezoekers_gisteren': next((d.get('bezoekers') for d in (GC.get('per_dag_90') or []) if d.get('dag') == gisteren), 'onbekend'),
                   'bezoekers_30_dagen': bez30.get('bezoekers'), 'chatgpt_30_dagen': bez30.get('chatgpt'), 'google_30_dagen': bez30.get('google'),
                   'kliks_naar_winkels_30_dagen': GC.get('kliks_naar_winkel_totaal', 'onbekend'), 'cadeaus_te_koop': len(LIVE), 'prijs_ouder_dan_7_dagen': len(oud)})
H['dagen'].sort(key=lambda d: d['dag'])
tmp = hp + '.tmp'
with open(tmp, 'w', encoding='utf-8') as f: json.dump(H, f, ensure_ascii=False, indent=1)
os.replace(tmp, hp)
log('klaar: %d cadeaus, %d verkopen, bezoekers %s' % (len(LIVE), len(verkopen), 'ja' if ok_gc else 'NEE'))
print('nova-overzicht klaar')
