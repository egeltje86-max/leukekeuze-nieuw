/* Homepage-only CLS fix: execute the existing seasonal strip before the parser
   reaches the rest of the homepage. No extra stylesheet or network request. */
const fs = require('fs');
const path = require('path');
module.exports = function goudmijnVroeg(html, root) {
  let js = fs.readFileSync(path.join(root, 'assets/js/goudmijn.js'), 'utf8').replace(/[ \t]+$/gm, '').trimEnd();
  function eens(bron, oud, nieuw) {
    if (bron.split(oud).length !== 2) throw new Error('Goudmijn CLS: onverwachte bron');
    return bron.replace(oud, () => nieuw);
  }
  js = eens(js,
    "if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', homeStrip); else homeStrip();",
    "homeStrip(); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', homeStrip);");
  js = eens(js,
    "if (!geteld) { geteld = true; tel('goudmijn/home/' + kerstFase, 'Kerstbalk homepage'); }",
    "if (!geteld) { geteld = true; var meet = function () { tel('goudmijn/home/' + kerstFase, 'Kerstbalk homepage'); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', meet, { once: true }); else meet(); }");
  if (/<\/script/i.test(js)) throw new Error('Goudmijn CLS: inline script onveilig');
  // Remove a seasonal strip captured by a previous build; the live date decides.
  html = html.replace(/<section\b(?=[^>]*\bdata-gm-strip=)[^>]*>[\s\S]*?<\/section>/g, '');
  const begin = html.indexOf('<main id="app" tabindex="-1">');
  const eind = html.indexOf('</section>', begin);
  if (begin < 0 || eind < 0 || !/^<section class="hero\b/.test(html.slice(begin + '<main id="app" tabindex="-1">'.length))) throw new Error('Goudmijn CLS: homepagehero niet gevonden');
  const tag = /[ \t]*<script src="assets\/js\/goudmijn\.js(?:\?v=\d+)?"><\/script>[ \t]*(?:\r?\n)?/g;
  if ((html.match(tag)||[]).length !== 1) throw new Error('Goudmijn CLS: verwacht een script');
  const pos = eind + '</section>'.length;
  return (html.slice(0,pos) + '<script data-gm-vroeg>\n' + js + '\nif(document.currentScript)document.currentScript.remove();\n</script>' + html.slice(pos)).replace(tag,'');
};
