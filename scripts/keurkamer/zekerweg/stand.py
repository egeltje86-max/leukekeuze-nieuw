import json,collections,re
B=json.load(open('basis.json')); G=json.load(open('alle-bezoek.json'))
cz=json.load(open('/home/claude/leukekeuze-nieuw/scripts/cadeauziel/openingen.json'))
cz6=set()
for v in cz['p'].values(): cz6.update(v[:6])
for w in cz['s'].values():
    for v in (w.values() if isinstance(w,dict) else [w]): cz6.update(v[:4])
STERK={'google','verkocht','reel','code','korting','stil','keurkamer','erbij','gezocht','toppers','favoriet','nk'}
def bescherm(x):
    r=[b for b in x['b'] if b in STERK]
    if x['id'] in G['bezoek']: r.append('bezoek%d'%G['bezoek'][x['id']])
    if x['id'] in G['klik']: r.append('klik%d'%G['klik'][x['id']])
    for b in x['b']:
        m=re.match(r'top(\d+)$',b)
        if m and int(m.group(1))<12: r.append(b)
    if x['id'] in cz6: r.append('cz6')
    if x['h'] in ('kieslijst',): r.append('kieslijst')
    if x['w']=='Doenkado' or x['a']=='belevenissen': r.append('beleven')
    return r
IB=json.load(open('idblok.json'))
MARIUS=re.compile(r'keuze Marius|keuze van Marius|Partnerronde|ERBIJ-lijst|Superkeurkamer|aangeklikt door Marius|Goedkope toppers|Atelier Rebul|iScooter|TopRC|Amaryllis')
for x in B:
    x['bes']=bescherm(x)
    bl=IB.get(x['id'],'')
    x['blok']=bl
    if MARIUS.search(bl): x['bes'].append('mariusblok')
json.dump(B,open('basis2.json','w'))
vrij=[x for x in B if not x['bes']]
print('totaal',len(B),'beschermd',len(B)-len(vrij),'vrij',len(vrij))
c=collections.Counter(x['a'] for x in vrij); t=collections.Counter(x['a'] for x in B)
for a,n in t.most_common(): print(f'{a:22} {n:5} vrij {c[a]:5}')
