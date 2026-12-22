/* LeukeKeuze – kleine, herhaalbare kwaliteitscorrecties bij publicatie.
   Werkt uitsluitend op de uploadkopie; geen producten, prijzen of partnerlinks wijzigen. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), vm = require('vm');
const ROUTES = {
  pakjeshuis:'/c/cadeaus/sinterklaas/', kerstmarkt:'/c/cadeaus/kerst/',
  speelgoedwinkel:'/c/speelgoed/', gamewinkel:'/c/elektronica/gaming/',
  grappenmaker:'/c/cadeaus/grappig/', cadeausuper:'/c/cadeaus/onder-15/',
  koffiehuis:'/c/eten-drinken/', woonwinkel:'/c/wonen/', parfumerie:'/c/beauty-verzorging/',
  elektronicazaak:'/c/elektronica/', spellenwinkel:'/c/spellen-puzzels/', boetiek:'/c/mode-sieraden/',
  sportwinkel:'/c/sport-outdoor/', boekhandel:'/c/boeken-media/', hobbywinkel:'/c/hobby/',
  kookwinkel:'/c/koken-tafelen/', slijterij:'/c/eten-drinken/bier-sterke-drank/',
  tuincentrum:'/c/tuin-klussen/', uitjesbureau:'/c/belevenissen/', christelijk:'/c/christelijk/', kiosk:'/gids/'
};
const TERMS = [
  ['De etalage van deze week','De etalage'],
  ['Wel te koop bij onze partnerwinkels','Zoeken bij onze partnerwinkels'],
  ['Meer in onze winkels','Meer zoeken bij onze winkels'],
  ['Uit onze partnerwinkels. Deze producten hebben wij niet zelf gekeurd; je koopt ze bij de winkel zelf.','Eventuele resultaten komen uit partnerwinkels en zijn niet door ons gekeurd. Je koopt bij de winkel zelf.'],
  ['Geen cadeaus gevonden voor “','Geen door ons gekozen cadeaus gevonden voor “'],
  [' Hierboven zie je wat onze partnerwinkels wel hebben.',''],
  ['Nog op tijd voor kerst: kerstcadeaus die snel in huis zijn','Last-minute kerstcadeaus: controleer de bezorgdatum'],
  ['Laat met je kerstcadeau? Alleen kerstcadeaus van winkels die zelf zeggen dat je bestelling morgen in huis is, met hun eigen bestelgrens erbij.','Last-minute kerstcadeaus. Controleer de actuele leverdatum bij de winkel; bezorging voor kerst is niet gegarandeerd. Kies zo nodig een digitaal cadeau.'],
  ['Nog op tijd voor kerst','Last-minute kerstcadeaus'],
  ['Alle cadeaus die nog op tijd komen','Bekijk cadeaus en controleer de bezorgdatum'],
  ['Alle kerstcadeaus die snel in huis zijn','Kerstcadeaus: controleer de actuele bezorgdatum'],
  ['Zes kerstcadeaus die nog op tijd komen','Zes kerstcadeaus om de actuele bezorgdatum bij te controleren'],
  ['Vandaag besteld, morgen gelachen (zegt Ditverzinjeniet zelf); standaard levering 1 tot 2 werkdagen','Normaal 1 tot 2 werkdagen; actuele bezorgdatum bij het afrekenen, afhankelijk van drukte'],
  ['Voor 22:45 besteld, morgen in huis','Op werkdagen vóór 22:45 besteld: doorgaans dezelfde dag verzonden; controleer de bezorgdatum'],
  ['Standaardlevering: 1 tot 2 werkdagen.','Normaal 1 tot 2 werkdagen; controleer de actuele bezorgdatum.'],
  ['Snelle verzending: controleer de optie vóór 22.45 uur.','Controleer de actuele verzendoptie en bezorgdatum.'],
  ['Kijk bij het bestellen even of het nog klopt.','Dit is eerder gecontroleerde informatie. Controleer de actuele bezorgdatum, verzendkosten en retourvoorwaarden bij de winkel.'],
  ['Zag je iets leuks in een filmpje? Hier staat het, met de prijs en een knop naar de winkel. Het nieuwste filmpje staat bovenaan. Iets anders zoeken? Typ het in het zoekvak hierboven.','Het nieuwste filmpje staat bovenaan. Bekijk de cadeaus, prijzen en winkels.'],
  ['Filmpje met <b>Gespot bij Amazon</b>? Die cadeaus staan in onze lijsten op Amazon.','<b>Gespot bij Amazon</b>? Bekijk onze ideeënlijsten.'],
  ['Drie korte vragen. Daarna kiest de Keuzehulp zes cadeaus die echt passen, voor onder de boom.','Drie korte vragen. Daarna kiest de Keuzehulp zes cadeaus die echt passen.'],
  ['Voor wie zoek je een cadeau?</h1>','Voor wie zoek je een origineel cadeau?</h1>']
];
function woorden(s){for(const [a,b] of TERMS)s=s.split(a).join(b);return s;}
function editApp(s) {
  s=woorden(s);
  s=s.replace(/<span class="etl-oog">Editie van ' \+ esc\(etlDatum\(d\.van\)\) \+ ' tot ' \+ esc\(etlDatum\(d\.tot\)\) \+ '<\/span>/g,'<span class="etl-oog">Uitgelichte cadeaus</span>');
  s=s.replace(/ \+ \(function \(\) \{ var n = new Date\(\), md = \(n\.getMonth\(\) \+ 1\) \* 100 \+ n\.getDate\(\); return md >= 1015 && md <= 1205 \? ', voor in de schoen of onder de boom' : md >= 1206 && md <= 1225 \? ', voor onder de boom' : ''; \}\)\(\) \+ '\./g," + '.");
  // Only for the Christmas collection, not Sinterklaas.
  s=s.replace("'Nog op tijd', '/collectie/op-tijd-voor-kerst'", "'Bezorgdatum controleren', '/collectie/op-tijd-voor-kerst'");
  return s;
}
function editStreet(s, routes) {
  s=woorden(s);
  const marker='  function leesAdres() {';
  if(s.includes(marker)&&!s.includes('function lkGevelAdres(')) {
    const helper='  var LK_GEVEL_ROUTES = '+JSON.stringify(routes)+';\n'+
      '  function lkGevelAdres(wie, persoon, max) { var h = adres(wie, persoon, max); var r = !persoon && !max && LK_GEVEL_ROUTES[wie]; return (r && location.pathname === "/") ? r + \'" data-lk-straat-hash="\' + h : h; }\n';
    s=s.replace(marker,helper+marker);
    // Keep filters and existing hash behaviour intact. Real links only for unfiltered home shop tiles.
    s=s.replace(/(class="gevel(?: nova)?" href="' \+ )adres\(w\.id, st\.pr\.wie, st\.max\)/g,'$1lkGevelAdres(w.id, st.pr.wie, st.max)');
    s=s.replace(/(class="gevel nova" href="' \+ )adres\('kiosk', st\.pr\.wie, st\.max\)/g,"$1lkGevelAdres('kiosk', st.pr.wie, st.max)");
    s=s.replace("var a = e.target.closest && e.target.closest('#app .sh a[href^=\"#\"]'); if (a) vooruit = true;", "var a = e.target.closest && e.target.closest('#app .sh a[data-lk-straat-hash]'); if (a && opHome() && !(e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) { e.preventDefault(); vooruit = true; location.hash = a.getAttribute('data-lk-straat-hash'); return; } a = e.target.closest && e.target.closest('#app .sh a[href^=\"#\"]'); if (a) vooruit = true;");
  }
  // Existing animal category artwork, rather than a garden centre facade.
  if (!s.includes("o.label = 'Dierenwinkel'")) s=s.replace("var w = winkelVan(o.sleutels || []);","var w = winkelVan(o.sleutels || []); if (/^\\/c\\/dieren(?:\\/|$)/.test(location.pathname)) { w = null; o.label = 'Dierenwinkel'; o.rond = '/images/categorieen/rond/cat-dieren.webp'; }");
  return s;
}
function safeSchema(s){
  // The generator derives InStock from editorial approval, not a confirmed live merchant stock signal.
  // Leave price, product, rating, URL, and explicit OutOfStock metadata intact.
  return s.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(all,raw)=>{
    let x;try{x=JSON.parse(raw);}catch(e){return all;}
    if(x['@type']!=='Product'||!x.offers||x.offers.availability!=='https://schema.org/InStock')return all;
    delete x.offers.availability;
    return '<script type="application/ld+json">'+JSON.stringify(x).replace(/</g,'\\u003c')+'</script>';
  });
}
function editHtml(s,rel,routes,versions){
  s=woorden(s);
  if(rel==='etalage/index.html') s=s.replace(/<span class="etl-oog">Editie van [^<]*<\/span>/g,'<span class="etl-oog">Uitgelichte cadeaus</span>');
  if(rel==='index.html') s=s.replace(/(<a class="gevel(?: nova)?" href=")(#winkel-([a-z]+))"/g,(all,prefix,hash,id)=>routes[id]?prefix+routes[id]+'" data-lk-straat-hash="'+hash+'"':all);
  if(/^c\/dieren(?:\/|$)/.test(rel)){
    s=s.replace(/<link rel="preload" as="image" href="\/images\/straat\/interieur-tuincentrum[^"]*"[^>]*>\s*/g,'');
    s=s.replace(/<span class="ik"><picture><source media="\(min-width:700px\)" srcset="\/images\/straat\/interieur-tuincentrum\.webp"><img src="\/images\/straat\/interieur-tuincentrum-telefoon\.webp" alt=""><\/picture><img class="embleem" src="\/images\/straat\/rond\/winkel-tuincentrum-klein\.webp" alt=""><\/span>/g,'<span class="ik ik-leeg"><img class="embleem" src="/images/categorieen/rond/cat-dieren.webp" alt=""></span>');
    s=s.replace(/<p class="in-winkel">[^<]*<\/p>(?=<h1>)/g,'<p class="in-winkel">Dierenwinkel</p>');
  }
  if(/^p\//.test(rel))s=safeSchema(s);
  for(const [name,v] of Object.entries(versions))s=s.replace(new RegExp('assets/js/'+name.replace('.','\\.')+'\\?v=[\\w.-]+','g'),'assets/js/'+name+'?v='+v);
  return s;
}
function prepare(root){
  root=path.resolve(root);
  const routes=Object.fromEntries(Object.entries(ROUTES).filter(([,r])=>fs.existsSync(path.join(root,r.slice(1),'index.html'))));
  const versions={}; let n=0;
  function change(rel,fn) {
    const f=path.join(root,rel); if(!fs.existsSync(f))return;
    const before=fs.readFileSync(f,'utf8'),after=fn(before);
    if(before!==after){fs.writeFileSync(f,after);n++;}
    return after;
  }
  const app=change('assets/js/app.js',editApp); new vm.Script(app);
  for(const [name,fn] of [['straat.js',s=>editStreet(s,routes)],['data.js',s=>woorden(s).replace("naam: 'Last-minute kerstcadeaus', kicker: 'Snel in huis'", "naam: 'Last-minute kerstcadeaus', kicker: 'Bezorgdatum controleren'")]]) {
    const a=change('assets/js/'+name,fn); new vm.Script(a); versions[name]=crypto.createHash('sha256').update(a).digest('hex').slice(0,16);
  }
  // The existing upload-dun step subsequently hashes the final app.js after its visitor-version fix.
  function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory()){if(!['images','assets','keurkamer','pins','.git','nieuw'].includes(e.name))walk(p);continue;}if(e.name.endsWith('.html'))change(path.relative(root,p).split(path.sep).join('/'),s=>editHtml(s,path.relative(root,p).split(path.sep).join('/'),routes,versions));}}
  walk(root);
  change('llms.txt',woorden);
  // Fixed revision date: never pretend all products or pages change on every deployment.
  const revised=new Set(['','etalage/','collectie/op-tijd-voor-kerst/','c/dieren/','vonk/','tiktok/']);
  change('sitemap.xml',s=>s.replace(/<url><loc>https:\/\/leukekeuze\.nl\/([^<]*)<\/loc><lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod><\/url>/g,(all,p,d)=>revised.has(p)&&d<'2026-12-22'?all.replace('<lastmod>'+d,'<lastmod>2026-12-22'):all));
  console.log('Kwaliteitscorrecties: '+n+' bestanden bijgewerkt, '+Object.keys(routes).length+' echte winkelroutes.');
}
module.exports={prepare,editApp,editStreet,editHtml,woorden,ROUTES};
if(require.main===module)prepare(process.argv[2]||'_site');
