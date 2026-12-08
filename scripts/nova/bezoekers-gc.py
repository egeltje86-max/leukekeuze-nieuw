# LeukeKeuze: bezoekers uit GoatCounter voor Nova (Claude, 2-12-2026, GO Marius)
# Schrijft bezoekers-gc.json in deze map: totalen per dag (90 dagen), populairste pagina's, verwijzers, landen, apparaten,
# browsers en de meest aangeklikte producten (klik/<winkel>/<id>), alle over de laatste 30 dagen.
# Leest zelf de GoatCounter-sleutel (goatcounter-token.txt); die wordt nooit getoond of weggeschreven. Alleen lezen.
# Draaien: python -I bezoekers-gc.py   (nova-overzicht.py roept dit elke dag aan)
import json, io, os, sys, time, datetime, urllib.request, urllib.error, collections

MAP = os.path.dirname(os.path.abspath(__file__))
tok = io.open(os.path.join(MAP, 'goatcounter-token.txt'), encoding='utf-8-sig').read().strip()
API = 'https://leukekeuze.goatcounter.com/api/v0/'

def vraag(pad):
    for poging in range(6):
        try:
            req = urllib.request.Request(API + pad, headers={'Authorization': 'Bearer ' + tok})
            return json.load(urllib.request.urlopen(req, timeout=90))
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(5); continue
            return {'fout': e.code}
        except Exception:
            time.sleep(3)
    return {'fout': 'geen antwoord'}

vandaag = datetime.date.today()
def periode(dagen):
    return (vandaag - datetime.timedelta(days=dagen - 1)).isoformat() + 'T00:00:00Z', vandaag.isoformat() + 'T23:59:59Z'
uit = {'gemaakt': datetime.datetime.now().strftime('%Y-%m-%d %H:%M'), 'bron': 'GoatCounter (leukekeuze.goatcounter.com)', 'fouten': [],
       'uitleg': 'Bezoekers = unieke bezoeken zoals GoatCounter ze telt. Pagina-weergaven van robots telt GoatCounter niet. Getallen van vandaag zijn nog niet compleet.'}

S90, E = periode(90)
# Goudmijn V2 (8-12-2026): stats/total gaf 404 met datums als 2026-12-08T23:59:59Z.
# GoatCounter wil hele uren/dagen; gebruik kale datums en end = morgen (exclusief).
# Werkt dat ook niet, dan leiden we per dag af uit stats/hits en zeggen we dat erbij,
# in plaats van stilletjes 0 bezoekers te melden.
morgen = (vandaag + datetime.timedelta(days=1)).isoformat()
t = vraag('stats/total?start=%s&end=%s' % (S90[:10], morgen))
uit['totaal_bron'] = 'stats/total'
if 'fout' in t or not t.get('stats'):
    uit['fouten'].append('totaal: %s (afgeleid uit paden)' % t.get('fout', 'leeg'))
    uit['totaal_bron'] = 'afgeleid uit stats/hits (alleen pagina-paden, geen gebeurtenissen)'
    t = {'stats': []}
uit['totaal_90'] = t.get('total')
uit['totaal_gebeurtenissen_90'] = t.get('total_events')
uit['per_dag_90'] = [{'dag': x.get('day'), 'bezoekers': x.get('daily')} for x in (t.get('stats') or [])]

S30, _ = periode(30)
uit['periode_30'] = {'van': S30[:10], 'tot': E[:10]}
for naam, pad in (('verwijzers', 'toprefs'), ('landen', 'locations'), ('apparaten_schermgrootte', 'sizes'), ('systemen', 'systems'), ('browsers', 'browsers')):
    r = vraag('stats/%s?start=%s&end=%s&limit=50' % (pad, S30, E))
    if 'fout' in r: uit['fouten'].append('%s: %s' % (naam, r['fout'])); uit[naam] = None; continue
    rijen = [{'naam': x.get('name') or '(onbekend)', 'aantal': int(x.get('count') or 0)} for x in (r.get('stats') or [])]
    if naam == 'verwijzers':
        # Goudmijn V2: dezelfde verwijzer stond gesplitst (chatgpt.com 1094 + 21, facebook 44 + 15).
        samen = collections.Counter()
        for x in rijen:
            n = x['naam'].lower().replace('www.', '').replace('l.facebook.com', 'facebook.com').replace('m.facebook.com', 'facebook.com').replace('lm.facebook.com', 'facebook.com')
            samen[n] += x['aantal']
        rijen = [{'naam': n, 'aantal': a} for n, a in samen.most_common()]
    uit[naam] = rijen
    time.sleep(0.4)

# alle paden van de laatste 30 dagen, gesorteerd op aantal: pagina's, kliks naar winkels en andere gebeurtenissen
weg, paden = [], []
paden_compleet = False
for ronde in range(60):
    r = vraag('stats/hits?start=%s&end=%s&limit=100' % (S30, E) + ('&exclude_paths=' + ','.join(str(i) for i in weg) if weg else ''))
    if 'fout' in r: uit['fouten'].append('paden: %s' % r['fout']); break
    for h in r.get('hits') or []:
        weg.append(h.get('path_id')); paden.append((h.get('path') or '', int(h.get('count') or 0), h.get('event')))
    if not r.get('more') or not r.get('hits'):
        paden_compleet = not r.get('more')
        break
    time.sleep(0.4)
pag = sorted([p for p in paden if p[0].startswith('/') and not p[2]], key=lambda p: -p[1])
uit['paginaweergaven_30'] = sum(n for p, n, e in pag) if paden_compleet else None
uit['paden_compleet_30'] = paden_compleet
uit['populairste_paginas'] = [{'pagina': p, 'bezoeken': n, 'adres': 'https://leukekeuze.nl' + p} for p, n, e in pag[:60]]
kl = sorted([p for p in paden if p[0].startswith('klik/')], key=lambda p: -p[1])
uit['kliks_naar_winkel_totaal'] = sum(n for p, n, e in kl)
perwinkel = collections.Counter()
for p, n, e in kl:
    d = p.split('/')
    if len(d) >= 2: perwinkel[d[1]] += n
uit['kliks_per_winkel'] = [{'winkel': w, 'kliks': n} for w, n in perwinkel.most_common(40)]
uit['meest_aangeklikte_producten'] = [{'winkel': p.split('/')[1] if p.count('/') >= 2 else '', 'product_id': p.split('/')[2] if p.count('/') >= 2 else '', 'kliks': n,
                                       'pagina': 'https://leukekeuze.nl/p/%s/' % (p.split('/')[2] if p.count('/') >= 2 else '')} for p, n, e in kl[:60]]
uit['andere_gebeurtenissen'] = [{'naam': p, 'aantal': n} for p, n, e in sorted([p for p in paden if not p[0].startswith('/') and not p[0].startswith('klik/')], key=lambda p: -p[1])[:60]]
uit['aantal_paden_gelezen'] = len(paden)

# Datakwaliteit (Goudmijn V2): controleerbaar in plaats van stil fout.
if not uit['per_dag_90']:
    uit['per_dag_90'] = []
    uit['datakwaliteit'] = 'LET OP: dagtotalen ontbreken; gebruik populairste_paginas en kliks, geen bezoekerstotaal.'
else:
    uit['datakwaliteit'] = 'Dagtotalen uit ' + uit['totaal_bron'] + '; verwijzers genormaliseerd; gebeurtenissen tellen niet mee als bezoekers.'
binnen = {p: n for p, n, e in paden if p.startswith('binnen/')}
uit['binnenkomst_per_bron'] = binnen
uit['uitleg_binnenkomst'] = 'binnen/<bron> telt 1x per bezoek (sessionStorage). Som over pagina-titels kan hoger zijn; gebruik dit totaal, niet de som per pagina.'
with open(os.path.join(MAP, 'bezoekers-gc.json'), 'w', encoding='utf-8') as f:
    json.dump(uit, f, ensure_ascii=False, indent=1)
print('bezoekers-gc: %d dagen, %d paden, %d kliks naar winkels, fouten %d' % (len(uit['per_dag_90']), len(paden), uit['kliks_naar_winkel_totaal'], len(uit['fouten'])))
sys.exit(1 if len(uit['fouten']) > 3 else 0)
