{
const KERST=true;
const $=i=>document.getElementById(i), cv=$('lucht'), c=cv.getContext('2d'), rust=matchMedia('(prefers-reduced-motion:reduce)').matches;
const KL={goud:['#ffd98a','#fff0c4','#f0b84e'],kerst:['#ff4d5e','#ffd98a','#4fd08a'],roze:['#ff86b0','#ffb3cd','#ff5a96'],ijs:['#8ad6ff','#c9efff','#4fb8f5'],bont:['#ffc24d','#ff5a96','#4fc0ff']};
const tel=p=>{try{window.goatcounter&&goatcounter.count&&goatcounter.count({path:'wensshow/'+(KERST?'kerst/':'nieuwjaar/')+p,title:'Wensshow',event:true})}catch(e){}};
const STIJL=['boom','gracht','molen','winter','strand','feest','chic'];
const decor=()=>{$('toneel').dataset.s=nu.s;$('decor').setAttribute('href','#s-'+nu.s)};
const FIG=['boom','hart','proost','ster','lach'];
let W=0,H=0,vonk=[],pijl=[],naamP=null,plan=[],t0=0,vol=false,nu={n:'Oma',t:'',v:'',k:'goud',f:'hart',s:KERST?'winter':'gracht'},sneeuw=[],vorige=0,flits=0;

// --- gloeiende puntjes, een keer getekend per kleur
const gl={};
const gloed=k=>{if(gl[k])return gl[k];const s=document.createElement('canvas');s.width=s.height=24;const x=s.getContext('2d'),g=x.createRadialGradient(12,12,0,12,12,12);g.addColorStop(0,'#fff');g.addColorStop(.12,k);g.addColorStop(.34,k+'88');g.addColorStop(1,k+'00');x.fillStyle=g;x.fillRect(0,0,24,24);return gl[k]=s};
const maat=()=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0)};
const roMaat=new ResizeObserver(()=>{maat();if(rust)stil()});roMaat.observe(cv);

// --- tekst of figuur omzetten in punten
const regels=s=>{if(s.length<11||!s.includes(' '))return[s];const w=s.split(' ');let b=[s],best=99;for(let i=1;i<w.length;i++){const r=[w.slice(0,i).join(' '),w.slice(i).join(' ')],m=Math.max(r[0].length,r[1].length);if(m<best){best=m;b=r}}return b};
const teken={
 tekst(x,w,h,s){const r=regels(s);let f=h/r.length*.82;x.font=`700 ${f}px "Playfair Display",Georgia,serif`;const b=Math.max(...r.map(q=>x.measureText(q).width));f=Math.min(f,f*w*.92/b);x.font=`700 ${f}px "Playfair Display",Georgia,serif`;x.textAlign='center';x.textBaseline='middle';r.forEach((q,i)=>x.fillText(q,w/2,h/2+(i-(r.length-1)/2)*f*1.08))},
 hart(x,w,h){const s=h/34;x.translate(w/2,h/2-s);x.lineWidth=s*2.6;x.beginPath();for(let a=0;a<6.3;a+=.05){const q=Math.sin(a);x.lineTo(16*q*q*q*s,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*s)}x.closePath();x.stroke()},
 boom(x,w,h){x.translate(w/2,0);x.lineWidth=h*.05;x.lineJoin=x.lineCap='round';x.beginPath();x.moveTo(0,h*.16);for(const[a,b]of[[.17,.38],[.08,.38],[.25,.6],[.12,.6],[.33,.84]])x.lineTo(h*a,h*b);for(const[a,b]of[[-.33,.84],[-.12,.6],[-.25,.6],[-.08,.38],[-.17,.38]])x.lineTo(h*a,h*b);x.closePath();x.stroke();x.fillRect(-h*.05,h*.88,h*.1,h*.1);x.beginPath();x.arc(0,h*.08,h*.05,0,7);x.fill();for(const[a,b]of[[0,.4],[-.09,.53],[.09,.53],[0,.68],[-.16,.75],[.16,.75]]){x.beginPath();x.arc(h*a,h*b,h*.026,0,7);x.fill()}},
 ster(x,w,h){x.translate(w/2,h*.53);x.lineWidth=h*.075;x.lineJoin='round';x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=h*(i%2?.19:.45);x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.stroke()},
 lach(x,w,h){x.translate(w/2,h/2);x.lineWidth=h*.07;x.lineCap='round';x.beginPath();x.arc(0,0,h*.44,0,7);x.stroke();x.beginPath();x.arc(0,h*.03,h*.25,.25,Math.PI-.25);x.stroke();for(const s of[-1,1]){x.beginPath();x.arc(s*h*.16,-h*.12,h*.05,0,7);x.fill()}},
 proost(x,w,h){x.lineWidth=h*.055;x.lineCap=x.lineJoin='round';for(const s of[-1,1]){x.save();x.translate(w/2+s*h*.27,h*.53);x.rotate(-s*.24);x.beginPath();x.moveTo(-h*.12,-h*.42);x.lineTo(-h*.09,-h*.02);x.quadraticCurveTo(0,h*.12,h*.09,-h*.02);x.lineTo(h*.12,-h*.42);x.closePath();x.stroke();x.beginPath();x.moveTo(0,h*.07);x.lineTo(0,h*.38);x.moveTo(-h*.12,h*.39);x.lineTo(h*.12,h*.39);x.stroke();x.beginPath();x.moveTo(-h*.09,-h*.2);x.lineTo(h*.09,-h*.2);x.stroke();x.restore()}}};
const punten=(soort,s)=>{const w=Math.round(Math.min(W,1000)),h=Math.round(H*(vol?.36:W>799?.34:.5)),o=document.createElement('canvas');o.width=w;o.height=h;const x=o.getContext('2d',{willReadFrequently:true});x.fillStyle=x.strokeStyle='#fff';teken[soort](x,w,h,s);const d=x.getImageData(0,0,w,h).data;let n=0;for(let i=3;i<d.length;i+=16)if(d[i]>120)n++;const stap=Math.max(3,Math.sqrt(n*4/850)),p=[];
 for(let y=0,r=0;y<h;y+=stap,r++)for(let q=r%2*stap/2;q<w;q+=stap)if(d[((y|0)*w+(q|0))*4+3]>120)p.push([q+(W-w)/2,y+H*(vol?.13:.07)]);return{p,stap,w,h}};
// SCHERP (23-12-2026, Marius: 'de letters zijn te wazig'): zodra de lichtjes op hun plek staan, komt er een strakke volle letter onder met kleine scherpe lampjes erin.
const VOL={goud:'#ffd98a',kerst:'#fff3d6',roze:'#ffb3cd',ijs:'#c9efff',bont:'#fff3d6'},LAMP={goud:['#fff','#e09a2b'],kerst:['#d9263a','#168a4c','#e09a2b'],roze:['#fff','#e8397c'],ijs:['#fff','#2f97dd'],bont:['#e8397c','#2f97dd','#e09a2b']};
const strak=(soort,s,q)=>{const d=cv.width/W,o=document.createElement('canvas');o.width=q.w*d;o.height=q.h*d;const x=o.getContext('2d');x.scale(d,d);x.fillStyle=x.strokeStyle=VOL[nu.k];x.save();teken[soort](x,q.w,q.h,s);x.restore();x.globalCompositeOperation='source-atop';const ox=(W-q.w)/2,oy=H*(vol?.13:.07),L=LAMP[nu.k];q.p.forEach(([a,b],i)=>{if(i%2)return;x.fillStyle=L[(i>>1)%L.length];x.beginPath();x.arc(a-ox,b-oy,Math.max(1.1,q.stap*.24),0,7);x.fill()});return{o,x:ox,y:oy,w:q.w,h:q.h}};
const legStrak=(g,a)=>{c.globalAlpha=a;c.drawImage(g.o,g.x,g.y,g.w,g.h);c.globalAlpha=1};

// --- geluid, zonder bestanden
let ac=null,mas=null,ruis=null,aan=true,zaal=null,lied=null;
const geluid=()=>{if(ac)return;try{ac=new(window.AudioContext||window.webkitAudioContext)();mas=ac.createGain();mas.gain.value=aan?.5:0;const pers=ac.createDynamicsCompressor();pers.threshold.value=-14;pers.ratio.value=5;mas.connect(pers).connect(ac.destination);ruis=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=ruis.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const n=ac.sampleRate*2.4|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let k=0;k<2;k++){const e=b.getChannelData(k);let v=0;for(let i=0;i<n;i++){v+=((Math.random()*2-1)-v)*.35;e[i]=v*Math.pow(1-i/n,3)}}const galm=ac.createConvolver();galm.buffer=b;zaal=ac.createGain();zaal.gain.value=.55;zaal.connect(galm).connect(mas)}catch(e){ac=null}};
const knal=(v=.5,f=420,l=.7)=>{if(!ac||!vol||!aan)return;if(KERST){if(v>.3)[1568,1976,2349,3136].forEach((q,i)=>setTimeout(()=>klok(q,.035),i*80));return}const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;s.buffer=ruis;q.type='lowpass';q.frequency.setValueAtTime(f*3,t);q.frequency.exponentialRampToValueAtTime(80,t+l);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);s.connect(q).connect(g).connect(mas);s.start(t);s.stop(t+l)};
const tik=(f,v,t,uit,lang)=>{for(const[m,a,l]of[[1,1,1],[2,.28,.6],[3,.12,.35],[6.2,.05,.1]]){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+lang*l);o.connect(g).connect(uit);o.start(t);o.stop(t+lang*l+.02)}};
const klok=(f,v=.25)=>{if(!ac||!vol||!aan)return;const g=ac.createGain();g.connect(mas);g.connect(zaal);tik(f,v*.8,ac.currentTime+.01,g,2.2)};
// KERSTLIED (23-12-2026, Marius: 'kan het geluid mooier en een kerstmuziekje erbij'): 'We wish you a merry Christmas' (traditioneel, vrij van rechten) als speeldoos, in G, 3/4 maat.
// Melodie: [toon (midi), tellen]; akkoord per maat (laagste toon + soort). Het lied begint met een opmaat van een tel.
const WIJS=[[74,1],[79,1],[79,.5],[81,.5],[79,.5],[78,.5],[76,1],[76,1],[76,1],[81,1],[81,.5],[83,.5],[81,.5],[79,.5],[78,1],[74,1],[74,1],[83,1],[83,.5],[84,.5],[83,.5],[81,.5],[79,1],[76,1],[74,.5],[74,.5],[76,1],[81,1],[78,1],[79,2],
 [74,1],[79,1],[79,1],[79,1],[78,2],[78,1],[79,1],[78,1],[76,1],[74,2],[81,1],[83,1],[81,1],[79,1],[86,1],[74,1],[74,.5],[74,.5],[76,1],[81,1],[78,1],[79,2]];
const AKK=[[55,59,62],[48,55,64],[57,61,64],[50,57,66],[47,54,63],[52,55,59],[48,52,57,50],[55,59,62],[55,59,62],[50,57,66],[57,61,64],[50,57,66],[55,59,62],[55,59,62],[48,52,57,50],[55,59,62]];
const stopLied=()=>{if(!lied)return;const g=lied,t=ac.currentTime;lied=null;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+.25);setTimeout(()=>g.disconnect(),400)};
const speelLied=()=>{if(!ac||!KERST)return;stopLied();const uit=lied=ac.createGain(),droog=ac.createGain(),hz=m=>440*Math.pow(2,(m-69)/12),tel=.44;uit.gain.value=2;droog.gain.value=.85;uit.connect(droog).connect(mas);uit.connect(zaal);
 const pad=(m,t,l,v)=>{const o=ac.createOscillator(),g=ac.createGain(),q=ac.createBiquadFilter();o.type='triangle';o.frequency.value=hz(m);q.type='lowpass';q.frequency.value=900;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.12);g.gain.linearRampToValueAtTime(0,t+l+.25);o.connect(q).connect(g).connect(uit);o.start(t);o.stop(t+l+.3)};
 const rinkel=(t,v)=>{const b=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();b.buffer=ruis;q.type='bandpass';q.frequency.value=7200;q.Q.value=1.6;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.13);b.connect(q).connect(g).connect(uit);b.start(t,Math.random()*.5,.15)};
 let t=ac.currentTime+.25;for(let ronde=0;ronde<2;ronde++){let b=t;WIJS.forEach(([m,l],i)=>{const slot=ronde&&i>WIJS.length-5?1.25:1;tik(hz(m),.2,b,uit,1.7);if(ronde)tik(hz(m+12),.05,b,uit,1);b+=l*tel*slot});
  AKK.forEach((a,i)=>{const m=t+tel*(1+i*3);if(ronde&&i===15)return;pad(a[0]-(a[0]>52?12:0),m,a[3]?tel:tel*3,.09);if(a[3])pad(a[3],m+tel,tel*2,.09);for(const n of a.slice(1,3))pad(n,m,tel*3,.035);for(const k of[1,2])tik(hz((a[3]&&k===2?[57,62]:a.slice(1,3))[k-1]+12),.045,m+tel*k,uit,.9);if(ronde)for(let k=0;k<6;k++)rinkel(m+k*tel/2,k%2?.05:.1)});
  if(ronde)[55,67,71,74,79,83,91].forEach((m,i)=>tik(hz(m),.1,b-tel*2.5+i*.07,uit,3.4));t+=tel*48}};

// --- vuurwerk
const kies=a=>a[Math.random()*a.length|0], kleur=()=>kies(KL[nu.k]);
const bloem=(x,y,m=1)=>{const k=kleur(),k2=kleur(),n=Math.round((KERST?44:72)*m),r=Math.min(W*1.25,H)*.78*m;for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.1,s=r*(i%3?1:.62)*(.9+Math.random()*.2);vonk.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:0,d:1.3+Math.random()*.7,k:i%3?k:k2})}flits=Math.max(flits,.5*m);knal(.35*m,380,.8)};
const schiet=(x,y,m)=>pijl.push({x:x+(Math.random()-.5)*40,y:H*.72,tx:x,ty:y,l:0,d:.55,m});
const zij=(m=.7)=>{const r=Math.random()<.5;schiet(W*(r?.03+Math.random()*.2:.77+Math.random()*.2),H*(.1+Math.random()*.34),m)};
const beeld=(soort,s,duur,groot)=>{const q=punten(soort,s),cx=W/2,cy=H*(vol?.31:W>799?.24:.32);naamP={t:0,duur,g:strak(soort,s,q),r:Math.min(9,Math.max(4,q.stap*1.05)),p:q.p.map(([x,y])=>({x0:cx,y0:cy,x,y,k:kleur(),w:Math.random()*6.3,z:Math.random()*.12,vx:(Math.random()-.5)*50,vy:20+Math.random()*60}))};flits=1;knal(groot?.9:.6,groot?600:420,groot?1.4:.9)};

const start=(klein)=>{plan=[];pijl=[];vonk=[];naamP=null;t0=0;const p=(t,f)=>plan.push([t,f]);let t=.2;
 if(!klein){p(0,()=>$('toneel').classList.add('donker'));p(.3,()=>$('toneel').classList.remove('donker'));t=1.7;for(const n of['3','2','1']){p(t,()=>{beeld('tekst',n,.55);klok(392)});t+=1.05}
  p(t,()=>{for(let i=0;i<5;i++)schiet(W*(.12+.19*i),H*(.12+Math.random()*.2),1);klok(784,.4)});p(t+.8,()=>beeld('tekst',KERST?'Fijne kerst':'2027',KERST?2.1:1.5,1));t+=KERST?3.9:3.3}
 const n=nu.n||'Jij';p(t,()=>schiet(W/2,H*.3,.5));p(t+.55,()=>beeld('tekst',n,klein?3.4:3.6,1));for(let i=1;i<6;i++)p(t+.7+i*.55,()=>zij(.6));t+=klein?5:5.2;
 p(t,()=>beeld('' +nu.f,'',2,1));p(t+.6,()=>zij(.6));p(t+1.3,()=>zij(.6));t+=3.1;
 if(klein){p(t+.4,()=>start(true))}else{p(t,()=>{$('wens').hidden=false;(KERST?[784,988,1175]:[523,659,784]).forEach((f,i)=>setTimeout(()=>klok(f,.14),i*170))});for(let i=0;i<14;i++)p(t+.4+i*.8,()=>zij(.75))}
 plan.sort((a,b)=>a[0]-b[0])};
const stip=(k,x,y,r,a)=>{c.globalAlpha=a;c.drawImage(gloed(k),x-r,y-r,r*2,r*2)};
const stil=()=>{if(!W)return;const q=punten('tekst',nu.n||'Jij');c.clearRect(0,0,W,H);legStrak(strak('tekst',nu.n||'Jij',q),1)};
const beeldje=nw=>{requestAnimationFrame(beeldje);if(rust||!W)return;const dt=Math.min(.04,(nw-vorige)/1000||0);vorige=nw;if(!vol&&scrollY>H+200)return;t0+=dt;while(plan.length&&plan[0][0]<=t0)plan.shift()[1]();
 c.clearRect(0,0,W,H);if(flits>.02){c.globalAlpha=flits*.35;c.drawImage(gloed(KL[nu.k][0]),-W*.3,-H*.5,W*1.6,H*1.7);flits*=.92}
 c.globalCompositeOperation='lighter';
 pijl=pijl.filter(p=>{p.l+=dt;const k=Math.min(1,p.l/p.d),e=1-(1-k)*(1-k);for(let i=0;i<5;i++){const j=Math.max(0,e-i*.03);stip('#ffd98a',p.x+(p.tx-p.x)*j,p.y+(p.ty-p.y)*j,5-i*.7,1-i*.18)}if(k>=1){if(p.m>.5)bloem(p.tx,p.ty,p.m);return false}return true});
 const dim=naamP&&naamP.t<naamP.duur+.4?.72:1;
 vonk=vonk.filter(p=>{p.l+=dt;if(p.l>p.d)return false;const w=Math.exp(-2.4*dt);p.vx*=w;p.vy=p.vy*w+(KERST?26:46)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const a=(1-p.l/p.d)*dim;c.globalAlpha=a*.7;c.strokeStyle=p.k;c.lineWidth=2;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.13,p.y-p.vy*.13);c.stroke();stip(p.k,p.x,p.y,5.5,a);return true});
 c.globalCompositeOperation='source-over';if(KERST||nu.s==='winter'){if(!sneeuw.length)for(let i=0;i<70;i++)sneeuw.push([Math.random(),Math.random(),1+Math.random()*2.2,Math.random()*6]);c.fillStyle='#fff';c.globalAlpha=.75;for(const q of sneeuw){q[1]=(q[1]+dt*q[2]*.028)%1;c.beginPath();c.arc(q[0]*W+Math.sin(nw/1400+q[3])*9,q[1]*H,q[2],0,7);c.fill()}}c.globalAlpha=1;c.globalCompositeOperation='lighter';
 if(naamP){const n=naamP;n.t+=dt;const uit=n.t-n.duur-.5,vast=uit>0?Math.max(0,1-uit/.12):Math.max(0,Math.min(1,(n.t-.5)/.22));if(vast>0){c.globalCompositeOperation='source-over';legStrak(n.g,vast);c.globalCompositeOperation='lighter'}if(vast<1)for(const p of n.p){const k=Math.max(0,Math.min(1,(n.t-p.z)/.55)),e=1-Math.pow(1-k,4);let x=p.x0+(p.x-p.x0)*e,y=p.y0+(p.y-p.y0)*e,a=.82+.18*Math.sin(n.t*9+p.w);if(uit>0){x+=p.vx*uit;y+=p.vy*uit+70*uit*uit;a*=Math.max(0,1-uit/.9)}if(a>0)stip(p.k,x,y,n.r,a)}if(uit>.9)naamP=null}
 c.globalCompositeOperation='source-over';c.globalAlpha=1};

// --- maken, bekijken, versturen
const velden=['naam','tekst','van'];let mt;
const meld=t=>{$('meld').textContent=t;$('meld').classList.add('aanw');clearTimeout(mt);mt=setTimeout(()=>$('meld').classList.remove('aanw'),2800)};
const lees=()=>{const q=n=>document.querySelector(`[name=${n}]:checked`).value;nu={n:$('naam').value.trim(),t:$('tekst').value.trim(),v:$('van').value.trim(),k:q('kleur'),f:q('figuur'),s:q('stijl')};decor();try{localStorage.setItem(KERST?'ksshow':'njshow',JSON.stringify(nu))}catch(e){}};
const vul=o=>{$('naam').value=o.n;$('tekst').value=o.t;$('van').value=o.v;$('kleur-'+o.k).checked=true;$('figuur-'+o.f).checked=true;$('stijl-'+(o.s||(KERST?'winter':'gracht'))).checked=true};
const net=o=>({n:String(o.n||'').slice(0,22),t:String(o.t||'').slice(0,260),v:String(o.v||'').slice(0,40),k:KL[o.k]&&$('kleur-'+o.k)?o.k:'goud',f:FIG.includes(o.f)&&$('figuur-'+o.f)?o.f:KERST?'boom':'hart',s:STIJL.includes(o.s)&&$('stijl-'+o.s)?o.s:KERST?'winter':'gracht'});
const code=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([o.n,o.t,o.v,o.k,o.f,o.s])))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const uitpak=s=>{const[n,t,v,k,f,s2]=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),q=>q.charCodeAt(0))));return net({n,t,v,k,f,s:s2})};
const live=/(^|\.)leukekeuze\.nl$/.test(location.hostname), adres=()=>'https://leukekeuze.nl/kerstwens-versturen/#w-'+code(nu);
const toon=()=>{$('wt').textContent=nu.t||(KERST?'Fijne kerstdagen!':'Een heel gelukkig nieuwjaar!');$('wv').textContent=nu.v;$('wv').hidden=!nu.v;$('wens').hidden=true};
const groot=()=>{vol=true;document.body.classList.add('vol');$('hoek').hidden=false;maat();toon()};
const speel=()=>{geluid();if(ac&&ac.state==='suspended')ac.resume();$('begin').hidden=true;$('wens').hidden=true;speelLied();if(rust){stil();$('wens').hidden=false}else start(false)};
const klein=()=>{vol=false;stopLied();document.body.classList.remove('vol');for(const i of['hoek','wens','begin'])$(i).hidden=true;$('toneel').classList.remove('donker');maat();lees();rust?stil():start(true)};
$('vorm').addEventListener('submit',e=>{e.preventDefault();lees();if(!nu.n){meld('Vul eerst een naam in');$('naam').focus();return}groot();speel();tel('bekijk/'+nu.s)});
let wt,eigen=false;document.addEventListener('input',e=>{if(!e.target.closest('#vorm,.kiesst'))return;if(e.target.name==='kleur')eigen=true;if(e.target.name==='stijl'&&!eigen)$('kleur-'+e.target.dataset.kleur).checked=true;lees();clearTimeout(wt);wt=setTimeout(()=>rust?stil():start(true),350)});
const mag=()=>{lees();if(!nu.n){meld('Vul eerst een naam in');$('naam').focus();return false}if(!live){meld('Versturen werkt zodra de pagina op leukekeuze.nl staat');return false}return true};
$('stuur').addEventListener('click',()=>{if(mag()){tel('whatsapp/'+nu.s);location.href='https://wa.me/?text='+encodeURIComponent(KERST?`${nu.n}, er staat een kerstwens voor je klaar! Tik om de lichtjes aan te doen: ${adres()}`:`${nu.n}, er staat vuurwerk voor je klaar! Tik om het aan te steken: ${adres()}`)}});
const kopie=async(t,m)=>{try{await navigator.clipboard.writeText(t);meld(m)}catch(e){meld('Kopiëren lukte niet. Houd de tekst ingedrukt.')}};
$('link').addEventListener('click',()=>{if(mag()){tel('link/'+nu.s);kopie(adres(),'Link gekopieerd')}});
$('open').addEventListener('click',()=>{speel();tel('ontvangen')});$('weer').addEventListener('click',speel);$('dicht').addEventListener('click',klein);
$('zelf').addEventListener('click',()=>{tel('zelf-maken');if(location.hash.startsWith('#w-')){history.replaceState(null,'',location.pathname);vul({n:'',t:$('tekst').defaultValue,v:'',k:'goud',f:KERST?'boom':'hart'})}klein();$('vorm').scrollIntoView({block:'center'});$('naam').focus({preventScroll:true})});
$('geluid').addEventListener('click',()=>{aan=!aan;if(mas)mas.gain.value=aan?.5:0;$('geluid').textContent=aan?'Geluid uit':'Geluid aan'});$('geluid').removeAttribute('aria-pressed');
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():vol&&ac.resume()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&vol)klein()});
document.addEventListener('click',e=>{const b=e.target.closest('.inz,.kop');if(!b)return;const t=b.closest('li').dataset.t;if(b.matches('.kop'))return kopie(t,'Gekopieerd, plakken maar');$('tekst').value=t;lees();$('vorm').scrollIntoView({block:'center'});meld('Je wens staat in de show')});
const n=new Date(),d=Math.round(((KERST?new Date(2026,11,25):new Date(2027,0,1))-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/864e5);if(d>0)$('tel').innerHTML='<b>'+d+'</b> '+(d===1?'dag':'dagen')+(KERST?' tot kerst':' tot 2027');

const begin=()=>{maat();let o=null;if(location.hash.startsWith('#w-'))try{o=uitpak(location.hash.slice(3))}catch(e){}
 if(o){nu=o;decor();groot();$('bnaam').textContent=nu.n;$('begin').hidden=false;$('toneel').classList.add('donker')}
 else{try{const s=JSON.parse(localStorage.getItem(KERST?'ksshow':'njshow'));if(s){if(s.t==null)s.t=$('tekst').defaultValue;vul(net(s))}}catch(e){}lees();rust?stil():start(true)}requestAnimationFrame(beeldje)};
Promise.race([document.fonts?document.fonts.load('700 80px "Playfair Display"').catch(()=>0):0,new Promise(r=>setTimeout(r,1500))]).then(begin);
}
