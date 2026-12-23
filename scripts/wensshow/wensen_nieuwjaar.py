import math, random, html
from urllib.parse import quote
random.seed(27)

W = [
("kort","Kort","Korte nieuwjaarswensen","Voor een appje, een klein kaartje of onder een foto.",[
"Gelukkig nieuwjaar! Maak er een mooi 2027 van.",
"Op een jaar met meer lachen dan zuchten.",
"De allerbeste wensen, van ons voor jou.",
"2027, laat maar komen!",
"Veel geluk, goede gezondheid en af en toe een oliebol.",
"Een nieuw jaar, een schone bladzijde. Schrijf er iets moois op.",
"Dat 2027 lief voor je mag zijn.",
"Proost! Op alles wat nog komt.",
"Een gezond jaar gewenst, de rest is mooi meegenomen.",
"Nieuw jaar, zelfde topper. Gelukkig 2027!"]),
("warm","Warm en lief","Warme nieuwjaarswensen","Voor mensen aan wie je net iets meer wilt zeggen.",[
"Ik hoop dat 2027 je brengt waar je stiekem al een tijd op wacht. En dat ik erbij mag zijn als het gebeurt.",
"Dank je wel dat je er vorig jaar was, ook op de gewone dagen. Juist op de gewone dagen. Een heel gelukkig nieuwjaar.",
"Voor het nieuwe jaar wens ik je ochtenden zonder haast, avonden met goed gezelschap en daartussen genoeg om over te vertellen.",
"Sommige mensen maken een jaar mooier door er gewoon te zijn. Jij bent er zo een. Gelukkig nieuwjaar!",
"Ik wens je een jaar waarin je trots kunt zijn op kleine dingen, want die blijken achteraf vaak de grote te zijn.",
"Moge er in 2027 altijd ergens een lampje voor je branden en iemand zijn die de deur opendoet.",
"Wat er ook komt dit jaar, je hoeft het niet alleen te doen. Alle liefs voor 2027.",
"Een nieuw jaar voelt als verse sneeuw: nog geen voetstap te zien. Ik hoop dat we er samen een paar mogen zetten."]),
("grappig","Grappig","Grappige nieuwjaarswensen","Een knipoog, zonder iemand voor het hoofd te stoten.",[
"Gelukkig nieuwjaar! Mijn goede voornemen is om dit jaar op tijd te appen. Dit is meteen de laatste keer.",
"Ik ga in 2027 echt sporten. Zodra ik weet waar mijn sportschoenen liggen.",
"Moge je saldo stijgen, je weegschaal zwijgen en je wifi nooit haperen. Gelukkig 2027!",
"Nog één oliebol, zei ik. Dat was zes oliebollen geleden. Gelukkig nieuwjaar!",
"Vanaf nu schrijven we allemaal weer drie weken lang het verkeerde jaartal op. Succes ermee!",
"Ik wens je een jaar zonder maandagen. En als dat niet lukt: in elk geval goede koffie.",
"Mijn voornemens van vorig jaar zijn nog zo goed als nieuw. Ik gebruik ze gewoon nog een keer.",
"Gelukkig nieuwjaar! Je bent geen dag ouder geworden. Wel een heel jaar, maar daar hebben we het niet over.",
"Dit bericht is geschreven met poedersuiker op het scherm. De beste wensen!",
"2027 wordt ons jaar. Dat zeiden we vorig jaar ook, maar toen waren we nog aan het oefenen."]),
("familie","Familie","Nieuwjaarswensen voor familie","Voor ouders, opa en oma, broers, zussen en iedereen die aan tafel hoort.",[
"Lieve familie, op een jaar met volle tafels, lange avonden en niemand die als eerste naar huis wil.",
"Lieve pap en mam, bedankt voor alles wat jullie doen zonder er iets over te zeggen. Ik zie het wel. Een gezond en gelukkig 2027!",
"Lieve oma, ik wens u een jaar vol bezoek, goede verhalen en precies genoeg rust daartussen.",
"Lieve opa, dat u nog vaak mag zeggen dat vroeger alles beter was. Wij luisteren graag. Gelukkig nieuwjaar!",
"Voor mijn zus: het nieuwe jaar mag van alles brengen, zolang jij er maar bent om het mee te delen.",
"Broer, weer een jaar ouder en nog steeds niet wijzer. Gelukkig heb je mij. Een mooi 2027!",
"Familie kies je niet uit, maar ik had precies dezelfde genomen. Gelukkig nieuwjaar allemaal!",
"Voor de kleintjes: dat 2027 vol plassen zit om in te springen en verhaaltjes die nét iets langer duren."]),
("vrienden","Vrienden","Nieuwjaarswensen voor vrienden","Voor de groepsapp, of voor die ene vriend of vriendin.",[
"Op weer een jaar vol plannen die we half uitvoeren en avonden die veel later worden dan afgesproken.",
"Goede vrienden herken je aan wie er na middernacht nog helpt met opruimen. Bedankt voor vorig jaar, en op naar 2027!",
"Laten we elkaar in 2027 vaker zien dan we zeggen dat we elkaar vaker moeten zien.",
"Jij kent al mijn verhalen en luistert toch. Dat is vriendschap. Een prachtig nieuwjaar!",
"We zien elkaar misschien niet elke week, maar je hoort bij mijn jaar. Bij dit jaar dus ook. Gelukkig 2027!",
"Ik wens je een jaar vol goede gesprekken, slechte grappen en alles wat daar tussenin past.",
"Bedankt voor elke lach van vorig jaar. Ik heb alvast ruimte vrijgemaakt voor de nieuwe.",
"Dezelfde vrienden, een nieuw jaar. Beter wordt het niet. Proost!"]),
("liefde","Voor je lief","Nieuwjaarswensen voor je lief","Voor onder een kussen, op de spiegel of precies om middernacht.",[
"Van alle dingen die ik meeneem naar het nieuwe jaar, ben jij het eerste wat ik inpak.",
"Om twaalf uur wilde ik maar één iemand zoenen, en dat was jij. Gelukkig nieuwjaar, lief.",
"Weer een jaar met jou. Ik had het met minder gedaan, maar ik ben blij dat het niet hoeft.",
"Ik heb geen goede voornemens. Ik heb jou al, en dat houd ik gewoon vol.",
"Samen oud en nieuw vieren is leuk. Samen oud worden lijkt me nog leuker.",
"2027 mag brengen wat het wil, als jij maar naast me op de bank zit.",
"Vuurwerk duurt een paar tellen. Wat ik voor jou voel, gaat al een stuk langer mee."]),
("collegas","Collega’s","Nieuwjaarswensen voor collega’s","Voor het team, je leidinggevende of de eerste werkdag van het jaar.",[
"Beste collega’s, bedankt voor de samenwerking, de koffie en de gezelligheid. Op een mooi 2027 met elkaar!",
"De beste wensen! Dat de vergaderingen kort zijn en de pauzes lang.",
"Fijn om weer een jaar met jullie te mogen beginnen. Een gezond en plezierig 2027 gewenst.",
"Gelukkig nieuwjaar! Mijn mailbox en ik hebben allebei uitgerust. Een van ons heeft daar nu spijt van.",
"Bedankt voor je hulp afgelopen jaar, ook als je het zelf druk had. Ik wens je een jaar met net zulke fijne collega’s als jij bent.",
"Op een jaar waarin het werk goed gaat, de sfeer goed blijft en iemand anders ook eens de vaatwasser uitruimt.",
"Als team hebben we vorig jaar veel voor elkaar gekregen. Ik kijk uit naar wat we er in 2027 bij maken."]),
("zakelijk","Klanten","Zakelijke nieuwjaarswensen","Voor klanten, leveranciers en relaties. Vul je bedrijfsnaam in als afzender.",[
"Hartelijk dank voor uw vertrouwen in het afgelopen jaar. Wij wensen u een gezond en voorspoedig 2027.",
"Een nieuw jaar begint met een woord van dank: fijn dat u klant bij ons bent. De beste wensen voor 2027!",
"Bedankt voor de prettige samenwerking. We kijken ernaar uit om er in 2027 samen iets moois van te maken.",
"Ook in het nieuwe jaar staan wij graag voor u klaar. Wij wensen u en uw medewerkers een goed en gezond 2027.",
"Zonder klanten zoals u hadden wij geen mooi jaar gehad. Dank u wel, en een gelukkig nieuwjaar namens ons hele team.",
"Wij wensen u een jaar met goede zaken, goede gezondheid en genoeg tijd voor wat echt telt.",
"Klein bedrijf, grote dank. Fijn dat je bij ons komt. Een heel mooi 2027 gewenst!"]),
("christelijk","Christelijk","Christelijke nieuwjaarswensen","Met zegen en vertrouwen het nieuwe jaar in.",[
"Gods zegen voor het nieuwe jaar, op de dagen die je plant en op de dagen die anders lopen.",
"We weten niet wat 2027 brengt, wel Wie er met ons meegaat. Een gezegend nieuwjaar.",
"Moge de Heer je bewaren op alle wegen die je dit jaar zult gaan. Een gezegend 2027 toegewenst.",
"Elke morgen nieuw is Zijn trouw. Ik wens je toe dat je dat het hele jaar mag merken.",
"Veel heil en zegen in het nieuwe jaar, voor jou en voor iedereen die je lief is.",
"Dat je in 2027 rust mag vinden bij God, moed voor morgen en dankbaarheid voor vandaag.",
"Onze tijden zijn in Zijn hand. Met dat vertrouwen wensen wij jullie een goed en gezegend jaar."]),
("rijm","Rijmpjes","Nieuwjaarswensen op rijm","Kort genoeg voor op een kaart.",[
"Het oude jaar gaat zachtjes dicht,\nhet nieuwe geeft weer ruimte en licht.",
"De oliebollen zijn haast op,\nde kurk springt vrolijk van de dop.\nProost op alles wat straks begint,\nen op geluk dat jou steeds vindt!",
"Een beetje geluk, een beetje geduld,\nen dat 2027 je wensen vervult.",
"Twaalf slagen klinken door de nacht,\neen heel nieuw jaar dat op ons wacht.\nIk hoop dat het je brengt, heel zacht,\nnog meer geluk dan je had verwacht.",
"Geen lange tekst, geen groot gebaar,\ngewoon van mij: een heel mooi jaar.",
"Voor buurman, tante, vriend of nicht:\neen jaar vol warmte en vol licht."]),
("steun","Na een zwaar jaar","Als het afgelopen jaar zwaar was","Voor iemand die verdriet heeft, ziek is of een moeilijk jaar achter zich laat. Vrolijke uitroeptekens laten we hier weg.",[
"Ik weet dat dit geen gemakkelijk jaar was. Ik wens je voor 2027 vooral rust, en mensen om je heen die blijven.",
"Een nieuw jaar maakt het oude niet ongedaan. Ik denk aan je, ook in januari en ook daarna.",
"Er mist iemand aan tafel, en dat blijft zo. Ik wens je mooie herinneringen en zachte dagen toe.",
"Je hoeft er op 1 januari niet klaar voor te zijn. Neem de tijd. Ik ben er.",
"Voor 2027 wens ik je kleine lichtpuntjes, en iemand die ze aanwijst op dagen dat je ze zelf niet ziet.",
"Ik hoop dat het nieuwe jaar milder voor je is. En als het even niet gaat, mag je altijd bellen."]),
("engels","Engels en meer","Nieuwjaarswensen in andere talen","Voor vrienden, familie of klanten over de grens.",[
"Happy New Year! May 2027 be kind to you and full of good surprises. (Engels)",
"Wishing you a healthy, happy year with plenty of reasons to celebrate. (Engels)",
"Thank you for a great year together. We look forward to working with you in 2027. (Engels, zakelijk)",
"Ein frohes neues Jahr! Viel Glück und Gesundheit für 2027. (Duits)",
"Bonne année ! Beaucoup de bonheur et une bonne santé en 2027. (Frans)",
"¡Feliz año nuevo! Mucha salud y felicidad en 2027. (Spaans)",
"Lokkich nijjier! Folle lok en sûnens yn 2027. (Fries)"]),
]
N = sum(len(c[4]) for c in W)

# --- illustratie ---
def burst(x,y,r,col,n=22,o=1):
    s=''
    for i in range(n):
        a=2*math.pi*i/n; q=r*(1 if i%2 else .72)
        x1,y1=x+math.cos(a)*r*.25,y+math.sin(a)*r*.25
        x2,y2=x+math.cos(a)*q,y+math.sin(a)*q+r*.07
        s+=f'<path d="M{x1:.0f} {y1:.0f}Q{(x1+x2)/2:.0f} {(y1+y2)/2-r*.05:.0f} {x2:.0f} {y2:.0f}"/><circle cx="{x2:.0f}" cy="{y2:.0f}" r="3.2" fill="{col}" stroke="none"/>'
    return f'<g class="v" stroke="{col}" fill="none" stroke-width="2.4" stroke-linecap="round" opacity="{o}">{s}</g>'
def huis(x,w,h,k,dak):
    b=430; t=b-h; m=x+w/2
    if dak==0: top=f'M{x} {b}V{t}h{w*.14:.0f}v-16h{w*.14:.0f}v-16h{w*.14:.0f}v-14h{w*.16:.0f}v14h{w*.14:.0f}v16h{w*.14:.0f}v16H{x+w}V{b}z'
    elif dak==1: top=f'M{x} {b}V{t}Q{x+w*.24:.0f} {t-4} {x+w*.28:.0f} {t-34}Q{m} {t-64} {x+w*.72:.0f} {t-34}Q{x+w*.76:.0f} {t-4} {x+w} {t}V{b}z'
    else: top=f'M{x} {b}V{t}L{m} {t-50}L{x+w} {t}V{b}z'
    s=f'<path d="{top}" fill="{k}"/><path d="M{x} {t}h{w}" stroke="#ffffff22" stroke-width="3"/><circle cx="{m}" cy="{t-16}" r="7" fill="#ffd98a"/>'
    c=3 if w>84 else 2; ww=13; gap=(w-c*ww)/(c+1)
    y=t+16
    while y<b-72:
        for i in range(c):
            on=random.random()<.68
            wx=x+gap+(ww+gap)*i
            s+=f'<rect x="{wx:.0f}" y="{y}" width="{ww}" height="24" rx="1.5" fill="{"#ffd98a" if on else "#0d1734"}"/><path d="M{wx:.0f} {y+11}h{ww}" stroke="{k}" stroke-width="2"/>'
        y+=40
    s+=f'<rect x="{m-9:.0f}" y="{b-38}" width="18" height="38" rx="2" fill="#0d1734"/><rect x="{m-9:.0f}" y="{b-46}" width="18" height="6" fill="#ffd98a"/>'
    return s
hz=''; x=-14; ks=['#2c3f77','#3b2f5c','#24386b','#51365c','#1f4a72']; i=0
while x<1220:
    w=random.choice([74,82,92,100]); h=random.choice([120,142,160,178])
    hz+=huis(x,w,h,ks[i%5],i%3); x+=w+3; i+=1
st=''.join(f'<circle cx="{random.randint(0,1200)}" cy="{random.randint(0,230)}" r="{random.choice([1,1.4,2])}"/>' for _ in range(70))
rf=''.join(f'<rect x="{random.randint(0,1190)}" y="{random.randint(456,532)}" width="{random.randint(14,60)}" height="3" rx="1.5" fill="{random.choice(["#ffd98a","#ffd98a","#ff9fc0","#a9e2ff"])}" opacity="{random.choice([.25,.4,.6])}"/>' for _ in range(90))
svg=f'''<svg viewBox="0 0 1200 540" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Vuurwerk en een gouden 2027 boven een Hollandse gracht op oudejaarsavond">
<defs><linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1330"/><stop offset="1" stop-color="#3a3a78"/></linearGradient>
<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26346a"/><stop offset="1" stop-color="#0b1330"/></linearGradient>
<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c4"/><stop offset="1" stop-color="#e5ae45"/></linearGradient></defs>
<path fill="url(#l)" d="M0 0h1200v540H0z"/><g fill="#fff" opacity=".7">{st}</g>
{burst(352,112,84,'#ffd98a',26)}{burst(852,104,84,'#ff9fc0',24)}{burst(165,150,96,'#a9e2ff',24)}{burst(1040,140,104,'#ffd98a',26)}{burst(600,30,40,'#a9e2ff',18,.85)}
<text x="600" y="206" text-anchor="middle" font-family="'Playfair Display',Georgia,serif" font-weight="700" font-size="150" fill="url(#g)" style="font-variant-numeric:lining-nums">2027</text>
{hz}<path fill="#141f45" d="M0 428h1200v18H0z"/><path fill="url(#w)" d="M0 446h1200v94H0z"/>{rf}</svg>'''

def kaart(t):
    e=html.escape(t,quote=False).replace('\n','<br>')
    clean=t
    for lab in (' (Engels, zakelijk)',' (Engels)',' (Duits)',' (Frans)',' (Spaans)',' (Fries)'):
        if t.endswith(lab):
            clean=t[:-len(lab)]; e=html.escape(clean,quote=False)+f' <small>{lab.strip()[1:-1]}</small>'
    return f'<li data-t="{html.escape(clean)}"><p><span class="aan"></span><span class="t">{e}</span><span class="van"></span></p><div><button type="button" class="kop">Kopieer</button><a class="wa" href="https://wa.me/?text={quote(clean)}" target="_blank" rel="noopener">WhatsApp</a></div></li>'
secs=''.join(f'<section id="{i}"><h2>{h}</h2><p class="in">{d}</p><ul>{"".join(map(kaart,ws))}</ul></section>' + ('@@CADEAU@@' if i=='vrienden' else '') for i,_,h,d,ws in W)
chips=''.join(f'<a href="#{i}">{n}</a>' for i,n,*_ in W)

cad='''<aside><h2>Ga je op bezoek met oud en nieuw?</h2><p class="in">Een kleinigheid voor de gastvrouw of gastheer, of iets om de uren tot twaalf uur mee te vullen.</p><nav>
<a href="https://leukekeuze.nl/collectie/kleine-cadeautjes/"><b>Kleine cadeautjes</b><span>Leuk om mee te nemen</span></a>
<a href="https://leukekeuze.nl/c/spellen-puzzels/"><b>Spellen voor op tafel</b><span>Tot de klok twaalf slaat</span></a>
<a href="https://leukekeuze.nl/dobbelspel/"><b>Gratis dobbelspel</b><span>Met cadeautjes, zo te spelen</span></a>
<a href="https://leukekeuze.nl/vonk/"><b>Help mij kiezen</b><span>Drie vragen, meteen ideeën</span></a></nav></aside>'''

faq=[("Is het ‘gelukkig nieuwjaar’ of ‘gelukkig nieuw jaar’?","Allebei kan. Met ‘gelukkig nieuwjaar’ wens je iemand een fijne jaarwisseling. Met ‘een gelukkig nieuw jaar’ bedoel je het hele jaar dat komt. Midden in een zin schrijf je het met kleine letters."),
("Tot wanneer kun je iemand een gelukkig nieuwjaar wensen?","Daar bestaat geen vaste regel voor. Veel mensen houden Driekoningen aan, op 6 januari. Zie je iemand later in januari voor het eerst, dan is een nieuwjaarswens nog heel gewoon."),
("Wat schrijf je op een zakelijke nieuwjaarskaart?","Houd het bij drie dingen: een bedankje voor het afgelopen jaar, een wens voor het nieuwe jaar en de naam van je bedrijf. Kies één aanspreekvorm, ‘u’ of ‘je’, en houd die vol."),
("Wat wens je iemand die een zwaar jaar had?","Noem gerust dat het zwaar was en wens rust of zachte dagen in plaats van een ‘spetterend’ jaar. Een kort en eerlijk bericht is beter dan niets sturen.")]
fq=''.join(f'<details{" open" if k==0 else ""}><summary>{q}</summary><p>{a}</p></details>' for k,(q,a) in enumerate(faq))

page=f'''<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"><title>Nieuwjaarswensen 2027</title>
<meta name="claude:search" content="Voorbeeldpagina voor LeukeKeuze met {N} originele Nederlandse nieuwjaarswensen voor 2027. Je vult een aanhef en afzender in en kopieert een wens of stuurt hem via WhatsApp. Gesorteerd op kort, grappig, familie, zakelijk en meer, met vuurwerk boven een gracht in navy en goud.">
<meta name="description" content="{N} originele nieuwjaarswensen voor 2027: kort, grappig, warm, zakelijk en christelijk. Zet je naam erbij en kopieer of verstuur ze gratis via WhatsApp.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#f6f1ea,#0d1530);--vlak:light-dark(#fff,#18234a);--ink:light-dark(#141b34,#f4efe4);--zacht:light-dark(#545b70,#b9c0d6);--rand:light-dark(#e2d8c8,#33406e);--goud:light-dark(#87590d,#f0c56a);--navy:#1b2647}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}html{{scroll-behavior:smooth;scroll-padding-top:76px}}
body{{margin:0;background:var(--bg);color:var(--ink);font:500 16px/1.55 Manrope,system-ui,sans-serif;overflow-x:clip}}
h1,h2{{font-family:'Playfair Display',Georgia,serif;line-height:1.1;margin:0;text-wrap:balance}}h2{{font-size:clamp(26px,4vw,34px)}}
a{{color:inherit}}.b{{max-width:1180px;margin:auto;padding-inline:16px}}
:focus-visible{{outline:3px solid #d9a13b;outline-offset:2px}}
@media (prefers-reduced-motion:reduce){{*,*::before,*::after{{animation:none!important;transition:none!important}}html{{scroll-behavior:auto}}}}
</style></head><body>
<style>
.proef{{background:#f0c56a;color:#141b34;text-align:center;font-size:14px;font-weight:600;padding:6px 16px}}
header{{background:var(--navy);color:#fff;border-bottom:2px solid #d9a13b}}header .b{{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:64px}}
.logo{{font-weight:700;font-size:21px;text-decoration:none;display:flex;gap:10px;align-items:center}}.logo i{{font-style:normal;color:#f0c56a}}.logo svg{{width:28px;flex:none}}
#tel{{font-size:14px;font-weight:600;text-align:right}}#tel b{{color:#f0c56a}}
.held{{position:relative;background:#0b1330;color:#fff}}.held svg{{display:block;width:100%;height:clamp(230px,40vw,440px)}}
.kopt{{background:var(--navy);color:#fff;padding-block:24px 28px}}h1{{font-size:clamp(34px,6vw,52px);font-variant-numeric:lining-nums}}.kopt p{{max-width:64ch;margin:10px 0 0;color:#dde3f4;font-size:17px}}
</style>
<div class="proef">Voorbeeld ter goedkeuring, nog niet op leukekeuze.nl</div>
<header><div class="b"><a class="logo" href="https://leukekeuze.nl/"><svg viewBox="0 0 28 28" aria-hidden="true"><path fill="#e5ae45" d="M3 13h22v12H3zM2 8h24v5H2z"/><path fill="#fff0c4" d="M12 8h4v17h-4z"/><path fill="none" stroke="#f0c56a" stroke-width="2.4" d="M14 8C5 8 7 0 14 7c7-7 9 1 0 1"/></svg><span>Leuke<i>Keuze</i></span></a><span id="tel">Fijne jaarwisseling</span></div></header>
<div class="held">{svg}</div>
<div class="kopt"><div class="b"><h1>Nieuwjaarswensen 2027</h1><p>{N} originele wensen voor een kaart of appje: van kort en grappig tot warm, zakelijk en christelijk. Zet je naam erbij en verstuur ze gratis, zonder account.</p></div></div>
<style>
.maak{{background:var(--vlak);border-bottom:1px solid var(--rand);padding-block:22px}}.maak .b{{display:grid;grid-template-columns:1fr 1fr auto;gap:14px;align-items:end}}
label{{font-weight:700;font-size:15px;display:grid;gap:6px}}input{{font:500 16px Manrope,sans-serif;height:48px;padding:0 14px;border:1.5px solid var(--rand);border-radius:12px;background:var(--bg);color:var(--ink);width:100%}}
.goud{{height:48px;padding:0 22px;border:0;border-radius:24px;background:linear-gradient(#f6d58a,#e5ae45);color:#141b34;font:700 16px Manrope,sans-serif;cursor:pointer}}
.soort{{position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--rand)}}.soort .b{{display:flex;gap:8px;overflow-x:auto;padding-block:10px;scrollbar-width:none}}
.soort a{{flex:none;display:flex;align-items:center;min-height:44px;padding:0 16px;border:1px solid var(--rand);border-radius:22px;background:var(--vlak);text-decoration:none;font-weight:600;font-size:15px}}
@media(max-width:640px){{.maak .b{{grid-template-columns:1fr 1fr}}.goud{{grid-column:1/-1}}}}
</style>
<div class="maak"><div class="b"><label for="aan">Aanhef<input id="aan" maxlength="60" placeholder="Lieve oma" autocomplete="off"></label><label for="van">Afzender<input id="van" maxlength="80" placeholder="Liefs, Tom" autocomplete="off"></label><button class="goud" id="kies" type="button">Kies een wens voor mij</button></div></div>
<nav class="soort" aria-label="Soorten nieuwjaarswensen"><div class="b">{chips}</div></nav>
<style>
section{{padding-top:44px}}.in{{margin:8px 0 18px;color:var(--zacht);max-width:66ch}}
section ul{{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:14px}}
li{{background:var(--vlak);border:1px solid var(--rand);border-radius:16px;padding:20px;display:flex;flex-direction:column;justify-content:space-between;gap:18px;transition:border-color .2s}}
li.op{{border-color:#d9a13b;box-shadow:0 0 0 3px #d9a13b66}}li p{{margin:0;font-size:17px;overflow-wrap:break-word}}li small{{color:var(--zacht);font-size:14px;white-space:nowrap}}
.aan:not(:empty),.van:not(:empty){{display:block;font-weight:700;color:var(--goud)}}.aan:not(:empty){{margin-bottom:6px}}.van:not(:empty){{margin-top:8px}}
li div{{display:flex;gap:8px}}li button,.wa{{flex:1;min-height:44px;border-radius:22px;font:700 15px Manrope,sans-serif;display:flex;align-items:center;justify-content:center;cursor:pointer;text-decoration:none}}
.kop{{background:none;border:1.5px solid var(--ink);color:var(--ink)}}.wa{{background:#0f6b3f;color:#fff}}
aside{{margin-top:48px;background:var(--navy);color:#fff;border-radius:20px;padding:28px 24px}}aside .in{{color:#dde3f4}}aside nav{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px}}
aside a{{background:#fff;color:#141b34;border-radius:14px;padding:16px;text-decoration:none;display:grid;gap:2px}}aside b{{font-size:17px}}aside span{{font-size:15px;color:#545b70}}
</style>
<main class="b">{secs.replace('@@CADEAU@@',cad)}
<style>.vraag{{padding-block:52px 56px}}details{{border-top:1px solid var(--rand);padding:4px 0}}details:last-child{{border-bottom:1px solid var(--rand)}}summary{{font-weight:700;font-size:18px;padding:14px 0;cursor:pointer}}details p{{margin:0 0 16px;max-width:68ch}}.vraag h2{{margin-bottom:18px}}
footer{{background:var(--navy);color:#dde3f4;padding-block:28px}}footer a{{display:inline-flex;min-height:44px;align-items:center;margin-right:20px}}
#meld{{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:#f0c56a;color:#141b34;font-weight:700;padding:12px 22px;border-radius:24px;opacity:0;pointer-events:none;transition:opacity .2s;max-width:92vw;z-index:3}}#meld.aanw{{opacity:1}}</style>
<section class="vraag" id="vragen"><h2>Vragen over nieuwjaarswensen</h2>{fq}</section></main>
<footer><div class="b"><a href="https://leukekeuze.nl/">Naar LeukeKeuze</a><a href="https://leukekeuze.nl/kerstwensen/">Kerstwensen</a><a href="https://leukekeuze.nl/verjaardagswensen/">Verjaardagswensen</a></div></footer>
<div id="meld" role="status"></div>
<script>{{
const $=i=>document.getElementById(i),A=$('aan'),V=$('van'),K=[...document.querySelectorAll('li[data-t]')];let tm;
const meld=t=>{{$('meld').textContent=t;$('meld').classList.add('aanw');clearTimeout(tm);tm=setTimeout(()=>$('meld').classList.remove('aanw'),2200)}};
const aanhef=()=>{{const a=A.value.trim();return a?(/[,!.]$/.test(a)?a:a+','):''}};
const kaal=t=>{{const k=t.replace(/^(Lieve (?!schat)[^,]{{2,16}}|Beste collega’s|Broer), /,'');return k[0].toUpperCase()+k.slice(1)}};
const tekst=li=>[aanhef(),aanhef()?kaal(li.dataset.t):li.dataset.t,V.value.trim()].filter(Boolean).join('\\n\\n');
const werk=()=>{{for(const li of K){{li.querySelector('.aan').textContent=aanhef();li.querySelector('.van').textContent=V.value.trim();if(kaal(li.dataset.t)!==li.dataset.t)li.querySelector('.t').textContent=aanhef()?kaal(li.dataset.t):li.dataset.t;li.querySelector('.wa').href='https://wa.me/?text='+encodeURIComponent(tekst(li))}}
try{{localStorage.setItem('nj-aan',A.value);localStorage.setItem('nj-van',V.value)}}catch(e){{}}}};
try{{A.value=localStorage.getItem('nj-aan')||'';V.value=localStorage.getItem('nj-van')||''}}catch(e){{}}
A.addEventListener('input',werk);V.addEventListener('input',werk);werk();
document.addEventListener('click',async e=>{{const b=e.target.closest('.kop');if(!b)return;
try{{await navigator.clipboard.writeText(tekst(b.closest('li')));meld('Gekopieerd, plakken maar')}}catch(x){{meld('Kopiëren lukte niet. Houd de tekst ingedrukt.')}}}});
const KZ=K.filter(l=>!l.closest('#steun,#engels,#christelijk,#zakelijk,#liefde,#familie'));let vorig;
$('kies').addEventListener('click',()=>{{let l;do l=KZ[Math.floor(Math.random()*KZ.length)];while(l===vorig);vorig=l;K.forEach(k=>k.classList.remove('op'));l.classList.add('op');l.scrollIntoView({{block:'center'}})}});
const n=new Date(),v=new Date(n.getFullYear(),n.getMonth(),n.getDate()),d=Math.round((new Date(2027,0,1)-v)/864e5);
if(d>0){{$('tel').innerHTML='<b>'+d+'</b> '+(d===1?'dag':'dagen')+' tot 2027'}}
}}</script></body></html>'''
open('/home/claude/nieuwjaar/index.html','w').write(page)
print(N, len(page)//1024,'KB')
