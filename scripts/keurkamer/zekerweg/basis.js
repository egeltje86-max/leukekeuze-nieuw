// node basis.js -> basis.json: alle zichtbare producten met herkomst en bescherming
const fs=require('fs'),R='/home/claude/leukekeuze-nieuw/';
global.window={dispatchEvent(){},addEventListener(){}};global.Event=function(){};global.document={createEvent(){return{initEvent(){}}}};
require(R+'assets/js/producten-lean.js');require(R+'assets/js/topkeuze.js');
const P=window.LK_PRODUCTEN.filter(p=>p.status=='goedgekeurd');
const src=fs.readFileSync(R+'assets/js/producten.js','utf8');
const her={};for(const m of src.matchAll(/"id": "([^"]+)"[^{}]*?"herkomst": "([^"]*)"/g))her[m[1]]=m[2];
const tekst=['assets/js/app.js','assets/js/data.js','assets/js/straat.js','assets/js/gedeeld.js'].map(f=>fs.readFileSync(R+f,'utf8')).join('\n');
const genoemd=new Set();for(const m of tekst.matchAll(/['"]([a-z0-9]+-[A-Za-z0-9_-]{4,})['"]/g))genoemd.add(m[1]);
let gh=JSON.parse(fs.readFileSync(R+'scripts/seo/google-houden.json','utf8'));gh=new Set(gh.ids||gh);
const regels=fs.readFileSync(R+'scripts/keurmeester/regels.js','utf8');
const reel=new Set();try{for(const r of JSON.parse(fs.readFileSync(R+'scripts/reels/gebruikt.json','utf8')))(r.ids||[]).forEach(i=>reel.add(i))}catch(e){}
const topv={};for(const [k,l] of Object.entries(window.LK_TOPVAST||{}))l.slice(0,36).forEach((id,i)=>{if(topv[id]==null||i<topv[id][1])topv[id]=[k,i]});
const zacht=new Set();for(const [k,l] of Object.entries(window.LK_TOPKEUZE||{}))l.slice(0,24).forEach(id=>zacht.add(id));
const gez=new Set();for(const l of Object.values(window.LK_GEZOCHT||{}))(Array.isArray(l)?l:[]).slice(0,3).forEach(id=>gez.add(typeof id=='string'?id:id.id));
let cz=new Set();try{const o=JSON.parse(fs.readFileSync(R+'scripts/cadeauziel/openingen.json','utf8'));const walk=x=>{if(typeof x=='string'){if(/^[a-z0-9]+-/.test(x))cz.add(x)}else if(Array.isArray(x))x.forEach(walk);else if(x&&typeof x=='object')Object.values(x).forEach(walk)};walk(o)}catch(e){console.error('cz',e.message)}
let tvn=new Set();try{const t=JSON.parse(fs.readFileSync(R+'scripts/toppers-van-nu.json','utf8'));JSON.stringify(t).replace(/"([a-z0-9]+-[A-Za-z0-9_-]{4,})"/g,(_,i)=>tvn.add(i))}catch(e){}
const out=P.map(p=>{const h=her[p.id]||'';const b=[];
 if(gh.has(p.id))b.push('google');if(regels.includes("'"+p.id+"'"))b.push('verkocht');if(reel.has(p.id))b.push('reel');
 if(genoemd.has(p.id))b.push('code');if(topv[p.id])b.push('top'+topv[p.id][1]);if(zacht.has(p.id))b.push('zacht');if(gez.has(p.id))b.push('gezocht');
 if(cz.has(p.id))b.push('cadeauziel');if(tvn.has(p.id))b.push('toppers');if(p.favoriet)b.push('favoriet');
 if((p.van&&p.van>p.prijs)||p.laag30)b.push('korting');if(p.stil)b.push('stil');if(p.nk)b.push('nk');
 if(/superkeurkamer|^markt-/.test(h))b.push('keurkamer');else if(/^erbij-|hoek$/.test(h))b.push('erbij');
 return {id:p.id,t:p.titel,p:p.prijs,w:p.shop,a:p.afd,g:p.groep,v:p.vak,s:p.sinds||'',h,b,beeld:p.beeld,voor:p.voor||[],cat:p.cat,sub:p.sub,merk:p.merk||''}});
fs.writeFileSync('basis.json',JSON.stringify(out));
const c={};for(const x of out)c[x.h||'-']=(c[x.h||'-']||0)+1;console.log(out.length,'cz',cz.size,'genoemd',genoemd.size,'top',Object.keys(topv).length);
console.log(Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,40).map(x=>x.join(':')).join('  '));
