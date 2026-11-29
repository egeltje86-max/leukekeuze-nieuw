import json, urllib.request, os, io
from PIL import Image
m = r'C:\Users\egelt\Documents\LeukeKeuze-Nieuw-Feeds\nieuw-winkel'
U = json.load(open(os.path.join(m, 'knufp.json')))
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36'}
uit = {}
os.makedirs(os.path.join(m, 'knufp'), exist_ok=True)
for i, u in U.items():
    try:
        j = json.load(urllib.request.urlopen(urllib.request.Request(u.split('?')[0] + '.js', headers=UA), timeout=30))
        f = j.get('featured_image') or (j.get('images') or [''])[0]
        if f.startswith('//'): f = 'https:' + f
        b = urllib.request.urlopen(urllib.request.Request(f, headers=UA), timeout=30).read()
        im = Image.open(io.BytesIO(b)).convert('RGB'); im.thumbnail((900, 900)); im.save(os.path.join(m, 'knufp', '%s.bron' % i), 'JPEG', quality=88)
        uit[i] = {'titel': j.get('title'), 'prijs': j.get('price', 0) / 100, 'beschikbaar': j.get('available'), 'foto': f}
    except Exception as e: uit[i] = {'fout': str(e)[:100]}
json.dump(uit, open(os.path.join(m, 'knufp-uit.json'), 'w'), ensure_ascii=False, indent=1)
print(json.dumps(uit, ensure_ascii=False)[:3000])
