# Etalages (3-12-2026, opdracht Nova via Marius: 'Project NOVA – Etalage')

Een pagina `/etalage/` met vijf etalages en een klein blok van 6 cadeaus op de homepage.
**Live voor iedereen sinds 3-12-2026 15:34 (GO Marius)**: `/etalage/` in het menu (Meer), in Google en de sitemap; homepageblok voor iedereen. Zelf zonder blok: `?proef=etalages-uit`.

## De vijf etalages

| slug | naam op de site | wie kiest |
|---|---|---|
| favorieten | Onze favorieten | Nova (in de editie) |
| ontdekkingen | Bijzondere ontdekkingen | Nova |
| nieuw | Nieuw in de collectie | de site zelf: wat de laatste 21 dagen op de site kwam (veld `sinds`), hooguit 2 per afdeling, geen drank, grove grappen of kaartjes |
| klein | Kleine cadeaus, groot plezier | Nova, alles tot en met € 10 |
| anders | Buiten de gebaande paden | Nova |

'NOVA's favorieten' heet op de site 'Onze favorieten': bezoekers kennen Nova niet, en op de site staat alleen 'Marius'.

## Beheer (voor Nova)

1. In Google Drive, map `LeukeKeuze voor Nova\etalage`:
   - `cadeaus-voor-de-etalage.csv`: alle cadeaus die nu te koop zijn (id, titel, prijs, winkel, afdeling, sinds, pagina). Elke ochtend vers.
   - `huidige-editie.json`: de editie die nu op de site staat. Kopieer hem als begin.
2. Zet een nieuwe editie als `volgende-editie.json` in die map (zelfde vorm). Per product `["id", "reden"]`.
3. Elke ochtend om 09:35 keurt de laptop hem (`scripts/etalages/sync.py` → `maak.js`). De uitslag staat in `uitslag.txt`:
   - **GOED**: hij gaat in git, de piloot zet hem de volgende ochtend op de site.
   - **NIET GOED**: per fout een regel; op de site verandert niets. Verbeteren en opnieuw neerzetten.

## Regels (maak.js houdt ze tegen)

- Alleen goedgekeurde producten van de site; wat de prijswacht vandaag 'niet meer te koop' noemt telt niet.
- Geen product twee keer in één editie.
- Elke etalage 6 tot 24 producten, minstens 4 afdelingen, hooguit 3 uit dezelfde afdeling.
- Minstens 3 van de 4 prijsklassen (tot € 10, tot € 25, tot € 50, daarboven); niet voor een etalage met `max`.
- Samen minstens 8 afdelingen.
- Reden 20 tot 140 tekens, zonder 'populair', 'bestseller', 'reviews', 'korting', percentages, 'beste' en dergelijke (we verzinnen geen populariteit).
- `home`: precies 6 ids die ook in de editie staan, uit minstens 4 afdelingen.
- Een product dat na het keuren uitverkocht raakt, laat de site vanzelf weg (prijswacht `w:1` of status).

## Volgorde op de pagina

Niet helemaal willekeurig: de volgorde van Nova blijft staan. 'Verras me' kiest één willekeurig cadeau uit wat er nu te zien is (met het filter erbij).

## Tellingen (GoatCounter, gebeurtenissen)

| pad | wanneer |
|---|---|
| `/etalage/` | bezoek aan de pagina (gewone paginateller) |
| `etalage/naar/<slug>` | tik op een etalageknop bovenaan |
| `etalage/filter/<afdeling>` | tik op een filter |
| `etalage/verras` | tik op Verras me |
| `etalage/bewaar/<slug>/<id>` | hartje aan (niet bij uitzetten) |
| `etalage/product/<slug>/<id>` | tik op foto of naam (naar de productpagina) |
| `etalage/winkel/<slug>/<id>` | tik op 'Koop nu' |
| `klik/<winkel>/<id>`, `bron/etalage/kaartknop/<winkel>` | de gewone tellingen van elke winkelklik (al bestaand) |

Niet dubbel tellen: `etalage/winkel/...` en `klik/...` zijn dezelfde klik; tel voor verkoop alleen `klik/`, voor de etalages `etalage/winkel/`. `<slug>` is `home` voor het blok op de homepage.

## Bestanden

- `scripts/etalages/editie.json`: de editie (bron).
- `scripts/etalages/maak.js`: keurt en schrijft `assets/js/etalages.js` (draait ook aan het begin van elke bouw; niet goed = de vorige blijft).
- `scripts/etalages/sync.py`: Drive ↔ git op de laptop.
- `assets/js/app.js`: blok 'ETALAGES' (`etalagePagina`, `etalageHomeBlok`), regel in de router, haak `LK_STRAAT_NA_ETALAGE`.
- `assets/css/licht.css`: blok 'ETALAGES'.
- `sjabloon.html`: laadt `etalages.js` alleen op `/` en `/etalage/`.
- `scripts/maak-paginas.js`: `etalage` in MAPPEN en GEEN_INDEX (testversie), `etalages` in de versienummers.

## Live zetten (pas na GO van Marius)

1. `window.LK_ETALAGES_LIVE = true` (homepageblok voor iedereen) of `ETL_HOME` aanpassen in app.js.
2. `etalage` uit `GEEN_INDEX` in `maak-paginas.js` (dan in de sitemap en in Google).
3. Een link in het menu (Cadeau-ideeën) en eventueel in llms-bron.txt.
Uit: `window.LK_ETALAGES_UIT = true` (pagina weg, homeblok weg).
