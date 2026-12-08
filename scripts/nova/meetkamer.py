# Meetkamer-berekeningen (Goudmijn V2.1): trechter en datakwaliteit uit bezoekers-gc.json
# + verdiensten uit nova-overzicht.json. Alleen lezen; schrijft meetkamer.json naast dit bestand.
import json, os, collections
MAP = os.path.dirname(os.path.abspath(__file__))
def lees(naam):
    try:
        with open(os.path.join(MAP, naam), encoding='utf-8') as f: return json.load(f)
    except Exception: return {}
gc, ov = lees('bezoekers-gc.json'), lees('nova-overzicht.json')
paginas = {x['pagina']: x['bezoeken'] for x in gc.get('populairste_paginas', [])}
kliks = gc.get('kliks_naar_winkel_totaal') or 0
bezoeken = sum(paginas.values())
uit = {
 'datakwaliteit': gc.get('datakwaliteit', 'onbekend'),
 'bezoeken_top_paginas': bezoeken,
 'winkelkliks': kliks,
 'klikratio_pct': round(100 * kliks / bezoeken, 2) if bezoeken else None,
 'binnenkomst_per_bron': gc.get('binnenkomst_per_bron', {}),
 'kliks_per_winkel': gc.get('kliks_per_winkel', []),
 'trechter': [
   {'stap': 'lootjes bekeken', 'aantal': paginas.get('/lootjes-trekken/', 0)},
   {'stap': 'homepage', 'aantal': paginas.get('/', 0)},
   {'stap': 'winkelklik', 'aantal': kliks}],
 'uitleg': 'Klikratio = winkelkliks / bezoeken aan toppagina\'s; geen conversie. Verkoop alleen uit affiliate-netwerken, zelfde periode vergelijken.'}
with open(os.path.join(MAP, 'meetkamer.json'), 'w', encoding='utf-8') as f:
    json.dump(uit, f, ensure_ascii=False, indent=1)
print('meetkamer: bezoeken', bezoeken, 'kliks', kliks, 'ratio', uit['klikratio_pct'])
