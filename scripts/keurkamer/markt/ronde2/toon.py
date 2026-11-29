import json, sys
K=json.load(open(sys.argv[1]+'.kand.json')); u=json.load(open(sys.argv[1]))
n=int(sys.argv[2]) if len(sys.argv)>2 else 14
pk={}
for x in u: pk.setdefault(x['cat'],[]).append(x['key'])
for c,L in K.items():
    print('##',c,len(L))
    for i,p in enumerate(L[:n]):
        m='*' if p['key'] in pk.get(c,[]) else ' '
        print('%s%2d %6.2f %-9s %s'%(m,i,p['p'],(p['w'] or '')[:9],p['t'][:60]))
