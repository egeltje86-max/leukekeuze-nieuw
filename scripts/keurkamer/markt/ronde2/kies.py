"""Tweede kiesronde (29-11-2026): per soort 3 extra kandidaten uit de dump van de Superkeurkamer.
Gebruik: python3 -I kies.py <dumpmap> <uit.json> [pagina ...]   (schrijft ook een leesbaar overzicht naar stdout)"""
import json, re, os, sys, statistics, collections
D = sys.argv[1]; UIT = sys.argv[2]; ALLEEN = set(sys.argv[3:])
WEG_W = re.compile(r'luisterrijk|aliexpress|yesgifts|la redoute|kado-versturen|animals giftshop|cartoon megastore|surprises|handpoppen|speelgoedpostorder|bandanawinkel|bigsizeshirts|spaarpotten-winkel|fashionstore|timeshop24|joybuy|droptelegram|piercings|kopp verlag', re.I)
WEG_T = re.compile(r'vloerkleed|hoofdlamp|slaapzak|campingstoel|kampeerstoel|dartverlicht|dartmat|surround|slimme stekker|powerbank|telefoonhouder|vuurkorf|hondenmand|kattenmand|krabpaal|fietsbel|fietslamp|fietstas|onderdeel|reserve|vervangings|navulling|refill|batterij|oplader|kabel|adapter|voetcr[eè]me|urea|eeltverwijder|likdoorn|kettlebell|dumbbell set|yogamat|stofzuiger|airfryer|waterkoker|broodrooster|strijkijzer|wasmiddel|toiletpapier|massage ?gun|massagepistool|piemel|penis|seks|sexy|erotisch|vibrator|condoom|wiet|joint|cannabis|vape|e-sigaret|engelstalig|english version|\(engels\)|\bEN\b editie|tweedehands|refurbished|gebruikt', re.I)
import unicodedata
def kaal(t): return ''.join(c for c in unicodedata.normalize('NFKD', (t or '').lower()) if not unicodedata.combining(c))
def norm(t): return re.sub(r'[^a-z0-9 ]', ' ', kaal(t))
def term_re(w):
    w = kaal(w)
    if w.startswith(' ') or w.endswith(' '): return re.escape(w)
    return r'\b' + re.escape(w.strip()) + r'(s|en|jes?|tjes?|e)?\b'
def treft(titel, termen):
    t = ' ' + re.sub(r'[^a-z0-9&\' ]', ' ', kaal(titel)) + ' '
    return any(re.search(term_re(w), t) for w in termen if w.strip())
# soort product dat buiten zijn eigen hoek niet hoort (pagina-voorvoegsel waar het wel mag)
SOORT_BUITEN = [
    (re.compile(r'\b(ps4|ps5|playstation [45]|xbox one|xbox series|nintendo switch|switch 2|nintendo selects|code in a box|wii u?|3ds|nintendo ds|pc dvd)\b', re.I), ('m03',)),
    (re.compile(r'\b(paperback|hardback|hardcover|e-?book|luisterboek|ideeenboek)\b', re.I), ('m0206', 'm0207', 'm0208')),
    (re.compile(r'\(lp\)|\blp\b|\bvinyl\b|\bcd\b|\(cd\)|blu-?ray|\bdvd\b', re.I), ('m0904', 'm0311', 'm0310')),
]
WINKEL_BUITEN = [
    (re.compile(r'dropwinkel|stroopwafels|wijnkring|wijnvoordeel|decantalo|wijny|svinando', re.I), ('m06',)),
    (re.compile(r'boekenwereld', re.I), ('m0206', 'm0207', 'm0208')),
    (re.compile(r'kaartje2go', re.I), ('m99',)),
    (re.compile(r'toprc|top ?rc', re.I), ('m1005', 'm0105')),
    (re.compile(r'koot|lightmatters|brandpreventie|handdoekentoiletpapier|beautyplaza|pazzox|dealdonkey|tandenborstel|condoom|deverfzaak', re.I), ('m99',)),
]
ALG_NIET = re.compile(r'webcam|logitech|vergader|kantoorstoel|printerpapier|inktcartridge|toner', re.I)
MERCH = re.compile(r'funko|figure|figuur|beeldje|lamp|knuffel|pluche|plush|mok\b|mug|beker|puzzel|squishmallow|tamagotchi|beanie|muts|sleutelhanger|poster|kaarten|booster|tin\b|collect|spaarpot|wekker|klok|rugzak|tas\b|etui|bord|spel\b|monopoly|cluedo|replica|toverstaf|ketting|kussen|deken|plaid|sokken|lunchbox|drinkfles|hoodie|set\b', re.I)
EXTRA_OOK = {'m010213': ['lego', 'duplo 10', 'duplo 1'], 'm010301': ['100 cm', '1 meter', '110 cm', '120 cm', '150 cm', '90 cm', 'xxl', 'reuzen', 'giant', 'levensgroot', 'jumbo'],
             'm010504': ['trein', 'treinbaan', 'locomotief', 'rails'], 'm010304': ['knuffel', 'pluche', 'teddy', 'beer'], 'm010510': ['beyblade', 'tol', 'tollen', 'spinning']}
def hoort(p, pagina, b):
    t = p['t'] or ''; w = (p.get('w') or '') + ' ' + (p.get('partner') or '')
    if re.search(r'nedgame', w, re.I) and not pagina.startswith('m03') and not MERCH.search(t): return False
    if b['id'] in EXTRA_OOK and not treft(t, EXTRA_OOK[b['id']]): return False
    if b['id'] == 'm010304' and re.search(r'playmobil|lego|boek', t, re.I): return False
    if ALG_NIET.search(t): return False
    for rx, ok in SOORT_BUITEN:
        if rx.search(t) and not pagina.startswith(ok): return False
    for rx, ok in WINKEL_BUITEN:
        if rx.search(w) and not pagina.startswith(ok): return False
    if not treft(t, b.get('zoek') or []): return False
    if b.get('ook') and not treft(t, b['ook']): return False
    if b.get('niet') and treft(t, [x for x in b['niet'] if len(x.strip()) > 2]): return False
    return True
def woorden(t): return set(w for w in norm(t).split() if len(w) > 2)
def lijkt(a, b):
    A, B = woorden(a), woorden(b)
    if not A or not B: return False
    return len(A & B) / min(len(A), len(B)) >= 0.6
def merk(p):
    m = (p.get('m') or '').strip().lower()
    return m or ' '.join(norm(p['t']).split()[:1])
SKIP = {'m030401', 'm040603', 'm080604', 'm090203', 'm090402', 'm090404', 'm100306', 'm110105', 'm110106', 'm110206', 'm110303', 'm110607', 'm120103'}
# alles wat op de site staat of stond (ook weggegooid): bijna dezelfde titel = dubbel
SITE = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'site-titels.json'), encoding='utf-8'))
IDX = collections.defaultdict(list)
for i, t in enumerate(SITE):
    for w in woorden(t):
        if len(w) > 4: IDX[w].append(i)
def opsite(t):
    A = woorden(t); tel = collections.Counter()
    for w in A:
        if len(w) > 4 and len(IDX.get(w, ())) < 400:
            for i in IDX[w]: tel[i] += 1
    for i, n in tel.most_common(8):
        B = woorden(SITE[i])
        if n >= 2 and len(A & B) / max(1, min(len(A), len(B))) >= 0.75: return SITE[i]
    return None
alGekozen = set(); KAND = {}
uit = []; rapport = []
for fn in sorted(os.listdir(D)):
    if not fn.endswith('.json'): continue
    pg = json.load(open(os.path.join(D, fn), encoding='utf-8'))
    if ALLEEN and pg['pagina'] not in ALLEEN: continue
    rapport.append('\n=== %s %s' % (pg['pagina'], pg['naam']))
    for b in pg['blokken']:
        if b['id'] in SKIP: rapport.append('## %s %s  OVERGESLAGEN (Marius haalde deze soort eerder weg)' % (b['id'], b['naam'])); continue
        K = b.get('kand') or []
        al = [p for p in K if p.get('gek')]
        mk = collections.Counter(merk(p) for p in al)
        ok = [p for p in K if p.get('st') and not p.get('gek') and not p.get('site') and p.get('f') and (p.get('sl') or ['?'])[0] != 'rood'
              and not WEG_W.search((p.get('w') or '') + ' ' + (p.get('partner') or '')) and not WEG_T.search(p['t'] or '') and (p.get('p') or 0) > 0
              and hoort(p, pg['pagina'], b)]
        prijzen = [p['p'] for p in ok] or [0]; med = statistics.median(prijzen)
        gekozen = []
        def past(p, streng):
            if p['key'] in alGekozen: return False
            if any(lijkt(p['t'], q['t']) for q in al + gekozen): return False
            if opsite(p['t']): return False
            m = merk(p)
            if streng and (mk.get(m, 0) >= 2 or any(merk(q) == m for q in gekozen)): return False
            if streng and sum(1 for q in gekozen if q['w'] == p['w']) >= 2: return False
            return True
        for streng in (True, False):
            for p in ok:
                if len(gekozen) >= 3: break
                if p in gekozen or not past(p, streng): continue
                # prijsspreiding: niet drie keer duur of drie keer goedkoop
                if streng and len(gekozen) == 2:
                    laag = sum(1 for q in gekozen if q['p'] <= med)
                    if laag == 2 and p['p'] <= med and any(x['p'] > med for x in ok if x not in gekozen and past(x, True)): continue
                    if laag == 0 and p['p'] > med and any(x['p'] <= med for x in ok if x not in gekozen and past(x, True)): continue
                gekozen.append(p); alGekozen.add(p['key'])
        rapport.append('## %s %s  (al %d, kandidaten %d)' % (b['id'], b['naam'], len(al), len(ok)))
        for p in gekozen:
            rapport.append('  +%-2d €%7.2f %-14s %s' % (ok.index(p), p['p'], (p['w'] or '')[:14], p['t'][:88]))
        alt = [p for p in ok if p not in gekozen and past(p, False)][:4]
        for p in alt:
            rapport.append('   %-2d €%7.2f %-14s %s' % (ok.index(p), p['p'], (p['w'] or '')[:14], p['t'][:88]))
        KAND[b['id']] = ok
        for p in gekozen:
            uit.append({'pagina': pg['pagina'], 'cat': b['id'], 'soort': b['naam'], 'key': p['key'], 'partner': p['partner'], 'w': p['w'], 'p': p['p'], 't': p['t'], 'f': p['f']})
json.dump(uit, open(UIT, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
json.dump({k: [{'key': p['key'], 'partner': p['partner'], 'w': p['w'], 'p': p['p'], 't': p['t'], 'f': p['f']} for p in v] for k, v in KAND.items()}, open(UIT + '.kand.json', 'w', encoding='utf-8'), ensure_ascii=False)
print('\n'.join(rapport)); print('\nTOTAAL', len(uit))
