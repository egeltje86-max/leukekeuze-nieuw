# Meetkamer V2.2: vergelijk uitsluitend gebeurtenissen en paginaweergaven over dezelfde periode.
import json
from pathlib import Path
MAP = Path(__file__).resolve().parent
def lees(naam):
    try:
        return json.loads((MAP / naam).read_text(encoding='utf-8-sig'))
    except (OSError, ValueError):
        return {}
def bereken(gc):
    paginaweergaven = gc.get('paginaweergaven_30')
    kliks = gc.get('kliks_naar_winkel_totaal')
    geldig = gc.get('paden_compleet_30') is True and isinstance(paginaweergaven, (int, float)) and paginaweergaven > 0 and isinstance(kliks, (int, float)) and kliks >= 0
    return {
        'datakwaliteit': gc.get('datakwaliteit', 'onbekend'),
        'periode': gc.get('periode_30'),
        'paginaweergaven_30': paginaweergaven,
        'winkelkliks': kliks if gc.get('paden_compleet_30') is True else None,
        'winkelkliks_per_100_paginaweergaven': round(100 * kliks / paginaweergaven, 2) if geldig else None,
        'binnenkomst_per_bron': gc.get('binnenkomst_per_bron', {}),
        'kliks_per_winkel': gc.get('kliks_per_winkel', []),
        'uitleg': 'Geen conversie of gebruikersfunnel. Alleen een verhouding van alle winkelklik-events en alle paginaweergaven uit dezelfde complete 30-dagen-padenlijst. Ontbrekend of onvolledig = onbekend.'
    }
if __name__ == '__main__':
    uit = bereken(lees('bezoekers-gc.json'))
    (MAP / 'meetkamer.json').write_text(json.dumps(uit, ensure_ascii=False, indent=2), encoding='utf-8')
    print('Meetkamer: ', uit['winkelkliks_per_100_paginaweergaven'])
