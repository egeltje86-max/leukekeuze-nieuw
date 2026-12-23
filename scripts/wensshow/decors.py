import random,math
R=random.Random(5)
Y='#ffd98a'
def rij(y0,y1,kl,n=80,mx=1190): return ''.join(f'<rect x="{R.randint(0,mx)}" y="{R.randint(y0,y1)}" width="{R.randint(14,60)}" height="3" rx="1.5" fill="{R.choice(kl)}" opacity="{R.choice([.2,.35,.55])}"/>' for _ in range(n))
def raam(x,y,w=12,h=18,k='#0d1734'): return f'<rect class="r" x="{x}" y="{y}" width="{w}" height="{h}" rx="1.5" fill="{Y}"/><path d="M{x+w/2} {y}v{h}M{x} {y+h/2}h{w}" stroke="{k}" stroke-width="1.6"/>'
def den(x,b,h,k,sn=''):
    s=f'<path d="M{x-4} {b}v-14h8v14z" fill="#3a2a35"/>'
    for i in range(3):
        t=b-10-h*(.3*i); w=h*(.34-.075*i); s+=f'<path d="M{x-w:.0f} {t:.0f}Q{x} {t+7:.0f} {x+w:.0f} {t:.0f}L{x} {t-h*.42:.0f}z" fill="{k}"/>'
        if sn: s+=f'<path d="M{x-w*.5:.0f} {t-h*.21:.0f}L{x} {t-h*.42:.0f}L{x+w*.5:.0f} {t-h*.21:.0f}Q{x+w*.2:.0f} {t-h*.15:.0f} {x} {t-h*.2:.0f}Q{x-w*.25:.0f} {t-h*.14:.0f} {x-w*.5:.0f} {t-h*.21:.0f}z" fill="{sn}"/>'
    return s
def hut(x,b,w,h,k,dak,sn=''):
    s=f'<path d="M{x} {b}v-{h}h{w}v{h}z" fill="{k}"/><path d="M{x+w*.72:.0f} {b-h-34}h12v26h-12z" fill="{dak}"/><path d="M{x-10} {b-h+3}L{x+w/2} {b-h-w*.42:.0f}L{x+w+10} {b-h+3}z" fill="{dak}"/>'
    if sn: s+=f'<path d="M{x-12} {b-h+4}L{x+w/2} {b-h-w*.42-5:.0f}L{x+w+12} {b-h+4}q-7 7-14 0L{x+w/2} {b-h-w*.42+13:.0f}L{x+12} {b-h+4}q-8 7-24 0z" fill="{sn}"/>'
    m=x+w/2
    return s+raam(x+10,b-h+16,14,18,k)+raam(x+w-24,b-h+16,14,18,k)+f'<path d="M{m-8} {b}v-28q8-9 16 0v28z" fill="#0d1734"/>'
def wilg(x,b):
    s=f'<path d="M{x-8} {b}q5-24 0-44h16q-5 20 2 44z" fill="#10183a"/>'
    for a in range(-70,71,14): s+=f'<path d="M{x} {b-42}q{a*.25:.0f}-26 {a*.62:.0f}-{58-abs(a)*.3:.0f}" stroke="#10183a" stroke-width="3" fill="none" stroke-linecap="round"/>'
    return s

# --- molen
wk=''.join(f'<g transform="rotate({a} 600 292)"><path d="M598 292V186h4v106z" fill="#e9dcc3"/><path d="M602 194h22v84h-22z" fill="#c9b78f"/><path d="M602 208h22M602 222h22M602 236h22M602 250h22M602 264h22M613 194v84" stroke="#5a4a3a" stroke-width="2"/></g>' for a in (45,135,225,315))
molen=f'''<path d="M0 400Q150 376 330 394T700 388T1200 396V460H0z" fill="#232f63"/>{''.join(f'<ellipse cx="{x}" cy="392" rx="{R.randint(20,44)}" ry="{R.randint(12,24)}" fill="#1d2856"/>' for x in range(10,1200,52))}
<path d="M0 432Q300 402 600 418T1200 424V540H0z" fill="#17304a"/>
<path d="M560 436L574 306h52l14 130z" fill="#6d3f3a"/><path d="M600 306h26l14 130h-40z" fill="#52302f"/><path d="M546 392h108v8H546z" fill="#e9dcc3"/><path d="M550 400l14 36M650 400l-14 36M556 380v12M578 380v12M600 380v12M622 380v12M644 380v12M548 380h104" stroke="#e9dcc3" stroke-width="3" fill="none"/>
<path d="M568 308q4-40 32-40t32 40z" fill="#2c1f2e"/>{raam(592,330,16,22,'#52302f')}{raam(592,362,14,16,'#52302f')}<path d="M588 436v-26q12-10 24 0v26z" fill="#0d1734"/><g class="wiek">{wk}</g><circle cx="600" cy="292" r="8" fill="#e5ae45"/>
{hut(706,440,104,46,'#7a4440','#2b1d33')}{hut(330,438,92,40,'#3c5a55','#1c2140')}{hut(960,438,110,46,'#5a3c55','#231a38')}{hut(90,440,104,44,'#7a4440','#2b1d33')}
{wilg(480,452)}{wilg(862,452)}{wilg(250,454)}{wilg(1130,452)}
<path d="M0 462Q300 448 600 458T1200 456V540H0z" fill="url(#gw)"/>{rij(470,532,[Y,Y,'#ff9fc0','#a9e2ff'])}'''
# --- winterdorp
winter=f'''<path d="M0 372Q140 300 300 352T620 330T930 346T1200 318V540H0z" fill="#53659f"/><path d="M0 396Q200 344 430 384T860 370T1200 386V540H0z" fill="#8fa3d2"/>
{''.join(den(x,398+R.randint(-6,6),R.randint(64,96),'#1d4a4e','#e8f0ff') for x in range(20,1200,74) if not 540<x<660)}
<path d="M572 430v-96h56v96z" fill="#8a4a48"/><path d="M600 334h28v96h-28z" fill="#6f3a3e"/><path d="M566 336L600 226l34 110z" fill="#2b2a4c"/><path d="M584 278L600 222l16 56q-8 6-16 0t-16 0z" fill="#f4f8ff"/><path d="M600 224v-22M593 210h14" stroke="#e5ae45" stroke-width="3.5"/><circle cx="600" cy="356" r="11" fill="{Y}"/><path d="M600 356v-7M600 356l5 3" stroke="#2b1d33" stroke-width="2"/><path d="M590 430v-28q10-10 20 0v28z" fill="{Y}" class="r"/>
{hut(462,436,92,50,'#a5564a','#5b2f3f','#f4f8ff')}{hut(652,436,96,48,'#47668f','#2d3560','#f4f8ff')}{hut(340,440,96,48,'#6a4a78','#3a2b52','#f4f8ff')}{hut(776,440,100,50,'#a5564a','#5b2f3f','#f4f8ff')}{hut(190,442,100,50,'#47668f','#2d3560','#f4f8ff')}{hut(930,442,96,48,'#6a4a78','#3a2b52','#f4f8ff')}{hut(1070,444,100,50,'#a5564a','#5b2f3f','#f4f8ff')}{hut(40,444,96,50,'#a5564a','#5b2f3f','#f4f8ff')}
<path d="M0 446Q200 422 420 438T830 434T1200 442V540H0z" fill="#dbe6fb"/><ellipse cx="600" cy="502" rx="270" ry="26" fill="#9cbfe6"/><path d="M440 498q60 12 130-2M620 508q70-14 150 0" stroke="#fff" stroke-width="2.5" fill="none" opacity=".8"/>
<g fill="#fff"><circle cx="410" cy="482" r="24"/><circle cx="410" cy="446" r="17"/></g><path d="M396 434h28v-5h-6v-18h-16v18h-6z" fill="#1b2647"/><path d="M410 446l16 4-16 3z" fill="#f08a3c"/><circle cx="404" cy="442" r="2.2"/><circle cx="415" cy="442" r="2.2"/><path d="M395 458q15 9 31 0l2 7q-17 9-34 0z" fill="#d8405f"/>
{den(770,500,92,'#1d4a4e','#f4f8ff')}{den(150,508,104,'#1d4a4e','#f4f8ff')}{den(1040,508,104,'#1d4a4e','#f4f8ff')}'''
# --- vuurtoren
strand=f'''<path d="M0 408h1200v132H0z" fill="url(#gz)"/>{rij(414,470,[Y,'#a9e2ff','#ff9fc0'],70)}
<g class="straal" opacity=".5"><path d="M600 236L-60 170V282z" fill="url(#gs1)"/><path d="M600 236L1260 170V282z" fill="url(#gs2)"/></g>
<path d="M250 414h74l-14 16h-48z" fill="#d8405f"/><path d="M288 410v-62l30 56z" fill="#f4efe4"/><path d="M282 410v-50l-20 44z" fill="#cbd3ea"/><path d="M900 416h90l-16 18h-60z" fill="#e9dcc3"/><path d="M916 416v-18h36v18z" fill="#2c6c8f"/><circle cx="942" cy="407" r="4" fill="{Y}" class="r"/>
<path d="M380 540Q440 440 560 430T760 452T900 540z" fill="#a98a6a"/><path d="M600 428Q700 430 760 452T900 540H620z" fill="#8a6d58"/>
<path d="M568 436L580 258h40l12 178z" fill="#f4efe4"/><path d="M600 258h20l12 178h-32z" fill="#cfc7c4"/>
<path d="M577.6 294h44.8l2.4 36h-49.6zM572.8 366h54.4l2.4 36h-59.2z" fill="#d8405f"/><path d="M600 294h22.4l2.4 36H600zM600 366h27.2l2.4 36H600z" fill="#aa2f50"/>
<path d="M570 252h60v8h-60z" fill="#1b2647"/><path d="M582 222h36v30h-36z" fill="{Y}"/><path d="M582 222h36v30h-36zM594 222v30M606 222v30" stroke="#1b2647" stroke-width="3" fill="none"/><path d="M576 222q24-34 48 0z" fill="#d8405f"/><circle cx="600" cy="202" r="4" fill="#e5ae45"/><path d="M592 436v-20q8-8 16 0v20z" fill="#1b2647"/>
{''.join(f'<path d="M{x} {y}q-6-20-14-26M{x} {y}q0-22 1-32M{x} {y}q6-20 15-25" stroke="#4d6b52" stroke-width="3" fill="none" stroke-linecap="round"/>' for x,y in ((480,462),(520,448),(690,446),(730,456),(790,480),(440,490)))}
<path d="M0 498Q200 470 420 496T820 500T1200 488V540H0z" fill="#c9a883"/>{''.join(f'<path d="M{x} 498v-34h44v34z" fill="{k}"/><path d="M{x-5} 466l27-22 27 22z" fill="#f4efe4"/><rect class="r" x="{x+15}" y="472" width="14" height="14" fill="{Y}"/>' for x,k in ((60,'#2c6c8f'),(120,'#d8405f'),(180,'#e5ae45'),(960,'#d8405f'),(1020,'#2c6c8f'),(1080,'#e5ae45')))}'''
# --- feest
def mens(x,b,h,k,arm):
    s=f'<circle cx="{x}" cy="{b-h}" r="15" fill="{k}"/><path d="M{x-25} {b+60}V{b-h+42}q4-22 25-22t25 22V{b+60}z" fill="{k}"/>'
    a=f'stroke="{k}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"'
    if arm&1: s+=f'<path d="M{x-18} {b-h+36}L{x-36} {b-h+4}L{x-26} {b-h-40}" {a}/>'
    if arm&2: s+=f'<path d="M{x+18} {b-h+36}L{x+38} {b-h+6}L{x+27} {b-h-38}" {a}/>'
    if arm==4: s+=f'<path d="M{x+18} {b-h+36}L{x+36} {b-h+6}" {a}/><path d="M{x+30} {b-h-26}h16l-5 18h-6zM{x+38} {b-h-10}v14" fill="{Y}" stroke="{Y}" stroke-width="2"/>'
    return s
bk=['#ff4fa3','#ffc24d','#38c6ff','#9b6bff']
feest=f'''{''.join(f'<path class="spot" style="--d:{i*.37:.2f}s;transform-origin:{x}px 470px" d="M{x} 470L{x-60} 150h120z" fill="{bk[i%4]}" opacity=".3"/>' for i,x in enumerate((90,260,430,600,770,940,1110)))}
<path d="M0 396h1200v144H0z" fill="#3a1258"/><path d="M400 408h400v-46H400z" fill="#561b78"/><path d="M400 362h400v7H400z" fill="#ff4fa3"/>{''.join(f'<rect class="r" x="{414+i*27}" y="{R.randint(376,388)}" width="17" height="{R.randint(14,24)}" fill="{bk[i%4]}"/>' for i in range(14))}
<path d="M320 408v-86h62v86zM818 408v-86h62v86z" fill="#1e0a35"/><g fill="#561b78" stroke="#9b6bff" stroke-width="3"><circle cx="351" cy="344" r="12"/><circle cx="351" cy="381" r="19"/><circle cx="849" cy="344" r="12"/><circle cx="849" cy="381" r="19"/></g>
<path d="M578 362v-28q4-16 22-16t22 16v28z" fill="#1e0a35"/><circle cx="600" cy="300" r="15" fill="#1e0a35"/><path d="M584 300a16 16 0 0132 0" stroke="#38c6ff" stroke-width="5" fill="none"/><path d="M582 334L560 356M618 334l28-34" stroke="#1e0a35" stroke-width="11" stroke-linecap="round"/>
{''.join(mens(x,474,R.randint(38,64),'#2a0d45',R.choice([1,2,3,3,4])) for x in range(24,1200,68))}{''.join(mens(x,536,R.randint(34,58),'#13051f',R.choice([0,1,2,3,3,4])) for x in range(-6,1210,82))}'''
# --- chic
def coupe(x,y):
    return f'<path d="M{x-29} {y}q3 26 29 27t29-27z" fill="#e5ae45" opacity=".85"/><path d="M{x-29} {y}h58" stroke="#fff0c4" stroke-width="4"/><path d="M{x} {y+27}v19M{x-15} {y+47}h30" stroke="#f0c56a" stroke-width="3.5"/><circle class="r" cx="{x-9}" cy="{y+9}" r="2.4" fill="#fff"/><circle class="r" cx="{x+7}" cy="{y+14}" r="2" fill="#fff"/>'
toren=''.join(coupe(600+(i-(n-1)/2)*62,218+r*49) for r,n in enumerate((1,2,3,4,5)) for i in range(n))
fan=''.join(f'<path d="M600 470L{600+math.cos(a)*900:.0f} {470-math.sin(a)*900:.0f}" />' for a in [math.pi*i/28 for i in range(29)])
chic=f'''<g stroke="#e5ae45" stroke-width="2" opacity=".28">{fan}</g><g fill="none" stroke="#e5ae45" stroke-width="3" opacity=".5"><circle cx="600" cy="470" r="330"/><circle cx="600" cy="470" r="318"/></g>
{''.join(f'<g transform="translate({x} 0)"><path d="M-60 470V330L-36 306V280L-14 258V232H14V258L36 280V306L60 330V470z" fill="#17130d" stroke="#e5ae45" stroke-width="3"/><path d="M-36 470V330M-18 470V296M0 470V250M18 470V296M36 470V330" stroke="#e5ae45" stroke-width="2.4" opacity=".75"/></g>' for x in (70,210,350,850,990,1130))}
{toren}<path d="M0 466h1200v74H0z" fill="#0c0a07"/><path d="M0 466h1200M0 474h1200" stroke="#e5ae45" stroke-width="3"/>{rij(486,532,['#e5ae45','#fff0c4'],70)}'''
SC=[('gracht','Gracht','goud','#080e26,#2f3170 85%'),('molen','Molen','bont','#0a1636,#5a3f7e 85%'),('winter','Winterdorp','ijs','#0b1a42,#5f7cc0 85%'),('strand','Vuurtoren','roze','#0d1638,#8a4a7c 85%'),('feest','Feest','bont','#1a0630,#7a1f8a 85%'),('chic','Chic','goud','#050403,#2a2013 90%')]
DEFS='''<linearGradient id="gw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26346a"/><stop offset="1" stop-color="#0b1330"/></linearGradient><linearGradient id="gz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3f7c"/><stop offset="1" stop-color="#16305a"/></linearGradient><linearGradient id="gs1" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#ffe9b0"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></linearGradient><linearGradient id="gs2"><stop offset="0" stop-color="#ffe9b0"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></linearGradient>'''
# --- kerstboom op het plein (alleen kerst)
import random as _r
_q=_r.Random(8)
def _pak(x,b,w,h,k,l): return f'<path d="M{x} {b-h}h{w}v{h}H{x}z" fill="{k}"/><path d="M{x+w/2-5} {b-h}h10v{h}h-10z" fill="{l}"/><path d="M{x+w/2} {b-h}q-20-18-22-4t22 4q20-18 22-4t-22 4z" fill="none" stroke="{l}" stroke-width="5"/>'
_lagen=''.join(f'<path d="M{600-w} {t+h}Q600 {t+h+16} {600+w} {t+h}L{600+w*.3:.0f} {t}H{600-w*.3:.0f}z" fill="{k}"/><path d="M600 {t}h{w*.3:.0f}L{600+w} {t+h}Q{600+w*.5:.0f} {t+h+12} 600 {t+h+8}z" fill="#0b3b38"/>' for w,t,h,k in ((118,372,84,'#12544c'),(98,322,78,'#166358'),(76,276,68,'#1a7264'),(52,234,58,'#1f8171')))
_slinger=''.join(f'<path d="M{600-w} {y}Q600 {y+30} {600+w} {y-8}" fill="none" stroke="#e5ae45" stroke-width="4"/>' for w,y in ((38,276),(60,326),(80,380),(98,432)))
_ballen=''.join(f'<circle class="r" style="--d:{_q.random():.2f}s" cx="{x}" cy="{y}" r="{r}" fill="{k}"/>' for x,y,r,k in ((590,262,6,'#ff4d5e'),(618,270,5,'#fff0c4'),(572,304,6,'#fff0c4'),(604,310,7,'#ffd98a'),(636,312,6,'#ff4d5e'),(556,352,7,'#ff4d5e'),(590,360,6,'#fff0c4'),(626,356,7,'#a9e2ff'),(658,362,6,'#ffd98a'),(532,418,7,'#ffd98a'),(566,412,8,'#a9e2ff'),(604,422,8,'#ff4d5e'),(642,412,7,'#fff0c4'),(676,424,7,'#ff4d5e')))
_huisjes=''.join(hut(x,440,96,52,k,d,'#f4f8ff') for x,k,d in ((20,'#a5564a','#5b2f3f'),(150,'#47668f','#2d3560'),(280,'#6a4a78','#3a2b52'),(400,'#a5564a','#5b2f3f'),(710,'#47668f','#2d3560'),(830,'#a5564a','#5b2f3f'),(960,'#6a4a78','#3a2b52'),(1090,'#47668f','#2d3560')))
boom=f'''<path d="M0 404Q300 360 600 396T1200 380V540H0z" fill="#46568f"/>{_huisjes}<path d="M0 442Q300 428 600 440T1200 436V540H0z" fill="#dbe6fb"/><ellipse cx="600" cy="474" rx="170" ry="20" fill="#b9cbee"/>
<path d="M584 446h32v30h-32z" fill="#5b3a35"/>{_lagen}{_slinger}{_ballen}<path class="r" d="M600 196l8 22 23 1-18 15 6 23-19-13-19 13 6-23-18-15 23-1z" fill="#ffd98a"/>
{_pak(474,500,58,42,'#c8323f','#ffd98a')}{_pak(540,508,46,32,'#1b2647','#e5ae45')}{_pak(622,506,64,46,'#e5ae45','#c8323f')}{_pak(694,498,44,34,'#1f8171','#fff0c4')}'''
SC_KERST=[('winter','Winterdorp','goud','#0b1a42,#5f7cc0 85%'),('boom','Kerstboom','kerst','#0a1236,#4b4f96 85%'),('gracht','Gracht','goud','#080e26,#2f3170 85%'),('molen','Molen','kerst','#0a1636,#5a3f7e 85%'),('strand','Vuurtoren','roze','#0d1638,#8a4a7c 85%'),('chic','Chic','goud','#050403,#2a2013 90%')]
