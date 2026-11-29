# python3 maak.py <kand.json> <naam> <titel-soort> <ronde> <start> <aantal> <uitleg>
import json,sys,base64,os
kf,naam,soort,ronde,start,n,uitleg=sys.argv[1:8]; start=int(start); n=int(n)
R='/home/claude/leukekeuze-nieuw/'
d=json.load(open(kf))
d=d[start:start+n]
for x in d:
    f=R+x['beeld']+'-klein.webp'
    if not os.path.exists(f): f=R+x['beeld']+'.webp'
    x['f']='data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode() if os.path.exists(f) else ''
items=[{k:x[k] for k in ('k','t','p','w','r','f','g')} for x in d]
doc=f'keuze/weg-{naam}-{ronde}'
html='''<title>WEG-lijst '''+soort+''' '''+ronde+'''</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Manrope:wght@500;700;800&display=swap">
<style>
:root{--bg:#f6f1e8;--kaart:#fff;--ink:#16192b;--zacht:#5d5a68;--lijn:#e4d8c3;--goud:#b8862e;--rood:#c0392b;--navy:#1f2b48}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#11131c;--kaart:#1b1e2b;--ink:#f1ece2;--zacht:#b3adbd;--lijn:#30344a;--goud:#e0b45c;--rood:#e5584a;--navy:#0a0e1b;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#11131c;--kaart:#1b1e2b;--ink:#f1ece2;--zacht:#b3adbd;--lijn:#30344a;--goud:#e0b45c;--rood:#e5584a;--navy:#0a0e1b;color-scheme:dark}
body{background:var(--bg);color:var(--ink);font-family:Manrope,system-ui,sans-serif;font-size:15px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));padding-block:18px 130px}
header,#raster{max-width:1100px;margin-inline:auto}
.soort{display:inline-block;background:#c0392b;color:#fff;font-weight:900;font-size:22px;letter-spacing:.04em;padding:8px 18px;border-radius:12px;margin-bottom:10px}
h1{font:700 clamp(26px,5vw,36px)/1.1 "Playfair Display",Georgia,serif;margin:0 0 8px}
header p{margin:0 0 8px;color:var(--zacht);line-height:1.5;max-width:70ch}
#raster{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px;margin-top:14px}
.tegel{all:unset;box-sizing:border-box;cursor:pointer;background:var(--kaart);border:2px solid var(--lijn);border-radius:14px;padding:8px;display:flex;flex-direction:column;gap:4px;position:relative;min-width:0}
.tegel:focus-visible{outline:3px solid #137ca8;outline-offset:2px}
.foto{aspect-ratio:1;background:#fff;border-radius:8px;overflow:hidden;display:grid;place-items:center}.foto img{width:100%;height:100%;object-fit:contain}
.naam{font-weight:700;font-size:13px;line-height:1.3}.prijs{font-weight:800}.winkel{font-size:12px;color:var(--zacht)}
.zonde{position:absolute;top:6px;left:6px;z-index:3;background:var(--goud);color:#fff;font-weight:800;font-size:12px;padding:3px 8px;border-radius:999px}
.waarom{font-size:12px;color:var(--zacht);line-height:1.35}
.kop{grid-column:1/-1;font:800 15px Manrope,sans-serif;margin:14px 0 0;padding-bottom:4px;border-bottom:2px solid var(--lijn)}.kop span{font-weight:500;color:var(--zacht);font-size:13px}
.vink{position:absolute;top:6px;right:6px;z-index:3;width:30px;height:30px;border-radius:50%;border:2px solid var(--lijn);background:var(--kaart);display:grid;place-items:center;font-weight:900;color:transparent}
.tegel[aria-pressed="true"]{border-color:var(--rood);box-shadow:0 0 0 3px color-mix(in srgb,var(--rood) 28%,transparent)}
.tegel[aria-pressed="true"] .vink{background:var(--rood);border-color:var(--rood);color:#fff}
.tegel[aria-pressed="true"] .foto{opacity:.55}
.balk{position:fixed;z-index:20;left:0;right:0;bottom:0;background:var(--navy);color:#fff;padding-block:12px calc(12px + env(safe-area-inset-bottom,0px));padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));display:flex;justify-content:center;gap:12px;align-items:center;flex-wrap:wrap}
.balk b{font-size:17px;color:#ffb3a8}.balk span{font-size:14px;color:#d7d3cb}
.ak{font:800 14px Manrope,sans-serif;min-height:44px;padding:0 16px;border-radius:999px;border:0;background:#c0392b;color:#fff;cursor:pointer}.ak.uit{background:transparent;border:1.5px solid #d7d3cb}
</style>
<header><div class="soort">WEG-LIJST · '''+soort.upper()+''' · '''+ronde+'''</div>
<h1>Tik aan wat <u>weg</u> mag</h1>
<p>'''+uitleg+'''</p>
<p>Bij elk product staat waarom het weg kan. Bij elk vakje staat hoeveel cadeaus er daarna nog blijven. Wil je alles weg, tik dan onderaan op <b>Alles weg</b>. Zeg "klaar" als je klaar bent.</p>
</header>
<div id="raster"></div>
<div class="balk"><button type="button" id="allesaan" class="ak">Alles weg</button><button type="button" id="allesuit" class="ak uit">Alles uitvinken</button><b id="teller">0 weg</b><span id="status">Laden…</span></div>
<script>
const ITEMS='''+json.dumps(items,ensure_ascii=False)+''';
let gekozen=new Set(),ref=null,timer=null,rij=Promise.resolve();
const raster=document.getElementById('raster'),teller=document.getElementById('teller'),status=document.getElementById('status');
const euro=p=>'€ '+p.toFixed(2).replace('.',',');
function el(t,c,x){const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function teken(){raster.textContent='';let g='';for(const it of ITEMS){if(it.g[0]!==g){g=it.g[0];const h=el('h2','kop',it.g[0]+' ');h.append(el('span','',it.g[1]?'· daarna blijven er nog '+it.g[1]:'· dit vakje staat al niet meer in het menu'));raster.append(h)}const b=el('button','tegel');b.type='button';b.dataset.k=it.k;b.setAttribute('aria-pressed',gekozen.has(it.k)?'true':'false');
 const f=el('div','foto');if(it.f){const i=document.createElement('img');i.src=it.f;i.alt='';i.loading='lazy';f.append(i)}b.append(f);
b.append(el('span','vink','✕'));b.append(el('div','naam',it.t));
 const r=el('div');r.append(el('span','prijs',euro(it.p)));r.append(document.createTextNode(' '));r.append(el('span','winkel',it.w));b.append(r);
 b.append(el('div','waarom',it.r));
 b.addEventListener('click',()=>{gekozen.has(it.k)?gekozen.delete(it.k):gekozen.add(it.k);b.setAttribute('aria-pressed',gekozen.has(it.k)?'true':'false');tel();bewaar()});raster.append(b)}tel()}
function tel(){teller.textContent=gekozen.size+' weg'}
function alles(a){if(a)ITEMS.forEach(i=>gekozen.add(i.k));else gekozen.clear();document.querySelectorAll('.tegel').forEach(b=>b.setAttribute('aria-pressed',gekozen.has(b.dataset.k)?'true':'false'));tel();bewaar()}
document.getElementById('allesaan').addEventListener('click',()=>alles(true));
document.getElementById('allesuit').addEventListener('click',()=>{const b=document.getElementById('allesuit');if(gekozen.size&&!b.dataset.zeker){b.dataset.zeker='1';b.textContent='Zeker? Tik nog eens';setTimeout(()=>{delete b.dataset.zeker;b.textContent='Alles uitvinken'},3000);return}alles(false)});
function bewaar(){if(!ref){status.textContent='Bewaren lukt nu niet. Open de lijst opnieuw terwijl je ingelogd bent.';return}clearTimeout(timer);status.textContent='Bewaren…';
 timer=setTimeout(()=>{rij=rij.then(async()=>{try{await ref.set({gekozen:[...gekozen].sort(),bijgewerkt:new Date().toISOString()});status.textContent='Bewaard ✓'}catch(e){status.textContent='Bewaren lukte niet. Tik nog eens.'}})},600)}
teken();
(async()=>{const wacht=setTimeout(()=>{if(status.textContent==='Laden…')status.textContent='Kiezen kan, maar bewaren lukt nu niet.'},10000);
 try{const db=await window.claude?.use?.('db');if(!db){clearTimeout(wacht);status.textContent='Kiezen kan, maar bewaren lukt nu niet.';return}
 ref=db.doc("'''+doc+'''");const snap=await ref.get();clearTimeout(wacht);const d=snap&&snap.exists?snap.data():null;
 if(d&&Array.isArray(d.gekozen)){gekozen=new Set(d.gekozen);teken()}status.textContent='Tik aan wat weg mag, zeg daarna "klaar"'}
 catch(e){clearTimeout(wacht);status.textContent='Kiezen kan, maar bewaren lukt nu niet.'}})();
</script>'''
uit=os.path.join(os.path.dirname(kf),f'weg-{naam}-{ronde}.html')
open(uit,'w').write(html); print(uit,len(items),doc)
