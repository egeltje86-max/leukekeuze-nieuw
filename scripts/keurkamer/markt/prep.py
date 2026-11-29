import json,re,unicodedata,collections,urllib.parse,ast
A='/tmp/claude-0/-home-claude/55c6e278-42a7-58cf-b175-44a2043c53ad/scratchpad/'
def n(s):
    s=unicodedata.normalize('NFKD',s or '').encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+',' ',s).strip()
L=json.load(open('/mnt/user-data/uploads/LeukeKeuze-Nieuw-Feeds/keurkamer/skk2811/lijst-nu.json'))['producten']
S=json.load(open(A+'site3.json')); SI={p['id']:p for p in S}
U=json.load(open(A+'pjs-url.json'))
def doel(u):
    """gewoon winkeladres uit een (partner)link"""
    if not u: return ''
    q=urllib.parse.parse_qs(urllib.parse.urlsplit(u).query)
    for k in ('r','u','ued','murl','url'):
        d=(q.get(k) or [''])[0]
        if d.startswith('http'): return d
    return u
def uk(u):
    u=urllib.parse.unquote(doel(u) or '').split('?')[0].split('#')[0].rstrip('/').lower()
    u=re.sub(r'^https?://(www\.)?','',u)
    return u
url2id={}
for pid,w,l in U:
    for x in (w,l):
        k=uk(x)
        if k and k.count('/')>=1 and len(k)>12: url2id.setdefault(k,pid)
WEG=re.compile(r'aliexpress|yesgifts|la ?redoute|kado-?versturen|animals ?giftshop|cartoon ?megastore|surprises-?winkel|handpoppen|speelgoedpostorder|bandanawinkel|bigsizeshirts|spaarpotten-?winkel|fashionstore|timeshop24|kopp verlag|piercings',re.I)
def bolid(u):
    m=re.search(r'/(\d{13,16})/?$',urllib.parse.unquote(doel(u)).split('?')[0].rstrip('/')+'/')
    return m.group(1) if m else None
uit=[]; tel=collections.Counter(); per_key={}
for p in L:
    cats=p.get('categorieen')
    if isinstance(cats,str): cats=ast.literal_eval(cats)
    p['cats']=cats or []
    if p['key'] in per_key:  # zelfde product in twee soorten
        per_key[p['key']]['cats']+= [c for c in p['cats'] if c not in per_key[p['key']]['cats']]; tel['zelfde key']+=1; continue
    per_key[p['key']]=p
for p in per_key.values():
    w=p.get('winkel') or ''
    if WEG.search(w+' '+(p.get('link') or '')): tel['verboden winkel']+=1; p['_uit']='verboden winkel'; continue
    if 'm040603' in p['cats']: tel['elektrische deken']+=1; p['_uit']='elektrische deken (weggeklikt door Marius)'; continue
    try: pr=float(p['prijs'])
    except: pr=0
    if pr<=0 or not p.get('foto'): tel['geen prijs/foto']+=1; p['_uit']='geen prijs of foto'; continue
    sid=None
    if p['partner']=='bol':
        b=bolid(p.get('winkelurl') or p.get('link'))
        if b and 'bol-'+b in SI: sid='bol-'+b
        p['_bolid']=b
    if not sid:
        k=uk(p.get('winkelurl') or p.get('link'))
        if k in url2id: sid=url2id[k]
    if sid:
        sp=SI.get(sid); st=sp['st'] if sp else '?'
        if sp and sp.get('sam'): sid=sp['sam']; sp=SI.get(sid); st=sp['st'] if sp else '?'
        p['_site']=sid; p['_sitest']=st
        tel['al op site ('+str(st)+')']+=1
    uit.append(p)
print(tel)
json.dump(uit,open(A+'markt/stap1.json','w'),ensure_ascii=False)
print('over',len(uit),'waarvan al op site',sum(1 for p in uit if p.get('_site')))
