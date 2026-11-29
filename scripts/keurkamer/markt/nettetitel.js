/* 29-11-2026 (Marius: 'eerst was het goed, ik weet niet of het nu nog goed is met de weergave').
   Een nieuw cadeau uit de keurkamer (veld nk) krijgt alleen een plek vooraan (nieuwErin in gedeeld.js)
   als de naam netjes is: geen rommelige winkelnaam met streepjes, codes of Engelse vulwoorden.
   Zodra de naam met de hand is rechtgezet (correcties.json -> titel) komt hij vanzelf weer vooraan.
   Uitzonderingen met de hand (past niet goed vooraan): nk-uit.json. */
const fs = require('fs');
const path = require('path');
let UIT = new Set();
try { UIT = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, 'nk-uit.json'), 'utf8')).ids || []); } catch (e) {}
const MERK_CAPS = new Set(['HEMA', 'LEGO', 'DUPLO', 'NERF', 'VTECH', 'BRIO', 'IKEA', 'SMEG', 'MYKA', 'DJI', 'JBL', 'UNO', 'EXIT', 'OOSH', 'TOMY', 'BOSE', 'ASUS', 'SONY', 'BALR', 'GHD', 'NICI', 'MIFFY', 'DIY', 'LED', 'USB', 'XXL', 'XL', 'RC', 'TCG', 'ETB']);
function waarom(t) {
  t = String(t || '');
  if (!t) return 'leeg';
  if (t.length > 70) return 'lang';
  if (/\s[-–]\s|\s[-–]$|^[-–]/.test(t)) return 'streep';
  if (/^\d{4,}\s/.test(t)) return 'code vooraan';
  if (/\b(?=(?:[A-Za-z]*\d){2})(?=[\dA-Za-z]*[A-Za-z])[A-Za-z0-9]{5,}\b/.test(t.replace(/\([^)]*\)/g, ''))) return 'code';
  if (/\((paperback|hardcover|hardback|e-?book|gebonden|ebook)\)/i.test(t)) return 'boekvorm';
  if (/\s(af te|om te|van|en|met|voor|de|het|een|in|op|te|of|die|dat)$/i.test(t)) return 'afgekapt';
  if (/\b(incl\.?|inclusief|excl\.?)\b/i.test(t)) return 'incl';
  if (/\b(with|and|for|edition|required|hanging|ornament|plush|kids|giftbox|gift box|set of|pcs)\b/i.test(t)) return 'engels';
  if (/\+\/-|\s{2,}|!|,\s*,|\.\s*$/.test(t.replace(/\b(Pop|Yep|Yahtzee)!/g, '$1'))) return 'tekens';
  if (/(speelgoed voor (kinderen|jongens|meisjes)|voor kinderen vanaf|kinderkamer decoratie|cadeau voor (hem|haar|mannen|vrouwen)|bouwpakket voor volwassenen)/i.test(t)) return 'vulwoorden';
  const caps = (t.match(/\b[A-Z]{4,}\b/g) || []).filter((w) => !MERK_CAPS.has(w));
  if (caps.length) return 'hoofdletters';
  const w = t.split(/\s+/).slice(1).filter((x) => /^[A-Za-zÀ-ÿ]{3,}$/.test(x));
  const groot = w.filter((x) => /^[A-ZÀ-Þ]/.test(x)).length;
  if (groot >= 4 && groot / Math.max(1, w.length) > 0.6) return 'elk woord een hoofdletter';
  return '';
}
/* Een naam die met de hand is rechtgezet (correcties.json -> titel) telt altijd als netjes. */
let HAND = new Set();
try { HAND = new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'boom', 'correcties.json'), 'utf8')).titel || {})); } catch (e) {}
function netjes(p) { return !UIT.has(p.id) && (HAND.has(p.id) || !waarom(p.titel)); }
module.exports = { netjes, waarom };
