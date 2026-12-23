# Valentijn-kandidaten: foto en voorraad ophalen (Claude, 23-12-2026)
import re,os,json,zipfile,urllib.request,concurrent.futures as cf
U=r"C:\Users\egelt\Documents\GiftSonar-kandidaten\valentijn-lk2"
os.makedirs(U,exist_ok=True)
H={"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0 Safari/537.36","Accept-Language":"nl-NL,nl"}
def haal(u):
    u=urllib.request.quote(u,safe=":/?&=%#,;+@!()'")
    with urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=30) as r:return r.status,r.read(),r.geturl()
def een(r):
    n,f,d=r;o={"n":n,"d":d}
    try:
        b=haal(f)[1];open(os.path.join(U,n+".img"),"wb").write(b);o["foto"]=len(b)
    except Exception as e:o["foto"]=str(e)[:60]
    try:
        s,b,e=haal(d);t=b.decode("utf-8","ignore");o["st"]=s;o["eind"]=e[:120]
        o["av"]=sorted(set(re.findall(r"(InStock|OutOfStock|PreOrder|BackOrder|SoldOut|Discontinued|LimitedAvailability)",t)))
        o["pr"]=sorted(set(re.findall(r'"price"\s*:\s*"?([0-9]+[.,]?[0-9]*)',t)))[:5]
        o["ti"]=(re.findall(r"<title[^>]*>([^<]{0,90})",t) or [""])[0].strip()
        o["uit"]=len(re.findall(r"uitverkocht|niet op voorraad",t,re.I))
    except Exception as x:o["st"]=str(x)[:70]
    return o
R=json.loads(open(os.path.join(U,"rows.json"),encoding="utf-8").read())
with cf.ThreadPoolExecutor(4) as p:uit=list(p.map(een,R))
json.dump(uit,open(os.path.join(U,"uit.json"),"w",encoding="utf-8"),ensure_ascii=False)
with zipfile.ZipFile(os.path.join(U,"alles.zip"),"w") as z:
    for a in os.listdir(U):
        if a.endswith((".img","uit.json")):z.write(os.path.join(U,a),a)
print("klaar",len(uit),sum(isinstance(o["foto"],int) for o in uit),sum(o["st"]==200 for o in uit))
