# Haalt productfoto's op voor de keuzes uit de Superkeurkamer (29-11-2026). Geen partnerlinks: alleen fotoadressen.
# Gebruik: python haal-markt.py  -> nieuw-winkel\markt2911\foto\NNNN.bron (JPEG, max 900 px) en markt2911-foto.zip
import json, os, io, sys, zipfile, urllib.request, urllib.parse, threading
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
m = r'C:\Users\egelt\Documents\LeukeKeuze-Nieuw-Feeds\nieuw-winkel'
D = os.path.join(m, 'markt2911', 'foto'); os.makedirs(D, exist_ok=True)
F = json.load(open(os.path.join(m, 'markt2911-foto.json'), encoding='utf-8'))
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
fout = {}; lk = threading.Lock(); n = [0]
def een(rij):
    i, u, ref = rij
    uit = os.path.join(D, '%03d.bron' % i)
    if os.path.exists(uit) and os.path.getsize(uit) > 1000: return
    try:
        h = {'User-Agent': UA, 'Accept': 'image/avif,image/webp,image/*,*/*;q=0.8'}
        if ref: h['Referer'] = ref
        else: h['Referer'] = '%s://%s/' % urllib.parse.urlsplit(u)[:2]
        r = urllib.request.urlopen(urllib.request.Request(u, headers=h), timeout=30)
        b = r.read()
        im = Image.open(io.BytesIO(b)); im.load()
        if im.mode in ('RGBA', 'LA', 'P'):
            im = im.convert('RGBA'); bg = Image.new('RGB', im.size, (255, 255, 255)); bg.paste(im, mask=im.split()[3]); im = bg
        else: im = im.convert('RGB')
        if min(im.size) < 150: raise Exception('te klein %dx%d' % im.size)
        im.thumbnail((900, 900))
        im.save(uit, 'JPEG', quality=88)
    except Exception as e:
        with lk: fout[i] = str(e)[:120]
    with lk:
        n[0] += 1
        if n[0] % 200 == 0: print(n[0], 'klaar,', len(fout), 'fout', flush=True)
with ThreadPoolExecutor(10) as ex: list(ex.map(een, F))
json.dump(fout, open(os.path.join(m, 'markt2911', 'foto-fout.json'), 'w'), ensure_ascii=False, indent=0)
z = zipfile.ZipFile(os.path.join(m, 'markt2911-foto.zip'), 'w', zipfile.ZIP_STORED)
for f in os.listdir(D): z.write(os.path.join(D, f), f)
z.close()
print('KLAAR', len(F), 'fout', len(fout), 'zip', os.path.getsize(os.path.join(m, 'markt2911-foto.zip')) // 1000000, 'MB')
