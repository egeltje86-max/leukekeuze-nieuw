# -*- coding: utf-8 -*-
"""Sterren (1-12-2026, GO Marius: 'sterren', maar alleen echte). Houdt scripts/boom/sterren.json bij met de beoordelingen die de winkel
zelf op zijn productpagina zet (JSON-LD aggregateRating of itemprop ratingValue; zie ster_van in winkelcheck.py).

  producten: {id: [waarde, aantal, schaal, datum, winkel, bron(, 1 = twijfel)]}    = beoordelingen van kopers van dit ene product, bij die winkel
  winkels:   {winkel: [waarde, aantal, schaal, bron, datum]} = beoordeling van de hele winkel (Trustpilot, Kiyoh ...)

Hoe we product en winkel uit elkaar houden: staat precies dezelfde score (waarde en aantal) bij 3 of meer producten van dezelfde winkel,
dan is het de score van de winkel, nooit van het product (alleen bij 20 of meer beoordelingen: een kleine score kan toevallig gelijk zijn). Zo'n score komt nooit als sterren op een productkaart.
Een pagina die goed te lezen was en geen beoordeling (meer) heeft, verliest zijn sterren. Een pagina die niet te lezen was, houdt ze.
De site toont productsterren pas vanaf 3 beoordelingen en hooguit 21 dagen na het nakijken (splits-producten.js), nooit in de
gegevens voor Google (Google staat beoordelingen van andere sites daar niet toe).
Alleen de standaardbibliotheek."""
import os, json, collections
HIER = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HIER))
PAD = os.path.join(ROOT, 'scripts', 'boom', 'sterren.json')
UITLEG = ('Echte beoordelingen van de winkel zelf (scripts/keurkamer/sterren.py, bijgewerkt door de prijswacht). producten: id -> [waarde, aantal, schaal, nagekeken]; '
          'winkels: winkel -> [waarde, aantal, schaal, bron, nagekeken]. Niet met de hand verzinnen of aanpassen.')


def laad():
    try: d = json.load(open(PAD, encoding='utf-8'))
    except Exception: d = {}
    d.setdefault('producten', {}); d.setdefault('winkels', {}); d['_uitleg'] = UITLEG
    return d


def bijwerken(uit, shop_van, datum):
    """uit = {id: uitkomst van winkelcheck.haal_alles}, shop_van = {id: winkel}. Geeft (aantal producten, aantal winkels) terug."""
    D = laad(); P, W = D['producten'], D['winkels']
    for k, v in uit.items():
        if v.get('netfout') or v.get('status') != 200: continue      # niet te lezen: niets veranderen
        s = v.get('ster')
        if s: P[k] = [s[0], s[1], s[2], datum, shop_van.get(k, ''), s[3] if len(s) > 3 else '']
        else: P.pop(k, None)
    # winkelscores eruit halen: zelfde waarde en aantal bij 3+ producten van een winkel
    per = collections.defaultdict(collections.Counter)
    for k, x in P.items(): per[x[4] if len(x) > 4 else ''][(x[0], x[1])] += 1
    for winkel, c in per.items():
        for (w, n), aantal in c.items():
            bekend = W.get(winkel) and W[winkel][0] == w and W[winkel][1] == n
            if (aantal >= 3 and n >= 20) or bekend:   # een kleine score (bijv. 5,0 uit 1) kan bij toeval bij meer producten gelijk zijn
                vb = next(x for x in P.values() if (x[4] if len(x) > 4 else '') == winkel and (x[0], x[1]) == (w, n))
                if winkel: W[winkel] = [w, n, vb[2], vb[5] if len(vb) > 5 else '', datum]
                for k in [k for k, x in P.items() if (x[4] if len(x) > 4 else '') == winkel and (x[0], x[1]) == (w, n)]: P.pop(k)
    # twijfel: veel meer beoordelingen dan de andere producten van die winkel (500+ en 50x het midden) = waarschijnlijk een score van een hele
    # soort of van de winkel, niet van dit product. Die tonen we niet (splits-producten.js slaat element 6 = 1 over).
    import statistics
    mid = collections.defaultdict(list)
    for x in P.values(): mid[x[4] if len(x) > 4 else ''].append(x[1])
    mid = {w: statistics.median(v) for w, v in mid.items()}
    for k, x in P.items():
        x[:] = x[:6] + [''] * (6 - len(x[:6]))
        if x[1] >= 500 and x[1] > 50 * mid.get(x[4], 1): x.append(1)
    D['producten'] = dict(sorted(P.items())); D['winkels'] = dict(sorted(W.items()))
    json.dump(D, open(PAD, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    return len(P), len(W)
