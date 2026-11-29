import json, sys
# gebruik: final.py <uit.json> <override.json> <zet-uit.json>
uit = json.load(open(sys.argv[1]))
K = json.load(open(sys.argv[1] + '.kand.json'))
ov = json.load(open(sys.argv[2]))
per = {}
for u in uit:
    per.setdefault(u['cat'], []).append(u)
zet = []
cats = list(dict.fromkeys([u['cat'] for u in uit] + list(ov)))
for c in cats:
    if c in ov:
        keuze = [K[c][i] for i in ov[c]]
    else:
        keuze = per.get(c, [])
    for p in keuze:
        zet.append({'key': p['key'], 'partner': p['partner'], 'cat': c, 'notitie': 'Claude (ronde 2)', 't': p['t'], 'p': p['p'], 'w': p['w']})
json.dump(zet, open(sys.argv[3], 'w'), ensure_ascii=False, indent=0)
print(len(zet), 'keuzes in', len(set(z['cat'] for z in zet)), 'soorten')
