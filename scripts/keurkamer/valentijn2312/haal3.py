import json,os,re,time,urllib.request,concurrent.futures as cf,zipfile,datetime
from urllib.parse import urlsplit
U=os.path.expanduser(r"~\Documents\GiftSonar-kandidaten\gs3");H={"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0 Safari/537.36"}
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=40).read()
def een(r):
    o=dict(i=r["i"]);p=os.path.join(U,"%d.img"%r["i"])
    try:
        if not os.path.exists(p):
            u=r["img"];u=u+("&" if "?" in u else "?")+"width=700" if "shopify" in u else u
            open(p,"wb").write(get(u))
        o["foto"]=os.path.getsize(p)
    except Exception as e:o["foto"]="FOUT "+str(e)[:40]
    s=urlsplit(r["u"]);h=re.search(r"/products/([^/?]+)",s.path)
    for poging in range(2):
        try:
            j=json.loads(get("%s://%s/products/%s.js?country=US&currency=USD"%(s.scheme,s.netloc,h[1])))
            v=[x for x in j["variants"] if str(x["id"])==r["id"]];v=(v or j["variants"])[0]
            o.update(prijs=v["price"]/100,av=v["available"],nv=len(j["variants"]),tijd=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"));break
        except Exception as e:o["fout"]=str(e)[:50];time.sleep(2)
    return o
R=json.load(open(os.path.join(U,"rows.json"),encoding="utf-8"))
with cf.ThreadPoolExecutor(3) as p:Z=list(p.map(een,R))
json.dump(Z,open(os.path.join(U,"uit.json"),"w"))
with zipfile.ZipFile(os.path.join(U,"alles.zip"),"w") as z:
    for f in os.listdir(U):
        if f.endswith(".img") or f=="uit.json":z.write(os.path.join(U,f),f)
print("klaar",len(Z),sum("prijs" in o for o in Z),sum(isinstance(o["foto"],int) for o in Z))
