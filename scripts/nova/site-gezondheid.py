"""Gezondheidsrapport van LeukeKeuze, voor Nova en Marius (30-11-2026, opdracht Marius: 'zet het in een bestand waar Nova bij kan,
zodat ze kan controleren of alles goed gaat met de site en waar nodig kan fixen').

Draait op de laptop (Taakplanner 'LeukeKeuze gezondheid voor Nova': 09:55, 11:40, 14:40 en 20:50) en schrijft
  G:\\Mijn Drive\\LeukeKeuze voor Nova\\SITE-GEZONDHEID.txt
Leest alleen: de openbare GitHub-API (geen sleutel), de live site, de Taakplanner, en logboeken op de laptop.
Leest nooit sleutels of wachtwoorden. Alleen standaard-Python.
Gebruik: python -I site-gezondheid.py [--toon]   (--toon = ook op het scherm)
Kopie in git: scripts/nova/site-gezondheid.py"""
import datetime as dt, json, os, re, shutil, subprocess, sys, time, urllib.request

HOME = os.path.expanduser('~'); DOC = os.path.join(HOME, 'Documents')
KLOON = os.path.join(DOC, 'LeukeKeuze-Zoekindex')
UIT = r'G:\Mijn Drive\LeukeKeuze voor Nova\SITE-GEZONDHEID.txt'
REPO = 'egeltje86-max/leukekeuze-nieuw'
ACTIONS = 'https://github.com/%s/actions' % REPO
nu = dt.datetime.now()
R = []  # (niveau, onderdeel, tekst, wat te doen); niveau: 'goed', 'let op', 'ALARM', 'info'


def zet(niveau, onderdeel, tekst, doen=''):
    R.append((niveau, onderdeel, tekst, doen))


def haal(url, timeout=25, als_json=True):
    h = {'User-Agent': 'LeukeKeuze-gezondheid/1.0'}
    if 'api.github.com' in url: h['Accept'] = 'application/vnd.github+json'
    with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=timeout) as r:
        data = r.read()
        return json.loads(data) if als_json else data.decode('utf-8', 'replace')


def gh_tijd(s):
    return dt.datetime.fromisoformat(s.replace('Z', '+00:00')).astimezone().replace(tzinfo=None)


def uren(t):
    return (nu - t).total_seconds() / 3600


def tijd(t):
    return t.strftime('%d-%m %H:%M')


def lees(pad, standaard=None):
    try:
        with open(pad, encoding='utf-8-sig') as f: return f.read()
    except Exception: return standaard


# ---------- 1. GitHub: piloot, uploaden, pins ----------
def runs(wf, n=6):
    return haal('https://api.github.com/repos/%s/actions/workflows/%s/runs?per_page=%d' % (REPO, wf, n)).get('workflow_runs', [])


def melding(run):
    try:
        jobs = haal(run['jobs_url']).get('jobs', [])
        if not jobs: return ''
        ann = haal(jobs[0]['check_run_url'] + '/annotations')
        for a in ann:
            if a.get('title') in ('Piloot', 'Reparatie'): return ' '.join((a.get('message') or '').split())
        for a in ann:
            if a.get('annotation_level') == 'failure': return ' '.join((a.get('message') or '').split())[:300]
    except Exception: pass
    return ''


def advies_piloot(m):
    if 'seowacht' in m:
        return ('De piloot hield de site tegen omdat er in één keer meer dan 500 pagina\'s bij of af gingen (meestal bol die veel '
                'cadeaus tegelijk weghaalt of terugzet). Dat is een veiligheidsslot, geen storing. Alleen als Marius akkoord is: '
                'Actions > Piloot dagelijks > Run workflow > vink "GO van Marius ... seowacht" aan > Run workflow.')
    if 'herstel.json' in m:
        return 'De reparatie in herstel.json klopt niet (zie de tekst hierboven). Verbeter het bestand op de tak en start de reparatie opnieuw.'
    if 'pushen mislukte' in m or 'niet mergen' in m:
        return 'Botsing met een andere upload op hetzelfde moment. Gewoon opnieuw: Actions > Piloot dagelijks > Run workflow (zonder vinkjes).'
    if 'Bouwen mislukt' in m:
        return 'De bouw liep vast. Eén keer opnieuw: Run workflow. Mislukt het weer: niets doen, de site blijft online met de stand van gisteren. Melden aan Claude als die terug is.'
    if 'NIET schoon' in m:
        return ('Een controle sloeg aan (zie tussen haakjes welke). De site blijft online met de stand van de vorige keer. Eén keer opnieuw '
                'proberen mag (Run workflow). Blijft het: niet zelf in de code gaan zitten, opschrijven voor Claude.')
    return 'Geen duidelijke reden (vaak een storing bij GitHub). Open de run en klik "Re-run all jobs".'


def github():
    try:
        rs = runs('piloot.yml', 8)
    except Exception as e:
        zet('let op', 'Piloot op GitHub', 'GitHub was niet te bereiken (%s).' % str(e)[:80], 'Later nog eens kijken; zelf kijken kan op ' + ACTIONS)
        return
    lopend = [r for r in rs if r.get('status') != 'completed']
    klaar = [r for r in rs if r.get('status') == 'completed']
    if lopend:
        zet('info', 'Piloot op GitHub', 'Draait nu (gestart %s).' % tijd(gh_tijd(lopend[0]['run_started_at'] or lopend[0]['created_at'])))
    if klaar:
        r = klaar[0]; t = gh_tijd(r.get('run_started_at') or r['created_at']); m = melding(r)
        if r.get('conclusion') == 'success':
            zet('goed', 'Piloot op GitHub', 'Laatste run %s gelukt. %s' % (tijd(t), m.replace('PILOOT: ', '')))
            if 'MELDEN:' in m:
                zet('info', 'Piloot meldt', m.split('MELDEN:', 1)[1].strip(),
                    'Meestal geen actie nodig (bijv. grote prijssprongen die de piloot al heeft overgenomen).')
        else:
            zet('ALARM', 'Piloot op GitHub', 'Laatste run %s MISLUKT (%s). %s' % (tijd(t), r.get('conclusion'), m.replace('PILOOT: ', '')),
                advies_piloot(m) + ' Link: ' + r.get('html_url', ACTIONS))
            mis = 0
            for x in klaar:
                if x.get('conclusion') == 'success': break
                mis += 1
            if mis >= 3: zet('ALARM', 'Piloot op GitHub', '%d keer achter elkaar mislukt. Marius moet ernaar kijken.' % mis, advies_piloot(m))
    # wanneer stond er voor het laatst iets live (logboek op main; tijden van GitHub zijn UTC, ongeveer een uur eerder)
    try:
        log = haal('https://raw.githubusercontent.com/%s/main/PILOOT-LOGBOEK.md' % REPO, als_json=False)
        live = [l for l in log.splitlines() if 'live gezet' in l]
        if live:
            mm = re.match(r'- (\d{4}-\d{2}-\d{2} \d{2}:\d{2})', live[-1])
            if mm:
                t = dt.datetime.strptime(mm.group(1), '%Y-%m-%d %H:%M') + dt.timedelta(hours=1)
                if uren(t) > 30:
                    zet('let op', 'Site bijgewerkt', 'De piloot zette de site voor het laatst live op %s (%d uur geleden).' % (tijd(t), uren(t)),
                        'Kijk bij de piloot hierboven waarom. Staat de laptop uit, dan zijn er geen nieuwe prijzen om toe te passen.')
                else:
                    zet('goed', 'Site bijgewerkt', 'Laatst live gezet door de piloot: %s.' % tijd(t))
    except Exception: pass
    for wf, naam, ernst in (('pages.yml', 'Website uploaden', 'ALARM'), ('pins.yml', 'Pinterest-pins', 'let op')):
        try:
            k = [r for r in runs(wf, 5) if r.get('status') == 'completed']
            if not k: continue
            r = k[0]; t = gh_tijd(r.get('run_started_at') or r['created_at'])
            if r.get('conclusion') == 'success': zet('goed', naam, 'Laatste keer %s gelukt.' % tijd(t))
            elif r.get('conclusion') == 'cancelled': zet('info', naam, 'Laatste keer %s afgebroken (er kwam een nieuwere achteraan).' % tijd(t))
            else:
                zet(ernst, naam, 'Laatste keer %s MISLUKT.' % tijd(t),
                    'Open de run en klik "Re-run failed jobs" (komt vaak door een storing bij GitHub). Link: ' + r.get('html_url', ACTIONS))
        except Exception: pass


# ---------- 2. De live site ----------
def site():
    try:
        t0 = time.time(); html = haal('https://leukekeuze.nl/', als_json=False); sec = time.time() - t0
        if len(html) > 5000 and 'LeukeKeuze' in html: zet('goed', 'Website', 'leukekeuze.nl doet het (%.1f seconden).' % sec)
        else: zet('ALARM', 'Website', 'leukekeuze.nl geeft een lege of vreemde pagina.', 'Kijk op https://www.githubstatus.com (GitHub Pages). Is daar alles groen: Website uploaden opnieuw starten.')
    except Exception as e:
        zet('ALARM', 'Website', 'leukekeuze.nl reageert niet (%s).' % str(e)[:80], 'Kijk op https://www.githubstatus.com (GitHub Pages). Is daar alles groen: Actions > Website uploaden > Run workflow.')
    try:
        pn = haal('https://leukekeuze.nl/assets/data/prijzen-nu.json?t=%d' % time.time())
        zet('info', 'Prijzen van vandaag', '%d prijzen of voorraad direct op de site via de prijswacht (bestand van %s).' % (len(pn.get('p') or {}), (pn.get('gemaakt') or '?').replace('T', ' ')))
    except Exception: pass


# ---------- 3. De laptop ----------
VERWACHT = {  # taak: (naam voor mensen, hooguit zoveel uur sinds de laatste keer)
    'LeukeKeuze zoekindex': ('Ochtendrun 09:00 (prijzen, voorraad, feeds)', 26),
    'LeukeKeuze prijswacht': ('Prijswacht 12:30, 16:30, 20:30', 17),
    'LeukeKeuze IndexNow': ('Bing en ChatGPT seintje 11:30, 14:30, 20:45', 26),
    'LeukeKeuze cijfers voor Nova': ('Cijfers voor Nova 09:50', 26),
    'LeukeKeuze Control Room': ('LeukeKeuze-overzicht 07:40', 26),
    'LeukeKeuze commissie': ('Commissie per winkel (maandag)', 200),
}


def taken():
    ps = ("Get-ScheduledTask | Where-Object { $_.TaskName -like 'LeukeKeuze*' -and $_.State -ne 'Disabled' } | ForEach-Object { "
          "$i = $_ | Get-ScheduledTaskInfo; [pscustomobject]@{n=$_.TaskName; s=[string]$_.State; "
          "l=$i.LastRunTime.ToString('s'); r=$i.LastTaskResult} } | ConvertTo-Json")
    try:
        p = subprocess.run(['powershell', '-NoProfile', '-Command', ps], capture_output=True, text=True, timeout=90)
        lijst = json.loads(p.stdout or '[]'); lijst = lijst if isinstance(lijst, list) else [lijst]
    except Exception as e:
        zet('let op', 'Taken op de laptop', 'Kon de Taakplanner niet lezen (%s).' % str(e)[:80]); return
    per = {x['n']: x for x in lijst}
    for n, (naam, maks) in VERWACHT.items():
        x = per.get(n)
        if not x: zet('let op', naam, 'Taak "%s" bestaat niet of staat uit.' % n, 'Opschrijven voor Claude.'); continue
        try: t = dt.datetime.fromisoformat(x['l'])
        except Exception: t = None
        r = x.get('r')
        if r == 267009: zet('goed', naam, 'Draait nu.'); continue
        if t is None or t.year < 2020 or uren(t) > maks:
            zet('let op', naam, 'Niet gedraaid sinds %s.' % (tijd(t) if t and t.year > 2020 else 'onbekend'),
                'Stond de laptop uit? Laptop aanzetten; de taak haalt het dan vanzelf in.'); continue
        if r in (0, 267011): zet('goed', naam, 'Laatste keer %s gelukt.' % tijd(t))
        else: zet('let op', naam, 'Laatste keer %s eindigde met foutcode %s.' % (tijd(t), r),
                  'Eén keer is niet erg. Blijft het: opschrijven voor Claude.')


def laptop_bestanden():
    # ochtendrun: logboek van de feeds
    log = lees(os.path.join(DOC, 'zoekindex-feeds', 'logboek.txt'), '') or ''
    regels = [l for l in log.splitlines() if l.strip()]
    vandaag = nu.strftime('%Y-%m-%d')
    online = [l for l in regels if 'online gezet' in l]
    if online:
        laatst = online[-1][:16]
        if online[-1].startswith(vandaag): zet('goed', 'Ochtendrun', 'Vandaag gelukt en online gezet (%s).' % laatst[11:])
        elif nu.hour >= 11: zet('let op', 'Ochtendrun', 'Vandaag nog niet online gezet (laatste keer %s).' % laatst,
                                'Laptop aan? De ochtendrun haalt het in zodra de laptop aan staat.')
        else: zet('info', 'Ochtendrun', 'Laatste keer %s; die van vandaag draait om 09:00 of zodra de laptop aan staat.' % laatst)
        fout = [l for l in regels if l.startswith(vandaag) and re.search(r'FOUT|mislukt|Traceback', l)]
        if fout: zet('info', 'Ochtendrun meldt', '%d regels met een fout vandaag, bijv.: %s' % (len(fout), fout[-1][:160]),
                     'Een losse winkelfeed die faalt is niet erg (de oude versie blijft).')
    # bol-feeds
    bol = lees(os.path.join(DOC, 'LeukeKeuze-Bol', 'feeds', 'laatst-vernieuwd.txt'), '') or ''
    mm = re.match(r'(\d{4}-\d{2}-\d{2} \d{2}:\d{2})', bol.strip())
    if mm:
        t = dt.datetime.strptime(mm.group(1), '%Y-%m-%d %H:%M')
        mis = re.search(r'mislukt:\s*(.*)', bol); mis = (mis.group(1).strip() if mis else '')
        if uren(t) > 50: zet('let op', 'bol-feeds', 'Voor het laatst ververst op %s.' % tijd(t),
                             'Marius: dubbelklik VERNIEUW-BOL-FEEDS.cmd in Documenten > LeukeKeuze-Bol en volg wat het venster vraagt.')
        elif mis: zet('let op', 'bol-feeds', 'Ververst op %s, maar mislukt: %s.' % (tijd(t), mis), 'Morgen probeert de ochtendrun het opnieuw.')
        else: zet('goed', 'bol-feeds', 'Ververst op %s.' % tijd(t))
    # prijswacht
    try:
        pw = json.loads(lees(os.path.join(KLOON, 'keurkamer', 'nazorg', 'prijswacht-laatste.json'), '{}') or '{}')
        t = dt.datetime.fromisoformat(pw.get('gemaakt', '')[:16])
        zet('goed' if uren(t) < 17 else 'let op', 'Prijswacht (rapport)', 'Laatste rapport %s.' % tijd(t),
            '' if uren(t) < 17 else 'Laptop aan? Draait om 12:30, 16:30 en 20:30.')
    except Exception: pass
    # 2-12-2026: is het laatste rapport van de laptop ook echt door de piloot toegepast? (op 1-12 sloeg GitHub de piloot over
    # en zei dit rapport toch 'alles goed')
    try:
        tg = haal('https://raw.githubusercontent.com/%s/main/keurkamer/nazorg/toegepast.json?t=%d' % (REPO, int(time.time())))
        for bestand, sleutel, naam in (('wacht-laatste.json', 'gemaakt', 'Ochtendrapport'), ('prijswacht-laatste.json', 'prijswacht', 'Prijswacht-rapport')):
            st = (json.loads(lees(os.path.join(KLOON, 'keurkamer', 'nazorg', bestand), '{}') or '{}').get('gemaakt') or '')[:16]
            if not st: continue
            t = dt.datetime.fromisoformat(st)
            if st == (tg.get(sleutel) or '')[:16]: zet('goed', naam + ' toegepast', 'Rapport van %s staat op de site.' % tijd(t))
            elif uren(t) > 4: zet('let op', naam + ' toegepast', 'Rapport van %s is nog niet door de piloot toegepast (%d uur oud).' % (tijd(t), uren(t)),
                                   'Start de piloot met de hand: ' + ACTIONS + '/workflows/piloot.yml > Run workflow > Run workflow (zonder vinkjes).')
            else: zet('info', naam + ' toegepast', 'Rapport van %s wacht op de volgende beurt van de piloot.' % tijd(t))
    except Exception: pass
    # IndexNow
    ix = [l for l in (lees(os.path.join(DOC, 'LeukeKeuze-Ochtendoverzicht', 'indexnow-log.txt'), '') or '').splitlines() if 'klaar' in l]
    if ix:
        zet('info', 'Bing en ChatGPT (IndexNow)', ix[-1][:160])
    # 2-1-2027: de echte foutregel erbij (foutcode 1 alleen zei niets); alleen als er daarna geen goede beurt meer was
    alle = [l for l in (lees(os.path.join(DOC, 'LeukeKeuze-Ochtendoverzicht', 'indexnow-log.txt'), '') or '').splitlines() if l.strip()]
    if alle and re.search(r'FOUT|STOP', ' '.join(alle[-2:])):
        fr = [l for l in alle[-2:] if re.search(r'FOUT|STOP', l)][-1]
        geen_net = re.search(r'getaddrinfo|11001|unreachable|timed out', fr)
        zet('let op', 'Bing en ChatGPT (IndexNow) fout', fr[:260],
            ('De laptop had geen internet. ' if geen_net else '') + 'De pagina\'s blijven bewaard en gaan de volgende beurt vanzelf mee.')
    # schijf
    try:
        vrij = shutil.disk_usage('C:\\').free / 1e9
        if vrij < 5: zet('ALARM', 'Schijf van de laptop', 'Nog maar %.0f GB vrij.' % vrij, 'Ruimte maken (bijv. Downloads of oude spellen); de ochtendrun heeft ruimte nodig.')
        elif vrij < 15: zet('let op', 'Schijf van de laptop', 'Nog %.0f GB vrij.' % vrij, 'Binnenkort ruimte maken.')
        else: zet('goed', 'Schijf van de laptop', '%.0f GB vrij.' % vrij)
    except Exception: pass


def schrijf():
    alarm = sum(1 for r in R if r[0] == 'ALARM'); letop = sum(1 for r in R if r[0] == 'let op')
    kop = 'ALLES GOED' if not alarm and not letop else ('ALARM: %d, let op: %d' % (alarm, letop) if alarm else 'LET OP: %d punt(en)' % letop)
    teken = {'goed': '[OK]   ', 'let op': '[!]    ', 'ALARM': '[ALARM]', 'info': '[i]    '}
    uit = ['LeukeKeuze: gezondheid van de site', '=' * 34,
           'Stand: %s' % kop,
           'Gemaakt op: %s (op de laptop van Marius)' % nu.strftime('%d-%m-%Y %H:%M'),
           'Wordt gemaakt om 09:55, 11:40, 14:40 en 20:50 als de laptop aan staat. Is deze datum ouder dan een dag, dan staat de laptop uit.',
           'Uitleg en wat je mag doen: OVERDRACHT - zo draait LeukeKeuze vanaf 3 december.md (deze map).', '']
    for volg in ('ALARM', 'let op', 'goed', 'info'):
        for n, o, t, d in R:
            if n != volg: continue
            uit.append('%s %s: %s' % (teken[n], o, t))
            if d: uit.append('          Wat te doen: %s' % d)
    uit += ['', 'Alle taken op GitHub (openbaar): ' + ACTIONS, 'De site: https://leukekeuze.nl', '']
    tekst = '\n'.join(uit)
    if '--toon' in sys.argv: print(tekst)
    try:
        os.makedirs(os.path.dirname(UIT), exist_ok=True)
        tmp = UIT + '.tmp'
        with open(tmp, 'w', encoding='utf-8') as f: f.write(tekst)
        os.replace(tmp, UIT)
    except Exception as e:
        print('Kon niet schrijven naar Drive:', e)
    try:
        with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'site-gezondheid-log.txt'), 'a', encoding='utf-8') as f:
            f.write('%s %s\n' % (nu.strftime('%Y-%m-%d %H:%M'), kop))
    except Exception: pass


if __name__ == '__main__':
    for stap in (github, site, taken, laptop_bestanden):
        try: stap()
        except Exception as e: zet('info', 'Rapport', 'Onderdeel %s kon niet worden nagekeken (%s).' % (stap.__name__, str(e)[:80]))
    schrijf()
