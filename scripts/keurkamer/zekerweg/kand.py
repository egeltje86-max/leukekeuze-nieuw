import json,collections,sys,re
b=json.load(open('basis2.json'))
keep=json.load(open('keep.json')); weg=json.load(open('weg.json'))
gez=json.load(open('gezien.json'))
vrij=[p for p in b if not p.get('bes')]
def match(s,p):
    if '|' in s:
        sh,t=s.split('|',1); return p['w'].startswith(sh) and p['t']==t
    return s in p['t']
FAN=re.compile(r'pok[eé]mon|pikachu|hello kitty|kuromi|cinnamoroll|my melody|sanrio|kpop|k-pop|demon hunters|huntrix|derpy|one piece|luffy|naruto|dragon ball|demon slayer|jujutsu|ghibli|totoro|frieren|chainsaw man|attack on titan|my hero academia',re.I)
HYPE=re.compile(r'^LEGO|\bLEGO\b|DUPLO|Furby|Bitzee|Little Live Pets|Hatchimals|Squishmallow|Jellycat|Steiff|Tamagotchi|Minecraft|Bluey|Super Mario|Mario Kart|Stitch knuffel XXL|Stitch Chatty|Beanie Bouncers Stitch',re.I)
NK=collections.Counter((p['a'],p['v']) for p in b if 'nk' in p['b'] or 'keurkamer' in p['b'])
GEENCAD={'games-playstation','slimme-speakers','e-readers','actioncam-s','powerbanks-opladers','telefoonaccessoires'}
EXTRA=re.compile(r'WHOOP 5.0|Polar H10|Polar H9|Muse wekkerradio')
cand=[];gebruikt=collections.Counter();beschermd=collections.Counter()
for p in vrij:
    a=p['a']
    if a in keep and FAN.search(p['t']): beschermd['fan']+=1; continue
    if a=='speelgoed' and HYPE.search(p['t']): beschermd['hype']+=1; continue
    if a in keep and NK[(a,p['v'])]<3 and p['v'] not in GEENCAD and not EXTRA.search(p['t']): beschermd['weinig-nieuw']+=1; continue
    if a in keep:
        hit=[s for s in keep[a] if match(s,p)]
        for s in hit: gebruikt[(a,s)]+=1
        if not hit: cand.append(p)
    elif a in weg:
        hit=[s for s in weg[a] if match(s,p)]
        for s in hit: gebruikt[(a,s)]+=1
        if hit: cand.append(p)
# unused strings
for a,l in list(keep.items())+list(weg.items()):
    for s in l:
        if gebruikt[(a,s)]==0: print('NIET GEVONDEN',a,s)
        elif gebruikt[(a,s)]>1 and a in weg: print('MEER DAN 1',a,s,gebruikt[(a,s)])
# vakje counts
tot=collections.Counter((p['a'],p['g'],p['v']) for p in b)
af=collections.Counter((p['a'],p['g'],p['v']) for p in cand)
print('kandidaten',len(cand),dict(beschermd))
for k,n in sorted(af.items()):
    rest=tot[k]-n
    if rest<8: print('DUN',k,'van',tot[k],'blijft',rest)
json.dump([p['id'] for p in cand],open('kand-ids.json','w'))
print(collections.Counter(p['a'] for p in cand))
