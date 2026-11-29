import json, sys
K=json.load(open(sys.argv[1]+'.kand.json'))
n=int(sys.argv[2])
for c in sys.argv[3:]:
    print('##',c, len(K.get(c,[])))
    for i,p in enumerate(K.get(c,[])[:n]):
        print('%2d %6.2f %-10s %s'%(i,p['p'],(p['w'] or '')[:10],p['t'][:66]))
