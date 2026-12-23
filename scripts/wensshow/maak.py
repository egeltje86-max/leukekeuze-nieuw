"""Maakt de twee losse wensshows van LeukeKeuze (23-12-2026, GO Marius: 'maak er 2', 'zet ze niet bij elkaar, die van kerst moet weg na kerst').
   python3 scripts/wensshow/maak.py  ->  nieuwjaarswensen/ en kerstwens-versturen/ (elk index.html + show.js, los van de gewone bouw).
   De naam en de wens zitten in de link (na het #), er wordt niets bewaard. Decors: decors.py. Show: show.js. """
import sys,re,hashlib,subprocess
from pathlib import Path
HIER=Path(__file__).resolve().parent; ROOT=HIER.parent.parent
if len(sys.argv)<2:
    for v in ('nieuwjaar','kerst'): subprocess.run([sys.executable,__file__,v],check=True)
    sys.exit()
KERST=sys.argv[1]=='kerst'; PAD='kerstwens-versturen' if KERST else 'nieuwjaarswensen'
src=open(HIER/'wensen_nieuwjaar.py').read()
exec(src.split("svg=f'''")[0])
exec("cad='''"+src.split("cad='''")[1].split("page=f'''")[0])
if KERST: exec(open(HIER/'wensen_kerst.py').read())
N=sum(len(c[4]) for c in W)
hz=re.sub(r'<rect (x="(\d+)" y="\d+" width="13" height="24" rx="1.5" fill="#ffd98a")',lambda m:f'<rect class="r" style="--d:{random.random()*1.2:.2f}s" {m[1]}',hz)
exec(open(HIER/'decors.py').read())
if KERST: SC=SC_KERST
gracht=f'{hz}<path fill="#141f45" d="M0 428h1200v18H0z"/><path fill="url(#gw)" d="M0 446h1200v94H0z"/>{rf}'
dec=dict(gracht=gracht,molen=molen,winter=winter,strand=strand,feest=feest,chic=chic,boom=boom)
dec={k:v for k,v in dec.items() if k in [x[0] for x in SC]}
BEGIN='winter' if KERST else 'gracht'
bank='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+DEFS+''.join(f'<g id="s-{k}">{v}</g>' for k,v in dec.items())+'</defs></svg>'
stad='<svg class="stad" viewBox="0 180 1200 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><use id="decor" href="#s-'+BEGIN+'"/></svg>'
lucht=''.join(f'.toneel[data-s={k}],.st-{k}{{background:linear-gradient({g})}}' for k,_,_,g in SC)
stijlen=''.join(f'<label class="stijl"><input type="radio" name="stijl" form="vorm" id="stijl-{k}" value="{k}" data-kleur="{kl}"{" checked" if k==BEGIN else ""}><svg class="st-{k}" viewBox="370 170 460 370" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><use href="#s-{k}"/></svg><span>{l}</span></label>' for k,l,kl,_ in SC)
sterren=f'<svg class="sterren" viewBox="0 0 1200 240" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g fill="#fff" opacity=".6">{st}</g></svg>'
def kaart(t):
    lab=''
    m=re.search(r' \(([^)]+)\)$',t)
    if m: lab=f' <small>{m[1]}</small>'; t=t[:m.start()]
    return f'<li data-t="{html.escape(t)}"><p>{html.escape(t,quote=False).replace(chr(10),"<br>")}{lab}</p><div><button type="button" class="inz">Zet in mijn show</button><button type="button" class="kop">Kopieer</button></div></li>'
secs=''.join(f'<section id="{i}"><h2>{h}</h2><p class="in">{d}</p><ul>{"".join(map(kaart,ws))}</ul></section>'+(cad if i==('grappig' if KERST else 'vrienden') else '') for i,_,h,d,ws in W)
chips=''.join(f'<a href="#{i}">{n}</a>' for i,n,*_ in W)
kl=[("goud","Goud","#ffd98a,#e5ae45"),("roze","Roze","#ff9fc0,#ff5f98"),("ijs","IJsblauw","#c9efff,#6cc4f5"),("bont","Bont","#ffd98a,#ff7faa,#8fd8ff")]
if KERST: kl=[("goud","Goud","#ffd98a,#e5ae45"),("kerst","Kerst","#ff4d5e,#ffd98a,#4fd08a"),("ijs","IJsblauw","#c9efff,#6cc4f5"),("roze","Roze","#ff9fc0,#ff5f98")]
fg=[("boom","Boom"),("ster","Ster"),("hart","Hart"),("proost","Proost")] if KERST else [("hart","Hart"),("proost","Proost"),("ster","Ster"),("lach","Lach")]
radio=lambda naam,k,l,x='',c='':f'<label class="keus"><input type="radio" name="{naam}" id="{naam}-{k}" value="{k}"{c}>{x}<span>{l}</span></label>'
kr=''.join(radio('kleur',k,l,f'<i style="background:linear-gradient(135deg,{g})"></i>',' checked' if k=='goud' else '') for k,l,g in kl)
fr=''.join(radio('figuur',k,l,'',' checked' if k==fg[0][0] else '') for k,l in fg)

if KERST: T=dict(titel='Kerstwens versturen: gratis kerstshow met naam en lichtjes',oms='Stuur gratis een kerstwens via WhatsApp: de naam van je oma, vriend of collega verschijnt in kerstlichtjes boven een besneeuwd dorp, met jouw eigen wens erbij.',ogt='Er staat een kerstwens voor je klaar',ogo='Tik om de lichtjes aan te doen.',h1='Stuur een kerstwens met lichtjes',lead='Typ een naam en die verschijnt in kerstlichtjes aan de hemel, met jouw wens erachteraan. Gratis en zonder account.',klaar='Er staat een kerstwens klaar voor',knop='Doe de lichtjes aan',wens='Een warme kerst voor jou, met lekker eten, goed gezelschap en geen haast. Fijn dat je er bent!',kleur='Kleur van de lichtjes',h2=f'Geen inspiratie? Kies uit {N} korte kerstwensen',in_='Zet er een met één tik in je kerstshow. Meer keus? Bekijk <a href="/kerstwensen/">alle kerstwensen voor op een kaart</a>.',nav='Soorten kerstwensen',vr='Vragen over je kerstwens',tel='Fijne kerst',aria='Kerstlichtjes die een naam vormen boven een dorp in de sneeuw')
else: T=dict(titel='Nieuwjaarswensen 2027: stuur een wens met vuurwerk',oms='Stuur gratis een nieuwjaarswens met vuurwerk: de naam van je vriend, oma of collega knalt in de lucht. Met '+str(N)+' originele nieuwjaarswensen voor 2027.',ogt='Er staat vuurwerk voor je klaar',ogo='Tik om het aan te steken.',h1='Nieuwjaarswensen met vuurwerk',lead='Typ een naam en die knalt in de lucht, met jouw nieuwjaarswens erachteraan. Gratis en zonder account.',klaar='Er staat vuurwerk klaar voor',knop='Steek het aan',wens='Weer een jaar erbij, en wat ben ik blij dat jij erin zit. Een heel gelukkig nieuwjaar!',kleur='Kleur van het vuurwerk',h2=f'Geen inspiratie? Kies uit {N} nieuwjaarswensen',in_='Zet er een met één tik in je vuurwerkshow, of kopieer hem voor een kaart.',nav='Soorten nieuwjaarswensen',vr='Vragen over nieuwjaarswensen',tel='Fijne jaarwisseling',aria='Vuurwerk dat een naam vormt')
faqx=[('Kost het versturen iets?','Nee. Een show maken, bekijken en versturen is gratis en je hebt geen account nodig.'),('Wie kan mijn wens lezen?','Iedereen die de link krijgt. De naam en je wens staan in de link zelf en worden niet door ons bewaard. Zet er dus geen geheimen in.')]
fq+=''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q,a in faqx)
import json
ld=json.dumps({'@context':'https://schema.org','@type':'FAQPage','mainEntity':[{'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':a}} for q,a in list(faq)+faqx]},ensure_ascii=False)
JS=(HIER/'show.js').read_text().replace('@@KERST@@','true' if KERST else 'false').replace('@@PAD@@',PAD)
V=hashlib.md5(JS.encode()).hexdigest()[:10]
# Vanaf 28-12 gaat wie zelf op de kerstpagina komt naar de kerstwensen; een verstuurde wens (#w-) blijft te openen.
WEG='<script>if(new Date()>=new Date(2026,11,28)&&location.hash.indexOf("#w-")!==0)location.href="/kerstwensen/"</script>' if KERST else ''
page=f'''<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"><title>{T["titel"]}</title>
<meta name="description" content="{T["oms"]}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="https://leukekeuze.nl/{PAD}/">
<meta property="og:type" content="website"><meta property="og:locale" content="nl_NL"><meta property="og:site_name" content="LeukeKeuze"><meta property="og:url" content="https://leukekeuze.nl/{PAD}/">
<meta property="og:title" content="{T["ogt"]}"><meta property="og:description" content="{T["ogo"]}">
<meta property="og:image" content="https://leukekeuze.nl/{PAD}/deel.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1b2647"><link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/assets/css/fonts.css"><script type="application/ld+json">{ld}</script>{WEG}
<style>
:root{{color-scheme:light dark;--bg:light-dark(#f6f1ea,#0d1530);--vlak:light-dark(#fff,#18234a);--ink:light-dark(#141b34,#f4efe4);--zacht:light-dark(#545b70,#b9c0d6);--rand:light-dark(#d9cdb9,#3a4878);--navy:#1b2647}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}html{{scroll-behavior:smooth;scroll-padding-top:76px}}
body{{margin:0;background:var(--bg);color:var(--ink);font:500 16px/1.55 Manrope,system-ui,sans-serif;overflow-x:clip}}body.vol{{overflow:hidden}}
h1,h2{{font-family:'Playfair Display',Georgia,serif;line-height:1.1;margin:0;text-wrap:balance}}h2{{font-size:clamp(26px,4vw,34px)}}
a{{color:inherit}}button,input,textarea{{font:inherit;color:inherit}}button{{cursor:pointer}}[hidden]{{display:none!important}}.b{{max-width:1180px;margin:auto;padding-inline:16px}}
.goud{{min-height:52px;padding:10px 24px;border:0;border-radius:26px;background:linear-gradient(#f6d58a,#e5ae45);color:#141b34;font-weight:700;font-size:17px;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}}
:focus-visible{{outline:3px solid #d9a13b;outline-offset:2px}}
@media (prefers-reduced-motion:reduce){{*,*::before,*::after{{animation:none!important;transition:none!important}}html{{scroll-behavior:auto}}}}
</style></head><body>
<style>
header{{background:var(--navy);color:#fff;border-bottom:2px solid #d9a13b}}header .b{{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:60px}}
.logo{{font-weight:700;font-size:21px;text-decoration:none;display:flex;gap:10px;align-items:center}}.logo i{{font-style:normal;color:#f0c56a}}.logo svg{{width:28px;flex:none}}
#tel{{font-size:14px;font-weight:600}}#tel b{{color:#f0c56a}}
.toneel{{position:relative;height:clamp(330px,52svh,520px);overflow:hidden;color:#fff}}
.toneel>*{{position:absolute}}.sterren{{inset:0 0 auto;width:100%;height:60%}}#lucht{{inset:0;width:100%;height:100%}}.stad{{left:0;bottom:0;width:100%;height:36%}}
.r{{opacity:var(--aan,1);transition:opacity .35s var(--d,.4s)}}.donker{{--aan:.1}}{lucht}
.toneel .stad .wiek{{animation:draai 16s linear infinite;transform-origin:600px 292px}}.wiek{{transform-origin:600px 292px}}@keyframes draai{{to{{transform:rotate(360deg)}}}}
.vol .toneel{{position:fixed;inset:0;height:100%;z-index:20}}.vol .stad{{height:40%}}
[data-s=feest] .stad,[data-s=chic] .stad{{-webkit-mask-image:linear-gradient(#0000,#000 14%);mask-image:linear-gradient(#0000,#000 14%)}}
@media(min-width:800px){{.toneel{{height:clamp(420px,50vw,620px)}}.toneel .stad,.vol .stad{{height:min(30vw,56%)}}}}@media(orientation:landscape){{.vol .toneel .stad{{height:min(30vw,56%)}}}}
.laag{{inset:0;display:grid;place-content:center;justify-items:center;text-align:center;gap:18px;padding:20px;background:#080e2699}}
.laag p{{margin:0;font-size:18px}}.laag strong{{font:700 clamp(38px,11vw,72px)/1.1 'Playfair Display',Georgia,serif;overflow-wrap:anywhere}}
#wens{{left:16px;right:16px;top:44%;transform:translateY(-50%);max-width:600px;margin:auto;text-align:center;background:#0b1330e6;border:1px solid #f0c56a99;border-radius:22px;padding:26px 22px;animation:op .8s ease-out}}
#wens p{{margin:0;font:700 clamp(21px,5.4vw,29px)/1.35 'Playfair Display',Georgia,serif;white-space:pre-line;overflow-wrap:anywhere}}#wens cite{{display:block;font-style:normal;font-weight:600;font-size:18px;color:#f0c56a;margin:12px 0 20px;overflow-wrap:anywhere}}#wens div{{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}}
@keyframes op{{from{{opacity:0;transform:translateY(-44%)}}}}
.stil{{min-height:48px;padding:0 20px;border-radius:24px;border:1.5px solid #ffffff99;background:none;color:#fff;font-weight:700}}
.hoek{{top:14px;right:14px;display:flex;gap:8px}}.hoek button{{min-height:44px;padding:0 16px;border-radius:22px;border:1px solid #ffffff66;background:#0b1330cc;color:#fff;font-weight:600;font-size:15px}}
</style>
<header><div class="b"><a class="logo" href="/"><svg viewBox="0 0 28 28" aria-hidden="true"><path fill="#e5ae45" d="M3 13h22v12H3zM2 8h24v5H2z"/><path fill="#fff0c4" d="M12 8h4v17h-4z"/><path fill="none" stroke="#f0c56a" stroke-width="2.4" d="M14 8C5 8 7 0 14 7c7-7 9 1 0 1"/></svg><span>Leuke<i>Keuze</i></span></a><span id="tel">{T["tel"]}</span></div></header>
{bank}<div class="toneel" id="toneel" data-s="{BEGIN}">{sterren}<canvas id="lucht" role="img" aria-label="{T["aria"]}"></canvas>{stad}
<div class="laag" id="begin" hidden><p>{T["klaar"]}</p><strong id="bnaam"></strong><button class="goud" id="open" type="button">{T["knop"]}</button></div>
<div id="wens" hidden><p id="wt"></p><cite id="wv"></cite><div><button class="goud" id="zelf" type="button">Maak er zelf een, gratis</button><button class="stil" id="weer" type="button">Nog een keer</button></div></div>
<div class="hoek" id="hoek" hidden><button type="button" id="geluid" aria-pressed="true">Geluid uit</button><button type="button" id="dicht">Sluiten</button></div></div>
<style>
.maak{{background:var(--vlak);border-bottom:1px solid var(--rand);padding-block:28px 34px}}h1{{font-size:clamp(33px,6vw,50px)}}.lead{{font-size:18px;max-width:60ch;margin:10px 0 24px;color:var(--zacht)}}
form{{display:grid;grid-template-columns:1fr 1fr;gap:18px 28px;align-items:start}}.veld{{display:grid;gap:6px;font-weight:700}}.kol{{display:grid;gap:18px}}
.veld input,textarea{{font-weight:500;width:100%;padding:12px 14px;min-height:50px;border:1.5px solid var(--rand);border-radius:12px;background:var(--bg)}}textarea{{height:148px;resize:vertical}}
fieldset{{border:0;padding:0;margin:0}}legend{{font-weight:700;padding:0;margin-bottom:6px}}.rij{{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}}
.keus{{position:relative;display:grid;justify-items:center;align-content:center;gap:4px;min-height:50px;padding:8px 4px;border:1.5px solid var(--rand);border-radius:12px;font-weight:600;font-size:14px;cursor:pointer}}.keus input{{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}}.keus i{{width:26px;height:26px;border-radius:50%}}
.keus:has(:checked){{border-color:#d9a13b;box-shadow:0 0 0 2px #d9a13b;background:var(--bg)}}.keus:has(:focus-visible){{outline:3px solid #d9a13b;outline-offset:3px}}
.doe{{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:10px}}.doe>*{{flex:1 1 200px}}.wa{{background:#0f6b3f;color:#fff}}.lijn{{min-height:52px;border-radius:26px;border:1.5px solid var(--ink);background:none;font-weight:700;padding:0 20px}}
.klein{{grid-column:1/-1;margin:0;font-size:14px;color:var(--zacht)}}
@media(max-width:680px){{form{{grid-template-columns:1fr}}textarea{{height:104px}}}}
</style>
<style>.kiesst{{background:var(--navy);color:#fff;padding-block:14px 16px}}.kiesst fieldset .rail{{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}}.kiesst legend{{margin-bottom:10px;font-size:17px}}
.stijl{{position:relative;cursor:pointer;display:grid;gap:4px;text-align:center;font-weight:600;font-size:15px}}.stijl input{{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer}}.stijl svg{{width:100%;height:clamp(74px,10vw,120px);border-radius:12px;border:2px solid #ffffff40;display:block}}
.stijl:has(:checked) svg{{border-color:#f0c56a;box-shadow:0 0 0 2px #f0c56a}}.stijl:has(:checked) span{{color:#f0c56a}}.stijl:has(:focus-visible) svg{{outline:3px solid #fff;outline-offset:3px}}@media(max-width:680px){{.kiesst fieldset .rail{{grid-template-columns:repeat(3,1fr)}}}}</style>
<div class="kiesst"><div class="b"><fieldset><legend>Kies je stijl</legend><div class="rail">{stijlen}</div></fieldset></div></div>
<div class="maak"><div class="b"><h1>{T["h1"]}</h1><p class="lead">{T["lead"]}</p>
<form id="vorm"><div class="kol"><label class="veld" for="naam">Voor wie?<input id="naam" maxlength="22" value="Oma" autocomplete="off"></label><label class="veld" for="tekst">Jouw wens<textarea id="tekst" maxlength="260">{T["wens"]}</textarea></label></div>
<div class="kol"><label class="veld" for="van">Van wie?<input id="van" maxlength="40" placeholder="Liefs, Tom" autocomplete="off"></label><fieldset><legend>{T["kleur"]}</legend><div class="rij">{kr}</div></fieldset><fieldset><legend>Wat volgt er na de naam?</legend><div class="rij">{fr}</div></fieldset></div>
<div class="doe"><button class="goud" type="submit">Bekijk de show</button><button class="goud wa" type="button" id="stuur">Stuur via WhatsApp</button><button class="lijn" type="button" id="link">Kopieer de link</button></div>
<p class="klein">De naam en je wens zitten in de link zelf. Wij bewaren ze niet.</p></form></div></div>
<style>
.soort{{position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--rand)}}.soort .b{{display:flex;gap:8px;overflow-x:auto;padding-block:10px;scrollbar-width:none}}
.soort a{{flex:none;display:flex;align-items:center;min-height:44px;padding:0 16px;border:1px solid var(--rand);border-radius:22px;background:var(--vlak);text-decoration:none;font-weight:600;font-size:15px}}
.kiezen{{padding-block:44px 16px}}section{{padding-top:40px}}.in{{margin:8px 0 18px;color:var(--zacht);max-width:66ch}}
section ul{{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:14px}}
li{{background:var(--vlak);border:1px solid var(--rand);border-radius:16px;padding:20px;display:flex;flex-direction:column;justify-content:space-between;gap:18px}}li p{{margin:0;font-size:17px}}li small{{color:var(--zacht);font-size:14px;white-space:nowrap}}
li div{{display:flex;gap:8px}}li button{{flex:1 1 auto;min-height:44px;border-radius:22px;font-weight:700;font-size:15px;border:1.5px solid var(--rand);background:none;padding:0 12px}}li .inz{{background:var(--navy);border-color:#d9a13b;color:#fff}}
aside{{margin-top:48px;background:var(--navy);color:#fff;border-radius:20px;padding:28px 24px}}aside .in{{color:#dde3f4}}aside nav{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px}}aside a{{background:#fff;color:#141b34;border-radius:14px;padding:16px;text-decoration:none;display:grid;gap:2px}}aside b{{font-size:17px}}aside span{{font-size:15px;color:#545b70}}
.vraag{{padding-block:52px 56px}}.vraag h2{{margin-bottom:18px}}details{{border-top:1px solid var(--rand);padding:4px 0}}summary{{font-weight:700;font-size:18px;padding:14px 0;cursor:pointer}}details p{{margin:0 0 16px;max-width:68ch}}
footer{{background:var(--navy);color:#dde3f4;padding-block:28px}}footer a{{display:inline-flex;min-height:44px;align-items:center;margin-right:20px}}
#meld{{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:#f0c56a;color:#141b34;font-weight:700;padding:12px 22px;border-radius:24px;opacity:0;pointer-events:none;transition:opacity .2s;width:max-content;max-width:92vw;text-align:center;z-index:30}}#meld.aanw{{opacity:1}}
</style>
<div class="b kiezen"><h2>{T["h2"]}</h2><p class="in">{T["in_"]}</p></div>
<nav class="soort" aria-label="{T["nav"]}"><div class="b">{chips}</div></nav>
<main class="b">{secs}<section class="vraag" id="vragen"><h2>{T["vr"]}</h2>{fq}</section></main>
<footer><div class="b"><a href="/">Naar LeukeKeuze</a><a href="/categorieen/">Alle cadeaus</a><a href="/kerstwensen/">Kerstwensen</a><a href="/verjaardagswensen/">Verjaardagswensen</a><a href="/info/privacy/">Privacy</a><a href="/info/colofon/">Colofon</a></div></footer>
<div id="meld" role="status"></div>
<script src="/{PAD}/show.js?v={V}"></script><script data-goatcounter="https://leukekeuze.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script></body></html>'''
page=page.replace('href="https://leukekeuze.nl/co','href="/co').replace('href="https://leukekeuze.nl/c/','href="/c/').replace('href="https://leukekeuze.nl/dobb','href="/dobb').replace('href="https://leukekeuze.nl/vonk','href="/vonk')
d=ROOT/PAD; d.mkdir(exist_ok=True); (d/'index.html').write_text(page); (d/'show.js').write_text(JS); print(PAD,N,'wensen',len(page)//1024,'KB')
