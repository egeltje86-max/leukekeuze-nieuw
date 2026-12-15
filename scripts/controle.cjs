'use strict';
// In de afgeschermde bouw, onmiddellijk na de correctiestap.
const assert=require('node:assert/strict');
const regels=require('./goud-regels.json');
module.exports=function(lean,root){
  const voor=lean.map(p=>JSON.stringify(p));
  require('./goud.cjs')(lean,root);
  assert.equal(lean.length,voor.length,'Productverlies');
  let gewijzigd=0;
  lean.forEach((p,j)=>{
    if(JSON.stringify(p)===voor[j])return;
    const was=JSON.parse(voor[j]),r=regels[was.id];
    assert(r && r.titel===was.titel && !was.stil && !was.sz && !was.favoriet);
    assert.equal([was.afd,was.groep,was.vak].join('/'),r.van);
    if(r.extra){
      assert.equal(was.ookIn.filter(x=>x===r.extra).length,1);
      was.ookIn=was.ookIn.filter(x=>x!==r.extra);
    }else {
      [was.afd,was.groep,was.vak]=r.naar.split('/');
      if (r.nietOp) was.nietOp=[...new Set([...(was.nietOp||[]), ...r.nietOp])];
    }
    assert.deepEqual(JSON.parse(JSON.stringify(p)),was,'Afwijking bij '+p.id);
    gewijzigd++;
  });
  console.log('Goud III vergelijking geslaagd',voor.length,gewijzigd);
};
