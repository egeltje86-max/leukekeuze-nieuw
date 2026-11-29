# python3 zetstuk.py <n>: zet stuk n van stukken-advies.json op afgekeurd (advies van Claude, Marius: 'ik ga op jouw advies aan', 29-11-2026)
import json,sys,os
S=os.path.dirname(os.path.abspath(__file__)); n=int(sys.argv[1])
st=json.load(open(S+'/stukken-advies.json'))[n-1]
p='/home/claude/leukekeuze-nieuw/scripts/boom/correcties.json'
c=json.load(open(p))
for i in st: c['status'][i]='afgekeurd'
c['_uitleg']+=f' | 29-11-2026: grote WEG-lijsten met advies van Claude (keuze/weg-advies-1 t/m 12), stuk {n} van 5: {len(st)} oude cadeaus op afgekeurd (Marius: "ik ga op jouw advies aan"; lijst in scripts/keurkamer/zekerweg/groot-advies-2911.json).'
json.dump(c,open(p,'w'),indent=1,ensure_ascii=False)
print('stuk',n,len(st))
