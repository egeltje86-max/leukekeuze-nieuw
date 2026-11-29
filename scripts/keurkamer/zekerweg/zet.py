# python3 zet.py <stuk 1-4>: zet dat stuk op afgekeurd in correcties.json
import json,sys
n=int(sys.argv[1]); S='/tmp/claude-0/-home-claude/55c6e278-42a7-58cf-b175-44a2043c53ad/scratchpad/weg29/'
st=json.load(open(S+'stukken.json'))[n-1]
p='/home/claude/leukekeuze-nieuw/scripts/boom/correcties.json'
c=json.load(open(p))
for i in st: c['status'][i]='afgekeurd'
c['_uitleg']+=f' | 29-11-2026: zeker-weg-lijsten, stuk {n} van 4: {len(st)} producten op afgekeurd, door Marius aangetikt (keuze/weg-zeker-1 t/m 4; lijst met redenen in scripts/keurkamer/zekerweg/zeker-weg-2911.json).'
json.dump(c,open(p,'w'),indent=1,ensure_ascii=False)
print('stuk',n,len(st))
