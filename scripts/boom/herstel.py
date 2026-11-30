"""Brievenbus voor kleine reparaties zonder Claude (30-11-2026, opdracht Marius: 'Nova moet kunnen controleren en waar nodig fixen').

scripts/boom/correcties.json is 10 MB en is niet met de hand in de browser aan te passen. Daarom is er een klein bestand,
scripts/boom/herstel.json, waarin Nova of Marius (op een aparte tak, via de website van GitHub) zet wat er moet gebeuren:

  "uitverkocht": ["id", ...]      product niet meer in de lijsten; de productpagina blijft met 'lijkt hierop'
  "weg":         ["id", ...]      product van de site (status afgekeurd; het adres stuurt door)
  "terug":       ["id", ...]      product weer te koop (status goedgekeurd)
  "prijs":       {"id": 12.99}    prijs rechtzetten (zonder doorgestreepte prijs), controledatum = vandaag
  "titel":       {"id": "..."}    andere naam (hooguit 85 tekens)
  "tekst":       {"id": "..."}    andere uitleg 'waarom wij dit kozen'
  "reden":       "..."            korte zin waarom (komt in _uitleg van correcties.json)

De piloot (scripts/piloot/dag.py) draait dit vóór de nazorg. Daarna is herstel.json weer leeg; wat er gebeurd is staat in
correcties.json (_uitleg) en in de geschiedenis van git. Een id die niet bestaat (geen map p/<id>/) wordt overgeslagen en gemeld.

Uitkomst: één regel JSON. Afsluitcode 0 = goed (ook als er niets te doen was), 4 = herstel.json is geen geldige JSON of heeft
een verkeerde vorm (dan is er niets veranderd).
Gebruik: python3 scripts/boom/herstel.py [--droog]"""
import datetime, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
H_PAD = os.path.join(ROOT, 'scripts', 'boom', 'herstel.json')
COR_PAD = os.path.join(ROOT, 'scripts', 'boom', 'correcties.json')
LIJSTEN = ('uitverkocht', 'weg', 'terug')
KAARTEN = ('prijs', 'titel', 'tekst')
LEEG = {
    '_uitleg': ("Brievenbus voor kleine reparaties als Claude er niet is (30-11-2026). Zet hier een product-id (staat in het adres: "
                "leukekeuze.nl/p/<id>/) bij wat er moet gebeuren. De piloot zet het bij de volgende bouw in correcties.json, bouwt de site, "
                "draait alle controles en zet het alleen live als alles schoon is. Daarna maakt hij dit bestand weer leeg. Uitleg: OVERDRACHT "
                "in de Google Drive-map 'LeukeKeuze voor Nova'."),
    'reden': '', 'uitverkocht': [], 'weg': [], 'terug': [], 'prijs': {}, 'titel': {}, 'tekst': {}}


def uit(rap, code=0):
    print('HERSTEL: ' + json.dumps(rap, ensure_ascii=False)); sys.exit(code)


def bestaat(pid):
    return isinstance(pid, str) and pid and '/' not in pid and '..' not in pid and os.path.isdir(os.path.join(ROOT, 'p', pid))


def prijs_van(v):
    if isinstance(v, str): v = v.replace('€', '').replace(' ', '').replace(',', '.')
    try: v = round(float(v), 2)
    except Exception: return None
    return v if 0.5 <= v <= 20000 else None


def main():
    droog = '--droog' in sys.argv
    if not os.path.exists(H_PAD): uit({'toegepast': 0, 'opmerking': 'geen herstel.json'})
    try: H = json.load(open(H_PAD, encoding='utf-8'))
    except Exception as e: uit({'toegepast': 0, 'fout': 'herstel.json is geen geldige JSON: %s' % str(e)[:160]}, 4)
    if not isinstance(H, dict): uit({'toegepast': 0, 'fout': 'herstel.json moet een object { ... } zijn'}, 4)
    for k in LIJSTEN:
        if not isinstance(H.get(k, []), list): uit({'toegepast': 0, 'fout': '"%s" moet een lijst [ ... ] zijn' % k}, 4)
    for k in KAARTEN:
        if not isinstance(H.get(k, {}), dict): uit({'toegepast': 0, 'fout': '"%s" moet een object { ... } zijn' % k}, 4)
    werk = sum(len(H.get(k) or []) for k in LIJSTEN + KAARTEN)
    if not werk: uit({'toegepast': 0})

    COR = json.load(open(COR_PAD, encoding='utf-8'))
    vandaag = datetime.date.today().isoformat()
    gedaan, onbekend, fouten, regels = 0, [], [], []
    STATUS = {'uitverkocht': 'uitverkocht', 'weg': 'afgekeurd', 'terug': 'goedgekeurd'}
    for k in LIJSTEN:
        ids = []
        for pid in H.get(k) or []:
            pid = str(pid).strip()
            if not bestaat(pid): onbekend.append(pid); continue
            COR.setdefault('status', {})[pid] = STATUS[k]; ids.append(pid); gedaan += 1
        if ids: regels.append('%s: %s' % (k, ', '.join(ids)))
    for pid, v in (H.get('prijs') or {}).items():
        pid = str(pid).strip(); p = prijs_van(v)
        if not bestaat(pid): onbekend.append(pid); continue
        if p is None: fouten.append('prijs van %s is geen bedrag tussen 0,50 en 20.000: %r' % (pid, v)); continue
        COR.setdefault('prijs', {})[pid] = [p]; COR.setdefault('gezien', {})[pid] = vandaag
        regels.append('prijs %s € %s' % (pid, ('%.2f' % p).replace('.', ','))); gedaan += 1
    for k, maks in (('titel', 85), ('tekst', 600)):
        for pid, v in (H.get(k) or {}).items():
            pid = str(pid).strip(); v = ' '.join(str(v or '').split())
            if not bestaat(pid): onbekend.append(pid); continue
            if not v or len(v) > maks: fouten.append('%s van %s is leeg of langer dan %d tekens' % (k, pid, maks)); continue
            COR.setdefault(k, {})[pid] = v; regels.append('%s %s' % (k, pid)); gedaan += 1
    rap = {'toegepast': gedaan, 'onbekend': onbekend, 'fouten': fouten, 'wat': regels}
    if droog: uit(dict(rap, droog=True))
    if gedaan:
        reden = ' '.join(str(H.get('reden') or '').split())[:200]
        COR['_uitleg'] = (COR.get('_uitleg') or '') + ' | %s (herstel.json%s): %s.' % (
            datetime.date.today().strftime('%d-%m-%Y'), (', ' + reden) if reden else '', '; '.join(regels))
        json.dump(COR, open(COR_PAD, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    # leegmaken: wat niet lukte (onbekend id, fout bedrag) blijft niet hangen, het staat in de melding van de piloot
    json.dump(LEEG, open(H_PAD, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    with open(H_PAD, 'a', encoding='utf-8') as f: f.write('\n')
    uit(rap)


if __name__ == '__main__':
    main()
