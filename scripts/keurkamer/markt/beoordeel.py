"""Uitslag van winkelpagina-check.py (markt2911-uit.json) toepassen op kand.json: prijs, voorraad, controledatum."""
import json, re, sys, os, urllib.parse, collections
H = os.path.dirname(os.path.abspath(__file__))
U = json.load(open(sys.argv[1]))
K = json.load(open(H + '/kand.json')); KZ = json.load(open(H + '/keuze.json'))
OUT = re.compile(r'outofstock|soldout|discontinued', re.I); IN = re.compile(r'instock|limitedavailability|onlineonly|preorder|backorder', re.I)
def pad(u): return urllib.parse.urlsplit(u or '').path.rstrip('/')
tel = collections.Counter(); weg = {}; nieuwprijs = {}
for k in K:
    i = str(k['i']); d = U.get(i)
    if not d: tel['niet nagekeken'] += 1; continue
    if d.get('netfout') or 'verification' in (d.get('titel') or '').lower() or 'just a moment' in (d.get('titel') or '').lower():
        tel['niet te lezen'] += 1; continue
    st = d.get('status')
    if st in (404, 410): weg[i] = 'pagina bestaat niet meer (%s)' % st; continue
    a, e = pad(d.get('adres')), pad(d.get('eind'))
    if e != a and (len(e) < 3 or (a.count('/') > e.count('/') and a.split('/')[-1] not in e)):
        weg[i] = 'pagina stuurt door naar ' + (e or '/'); continue
    vr = ' '.join(d.get('voorraad') or []) + ' ' + ' '.join(d.get('metavoorraad') or [])
    if OUT.search(vr) and not IN.search(vr): weg[i] = 'winkel zegt uitverkocht'; continue
    if re.search(r'out ?of ?stock|^oos$', vr, re.I) and not IN.search(vr): weg[i] = 'winkel zegt uitverkocht'; continue
    if k['w'] == 'De Grote Speelgoedwinkel' and d.get('uitv') and not IN.search(vr): weg[i] = 'winkel zegt niet op voorraad'; continue
    ons = float(k['p']); pr = d.get('prijzen') or []
    kies = None
    if len(pr) == 1: kies = pr[0]
    elif pr:
        dicht = [x for x in pr if abs(x - ons) / ons <= 0.15]
        if len(dicht) == 1: kies = dicht[0]
        elif ons in pr: kies = ons
    if kies is None and len(d.get('meta') or []) == 1: kies = d['meta'][0]
    if kies is None: tel['geen prijs op de pagina'] += 1; continue
    if not (0.5 <= kies / ons <= 2.0): weg[i] = 'prijs op de winkelpagina %.2f wijkt te ver af van %.2f' % (kies, ons); continue
    if abs(kies - ons) >= 0.01: nieuwprijs[i] = (ons, kies); k['p'] = kies
    k['g'] = '2026-11-29'; tel['nagekeken'] += 1
uit = [k for k in K if str(k['i']) not in weg]
json.dump(uit, open(H + '/kand2.json', 'w'), ensure_ascii=False, indent=0)
json.dump({'weg': weg, 'prijs': nieuwprijs}, open(H + '/beoordeling.json', 'w'), ensure_ascii=False, indent=1)
print(dict(tel), 'weg', len(weg), 'prijs anders', len(nieuwprijs))
print(collections.Counter(re.sub(r'\(.*|naar .*|[0-9.]+', '', v) for v in weg.values()).most_common())
for i, (a, b) in list(nieuwprijs.items())[:12]: print(i, a, '->', b, KZ[i]['titel'][:50])
for i, v in list(weg.items())[:12]: print(i, v[:70], '|', KZ[i]['titel'][:50])
