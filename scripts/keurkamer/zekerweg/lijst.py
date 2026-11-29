import json,collections,re
B=json.load(open('basis2.json')); b={p['id']:p for p in B}; c=json.load(open('kand-ids.json'))
src=open('/home/claude/leukekeuze-nieuw/assets/js/data.js').read()
naam={}
for m in re.finditer(r'"slug": "([^"]+)", "naam": "([^"]+)"',src): naam[m.group(1)]=m.group(2)
tot=collections.Counter((p['a'],p['v']) for p in B)
af=collections.Counter((b[i]['a'],b[i]['v']) for i in c)
VOLG=['elektronica','speelgoed','spellen-puzzels','eten-drinken','sport-outdoor','mode-sieraden','wonen','beauty-verzorging','christelijk','tuin-klussen','hobby','koken-tafelen','dieren','boeken-media']
EXTRA=[(r'reisspel|Grab & Go|Keer op Keer Deluxe|Qwirkle Flex|Rummikub Twist|Scrabble met houten|dobbelautomaat|Carcassonne Labyrinth|Cluedo Batman|UNO Teams|UNO Spin|Quickstop Family','Variant of reiseditie van een spel dat er al staat'),
(r'Catan uitbreiding','Uitbreiding, geen los cadeau'),(r'Belgische editie','Belgische editie'),
(r'Animal Yoga|Spy Guy|Geestendans|Mindmaze|Ezelen kaartspel','Onbekend spel; er staan genoeg betere'),
(r'sorteerbakjes|puzzelmat','Puzzelaccessoire, er blijven er genoeg'),(r'Dr\. MUYA|Houten dierenpuzzels voor peuters|Houten puzzels voor peuters','Merkloos (Amazon), er staan betere peuterpuzzels'),
(r'Sinterklaaszak','Inpakzak, geen cadeau'),(r'Dutch Moment Grand','Dubbel: er staan nog twee Dutch Moment-pakketten'),(r'10 grote repen','Grootverpakking, geen cadeau'),
(r'whiskystenen in geschenkdoos|WHISISKEY whiskyglazen','Merkloos (Amazon), er staan betere'),
(r'Badmintonset|Kubb XL','Dubbel: er staan genoeg andere'),(r'La Sportiva','Schoenen in maten'),(r'junior zakmes','Kindermes (geen messen voor kinderen)'),
(r'Dunlop tennisracket','Losse sportspullen, geen cadeau'),(r'dartbord verlichting','Dartverlichting heb je eerder weggehaald'),
(r'kruisketting|Kruishanger','Dubbel: er blijven genoeg kruiskettingen'),(r'voorspelen en begeleidingen','Bladmuziek voor organisten, geen cadeau'),(r'Guido de Bres','Studieboek, geen cadeau'),
(r'Elho Cosy','Dubbel: er blijven genoeg vogelhuisjes'),(r'regenton|whiskyvat|Hangstoel|regisseursstoel|vuurschaal|accuboormachine','Geen cadeau (tuin, klussen of meubel)'),
(r'Weber Gourmet|dutch oven|Keramische kamado','Losse barbecue-onderdelen of dubbel'),
(r'lightpad|kaarsmal|Sojawas|Kleigereedschap|Sieradentangen|letterkralen','Materiaal of gereedschap, geen cadeau'),
(r'Creeper-mok die verandert','Dubbel: dezelfde mok staat er ook bij Ditverzinjeniet'),(r'BK messenset|Vijzel','Keukenspul, geen cadeau'),
(r'Ligmat|voerbak','Dierenbenodigdheden, geen cadeau'),(r'Proraso pre-shave|Elvive|NYX Buttermelt','Los drogisterij-artikel, geen cadeau'),
(r'Sabrina Carpenter.*\(cd\)','Dubbel: de lp staat er ook'),(r'Echo Dot|Echo Studio|Kindle','Hoek die je eerder leeg liet (slimme speakers, e-readers)'),
(r'Deurmat Welcome|kerstballen donkergroen|wandklok|voetenwarmer|nachtkastje-organizer|buitenkerstboom|ijspegels','Gewoon huisspul of buitenverlichting, geen cadeau')]
def reden(p):
    t=p['t'];w=p['w'];a=p['a'];v=p['v']
    if w.startswith('Joybuy'): return 'Joybuy: prijs in de feed klopt niet met de winkel'
    if w.startswith('La Redout'): return 'La Redoute: winkelpagina niet na te kijken'
    if 'Engelstalig' in t: return 'Engelstalig spel'
    if re.search(r'drankspel|drankopdrachten|Shotschaak',t): return 'Drankspel'
    if re.search(r'adventskalender 2025',t): return 'Oude editie (2025)'
    for rx,r in EXTRA:
        if re.search(rx,t): return r
    if a=='eten-drinken' and v in('cognac','gin','likeur','rum','tequila','whisky','wodka','rode-wijn','witte-wijn','rose','prosecco-cava','port-dessertwijn','champagne','sake'):
        return 'Gewone fles, geen echt cadeau' if p['p']<16 else 'Er staan genoeg andere flessen; deze is dubbel of onbekend'
    if a=='eten-drinken': return 'Uit de voorraadkast, geen echt cadeau' if re.search(r'pesto|ragù|olijfolie|kaassaus|Lipton|Pukka|Lavazza|worst|Monin|pornstar|Epicuro',t,re.I) else 'Dubbel of geen echt cadeau'
    if a=='sport-outdoor' and re.search(r'tent|Campingaz|Coleman|kettlebell|Trilplaat|halterbank|dumbbell|buikspier|aerobic|fitnessbal|yoga|Porta Potti|documentenkluis|EcoFlow|noodpakket|picknicktafel',t,re.I): return 'Geen cadeau (kampeer-, fitness- of huisspullen)'
    if a=='sport-outdoor' and re.search(r'overgrip|padelballen|tafeltennisballen',t,re.I): return 'Verbruiksartikel, geen cadeau'
    if a=='sport-outdoor' and re.search(r'HOMCOM|KOTO|Bobypet',t): return 'Merkloos, er zijn betere'
    if a=='elektronica' and v in('consoles','controllers-accessoires','games-nintendo-switch','games-playstation','games','gaming-headsets','gamestoelen','vr-brillen'): return 'Ouder of dubbel; ronde 1 heeft nieuwere in dit vakje'
    if a=='elektronica': return 'Geen echt cadeau of dubbel'
    if a=='mode-sieraden': return 'Kleding of schoenen in maten van een modemerk' if re.search(r'Oliver|T-shirt|Nike|handschoenen',t) else 'Grove tekst'
    if a=='speelgoed': return 'Dubbel of zonder merk; er blijven betere in dit vakje'
    return 'Dubbel of geen echt cadeau'
items=[]
for i in c:
    p=b[i]
    items.append({'k':i,'t':p['t'],'p':p['p'],'w':p['w'],'r':reden(p),'beeld':p['beeld'],'a':p['a'],'v':p['v'],
      'vn':naam.get(p['v'],p['v'].replace('-',' ').capitalize()),'blijft':tot[(p['a'],p['v'])]-af[(p['a'],p['v'])]})
items.sort(key=lambda x:(VOLG.index(x['a']),x['vn'],x['p']))
json.dump(items,open('zeker.json','w'),ensure_ascii=False)
print(len(items)); print(collections.Counter(x['r'] for x in items).most_common())
