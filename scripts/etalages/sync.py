# ETALAGES (3-12-2026): de weekeditie van Nova van Google Drive naar de site.
# Draait op de laptop (Taakplanner 'LeukeKeuze etalage van Nova', elke dag 09:35) in de kloon Documents\LeukeKeuze-Zoekindex.
#   1. haalt main binnen;
#   2. zet in Drive (map 'LeukeKeuze voor Nova\etalage') een verse lijst van alle cadeaus die Nova mag kiezen
#      (cadeaus-voor-de-etalage.csv) en de editie die nu geldt (huidige-editie.json);
#   3. staat er een nieuwe of veranderde volgende-editie.json, dan keurt scripts/etalages/maak.js hem;
#      de uitslag komt in Drive als uitslag.txt. Goed = editie.json in git, de piloot bouwt hem de volgende ochtend.
#      Niet goed = er verandert niets op de site.
# Leest geen sleutels. Opent geen partnerlinks. Proef: python -I scripts\etalages\sync.py --droog
import os, sys, json, subprocess, shutil, hashlib, datetime, csv

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DRIVE = os.environ.get('LK_NOVA_DRIVE', r'G:\Mijn Drive\LeukeKeuze voor Nova\etalage')
DROOG = '--droog' in sys.argv
EDITIE = os.path.join(ROOT, 'scripts', 'etalages', 'editie.json')
NODE = shutil.which('node') or r'C:\Program Files\nodejs\node.exe'


def git(*a):
    r = subprocess.run(['git'] + list(a), cwd=ROOT, capture_output=True, text=True, encoding='utf-8', errors='replace')
    return r.returncode, (r.stdout or '') + (r.stderr or '')


def schrijf(naam, tekst):
    with open(os.path.join(DRIVE, naam), 'w', encoding='utf-8', newline='\r\n') as f: f.write(tekst)


def hashf(p):
    try: return hashlib.md5(open(p, 'rb').read().lstrip(b'\xef\xbb\xbf').strip()).hexdigest()
    except Exception: return ''


def lijst_cadeaus():
    """Alle cadeaus die op de site te koop zijn, als csv voor Nova (id, titel, prijs, winkel, afdeling, sinds, adres)."""
    js = r"""
const fs=require('fs'),w={dispatchEvent(){}};
new Function('window','document','Event',fs.readFileSync(process.argv[1],'utf8'))(w,{createEvent:()=>({initEvent(){}})},function(){});
let nu={};try{nu=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).p||{}}catch(e){}
const r=(w.LK_PRODUCTEN||[]).filter(p=>p.status==='goedgekeurd'&&!(nu[p.id]&&nu[p.id].w)).map(p=>[p.id,p.titel,(nu[p.id]&&nu[p.id].p)||p.prijs,p.shop||'',p.afd||'',p.sinds||'','https://leukekeuze.nl/p/'+p.id+'/']);
process.stdout.write(JSON.stringify(r));"""
    out = subprocess.run([NODE, '-e', js, os.path.join(ROOT, 'assets', 'js', 'producten-site.js'), os.path.join(ROOT, 'assets', 'data', 'prijzen-nu.json')],
                         capture_output=True, text=True, encoding='utf-8')
    rijen = json.loads(out.stdout or '[]')
    pad = os.path.join(DRIVE, 'cadeaus-voor-de-etalage.csv')
    with open(pad, 'w', encoding='utf-8-sig', newline='') as f:
        c = csv.writer(f, delimiter=';')
        c.writerow(['id', 'titel', 'prijs', 'winkel', 'afdeling', 'op de site sinds', 'pagina'])
        for x in rijen: c.writerow([x[0], x[1], str(x[2]).replace('.', ','), x[3], x[4], x[5], x[6]])
    return len(rijen)


def main():
    os.makedirs(DRIVE, exist_ok=True)
    nu = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
    if not DROOG:
        c, t = git('pull', '--rebase', '-q', 'origin', 'main')
        if c: print('git pull mislukt:', t.strip()[-200:])
    n = lijst_cadeaus()
    shutil.copyfile(EDITIE, os.path.join(DRIVE, 'huidige-editie.json'))
    nieuw = os.path.join(DRIVE, 'volgende-editie.json')
    if not os.path.exists(nieuw):
        print('geen volgende-editie.json; %d cadeaus in de lijst' % n); return
    if hashf(nieuw) == hashf(EDITIE):
        print('volgende-editie.json is gelijk aan de editie op de site'); return
    tmp = os.path.join(ROOT, 'scripts', 'etalages', '.nova-kandidaat.json')
    shutil.copyfile(nieuw, tmp)
    uitslag = os.path.join(DRIVE, 'uitslag.txt')
    r = subprocess.run([NODE, os.path.join(ROOT, 'scripts', 'etalages', 'maak.js'), tmp, '--droog', '--uitslag', uitslag],
                       capture_output=True, text=True, encoding='utf-8', errors='replace')
    print(r.stdout.strip())
    if r.returncode != 0:
        os.remove(tmp); print('NIET GOED: niets veranderd'); return
    with open(uitslag, 'a', encoding='utf-8', newline='\r\n') as f:
        f.write(('\nNagekeken op %s. ' % nu) + ('Proef: niets doorgezet.\n' if DROOG else 'Doorgezet; de piloot zet hem morgenochtend op de site.\n'))
    if DROOG:
        os.remove(tmp); return
    shutil.move(tmp, EDITIE)
    git('add', 'scripts/etalages/editie.json')
    c, _ = git('diff', '--cached', '--quiet')
    if c == 0: print('niets veranderd'); return
    git('commit', '-q', '-m', 'Etalage: nieuwe editie van Nova (' + nu + ')')
    for poging in range(3):
        c, t = git('push', '-q', 'origin', 'HEAD:main')
        if c == 0: print('ETALAGE: doorgezet'); return
        git('pull', '--rebase', '-q', 'origin', 'main')
    print('ETALAGE: pushen mislukt:', t.strip()[-200:])


if __name__ == '__main__':
    main()
