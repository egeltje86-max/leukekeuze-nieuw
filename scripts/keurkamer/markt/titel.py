import re, html
GEN=re.compile(r'^(speelgoed|cadeau|cadeau idee|cadeautip|kado|gift|giftset idee|origineel cadeau|leuk cadeau|nederlandstalig|nl|nl versie|vanaf \d+ jaar|\d+ jaar|voor kinderen|voor jongens en meisjes|jongens en meisjes|jongens|meisjes|kinderen|unisex|educatief speelgoed|educatief|kerstcadeau|sinterklaas( cadeau)?|verjaardag(scadeau)?|cadeau voor (hem|haar|mannen|vrouwen|kinderen)|perfect cadeau|ideaal cadeau|black friday deal!?|laatste stuks|\d+% korting|officieel gelicentieerd|uniek(e)? (kado|cadeau).*|.*cadeau ?idee.*|per post.*|brievenbus ?(kado|cadeau)|gratis verzending|snel geleverd|nieuw!?|officieel|bordspel|kaartspel|spel|partyspel|familiespel|gezelschapsspel|speelgoed voor kinderen|babyspeelgoed|knuffel|knuffels|pluche)$', re.I)
KEEPCAPS={'LEGO','DUPLO','PS5','PS4','LED','USB','DIY','XL','XXL','NBA','DC','RC','UV','TV','BBQ','DJI','JBL','HEMA','VTech','KPOP','HUNTR/X','RGB','ABBA','AVI','EHBO','RTR','RTF','FC','EA','UGEARS','PDC','UNO','GPO','ROG','ASUS','FSC','BTS','BMW','DS','3DS','NFC','4K','HD','UK','EU','USA','II','III','IV','KMD','HORI','MY','TCG','EX','GX','SNES','NES','HP','AMG','F1','WRC'}
def caps(w):
    core=re.sub(r'[^A-Za-z]','',w)
    if len(core)>=4 and core.isupper() and w.upper() not in KEEPCAPS and core not in KEEPCAPS:
        return w[0]+w[1:].lower()
    return w
def schoon(t):
    t=html.unescape(t or '').replace(' ',' ')
    t=re.sub(r'[®™©]','',t); t=t.replace('Â','')
    t=re.sub(r'\s*\|\s*\d+%\s*korting.*$','',t,flags=re.I)
    t=re.sub(r'\s*(LAATSTE STUKS|Black Friday Deal!?)\s*','',t,flags=re.I)
    t=re.sub(r'\s+',' ',t).strip(' -|,')
    segs=[s.strip() for s in re.split(r'\s+[-–|]\s+|\s*\|\s*',t) if s.strip()]
    out=[]
    for s in segs:
        if out and GEN.match(s.strip(' .!')): continue
        cand=' - '.join(out+[s]) if out else s
        if out and len(cand)>72: break
        out.append(s)
        if len(' - '.join(out))>=48: break
    t=' - '.join(out)
    # dubbele merknaam vooraan ('Jumbo - Stratego' -> 'Jumbo Stratego')
    m=re.match(r'^([A-Z][\w&\']{1,15}) - (.+)$',t)
    if m and len(m.group(1))<=12 and ' ' not in m.group(1): t=m.group(1)+' '+m.group(2)
    t=' '.join(caps(w) for w in t.split())
    if len(t)>85:
        t=t[:85]; t=t[:t.rfind(' ')].rstrip(' -,(')
    t=re.sub(r'\(\s*$','',t).strip()
    if t.count('(')>t.count(')'): t=t[:t.rfind('(')].strip()
    return t[0].upper()+t[1:] if t else t
