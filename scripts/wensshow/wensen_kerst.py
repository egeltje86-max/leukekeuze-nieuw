W=[
("lief","Warm en lief","Lieve kerstwensen","Voor iemand die een klein lichtje verdient.",[
"Voor jou brandt er vandaag een lampje extra. Een hele warme kerst!",
"Ik wens je een kerst waarin niemand op de klok kijkt en iedereen blijft zitten.",
"Als ik mocht kiezen wat er onder je boom lag, was het rust, geluk en een lange lachbui.",
"Zoveel lichtjes, en toch denk ik aan jou. Fijne kerstdagen, lieverd.",
"Een kerst zo zacht als verse sneeuw, dat gun ik je. Met heel veel liefs.",
"Wat was het fijn om jou dit jaar in mijn leven te hebben. Geniet van je kerst!"]),
("grappig","Grappig","Grappige kerstwensen","Voor wie eerst lacht en dan pas zijn cadeaus uitpakt.",[
"Fijne kerst! Ik heb de lampjes zelf uit de knoop gehaald, dus kijk er alsjeblieft lang naar.",
"Dit is je kerstcadeau. Ruilen kan niet, het bonnetje ben ik kwijt.",
"Vandaag telt een toetje gewoon als groente. Vrolijk kerstfeest!",
"Ik wens je een kerst zonder aangebrande kalkoen en zonder politiek aan tafel.",
"De Kerstman past niet door jouw schoorsteen, dus nu moet je het met mij doen. Fijne kerst!"]),
("familie","Familie","Kerstwensen voor familie","Voor thuis, voor opa en oma en voor wie er dit jaar niet bij kan zijn.",[
"Lieve familie, zet vast een stoel klaar en schep maar op. Fijne kerst allemaal!",
"Lieve opa en oma, een dikke kerstkus van ons, en we komen gauw weer koekjes eten.",
"Pap en mam, jullie hebben kerst altijd bijzonder gemaakt. Nu is het onze beurt om jullie te verwennen.",
"Ver weg, maar vandaag toch even aan jouw tafel. Een heel fijne kerst!",
"Voor de liefste kinderen: dat er vannacht heel zachtjes belletjes klinken boven het dak."]),
("collegas","Collega’s en klanten","Kerstwensen voor collega’s en klanten","Kort en netjes, met je eigen naam of bedrijfsnaam eronder.",[
"Fijne kerstdagen! Zet je mail uit en je muziek aan, je hebt het verdiend.",
"Dank je wel voor de fijne samenwerking dit jaar. Geniet van de kerstdagen met iedereen die je lief is.",
"Wij wensen u rustige en gezellige kerstdagen en danken u voor het vertrouwen in ons.",
"Voor het beste team: een kerst zonder deadlines, met twee keer nagerecht."]),
("rustig","Als het moeilijk is","Kerstwensen als het even moeilijk is","Voor iemand die kerst dit jaar anders beleeft.",[
"Kerst is dit jaar anders. Ik denk aan je en steek een kaarsje aan.",
"Je hoeft niet vrolijk te zijn vandaag. Weet alleen dat er iemand aan je denkt.",
"Een klein lichtje voor jou, voor nu en voor de dagen erna. Liefs."]),
]
cad='''<aside><h2>Toch nog een cadeau nodig?</h2><p class="in">Bestellen is krap zo vlak voor kerst. Deze komen per mail of maak je zelf.</p><nav>
<a href="/collectie/last-minute-kerstcadeau/"><b>Cadeaus per mail</b><span>Belevenissen en bonnen</span></a>
<a href="/kleurplaten/kerst/"><b>Kerstkleurplaten</b><span>Gratis om te printen</span></a>
<a href="/dobbelspel/#kerst"><b>Dobbelspel voor kerst</b><span>Met online dobbelsteen</span></a>
<a href="/kerstwensen/"><b>Meer kerstwensen</b><span>Voor op een kaart</span></a></nav></aside>'''
faq=[("Tot wanneer kan ik een kerstwens versturen?","De hele kerst, ook nog op tweede kerstdag. Na de kerst haalt LeukeKeuze deze pagina uit het menu, maar een wens die je al hebt verstuurd blijft te openen.")]
fq=''.join(f'<details{" open" if k==0 else ""}><summary>{q}</summary><p>{a}</p></details>' for k,(q,a) in enumerate(faq))
