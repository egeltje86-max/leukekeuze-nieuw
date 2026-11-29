"""Stap 3 (29-11-2026): de keuzes uit de Superkeurkamer klaarzetten voor voegtoe.py.
Uit: kand.json (kandidaten), keuze.json, overslaan.json. Vakje uit vakregels, titel uit titel.py, reden uit de notitie of zinnen.Z,
labels (cat/sub/voor/moment) van de meest gelijkende producten in hetzelfde vakje op de site."""
import json, re, collections, sys, os
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from scipy.sparse import hstack
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import vakregels as VR, titel as TT, zinnen as ZZ
B = os.path.dirname(H)
L = json.load(open(H + '/nieuw.json'))['nieuw']
P = {p['key']: p for p in json.load(open(H + '/stap1.json'))}
S = [s for s in json.load(open(B + '/site3.json')) if s['st'] == 'goedgekeurd' and not s.get('stil')]
WN = {k: v for k, v in json.load(open(H + '/winkelnaam.json')).items()}
# winkelnaam: bestaande naam op de site (genormaliseerd), anders met de hand
shops = collections.Counter(s['shop'] for s in json.load(open(B + '/site3.json')))
def norm(x): return re.sub(r'\.(nl|com|eu|be)$', '', re.sub(r'[^a-z0-9.]', '', (x or '').lower()))
NS = {}
for s in shops: NS.setdefault(norm(s), s)
HAND = {'bol (zelf)': 'bol', 'Bax': 'Bax Music', 'Bax-shop NL': 'Bax Music', 'Good4fun.nl': 'Good4fun', 'Badjas.com': 'Badjas.com', 'Favoshop': 'Favoshop',
        'Wijnvoordeel.nl': 'Wijnvoordeel', 'Bbqkopen.nl': 'BBQkopen', 'Deboerlederwarenenbijoux.nl': 'De Boer Lederwaren & Bijoux', 'Vuurkorfwinkel.nl': 'Vuurkorfwinkel',
        'Homeliving': 'Homeliving', 'Pazzox.nl': 'Pazzox', 'Koffievoordeel.nl': 'Koffievoordeel', 'Kabelmaxx.nl': 'Kabelmaxx', 'Timarco.nl': 'Timarco',
        'Natural Heroes': 'Natural Heroes', 'Voordeligscheren.nl': 'Voordeligscheren', 'Houtenspeelgoed-shop.nl': 'Houten Speelgoedshop', 'Megachimp.nl': 'Megachimp',
        'Beautifulbrideshop.nl': 'Beautiful Bride Shop', 'Bamboovement.com': 'Bamboovement', 'Natuurbazen.nl': 'Natuurbazen', 'Gorillasports.nl': 'Gorilla Sports', 'Otiume.nl': 'Otiume'}
def winkel(w):
    return HAND.get(w) or NS.get(norm(w)) or w
UIT_W = dict(VR.UIT_WINKEL)
UIT_W['Joybuy'] = 'prijs in de feed wijkt vaak af van de winkel (adviesprijs), niet na te kijken'
NIET_T = re.compile(r'voetcr[eè]me|urea ?repair|voetmasker', re.I)
def wie(p):
    n = p.get('notitie') or ''
    return 'nova' if n.startswith('NOVA') else ('claude' if n.startswith('Claude') else 'marius')
def eindvak(r, p):
    t = r['t']; s = r['cats'][0]
    if r['i'] in VR.ITEM: return VR.ITEM[r['i']], 'item'
    for k, v in VR.TITEL_VAK.items():
        if k.lower() in t.lower(): return v, 'titel'
    if any(k.lower() in t.lower() for k in VR.KEEP_KNN_TITEL): return r['vak'], 'knn-titel'
    if s in VR.KNN_SOORT: return r['vak'], 'knn-soort'
    if s in VR.SOORT: return VR.SOORT[s], 'soort'
    if r.get('soortvak'): return r['soortvak'], 'soortvak'
    return r['vak'], 'knn'
INTERN = re.compile(r'nova|naast d|ander merk|partner|marius|keurkamer|zelfde als|dubbel|goedkoper|goedkoopste|in de aanbieding|korting|staat al|op de site|vervangt|i\.?p\.?v\.?', re.I)
def reden(p, soort):
    n = (p.get('notitie') or '').strip()
    if n.startswith('Claude:'):
        n = n[len('Claude:'):].strip()
        delen = [d.strip(' .') for d in re.split(r';|\. ', n) if d.strip(' .')]
        delen = [d for d in delen if not INTERN.search(d)]
        if delen:
            z = '. '.join(d[0].upper() + d[1:] for d in delen)
            return z.rstrip('.') + '.'
    z = ZZ.Z.get(soort[:5])
    return z or 'Een cadeau dat we zelf hebben uitgekozen.'
# --- buren voor de labels ---
docs = [s['t'] for s in S]
v1 = TfidfVectorizer(ngram_range=(1, 2), min_df=1, sublinear_tf=True).fit(docs + [r['t'] for r in L])
v2 = TfidfVectorizer(analyzer='char_wb', ngram_range=(3, 5), min_df=2, sublinear_tf=True).fit(docs + [r['t'] for r in L])
def vec(x): return hstack([v1.transform(x), v2.transform(x) * 0.7]).tocsr()
XS = vec(docs)
pervak = collections.defaultdict(list)
for j, s in enumerate(S): pervak[s['plek']].append(j)
WEGVAK = {'mode-sieraden/tassen-portemonnees/toilettassen': 'mode-sieraden/tassen-portemonnees/handtassen',
          'mode-sieraden/tassen-portemonnees/reisaccessoires': 'mode-sieraden/tassen-portemonnees/portemonnees-pasjeshouders',
          'sport-outdoor/darts/verlichting-surrounds': 'sport-outdoor/darts/dartborden', 'elektronica/foto-video/actioncam-s': 'elektronica/foto-video/camera-s-instant-camera-s'}
FIX = {2081: 'wonen/woontextiel/kussens'}
DRANKG = re.compile(r'^eten-drinken/(wijn-bubbels|bier-sterke-drank|sterke-drank|bier|wijn|bubbels|alcoholvrij|drankaccessoires)/')
kand = []; keuze = {}; over = []; tel = collections.Counter()
XN = vec([r['t'] for r in L])
for n, r in enumerate(L):
    p = P[r['key']]; i = r['i']
    if r.get('weg') or r.get('dubIn'): continue
    if i in VR.UIT: over.append((i, VR.UIT[i], r['t'])); continue
    if p['winkel'] in UIT_W: over.append((i, UIT_W[p['winkel']], r['t'])); continue
    if NIET_T.search(r['t']): over.append((i, 'voetverzorging uit de apotheek (geen cadeau)', r['t'])); continue
    vak, hoe = eindvak(r, p); tel[hoe] += 1
    if vak in WEGVAK: vak = WEGVAK[vak]
    if i in FIX: vak = FIX[i]
    js = pervak.get(vak) or []
    if js:
        sims = cosine_similarity(XN[n], XS[js]).ravel(); top = [js[k] for k in sims.argsort()[::-1][:5]]
    else:
        sims = cosine_similarity(XN[n], XS).ravel(); top = list(sims.argsort()[::-1][:5])
    cs = collections.Counter((S[j]['cat'], S[j]['sub']) for j in top).most_common(1)[0][0]
    vc = collections.Counter(v for j in top for v in (S[j]['voor'] or []))
    voor = [v for v, c in vc.items() if c >= 2] or list(S[top[0]]['voor'] or ['iedereen'])
    mc = collections.Counter(m for j in top for m in (S[j]['moment'] or []))
    moment = [m for m, c in mc.items() if c >= 2] or ['verjaardag', 'kerst', 'zomaar']
    w = winkel(p['winkel'])
    k = {'i': i, 'l': p['link'], 'p': p['prijs'], 'w': w, 'u': p.get('winkelurl') or p['link'], 'g': '2026-11-28'}
    if p.get('_bolid'): k['id'] = 'bol-' + p['_bolid']
    kand.append(k)
    kz = {'titel': TT.schoon(p['titel']), 'vak': vak, 'voor': voor, 'moment': moment, 'waarom': reden(p, r['cats'][0]), 'herkomst': 'markt-' + wie(p),
          'ookIn': [], '_foto': p['foto'], '_key': r['key'], '_soort': r['cats'][0], '_hoe': hoe, '_buur': S[top[0]]['t'][:60]}
    if not DRANKG.match(vak + '/'): kz['cat'], kz['sub'] = cs
    keuze[str(i)] = kz
json.dump(kand, open(H + '/kand.json', 'w'), ensure_ascii=False, indent=0)
json.dump(keuze, open(H + '/keuze.json', 'w'), ensure_ascii=False, indent=0)
json.dump(over, open(H + '/overslaan.json', 'w'), ensure_ascii=False, indent=0)
print('klaar', len(kand), 'over', len(over), dict(tel))
print(collections.Counter(x['herkomst'] for x in keuze.values()))
