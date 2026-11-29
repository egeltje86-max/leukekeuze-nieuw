import json,re,unicodedata,collections
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.preprocessing import normalize
import scipy.sparse as sp, numpy as np
A='/tmp/claude-0/-home-claude/55c6e278-42a7-58cf-b175-44a2043c53ad/scratchpad/'
def n(s):
    s=unicodedata.normalize('NFKD',s or '').encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+',' ',s).strip()
P=[p for p in json.load(open(A+'markt/stap1.json')) if not p.get('_site')]
S=json.load(open(A+'site3.json'))
G=[p for p in S if p['st']=='goedgekeurd' and not p.get('stil')]
X=[p for p in S if p['st'] in ('afgekeurd',)]
K=json.load(open(A+'koppel.json'))
nt=[n(p['titel']) for p in P]; gt=[n(p['t']) for p in G]; xt=[n(p['t']) for p in X]
vw=TfidfVectorizer(analyzer='word',ngram_range=(1,2),sublinear_tf=True).fit(gt+nt+xt)
vc=TfidfVectorizer(analyzer='char_wb',ngram_range=(3,5),min_df=2,sublinear_tf=True).fit(gt+nt+xt)
def M(x): return normalize(sp.hstack([vw.transform(x),vc.transform(x)*0.7]).tocsr())
B=M(nt); SG=(B@M(gt).T).toarray(); SX=(B@M(xt).T).toarray()
# ook binnen de lijst zelf: bijna dezelfde
SS=(B@B.T).toarray()
plek=np.array([p['plek'] for p in G])
out=[]; tel=collections.Counter()
for j,p in enumerate(P):
    o=np.argsort(-SG[j]); best=o[0]; s0=float(SG[j,best])
    xo=int(np.argmax(SX[j])) if len(X) else None; sx=float(SX[j,xo]) if xo is not None else 0
    v=collections.Counter()
    for i in o[:5]: v[plek[i]]+=float(SG[j,i])
    cat=p['cats'][0] if p['cats'] else ''
    pr=K.get(cat,{}).get('vak') or []; soortvak=None
    if pr and K[cat]['n'] and pr[0][1]/K[cat]['n']>=0.6: soortvak=pr[0][0]; v[soortvak]+=0.8
    vak,sc=v.most_common(1)[0]; z=sc/sum(v.values())
    r={'i':j,'key':p['key'],'cats':p['cats'],'t':p['titel'],'prijs':float(p['prijs']),'w':p['winkel'],'not':(p.get('notitie') or '')[:5],
       'vak':vak,'zeker':round(z,2),'soortvak':soortvak,'buur':G[best]['t'][:70],'buurId':G[best]['id'],'buurPrijs':G[best]['prijs'],'buurShop':G[best]['shop'],'sim':round(s0,2),
       'weg':(X[xo]['id'],X[xo]['t'][:60],round(sx,2)) if sx>=0.80 else None}
    if r['weg']: tel['lijkt op weggegooid']+=1
    elif s0>=0.82: r['dub']=G[best]['id']; tel['dubbel op titel']+=1
    out.append(r)
# binnen de lijst
dubin=0
for j in range(len(P)):
    for k in range(j):
        if SS[j,k]>=0.9 and not out[k].get('dubIn') and not out[j].get('dubIn'):
            out[j]['dubIn']=out[k]['key']; dubin+=1; break
print(len(out),tel,'dubbel binnen de lijst',dubin)
json.dump(out,open(A+'markt/stap2.json','w'),ensure_ascii=False)
