'use strict';
// Na de keurkamer en verhuizingen, voor de woordenboekcompressie.
const fs=require('fs'), path=require('path'), rules=require('./goud-regels.json');
module.exports=function(lean,root){
  const w={};new Function('window',fs.readFileSync(path.join(root,'assets/js/data.js'),'utf8'))(w);
  const eigen=require('./keurmeester/marius').lees(root);
  const boom=new Set(), signalen=[], toegepast=[];
  for(const a of w.LK_CATEGORIEEN) for(const g of a.subs||[]) for(const v of g.vakjes||[]) boom.add([a.slug,g.slug,v.slug].join('/'));
  for(const p of lean){
    if(p.status && p.status!=='goedgekeurd')continue;
    const r=rules[p.id], pad=()=>[p.afd,p.groep,p.vak].join('/');
    const meld=reden=>signalen.push([p.id,pad(),reden]);
    if(r){
      if(eigen[p.id]||p.stil||p.sz||p.favoriet||p.eigen||p.titel!==r.titel||pad()!==r.van||!boom.has(r.naar)) meld('Hercontrole vereist. Geen wijziging.');
      else if(r.extra){
        if((p.ookIn||[]).includes(r.extra)){
          p.ookIn=p.ookIn.filter(s=>s!==r.extra);toegepast.push(r.nr);
        } else meld('Extra route gewijzigd');
      }else{
        [p.afd,p.groep,p.vak]=r.naar.split('/');
        if (r.nietOp) p.nietOp=[...new Set([...(p.nietOp||[]), ...r.nietOp])];
        toegepast.push(r.nr);
      }
    }
    if(!boom.has(pad()))meld('Controleer pad');
    if((p.voor||[]).some(v=>(p.nietBij||[]).includes(({kind:'kinderen',tiener:'tieners'})[v]||v)))meld('Voor en nietBij');
    if((p.drank||/drankspel|drinkspel|bierpong|beer pong/i.test(p.titel))&&(p.voor||[]).some(v=>/kind|baby|tiener|iedereen/.test(v)))meld('Controleer ontvanger');
    if(p.groep==='alcoholvrij'&&/alcoholarm/i.test(p.titel))meld('Alcoholarm in alcoholvrij');
  }
  console.log('Goud III',toegepast.length,'correcties,',signalen.length,'signalen');
  if(process.env.LK_GOUD_LOG)fs.writeFileSync(process.env.LK_GOUD_LOG,JSON.stringify({toegepast,signalen}));
  else signalen.forEach(s=>console.warn('Controle Goud',s.join(' | ')));
};
