/* Moja besedila: vodeno pisanje z učnimi projekti iz knjižnice (knjiznica/<id>.mjs).
   Naloži se PRED glavno skripto strani; funkcije iz nje (rpc, esc, okno, $main …) kliče šele med delovanjem.
   Vsebina projekta je v datoteki, učenčevi koraki v stolpcu sola_pis_besedila.vodeno:
   { r: številka različice, korak, stopnja, izb: koga/kaj, bil: {korak: 1}, k: [kartice], odk: [odkrita mesta], poi: [najdeni odgovori], … }
   kartica: { i: oznaka, d: del, b: [besede], m: zapiski, p: moje povedi, z: uvod/jedro/zakljucek, s: 1 = isti odstavek kot prejšnja, u: 1 = že napisano } */
'use strict';
const UCNI_V = '20261230e';
const ucniKes = {};
async function ucniNalozi(id) {
  if (!/^[a-z0-9-]{1,60}$/.test(id || '')) return null;
  try { return ucniKes[id] || (ucniKes[id] = (await import(`./knjiznica/${id}.mjs?v=${UCNI_V}`)).default); } catch (e) { console.warn('Učni projekt', id, e); return null; }
}
let kazaloKes = null;
async function ucniKazalo() {
  if (kazaloKes) return kazaloKes;
  try { const r = await fetch(`knjiznica/kazalo.json?v=${UCNI_V}`); return r.ok ? (kazaloKes = await r.json()) : null; } catch (e) { return null; }
}
// Zamenja {im}, {ro} … z oblikami izbrane osebe ali predmeta. {Im} = z veliko začetnico.
function ucniPrilagodi(P, izb) {
  if (!P.izbira) return P;
  const o = P.izbira.m.find(x => x.id === izb) || P.izbira.m[0];
  const z = x => typeof x === 'string' ? x.replace(/\{(\p{L}+)\}/gu, (c, k) => k in o ? o[k] : k[0] !== k[0].toLowerCase() && k.toLowerCase() in o ? o[k.toLowerCase()].replace(/^./u, y => y.toUpperCase()) : c)
    : Array.isArray(x) ? x.map(z) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === 'izbira' ? v : z(v)])) : x;
  return { ...z(P), izbran: o };
}
const obdobje = P => Math.max(...P.razredi) <= 3 ? 1 : Math.min(...P.razredi) >= 7 ? 3 : 2;

const STOPNJE_P = {
  polna: { ime: 'Z vodnikom', e: '🧭', u: 'polna pomoč', opis: 'Vprašanja, besede, začetki povedi in primeri so ves čas pred tabo.', uc: 'Učenec ima vprašanja, besede, začetke povedi in primere ves čas pred seboj.' },
  delna: { ime: 'Z namigi', e: '🗺️', u: 'delna pomoč', opis: 'Pred tabo je nekaj vprašanj in besed. Ostalo odpreš, ko potrebuješ.', uc: 'Učenec vidi nekaj vprašanj in besed, ostalo odpre, ko potrebuje.' },
  samostojna: { ime: 'Po svoje', e: '🚀', u: 'samostojno delo', opis: 'Prostor za načrt in pisanje je tvoj. Pomoč je skrita, a vedno na dosegu.', uc: 'Učenec načrtuje in piše sam. Pomoč je skrita, a jo lahko vedno odpre.' },
};
const KORAKI_V = { spoznaj: ['Spoznaj', '👋'], zgled: ['Zgled', '📖'], zgledi: ['Zgledi', '📖'], sraka: ['Sraka', '✨'], vaje: ['Delavnica', '🛠️'], izberi: ['Izberi', '🔍'], nacrt: ['Načrt', '🗺️'], ideje: ['Ideje', '💡'], povedi: ['Povedi', '🧩'], uredi: ['Uredi', '🗂️'], pisi: ['Piši', '✏️'] };
/* Graditelji: vsaka besedilna vrsta ima svojo podobo načrta in svoje korake. */
const GRADITELJI = {
  lik: { ime: 'portret s karticami', navod: 'Odpri kartice ob sliki in vanje zberi, kar veš. Slika se spreminja s tvojimi besedami.', cone: 'uredi' },
  mreza: { ime: 'miselna mreža', navod: 'Odpri kartice in vanje zberi, kar veš. Ni ti treba izpolniti vseh.', cone: 'uredi' },
  pot: { ime: 'pot zgodbe', navod: 'Potuj po poti od začetka do konca. Na vsaki postaji zapiši, kaj se zgodi.', cone: 'uredi' },
  koraki: { ime: 'koraki postopka', navod: 'Zberi, kaj potrebujemo, nato naredi kartico za vsak korak in jih postavi v pravi vrstni red.', cone: '' },
  tehtnica: { ime: 'tehtnica razlogov', navod: 'Odloči se, kaj misliš. Nato zberi razloge in jih položi na tehtnico.', cone: 'uredi' },
  pismo: { ime: 'list z deli sporočila', navod: 'Klikni del na listu in piši kar vanj. Vprašanja in besede ob njem ti pomagajo.', cone: '', zdruzi: 1 },
  intervju: { ime: 'pogovor z vprašanji', navod: 'Sestavi vprašanja, ki zahtevajo več kot »da« ali »ne«, in zapiši odgovore. Piši kar na kartice.', cone: '', zdruzi: 1 },
  slike: { ime: 'zgodba v slikah', navod: 'Slike postavi v pravi vrstni red. Nato pod vsako napiši, kaj se zgodi.', cone: '' },
  // Učna pot (ucna-pot.js): več zgledov, zbirka izrazov, vaje posameznih tehnik, izbira trenutka in načrt iz drobcev.
  lok: { ime: 'lok zgodbe iz drobcev spomina', navod: '', cone: '', pot: 1 },
};
function korakiZa(P, stopnja) {
  const G = GRADITELJI[P.graditelj], zdruzi = G.zdruzi || P.zdruzi;
  if (G.pot) return P.koraki || ['spoznaj', 'zgledi', 'sraka', 'vaje', 'izberi', 'nacrt', 'pisi'];
  return ['spoznaj', 'zgled', 'ideje', 'povedi', 'uredi', 'pisi'].filter(k => !(k === 'povedi' && (zdruzi || stopnja === 'samostojna')) && !(k === 'uredi' && (!G.cone || P.zdruzi)) && !(k === 'zgled' && stopnja === 'samostojna'));
}
const CONE = { uvod: 'Uvod', jedro: 'Jedro', zakljucek: 'Zaključek' };
const BARVE_K = ['#0369a1', '#b45309', '#15803d', '#9d174d', '#6d28d9', '#0f766e', '#c2410c', '#1d4ed8', '#a16207', '#be123c'];

/* ─── Zgled: [[besedilo|vrsta|razlaga]] ─── */
const OZNAKE = { i: ['Zanimiv izraz', '#fde68a'], p: ['Dobra poved', '#bbf7d0'], r: ['Zaporedje in povezava', '#bfdbfe'], d: ['Pomemben podatek', '#fbcfe8'], v: ['Posebnost te vrste besedila', '#ddd6fe'] };
function razcleni(t) { // → { t: golo besedilo, o: [{zac, kon, k, r}] }
  let g = ''; const o = [];
  t.split(/(\[\[.*?\]\])/).forEach(x => { const m = /^\[\[(.*?)\|(\w)\|(.*)\]\]$/.exec(x); if (m) { o.push({ zac: g.length, kon: g.length + m[1].length, k: m[2], r: m[3] }); g += m[1]; } else g += x; });
  return { t: g, o };
}
const trditevZa = (P, n) => P.trditev ? (n && n.trditev) || P.trditev : '';
const zgledGolo = z => z.odst.map(x => razcleni(x[1]).t);

/* »prepričan/-a sem« → [»prepričan sem«, »prepričana sem«]: v besedilo gre vedno cela oblika, brez poševnice. */
function oblike(x) {
  const re = /(\p{L}+)\/(-?)(\p{L}+)/gu; if (!re.test(x)) return [x];
  return [x.replace(re, '$1'), x.replace(re, (_, a, c, b) => !c ? b : b === 'na' ? a.replace(/en$/, '') + b : /i$/.test(a) ? a.slice(0, -1) + b : a + b)];
}
/* Napis na gumbu: nedokončan začetek dobi tri pike, cela poved ne. */
const zacIme = x => { const t = x.trim(); return /[.!?…«]$/.test(t) ? t : t + ' …'; };
/* Začetek »Velika je kot« in beseda »kot dlan« → »Velika je kot dlan«: besede na stiku ne ponovimo. */
function brezPonovitve(pred, x) {
  const a = /(\p{L}+)\s*$/u.exec(pred), b = /^(\p{L}+)(?:\s+|$)/u.exec(x);
  return a && b && a[1].toLowerCase() === b[1].toLowerCase() ? x.slice(b[0].length) : x;
}
/* Ali je beseda iz načrta že v besedilu (tudi v drugi obliki: »široka ramena« ↔ »širokimi rameni«). */
function jeUporabljena(fraza, besedilo) {
  const ob = oblike(fraza); if (ob.length > 1) return ob.some(x => jeUporabljena(x, besedilo));
  const n = x => (x || '').toLowerCase().normalize('NFC'), t = n(besedilo).match(/\p{L}+/gu) || [], b = (n(fraza).match(/\p{L}+/gu) || []).filter(x => x.length > 2 && !/^(ima|kot|ali|pri|nad|pod|iste|isto|ob|se|si|je)$/.test(x));
  return b.length > 0 && b.every(x => { const k = x.slice(0, Math.max(3, x.length > 5 ? x.length - 2 : x.length - 1)); return t.some(y => y.startsWith(k)); });
}

/* ─── Portret, ki ga rišejo učenčeve besede (opis osebe) ─── */
const KOZE = ['#f6d2b8', '#e8b48f', '#b97a50', '#7a4a2e'];
function portret(besedilo, koza, o) {
  o = o || {};
  const t = ' ' + (besedilo || '').toLowerCase() + ' ', ima = re => re.test(t), nema = b => new RegExp(`(nima|brez)\\s+(\\p{L}+\\s+)?${b}`, 'u').test(t);
  const las = [...t.matchAll(/las(je|mi|i|e|\b)/g)].map(m => t.slice(Math.max(0, m.index - 60), m.index + 60)).join(' ') + ' ' + (o.lasje || '');
  const barva = /siv/.test(las) ? '#a8adb5' : /bel[aeio]/.test(las) ? '#e8e6e1' : /rdeč/.test(las) ? '#b4532a' : /svetl|blond|zlat/.test(las) ? '#e2b65b' : /črn/.test(las) ? '#23222b' : /temn/.test(las) ? '#3b2a22' : '#7a4f33';
  const plesa = ima(/brez las|pleš/), kodri = /kodr|skodr/.test(las), val = /valovit|skuštran|razmršen/.test(las), dolgi = /dolg|do ramen/.test(las), cop = ima(/v čop|v kito|čop /), zenska = o.spol === 'z';
  const oci = (t.match(/(modr|zelen|rjav|siv|črn|temn)\p{L}* oč/u) || t.match(/oči[^.]{0,20}(modr|zelen|rjav|siv|črn|temn)/) || [])[1], barvaO = { modr: '#3b82c4', zelen: '#3f9a5a', rjav: '#6b3f22', siv: '#7b8794', črn: '#1f1b1b', temn: '#3b2a22' }[oci] || '#4a3728';
  const brada = ima(/brad[oaie]/) && !nema('brad'), gosta = brada && ima(/(gost|dolg|košat)\p{L}* brad/u), brki = (ima(/brk[ei]|brčic/) && !nema('brk')) || brada, ocala = ima(/očal/) && !nema('očal');
  const vesel = ima(/nasme|smej|smeh|vesel|šal|duhovit/), resen = !vesel && ima(/resen|resn|strog/), pege = ima(/peg/), obrvi = ima(/gost\p{L}* obrv/u), gube = ima(/gub/);
  const sirok = ima(/širok|močn|mišič|čokat/), vitek = ima(/vitek|vitk|suh|drob/), kapa = ima(/kap[oaie]|klobuk/), okrogel = ima(/okrogel|okrogl/), podolg = ima(/podolgovat|ozek obraz/);
  const kravata = ima(/kravat/), srajca = ima(/srajc/) || kravata, karo = ima(/karirast/), jakna = ima(/jakn|suknjič/), kombi = ima(/kombinezon/), pulover = ima(/pulover|jopic/), obleka = ima(/oblek|krilo/) && zenska;
  const maj = kombi ? '#2f5d8c' : karo ? '#c2410c' : jakna ? '#4b3a2f' : ima(/bel\p{L}* (srajc|majic)/u) ? '#f8fafc' : ima(/rdeč\p{L}* (srajc|majic|pulover)/u) ? '#dc2626' : pulover ? '#0f766e' : obleka ? '#be185d' : srajca ? '#93c5fd' : '#0ea5e9';
  const s = KOZE[koza] || KOZE[0], sen = 'rgba(0,0,0,.13)', w = sirok ? 82 : vitek ? 56 : 68, rx = okrogel ? 47 : podolg ? 37 : 42, ry = okrogel ? 47 : podolg ? 55 : 50, id = 'k' + Math.abs(koza || 0);
  const kodr = (n, r, y) => Array.from({ length: n }, (_, i) => { const a = Math.PI * (1.04 + .92 * i / (n - 1)) ; return `<circle cx="${(110 + (rx + 3) * Math.cos(a)).toFixed(1)}" cy="${(y + (ry + 1) * Math.sin(a)).toFixed(1)}" r="${r}"/>`; }).join('');
  const zadaj = plesa ? '' : dolgi && !cop ? `<path d="M${110 - rx - 9} 96 Q${110 - rx - 16} 168 ${110 - rx + 4} 176 L${110 + rx - 4} 176 Q${110 + rx + 16} 168 ${110 + rx + 9} 96 Z"/>` : cop ? '<path d="M146 64 Q186 70 172 128 Q160 118 150 84 Z"/>' : '';
  const spredaj = plesa ? '' : kodri ? kodr(9, 13, 100) + kodr(6, 11, 112) : `<path d="M${110 - rx - 3} 98 Q${110 - rx - 6} ${100 - ry - 14} 110 ${98 - ry - 10} Q${110 + rx + 6} ${100 - ry - 14} ${110 + rx + 3} 98 Q${110 + rx - 4} ${val ? 70 : 78} ${val ? 128 : 120} ${val ? 82 : 72} Q${val ? 112 : 96} ${val ? 64 : 76} ${val ? 100 : 86} ${val ? 82 : 74} Q${110 - rx + 6} 78 ${110 - rx - 3} 98Z"/>${val ? '<path d="M78 58 l-9 -12 l17 5z M104 46 l0 -14 l12 11z M136 52 l12 -11 l-2 17z"/>' : ''}`;
  return `<svg viewBox="0 0 220 250" class="portret" role="img" aria-label="Risba osebe, ki nastaja iz tvojih besed">
    <defs><clipPath id="${id}t"><path d="M${110 - w} 250 Q${110 - w} 186 110 178 Q${110 + w} 186 ${110 + w} 250Z"/></clipPath></defs>
    <g fill="${barva}">${zadaj}</g>
    <path d="M${110 - w} 250 Q${110 - w} 186 110 178 Q${110 + w} 186 ${110 + w} 250Z" fill="${maj}"/>
    ${karo ? `<g clip-path="url(#${id}t)" stroke="#7c2d12" stroke-width="5" opacity=".45">${[40, 70, 100, 130, 160, 190].map(x => `<path d="M${x} 170V250"/>`).join('')}${[198, 222, 246].map(y => `<path d="M10 ${y}H210"/>`).join('')}</g>` : ''}
    <path d="M94 140h32v36q-16 16-32 0z" fill="${s}"/><path d="M94 152q16 14 32 0v10q-16 14-32 0z" fill="${sen}"/>
    ${srajca ? '<path d="M94 172l16 18-20 10-8-22z M126 172l-16 18 20 10 8-22z" fill="#fff" stroke="rgba(0,0,0,.12)"/>' : ''}${kravata ? '<path d="M104 190h12l4 44-10 14-10-14z" fill="#b91c1c"/>' : ''}
    ${jakna ? '<path d="M92 176l18 40 18-40 14 6-22 68H100L78 182z" fill="#e5e7eb"/>' : ''}${kombi ? '<path d="M84 186h10v64H84z M126 186h10v64h-10z M84 218h52v32H84z" fill="#24476b"/>' : ''}
    <ellipse cx="${110 - rx}" cy="104" rx="8" ry="11" fill="${s}"/><ellipse cx="${110 + rx}" cy="104" rx="8" ry="11" fill="${s}"/>
    <ellipse cx="110" cy="100" rx="${rx}" ry="${ry}" fill="${s}"/>
    ${brada ? `<path d="M${110 - rx + 1} 106 Q${110 - rx + 3} ${gosta ? 176 : 156} 110 ${gosta ? 178 : 156} Q${110 + rx - 3} ${gosta ? 176 : 156} ${110 + rx - 1} 106 Q${110 + rx - 12} 126 110 122 Q${110 - rx + 12} 126 ${110 - rx + 1} 106Z" fill="${barva}" opacity="${gosta ? 1 : .72}"/>` : ''}
    <g fill="${barva}">${spredaj}</g>
    <g stroke="${barva === '#e8e6e1' ? '#a8adb5' : barva}" stroke-width="${obrvi ? 6 : 3}" stroke-linecap="round" fill="none"><path d="M84 ${resen ? 86 : 84}q8 ${resen ? 0 : -5} 16 ${resen ? 3 : 0}"/><path d="M120 ${resen ? 89 : 84}q8 ${resen ? -3 : -5} 16 ${resen ? -3 : 0}"/></g>
    ${vesel ? `<path d="M85 100q7-8 14 0M121 100q7-8 14 0" stroke="${barvaO}" stroke-width="4" fill="none" stroke-linecap="round"/>` : `<g><circle cx="92" cy="99" r="6.5" fill="#fff"/><circle cx="128" cy="99" r="6.5" fill="#fff"/><circle cx="92" cy="99" r="4.4" fill="${barvaO}"/><circle cx="128" cy="99" r="4.4" fill="${barvaO}"/><circle cx="93.4" cy="97.4" r="1.4" fill="#fff"/><circle cx="129.4" cy="97.4" r="1.4" fill="#fff"/></g>`}
    ${gube ? '<path d="M76 96l-7-3M76 102l-7 2M144 96l7-3M144 102l7 2" stroke="rgba(0,0,0,.28)" stroke-width="2" stroke-linecap="round"/>' : ''}
    ${zenska ? '<path d="M83 95l-5-4M137 95l5-4" stroke="#3b2a22" stroke-width="2.5" stroke-linecap="round"/>' : ''}
    <path d="M110 102q-6 12 1 14" stroke="rgba(0,0,0,.25)" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    ${pege ? '<g fill="rgba(150,75,30,.5)"><circle cx="82" cy="112" r="1.7"/><circle cx="88" cy="116" r="1.7"/><circle cx="94" cy="111" r="1.7"/><circle cx="126" cy="111" r="1.7"/><circle cx="132" cy="116" r="1.7"/><circle cx="138" cy="112" r="1.7"/></g>' : ''}
    ${brki ? `<path d="M92 124q9-9 18-2q9-7 18 2q-9 5-18 1q-9 4-18-1z" fill="${barva}"/>` : ''}
    ${vesel ? '<path d="M94 127q16 18 32 0z" fill="#fff" stroke="#9f3a3a" stroke-width="2.5" stroke-linejoin="round"/>' : resen ? '<path d="M99 132h22" stroke="#9f3a3a" stroke-width="3" stroke-linecap="round"/>' : '<path d="M98 130q12 7 24 0" stroke="#9f3a3a" stroke-width="3" fill="none" stroke-linecap="round"/>'}
    ${ocala ? '<g fill="rgba(255,255,255,.25)" stroke="#1f2340" stroke-width="3"><circle cx="92" cy="99" r="13"/><circle cx="128" cy="99" r="13"/><path d="M105 98q5-4 10 0" fill="none"/></g>' : ''}
    ${kapa ? `<path d="M${110 - rx - 3} 80 Q110 ${14} ${110 + rx + 3} 80Z" fill="#1d4ed8"/><path d="M104 78h${rx + 22}q-2 10-20 9z" fill="#1e3a8a"/>` : ''}
  </svg>`;
}

/* ─── Vodeno pisanje: en predmet na odprto besedilo ─── */
function narediVodeno(pid, r, P0, o) {
  o = o || {}; // o.predogled: nič se ne shranjuje (učitelj gleda kot učenec)
  const nast = r.projekt.ucni_nast || {}, trditev = trditevZa(P0, nast), KLJ = `pisanje_vod_${r.id}`;
  let s = r.vodeno && typeof r.vodeno === 'object' ? JSON.parse(JSON.stringify(r.vodeno)) : { r: 0, bil: {}, k: [] }, umazano = false;
  if (!o.predogled) try { const k = JSON.parse(ls.get(KLJ) || 'null'); if (k && k.r >= (s.r || 0)) { s = k; umazano = true; } } catch (e) {}
  s.bil = s.bil || {}; s.k = Array.isArray(s.k) ? s.k : []; s.odk = s.odk || []; s.poi = s.poi || []; s.odp = s.odp || {};
  let P = ucniPrilagodi(P0, s.izb), tik = null, izb = null, el = null, sprosti = [], tren = null, pt = null; // pt = učna pot (graditelj »lok«)
  const vio = obdobje(P0), G = GRADITELJI[P0.graditelj];
  const stopnja = () => { const x = nast.menjava !== false && s.stopnja || nast.stopnja || 'polna'; return STOPNJE_P[x] ? x : 'polna'; };
  const koraki = () => korakiZa(P, stopnja());
  const del = id => P.deli.find(d => d.id === id) || { id, ime: 'Kartica', e: '📝', vpr: [], besede: [], zac: [], z: 'jedro' };
  const zdruzeno = () => !koraki().includes('povedi'); // povedi pišemo kar na kartici
  const imeKoraka = k => (P0.imenaKorakov || {})[k] || KORAKI_V[k];
  const naListu = !!(G.zdruzi || P0.zdruzi); // učenec piše neposredno na list ali kartico; plošča ob njej je samo pomoč

  /* Kartice: vsak del ima vsaj eno; deli z »vec« jih imajo več in jih je mogoče dodajati. */
  let st = 0;
  const novaK = d => ({ i: Date.now().toString(36) + (st++).toString(36), d: d.id, b: [], m: '', p: '' });
  function dopolni() {
    if (pt) pt.uredi();
    for (const d of P.deli) { const n = s.k.filter(k => k.d === d.id).length; if (!n) for (let i = 0; i < (d.vec || 1); i++) s.k.push(novaK(d)); }
    if (P.slike && (!Array.isArray(s.sl) || s.sl.length !== P.slike.length)) { s.sl = P.slike.map((_, i) => i).sort((a, b) => (a * 7 + 3) % 5 - (b * 7 + 3) % 5 || b - a); if (s.sl.every((x, i) => x === i)) s.sl.reverse(); s.slOk = false; }
  }
  dopolni();
  if (G.pot) pt = ucnaPot({ get s() { return s; }, get P() { return P; }, vio, nast, opis: r.projekt.opis && r.projekt.opis !== P0.navodilo ? r.projekt.opis : '', stopnja, koraki, imeKoraka, del, spremenjeno: () => spremenjeno(), shrani: () => shrani(),
    sprosti: { push: f => sprosti.push(f) }, beriGumb: t => beriGumb(t), poveziBeri: k => poveziBeri(k), barva: d => barva(d), povezava: k => povezava(k), polna: k => polna(k) });
  const polna = k => !!((k.p || '').trim() || (naListu ? del(k.d).tip === 'vpr' && (k.m || '').trim() : k.b.length || (k.m || '').trim())); // na listu šteje samo, kar je res napisano
  const stPolnih = () => s.k.filter(polna).length;

  /* Shranjevanje: v napravo takoj, na strežnik po krajšem premoru in ob odhodu. */
  function spremenjeno() {
    if (o.predogled) return;
    s.r = (s.r || 0) + (umazano ? 0 : 1); umazano = true; ls.set(KLJ, JSON.stringify(s));
    stanje('Shranjujem …'); clearTimeout(tik); tik = setTimeout(shrani, 900);
  }
  let posilja = false;
  async function shrani(keep) {
    clearTimeout(tik); if (!umazano || posilja || o.predogled || r.projekt.zaklenjen) return;
    const poslano = JSON.stringify(s); umazano = false; posilja = true;
    const x = await rpc('sola_pis_vodeno', { p_student: ucenec.id, p_id: r.id, p_stanje: JSON.parse(poslano) }, keep); posilja = false;
    if (x && x.ok) { r.vodeno = JSON.parse(poslano); if (umazano) { s.r++; ls.set(KLJ, JSON.stringify(s)); tik = setTimeout(shrani, 900); } else { ls.del(KLJ); stanje('✓ Shranjeno'); } }
    else if (x && x.napaka === 'STARO') { // novejši načrt z druge naprave
      if (JSON.stringify({ ...x.stanje, r: 0 }) === JSON.stringify({ ...JSON.parse(poslano), r: 0 })) { ls.del(KLJ); return stanje('✓ Shranjeno'); }
      const moje = JSON.parse(poslano); ls.del(KLJ); s = x.stanje; s.odk = s.odk || []; s.poi = s.poi || []; s.odp = s.odp || {}; s.bil = s.bil || {}; P = ucniPrilagodi(P0, s.izb); dopolni(); umazano = false;
      if (el && el.isConnected) { narisi(tren || kjeSem()); const n = document.createElement('div'); n.className = 'note warn row'; n.innerHTML = '<span>Načrt je odprt še drugje. Naložil sem novejšega.</span><button class="btn btn-sm" type="button">↶ Vrni mojega</button>';
        n.querySelector('button').addEventListener('click', () => { const v = s.r; s = moje; s.r = v; P = ucniPrilagodi(P0, s.izb); spremenjeno(); narisi(tren || kjeSem()); }); el.prepend(n); }
    } else if (x && x.napaka === 'ZAKLENJENO') { ls.del(KLJ); stanje('🔒 Projekt je zaklenjen'); }
    else { umazano = true; stanje('⚠ Ni povezave. Načrt je shranjen na tej napravi.', 1); tik = setTimeout(shrani, 6000); }
  }
  const stanje = (t, slabo) => { const x = document.getElementById('vod-stanje'); if (x) { x.textContent = t; x.className = 'vod-stanje' + (slabo ? ' bad' : ''); } };

  const kjeSem = () => { const k = koraki(); return k.includes(s.korak) ? s.korak : k.find(x => !s.bil[x]) || 'pisi'; };
  const povezava = k => o.predogled ? `#/knjiznica/${P.id}/ucenec/${k}` : `#/b/${pid}/${k}`;
  function sled(trenutni) {
    const k = koraki(), i = k.indexOf(trenutni);
    return `<nav class="sled${pt ? ' dolg' : ''}" aria-label="Koraki pisanja"><ol>${k.map((x, j) => `<li class="${s.bil[x] && j !== i ? 'da' : ''}${j === i ? ' zdaj' : ''}"><a href="${povezava(x)}"${j === i ? ' aria-current="step"' : ''}><span aria-hidden="true">${s.bil[x] && j !== i ? '✓' : vio === 3 ? j + 1 : imeKoraka(x)[1]}</span>${imeKoraka(x)[0]}</a></li>`).join('')}</ol></nav>`;
  }
  const gumbStopnja = () => nast.menjava === false ? '' : `<button class="vod-st" type="button" data-stopnja title="Koliko pomoči želiš?">${STOPNJE_P[stopnja()].e} ${STOPNJE_P[stopnja()].ime} <span aria-hidden="true">▾</span></button>`;
  function izberiStopnjo(naprej) {
    const d = okno(`<h2>Kako želiš pisati?</h2><p class="okno-u">Izbiro lahko vedno spremeniš. Kar si že naredil/-a, ostane.</p><div class="st-izb">${Object.entries(STOPNJE_P).map(([k, x]) => `<button type="button" data-s="${k}" class="${k === stopnja() ? 'on' : ''}"><span aria-hidden="true">${x.e}</span><b>${x.ime}</b><small>${x.opis}</small></button>`).join('')}</div>`);
    d.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; s.stopnja = b.dataset.s; spremenjeno(); d.close(); naprej(); });
  }

  /* ─── Stran koraka ─── */
  const ZDAJ = pt ? P0.zdaj : { spoznaj: 'Spoznaj nalogo.', zgled: 'Preberi zgled in odkrij, zakaj je dober.', ideje: P0.navod || (naListu && !G.zdruzi && P0.graditelj !== 'slike' ? 'Klikni kartico in piši kar vanjo. Vprašanja in besede ob njej ti pomagajo.' : G.navod), povedi: 'Iz zbranih idej sestavi svoje povedi. Izberi začetek, dodaj besede in poved dokončaj.', uredi: 'Kartice razporedi v uvod, jedro in zaključek. Vsaka kartica bo svoj odstavek.' };
  function narisi(k) {
    sprosti.forEach(f => f()); sprosti = [];
    const kk = koraki(); if (!kk.includes(k)) k = kjeSem(); if (k === 'pisi') { location.hash = povezava('pisi'); return; }
    tren = k; if (s.korak !== k) { s.korak = k; spremenjeno(); }
    const i = kk.indexOf(k), nasl = kk[i + 1], prej = kk[i - 1];
    $main.classList.add('siroko');
    $main.innerHTML = `<div class="vodeno v${vio}" id="vod">${o.predogled ? '' : '<div class="crumb"><a href="#/">← Moji projekti</a></div>'}
      <header class="vod-g"><div class="vod-n"><h1><span aria-hidden="true">${P.emoji}</span> ${esc(r.projekt.ime)}</h1>${pt ? `<div class="vod-d">${pt.gumbGnezdo()}${gumbStopnja()}</div>` : gumbStopnja()}</div>${sled(k)}</header>
      <p class="vod-zdaj"><b>Zdaj:</b> ${esc(ZDAJ[k])}</p>
      <div id="vod-telo"></div>
      <div class="dejanja vod-noga">${prej ? `<a class="btn" href="${povezava(prej)}">← ${imeKoraka(prej)[0]}</a>` : ''}<span class="vod-stanje" id="vod-stanje" role="status"></span><span class="vod-nam" id="vod-nam" role="status"></span><button class="btn btn-go" type="button" id="vod-dalje">${nasl === 'pisi' ? 'Zdaj pišem' : 'Naprej: ' + imeKoraka(nasl)[0]} →</button></div></div>`;
    el = document.getElementById('vod');
    const telo = document.getElementById('vod-telo');
    (pt ? pt.koraki : { spoznaj: kSpoznaj, zgled: kZgled, ideje: kIdeje, povedi: kPovedi, uredi: kUredi })[k](telo);
    if (pt) el.addEventListener('click', e => { if (e.target.closest('[data-gnezdo]')) pt.odpriGnezdo(() => { if (tren === k && el.isConnected) narisi(k); }); });
    el.addEventListener('click', e => { if (e.target.closest('[data-stopnja]')) izberiStopnjo(() => { const n = koraki(); usmeriNa(n.includes(k) ? k : pt ? 'spoznaj' : 'ideje'); }); });
    document.getElementById('vod-dalje').addEventListener('click', e => {
      const n = namig(k), b = e.currentTarget;
      if (pt && !n && pt.prestrezi(k)) { narisi(k); return scrollTo(0, 0); }
      if (n && !b.dataset.vseeno) { b.dataset.vseeno = 1; b.textContent = 'Vseeno naprej →'; document.getElementById('vod-nam').textContent = n; return; }
      s.bil[k] = 1; spremenjeno(); location.hash = povezava(nasl);
    });
  }
  const usmeriNa = k => { if (location.hash === povezava(k)) narisi(k); else location.hash = povezava(k); };
  function namig(k) {
    if (pt) return pt.namig(k);
    if (k === 'ideje') { const n = stPolnih(), c = Math.min(3, P.deli.length); return n < c ? (zdruzeno() ? 'Izpolni še kakšen del. Tako bo besedilo popolno.' : `Izpolni vsaj ${c === 3 ? 'tri kartice' : 'dve kartici'}. Potem bo pisanje lažje.`) : P.slike && !s.slOk ? 'Najprej preveri vrstni red slik.' : ''; }
    if (k === 'povedi') return s.k.some(x => (x.p || '').trim()) ? '' : 'Sestavi vsaj eno poved. Potem začetek ne bo težak.';
    if (k === 'uredi') return s.k.some(x => polna(x) && !x.z) ? 'Nekaj kartic še čaka na svoje mesto.' : '';
    return '';
  }

  /* ─── 1. Spoznaj ─── */
  const beriGumb = t => `<button type="button" class="beri-g" data-beri="${esc(t)}" hidden aria-label="Preberi na glas">🔊</button>`;
  function poveziBeri(k) {
    const pokazi = () => k.querySelectorAll('[data-beri]').forEach(b => { b.hidden = !glasZa('sl'); });
    pokazi(); try { speechSynthesis.addEventListener('voiceschanged', pokazi, { once: true }); } catch (e) {}
    k.addEventListener('click', e => { const b = e.target.closest('[data-beri]'); if (!b) return; e.stopPropagation(); try { if (speechSynthesis.speaking) return speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(b.dataset.beri), g = glasZa('sl'); u.voice = g; u.lang = g.lang; u.rate = .88; speechSynthesis.speak(u); } catch (x) {} });
    sprosti.push(() => { try { speechSynthesis.cancel(); } catch (e) {} }); obOdhodu.push(() => { try { speechSynthesis.cancel(); } catch (e) {} });
  }
  function kSpoznaj(t) {
    const u = P.uvod, kv = P.kviz, nal = kv ? [...kv.da.map(x => [x, 1]), ...kv.ne.map(x => [x, 0])].sort((a, b) => (a[0].length * 7) % 5 - (b[0].length * 7) % 5 || a[0].localeCompare(b[0])) : [];
    t.innerHTML = `<div class="sp">
      <section class="sp-mot"><p>${esc(u.mot)} ${beriGumb(u.mot)}</p></section>
      ${P.izbira ? `<section class="panel sp-izb"><h2>${esc(P.izbira.v)}</h2><div class="izb">${P0.izbira.m.map(m => `<button type="button" data-izb="${m.id}" aria-pressed="${(s.izb || '') === m.id}"><span aria-hidden="true">${m.e || ''}</span>${esc(m.n || m.im)}</button>`).join('')}</div></section>` : ''}
      <section class="panel sp-kaj"><h2>Kaj te čaka</h2><dl>${trditev ? `<dt>${/\?$/.test(trditev) ? 'Vprašanje' : 'Trditev'}</dt><dd><b>»${esc(trditev)}«</b></dd>` : ''}<dt>Napisal/-a boš</dt><dd>${esc(u.kaj)}</dd><dt>Zakaj</dt><dd>${esc(u.zakaj)}</dd><dt>Za koga</dt><dd>${esc(u.komu)}</dd></dl>${r.projekt.opis && r.projekt.opis !== P0.navodilo ? `<p class="sp-uc"><b>Navodilo učitelja:</b> ${esc(r.projekt.opis)}</p>` : ''}</section>
      <section class="panel sp-cilji"><h2>Tega se boš naučil/-a</h2><ul>${P.cilji.map(c => `<li>${esc(c)}</li>`).join('')}</ul></section>
      <section class="panel sp-zn"><h2>${esc(P.znNaslov || 'Kaj je pomembno pri tem besedilu?')}</h2><div class="zn">${P.znacilnosti.map(([e, n, x]) => `<div><span aria-hidden="true">${e}</span><b>${esc(n)}</b><p>${esc(x)}</p></div>`).join('')}</div></section>
      ${kv ? `<section class="panel sp-kv"><h2>Hitri izziv</h2><p>${esc(kv.v)} <small>Izberi vse, kar sodi.</small></p><div class="kv">${nal.map(([x, p]) => `<button type="button" data-kv="${p}">${esc(x)}</button>`).join('')}</div><p class="kv-o" role="status"></p></section>` : ''}
      ${stopnja() === 'samostojna' ? `<p class="sredina" style="text-align:center"><button class="btn" type="button" data-zgled>📖 Želim videti zgled</button></p>` : ''}</div>`;
    poveziBeri(t);
    t.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.izb) { s.izb = b.dataset.izb; P = ucniPrilagodi(P0, s.izb); spremenjeno(); const y = scrollY; kSpoznaj(t); scrollTo(0, y); t.querySelector(`[data-izb="${s.izb}"]`).focus(); }
      else if (b.dataset.kv != null) {
        b.classList.add(b.dataset.kv === '1' ? 'prav' : 'narobe'); b.setAttribute('aria-pressed', 'true');
        const vsi = t.querySelectorAll('[data-kv="1"]').length, n = t.querySelectorAll('.kv .prav').length;
        t.querySelector('.kv-o').textContent = n === vsi ? '🎉 Vse si našel/našla!' : b.dataset.kv === '1' ? `Tako je! Še ${vsi - n}.` : `»${b.textContent}« sem ne sodi. Pomisli: ali to bralcu tukaj pomaga?`;
      } else if (b.hasAttribute('data-zgled')) { const d = okno(`<div id="zg"></div>`, 'siroko'); kZgled(d.querySelector('#zg')); }
    });
  }

  /* ─── 2. Zgled: preberi, razišči, kako nastane ─── */
  function kZgled(t) {
    const Z = P.zgled, od = Z.odst.map(([d, x]) => ({ d, ...razcleni(x) })), vseh = od.reduce((n, x) => n + x.o.length, 0), naloge = Z.isci || [];
    let z = s.bil.zgled || s.odk.length ? 'razisci' : 'beri', kaz = null, odg = '';
    const st = od.map((x, i) => { let n = 0; for (let j = 0; j < i; j++) n += od[j].o.length; return n; });
    const naloga = () => naloge.findIndex((_, i) => !s.poi.includes(i));
    function besedilo() {
      return od.map((x, i) => {
        const pv = P_.povedi(x.t); let h = '', p = 0;
        const ozn = (a, b) => { let g = '', q = a; x.o.forEach((o_, j) => { if (o_.kon <= a || o_.zac >= b) return; const A = Math.max(a, o_.zac), B = Math.min(b, o_.kon), n = st[i] + j; g += esc(x.t.slice(q, A)) + (z === 'razisci' ? `<mark tabindex="0" role="button" data-o="${n}" class="${s.odk.includes(n) ? 'da' : ''}${kaz === n ? ' zdaj' : ''}" style="--o:${OZNAKE[o_.k][1]}">${esc(x.t.slice(A, B))}</mark>` : esc(x.t.slice(A, B))); q = B; }); return g + esc(x.t.slice(q, b)); };
        pv.forEach(v => { h += esc(x.t.slice(p, v.zac)) + `<span class="pv" data-pv="${i}:${v.zac}">${ozn(v.zac, v.kon)}</span>`; p = v.kon; });
        const prejD = i && od[i - 1].d === x.d;
        return `<div class="zg-o${P.graditelj === 'intervju' && /\?$/.test(x.t.trim()) ? ' vp' : ''}"${z === 'razisci' && !prejD && CONE[x.d] ? ` data-cona="${CONE[x.d]}"` : ''}><p>${h}${esc(x.t.slice(p))}</p></div>`;
      }).join('');
    }
    function ob() {
      if (z === 'beri') return `<h2>Najprej samo beri</h2><p>Med branjem si predstavljaj, kaj avtor opisuje ali pripoveduje. Potem bova skupaj raziskala, kako mu je uspelo.</p>${beriGumb((Z.naslov ? Z.naslov + '. ' : '') + od.map(x => x.t).join(' '))}<button class="btn btn-go" type="button" data-z="razisci">🔎 Prebral/-a sem, raziščiva</button>`;
      if (z === 'nastane') return '';
      const i = naloga(), m = kaz === null ? null : od.flatMap(x => x.o)[kaz];
      return `<h2>Zakaj je to besedilo dobro?</h2><p>Dotakni se obarvanih mest. <b class="zg-st">${s.odk.length} od ${vseh}</b></p>
        ${m ? `<div class="zg-r" style="--o:${OZNAKE[m.k][1]}"><b>${OZNAKE[m.k][0]}</b><p>${esc(m.r)}</p></div>` : `<ul class="zg-l">${[...new Set(od.flatMap(x => x.o.map(y => y.k)))].map(k => `<li><i style="background:${OZNAKE[k][1]}"></i>${OZNAKE[k][0]}</li>`).join('')}</ul>`}
        ${naloge.length ? `<div class="zg-n"><h3>🕵️ Detektivska naloga ${i < 0 ? '' : `${i + 1} od ${naloge.length}`}</h3>${i < 0 ? '<p>🎉 Vse naloge so rešene.</p>' : `<p>${esc(naloge[i][0])} <small>Klikni poved v besedilu.</small></p>`}<p class="zg-od" role="status">${odg}</p></div>` : ''}
        <button class="btn ${s.odk.length >= Math.min(3, vseh) ? 'btn-go' : ''}" type="button" data-z="nastane">🛠️ Kako nastane dobro besedilo?</button>`;
    }
    function ris() {
      const n = P.nastaja || [];
      t.innerHTML = `<div class="zg-z" role="tablist">${[['beri', '📖 Preberi'], ['razisci', '🔎 Razišči'], ['nastane', '🛠️ Kako nastane']].map(([k, x]) => `<button type="button" role="tab" aria-selected="${z === k}" data-z="${k}">${x}</button>`).join('')}</div>
        ${z === 'nastane' ? `<div class="izbolj">${n.map((v, i) => { const kje = (s.nas || {})[i] || 0; return `<section class="panel"><h2>Izboljševalnica ${n.length > 1 ? i + 1 : ''}</h2><ol>${v.slice(0, kje + 1).map(([p, x], j) => `<li class="${j === v.length - 1 ? 'kon' : ''}"><p>»${esc(p)}«</p><small>${esc(x)}</small></li>`).join('')}</ol>${kje < v.length - 1 ? `<button class="btn btn-go" type="button" data-nas="${i}">✨ Izboljšaj</button>` : '<p class="izbolj-k">✓ Tako bralec res vidi, kar želiš povedati.</p>'}</section>`; }).join('')}</div>`
          : `<div class="zg"><article class="zg-b${z === 'beri' ? '' : ' raz'}"><h2>${esc(Z.naslov || '')}</h2>${besedilo()}<p class="podpis">${esc(Z.avtor || '')}</p></article><aside class="panel zg-s">${ob()}</aside></div>`}`;
      t.querySelectorAll('[data-beri]').forEach(b => { b.hidden = !glasZa('sl'); });
    }
    ris(); poveziBeri(t);
    const odpriO = n => { kaz = n; if (!s.odk.includes(n)) { s.odk.push(n); spremenjeno(); } ris(); };
    t.addEventListener('click', e => {
      const b = e.target.closest('button'), pv = e.target.closest('[data-pv]'), m = e.target.closest('mark');
      if (b && b.dataset.z) { z = b.dataset.z; kaz = null; ris(); const tt = document.getElementById('vod-telo'); if (tt && tt.getBoundingClientRect().top < 0) tt.scrollIntoView(); return; }
      if (b && b.dataset.nas) { s.nas = s.nas || {}; s.nas[b.dataset.nas] = (s.nas[b.dataset.nas] || 0) + 1; spremenjeno(); return ris(); }
      if (z !== 'razisci') return;
      const i = naloga(); odg = '';
      if (pv && i >= 0) {
        const [a, c] = pv.dataset.pv.split(':'), v = P_.povedi(od[+a].t).find(x => x.zac === +c);
        if (naloge[i].slice(1).some(x => v.t.includes(x))) { s.poi.push(i); odg = `✓ Tako je: »${esc(v.t)}«`; spremenjeno(); if (naloga() < 0) konfeti(); }
        else if (!m) odg = 'Ta poved govori o nečem drugem. Poglej še enkrat.';
      }
      if (m) return odpriO(+m.dataset.o);
      if (pv) ris();
    });
    t.addEventListener('keydown', e => { const m = e.target.closest('mark'); if (m && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); odpriO(+m.dataset.o); } });
  }

  /* ─── Kartica in njena plošča (vprašanja, besede, moje misli) ─── */
  const barva = d => d.stran === 'za' ? '#15803d' : d.stran === 'proti' ? '#b45309' : BARVE_K[Math.max(0, P.deli.findIndex(x => x.id === d.id)) % BARVE_K.length];
  // Vrstni red kartic po zgradbi besedilne vrste (deska in povedi), neodvisno od poznejšega razporejanja v odstavke.
  const poDelih = () => P.deli.flatMap(d => s.k.filter(k => k.d === d.id));
  // Izpolnjene kartice naj bodo pred praznimi, da se štejejo 1, 2, 3 (vrstni red izpolnjenih ostane).
  const pospravi = () => { s.k = [...s.k.filter(polna), ...s.k.filter(k => !polna(k))]; };
  const stev = k => { const v = s.k.filter(x => x.d === k.d); return v.length > 1 ? v.indexOf(k) + 1 : 0; };
  const imeK = k => { const d = del(k.d), n = stev(k); return d.slika ? `${n || 1}. slika` : d.ime + (n ? ` ${n}` : ''); };
  function kartica(k, o2) {
    o2 = o2 || {}; if (naListu) return kartaZaPisanje(k, o2);
    const d = del(k.d), vse = [...k.b, ...((k.m || '').trim() ? [k.m.trim()] : [])];
    return `<button type="button" class="kart ${polna(k) ? 'da' : ''} ${izb === k.i ? 'on' : ''}" data-k="${k.i}" style="--k:${barva(d)}" aria-pressed="${izb === k.i}"><span class="kart-g"><span aria-hidden="true">${vio === 3 && !o2.e ? '' : d.e || ''}</span><b>${esc(o2.ime || imeK(k))}</b>${d.neobv ? '<small>po želji</small>' : ''}${polna(k) ? '<i aria-label="izpolnjeno">✓</i>' : ''}</span>
      ${zdruzeno() && !naListu && (k.p || '').trim() ? `<span class="kart-p">${esc(k.p.trim())}</span>` : vse.length ? `<span class="kart-b">${vse.slice(0, 5).map(x => `<em>${esc(x)}</em>`).join('')}${vse.length > 5 ? `<em>+${vse.length - 5}</em>` : ''}</span>` : `<span class="kart-v">${esc(o2.vpr || (d.tip === 'vpr' && (d.vpr || [])[Math.max(0, stev(k) - 1)]) || (d.tip === 'vpr' ? 'Napiši vprašanje.' : (d.vpr || [])[0]) || 'Klikni in izpolni.')}</span>`}</button>`;
  }
  function kartaZaPisanje(k, o2) {
    const d = del(k.d), vpr = d.tip === 'vpr', ime = o2.ime || imeK(k), q = (d.vpr || [])[vpr ? Math.max(0, stev(k) - 1) : 0] || (vpr ? 'Napiši vprašanje.' : '');
    const polje = (f, o_, pl, n) => `<textarea data-f="${f}" rows="1" maxlength="${n}" aria-label="${esc(o_)}" placeholder="${esc(pl)}">${esc(k[f] || '')}</textarea>`;
    return `<div class="kart pise ${polna(k) ? 'da' : ''} ${izb === k.i ? 'on' : ''}" data-k="${k.i}" style="--k:${barva(d)}" role="group" aria-label="${esc(ime)}"><div class="kart-g"><span aria-hidden="true">${vio === 3 ? '' : d.e || ''}</span><b>${esc(ime)}</b>${d.neobv ? '<small>po želji</small>' : ''}<i aria-hidden="true">✓</i></div>
      ${q ? `<p class="kart-v">${esc(q)}</p>` : ''}${vpr ? polje('p', ime, d.zacP || 'Kako …?', 600) + polje('m', 'Odgovor: ' + ime, 'Odgovor (kratki zapiski)', 1200) : polje('p', `${ime}. ${q}`, d.kratko && !/\?$/.test(d.kratko) ? d.kratko + ' …' : 'Piši tukaj …', 1500)}<p class="sest-n" role="status"></p></div>`;
  }
  const odprtaPomoc = k => stopnja() !== 'samostojna' || s.odp[k.d];
  // Je natanko ta beseda že v besedilu? (gumb je tedaj označen, ponoven klik jo odstrani)
  const natanko = x => new RegExp(`(?<!\\p{L})${x.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'iu');
  /* Plošča ob listu: samo vprašanja, začetki, besede in primer. Vse, kar učenec izbere, gre naravnost na list. */
  function vodnik(k) {
    const d = del(k.d), sT = stopnja(), pom = odprtaPomoc(k), vse = sT === 'polna' || s.odp['b' + k.d], n = (x, i) => vse ? x || [] : (x || []).slice(0, i);
    const razB = (nast.besede || []).filter(Boolean), sk = [...(d.besede || []), ...(razB.length ? [['Besede našega razreda', razB]] : [])], svoje = [...new Set([...k.b, ...(d.tip === 'vpr' ? [] : [k.m])].map(x => (x || '').trim()).filter(Boolean))] /* zbrano v starejši različici */, t = `${k.p || ''} ${k.m || ''}`;
    const vec = !vse && ((d.vpr || []).length > 2 || (d.zac || []).length > 2 || sk.some(g => g[1].length > 6)), vpr = n(d.vpr, 2);
    return `<div class="pl vodnik" style="--k:${barva(d)}"><div class="pl-g"><h2><span aria-hidden="true">💡</span> <span class="pl-po">Pomoč: </span>${esc(imeK(k))}</h2><button type="button" class="pl-x" data-zapri-pl aria-label="Zapri pomoč">✕</button></div><div class="pl-t">
      ${d.pozor ? `<p class="pl-poz">🔒 ${esc(d.pozor)}</p>` : ''}${pom ? '' : `<button class="btn btn-sm" type="button" data-pomoc="${k.d}">💡 Pokaži vprašanja in besede</button>`}
      ${pom && vpr.length ? `<ul class="pl-v">${vpr.map(v => `<li>${esc(v)}</li>`).join('')}</ul>${beriGumb(vpr.join(' '))}` : ''}
      ${pom && (d.zac || []).length ? `<div class="pl-b"><h3>Začni takole</h3><div class="cip zac">${n(d.zac, 2).flatMap(oblike).map(x => `<button type="button" data-z="${esc(x)}">${esc(zacIme(x))}</button>`).join('')}</div></div>` : ''}
      ${[...(svoje.length ? [['Moje zbrane besede', svoje]] : []), ...(pom ? sk.map(([i, b]) => [i, n(b, 6)]) : [])].map(([i, b]) => `<div class="pl-b"><h3>${esc(i)}</h3><div class="cip">${b.flatMap(oblike).map(x => `<button type="button" data-w="${esc(x)}" aria-pressed="${natanko(x).test(t)}">${esc(x)}</button>`).join('')}</div></div>`).join('')}
      ${pom && vec ? `<button class="btn btn-sm" type="button" data-pomoc="b${k.d}">＋ Več pomoči</button>` : ''}
      ${pom && d.primer && sT === 'polna' ? `<details class="pl-p"><summary>Poglej primer</summary><p>»${esc(d.primer)}«</p></details>` : ''}
      </div><div class="pl-d">${d.vec && !d.slika && s.k.filter(x => x.d === d.id).length > 1 ? '<button class="btn btn-sm btn-bad" type="button" data-brisi>Odstrani kartico</button>' : ''}<button class="btn btn-go" type="button" data-nasl>${P.graditelj === 'pismo' ? 'Naslednji del' : 'Naslednja kartica'} →</button></div></div>`;
  }
  function plosca(k) {
    if (naListu) return vodnik(k);
    const d = del(k.d), sT = stopnja(), pom = odprtaPomoc(k), vseB = sT === 'polna' || s.odp['b' + k.d], vpr = sT === 'delna' && !s.odp['b' + k.d] ? (d.vpr || []).slice(0, 2) : d.vpr || [], n = stev(k);
    const razB = (nast.besede || []).filter(Boolean), sk = [...(d.besede || []), ...(razB.length ? [['Besede našega razreda', razB]] : [])];
    const svoje = k.b.filter(b => !sk.some(g => g[1].includes(b)));
    return `<div class="pl" style="--k:${barva(d)}"><div class="pl-g"><h2>${vio === 3 ? '' : `<span aria-hidden="true">${d.e || ''}</span> `}${esc(imeK(k))}</h2><button type="button" class="pl-x" data-zapri-pl aria-label="Zapri kartico">✕</button></div><div class="pl-t">
      ${d.pozor ? `<p class="pl-poz">🔒 ${esc(d.pozor)}</p>` : ''}
      ${pom && vpr.length ? `<ul class="pl-v">${vpr.map(v => `<li>${esc(v)}</li>`).join('')}</ul>${beriGumb(vpr.join(' '))}` : ''}
      ${pom ? sk.map(([ime, b], gi) => { const vid = vseB ? b : b.slice(0, 6), sk_ = b.filter(x => !vid.includes(x) && k.b.includes(x)); return `<div class="pl-b"><h3>${esc(ime)}</h3><div class="cip">${[...vid, ...sk_].map(x => `<button type="button" data-b="${esc(x)}" aria-pressed="${k.b.includes(x)}">${esc(x)}</button>`).join('')}</div></div>`; }).join('') : `<button class="btn btn-sm" type="button" data-pomoc="${k.d}">💡 Pokaži vprašanja in besede</button>`}
      ${pom && !vseB && (sk.some(g => g[1].length > 6) || (d.vpr || []).length > 2) ? `<button class="btn btn-sm" type="button" data-pomoc="b${k.d}">＋ Več besed in vprašanj</button>` : ''}
      ${d.tip === 'vpr' ? `<label class="pl-m">Moje vprašanje<textarea data-p rows="2" maxlength="600" placeholder="${esc(d.zacP || 'Kako …?')}">${esc(k.p || '')}</textarea></label>${pom && (d.zac || []).length ? `<div class="cip zac">${d.zac.flatMap(oblike).map(x => `<button type="button" data-z="${esc(x)}">${esc(zacIme(x))}</button>`).join('')}</div>` : ''}<label class="pl-m">Odgovor (kratki zapiski)<textarea data-m rows="3" maxlength="1200">${esc(k.m || '')}</textarea></label>` : `
      ${d.brezLocil && !sk.length && !svoje.length ? '' : `<div class="pl-s"><h3>Moje besede in misli</h3>${svoje.length ? `<div class="cip moje">${svoje.map(x => `<button type="button" data-b="${esc(x)}" aria-pressed="true" title="Odstrani">${esc(x)} ✕</button>`).join('')}</div>` : ''}
        <form data-svoje><input type="text" maxlength="120" enterkeyhint="done" autocomplete="off" aria-label="Dodaj besedo ali misel" placeholder="Dodaj besedo ali misel"><button class="btn btn-sm" type="submit">Dodaj</button></form></div>`}
      `}
      ${pom && d.primer && sT === 'polna' ? `<details class="pl-p"><summary>Poglej primer</summary><p>»${esc(d.primer)}«</p></details>` : ''}
      </div><div class="pl-d">${d.vec && !d.slika && s.k.filter(x => x.d === d.id).length > 1 ? '<button class="btn btn-sm btn-bad" type="button" data-brisi>Odstrani kartico</button>' : ''}<button class="btn btn-go" type="button" data-nasl>Naslednja kartica →</button></div></div>`;
  }
  function sestavljalnica(k) {
    const d = del(k.d), pom = odprtaPomoc(k), sT = stopnja();
    return `<div class="sest"><h3>${d.kratko ? esc(d.kratko) : 'Moja poved'}</h3>${pom && (d.zac || []).length ? `<div class="cip zac" aria-label="Začetki povedi">${(sT === 'delna' && !s.odp['z' + k.d] ? d.zac.slice(0, 2) : d.zac).flatMap(oblike).map(x => `<button type="button" data-z="${esc(x)}">${esc(zacIme(x))}</button>`).join('')}${sT === 'delna' && !s.odp['z' + k.d] && d.zac.length > 2 ? `<button type="button" class="vec" data-pomoc="z${k.d}">＋</button>` : ''}</div>` : ''}
      ${k.b.length ? `<div class="cip bes" aria-label="Moje besede">${k.b.flatMap(oblike).map(x => `<button type="button" data-w="${esc(x)}" class="${jeUporabljena(x, k.p) ? 'up' : ''}">${esc(x)}</button>`).join('')}</div>` : ''}
      <textarea data-p rows="${d.vrst || 3}" maxlength="1500" placeholder="${esc(d.zac && d.zac[0] ? d.zac[0].trim() + ' …' : 'Napiši poved …')}">${esc(k.p || '')}</textarea><p class="sest-n" role="status">${nasvet(k)}</p></div>`;
  }
  // Kratek nasvet ob povedi: najprej pravopis, nato vsebina. Pohvali konkretno.
  function nasvet(k) {
    const t = (k.p || '').trim(), d = del(k.d); if (!t) return '';
    if (!d.brezLocil) { const n = P_.pregled('x', t, P.vrsta).najdbe.find(x => x.nuja === 'popravi'); if (n && !/,$/.test(t)) return '✏️ ' + esc(n.t); }
    const b = P_.stBesed(t); if (!d.brezLocil && b < 4) return '➕ Dodaj podrobnost: kakšen, kje, kdaj ali zakaj?';
    const up = k.b.filter(x => jeUporabljena(x, t)).length;
    if (/(?<!\p{L})(ker|ko|da|kot|čeprav|zato)(?!\p{L})/iu.test(t) && b >= 7) return '⭐ Misel si lepo povezal/-a in razložil/-a.';
    return k.b.length > 1 && up === k.b.length ? '⭐ Uporabil/-a si vse zbrane besede.' : b >= 7 ? '⭐ Poved je bogata. Bralec si lahko veliko predstavlja.' : '✓ Dobro. Bi dodal/-a še primer ali »ker …«?';
  }
  // Skupno obnašanje plošče; ob = kaj naj se zgodi ob spremembi (na novo nariši desko)
  function poveziPlosco(ohr, ob, naslednja, polje) {
    const k = () => s.k.find(x => x.i === izb), risi = () => { const y = (ohr.querySelector('.pl-t') || {}).scrollTop || 0; ohr.innerHTML = k() ? plosca(k()) : ''; ohr.querySelectorAll('[data-beri]').forEach(b => { b.hidden = !glasZa('sl'); }); const pt = ohr.querySelector('.pl-t'); if (pt) pt.scrollTop = y; };
    // Polje, ki ga učenec še ni kliknil, dobi besedo na konec. Na tablici tipkovnice ne odpiramo sami.
    const vstavi = (ta, x0, zac) => { if (zac && zac.some(y => / $/.test(y) && y.trim() === ta.value.trim())) ta.value = ''; const v = ta.dataset.kaz ? ta.selectionStart : ta.value.length, a = Math.min(v ?? ta.value.length, ta.value.length), pr = ta.value.slice(0, a), x = brezPonovitve(pr, x0), za = ta.value.slice(ta.dataset.kaz ? Math.max(a, ta.selectionEnd ?? a) : a), t = (pr && !/\s$/.test(pr) ? ' ' : '') + x + (za && !/^\s/.test(za) && !/\s$/.test(x) ? ' ' : ''); ta.value = pr + t + za; ta.dataset.kaz = 1; if (!polje || document.activeElement === ta || !matchMedia('(pointer: coarse)').matches) ta.focus({ preventScroll: true }); ta.setSelectionRange((pr + t).length, (pr + t).length); ta.dispatchEvent(new Event('input', { bubbles: true })); };
    // Beseda, ki je del daljše zveze ali začetka povedi (»copate« v »športne copate«), ni samostojna in je ne odstranimo.
    const samostojna = (t, x) => { const d = del(k().d), n = x.trim().toLowerCase(); let m = t; [...(d.zac || []), ...(d.besede || []).flatMap(g => g[1])].flatMap(oblike).map(y => y.trim()).filter(y => y.length > n.length && y.toLowerCase().includes(n)).forEach(y => { m = m.replace(new RegExp(natanko(y).source, 'giu'), c => '\u0001'.repeat(c.length)); }); return natanko(x).exec(m); };
    const odstrani = (ta, x) => {
      const m = samostojna(ta.value, x); if (!m) return sporocilce('Ta beseda je že v besedilu.');
      let a = ta.value.slice(0, m.index), b = ta.value.slice(m.index + m[0].length); if (!a || /\s$/.test(a)) b = b.replace(/^ +/, ''); if (/^[,.!?]/.test(b)) a = a.replace(/ +$/, ''); if (/,$/.test(a) && /^,/.test(b)) b = b.slice(1);
      ta.value = a + b; ta.dataset.kaz = 1; ta.setSelectionRange(a.length, a.length); ta.dispatchEvent(new Event('input', { bubbles: true }));
    };
    const oznaci = () => { const K = k(); if (K) ohr.querySelectorAll('[data-w][aria-pressed]').forEach(b => b.setAttribute('aria-pressed', natanko(b.dataset.w).test(`${K.p || ''} ${K.m || ''}`))); };
    if (polje) ohr.addEventListener('mousedown', e => { if (e.target.closest('[data-z], [data-w]')) e.preventDefault(); }); // pisalno mesto na listu ostane, kjer je
    ohr.addEventListener('click', e => {
      const b = e.target.closest('button'), K = k(); if (!b || !K) return;
      if (b.dataset.b != null) { const i = K.b.indexOf(b.dataset.b); if (i >= 0) K.b.splice(i, 1); else K.b.push(b.dataset.b); spremenjeno(); const x = b.dataset.b; risi(); ob(); const n = [...ohr.querySelectorAll('[data-b]')].find(y => y.dataset.b === x); if (n) n.focus({ preventScroll: true }); }
      else if (b.dataset.pomoc) { s.odp[b.dataset.pomoc] = 1; spremenjeno(); risi(); }
      else if (polje && (b.dataset.z != null || b.dataset.w != null)) { const x = b.dataset.w, ta = polje(b.dataset.z != null, x); if (!ta) return; if (x != null && natanko(x).test(ta.value)) odstrani(ta, x); else vstavi(ta, b.dataset.z ?? x, b.dataset.z != null && (del(K.d).zac || []).flatMap(oblike)); }
      else if (b.dataset.z != null || b.dataset.w != null) { const ta = ohr.querySelector('textarea[data-p]'); if (ta) vstavi(ta, b.dataset.z ?? b.dataset.w); }
      else if (b.hasAttribute('data-nasl')) naslednja(K);
      else if (b.hasAttribute('data-zapri-pl')) { izb = null; risi(); ohr.classList.remove('odprt'); ob(); }
      else if (b.hasAttribute('data-brisi')) { if (polna(K) && !confirm('Odstranim kartico z vsem, kar je na njej?')) return; s.k = s.k.filter(x => x !== K); izb = null; spremenjeno(); risi(); ohr.classList.remove('odprt'); ob(); }
    });
    ohr.addEventListener('input', e => { const K = k(); if (!K) return; const x = e.target; if (x.hasAttribute('data-p')) { K.p = x.value; const n = ohr.querySelector('.sest-n'); if (n) { clearTimeout(n._t); n._t = setTimeout(() => { n.innerHTML = nasvet(K); ohr.querySelectorAll('[data-w]').forEach(b => b.classList.toggle('up', jeUporabljena(b.dataset.w, K.p))); }, 700); } } else if (x.hasAttribute('data-m')) K.m = x.value; else return; spremenjeno(); ob(true); });
    ohr.addEventListener('submit', e => { e.preventDefault(); const K = k(), i = e.target.querySelector('input'), v = i.value.trim(); if (!K || !v) return; v.split(/\s*[,;]\s*/).filter(Boolean).forEach(x => { if (!K.b.includes(x)) K.b.push(x); }); spremenjeno(); risi(); ob(); const n = ohr.querySelector('[data-svoje] input'); if (n) n.focus({ preventScroll: true }); });
    // Napisana, a ne dodana misel se ne sme izgubiti.
    ohr.addEventListener('focusout', e => { if (e.target.matches && e.target.matches('[data-svoje] input') && e.target.value.trim() && !ohr.contains(e.relatedTarget)) { const f = e.target.closest('form'); f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); } });
    poveziBeri(ohr);
    return { odpri(i) { izb = i; risi(); ohr.classList.add('odprt'); const pt = ohr.querySelector('.pl-t'); if (pt) pt.scrollTop = 0; ob(); }, risi, oznaci };
  }

  /* ─── 3. Ideje: deska po meri besedilne vrste ─── */
  function kIdeje(t) {
    t.innerHTML = `<div class="gr ${naListu ? 'gr-l' : ''}"><div class="gr-d" id="gr-d"></div><aside class="gr-p" id="gr-p" aria-label="${naListu ? 'Pomoč pri pisanju' : 'Izbrana kartica'}"></aside></div>`;
    const D = t.querySelector('#gr-d'), pl = t.querySelector('#gr-p');
    // plošča naj bo cela vidna nad spodnjo vrstico tudi takrat, ko je glava visoka
    const visina = () => pl.style.setProperty('--pl-v', Math.max(340, innerHeight - Math.max(74, D.parentElement.getBoundingClientRect().top + scrollY) - 92) + 'px'); visina(); requestAnimationFrame(visina); addEventListener('resize', visina); sprosti.push(() => removeEventListener('resize', visina));
    const vrstni = () => { const r_ = []; D.querySelectorAll('[data-k]').forEach(x => r_.push(x.dataset.k)); return r_; };
    const siroko = matchMedia('(min-width: 1000px)'), karta = i => D.querySelector(`.kart.pise[data-k="${i}"]`);
    // List: na širokem zaslonu je pomoč desno, na ožjem pa takoj pod delom, ki ga učenec piše.
    const osvezi = () => { D.querySelectorAll('.kart.pise').forEach(c => c.classList.toggle('on', c.dataset.k === izb)); const kam = !siroko.matches && karta(izb) || D.parentElement; if (pl.parentElement !== kam) kam.append(pl); };
    const rast = ta => { if (CSS.supports('field-sizing', 'content')) return; ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 3 + 'px'; };
    const ris = tiho => { if (naListu) { if (tiho === 'plosca' && vrstni().every(i => s.k.some(k => k.i === i))) return osvezi(); D.parentElement.append(pl); D.innerHTML = DESKE[P.graditelj].h(); D.querySelectorAll('.pise textarea').forEach(rast); osvezi(); return slikaj(); }
      if (tiho) { const k = s.k.find(x => x.i === izb), st_ = D.querySelector(`[data-k="${izb}"]`); if (k && st_) { const d = document.createElement('div'); d.innerHTML = kartica(k, DESKE[P.graditelj].o ? DESKE[P.graditelj].o(k) : {}); st_.innerHTML = d.firstElementChild.innerHTML; st_.className = d.firstElementChild.className; } slikaj(); return; } D.innerHTML = DESKE[P.graditelj].h(); slikaj(); };
    const slikaj = () => { const x = D.querySelector('#portret'); if (x) x.innerHTML = portret(s.k.map(k => k.b.join(', ') + ' ' + (k.m || '') + ' ' + (k.p || '')).join('. '), s.koza || 0, { lasje: s.k.filter(k => k.d === 'lasje').map(k => k.b.join(' ')).join(' '), spol: (P.izbran && P.izbran.spol) || P.spol }); };
    const vPolje = ta => { ta.focus({ preventScroll: true }); if (!ta.dataset.kaz) ta.setSelectionRange(ta.value.length, ta.value.length); };
    const pisi = i => { const c = karta(i), ta = c && c.querySelector('textarea'); if (!ta) return; vPolje(ta); const y = c.getBoundingClientRect(); if (y.top < 84 || y.top > innerHeight * .55) scrollBy({ top: y.top - 96, behavior: 'smooth' }); };
    const plo = poveziPlosco(pl, naListu ? () => ris('plosca') : ris, K => { const v = vrstni(), i = v.indexOf(K.i), nasl = v.slice(i + 1).concat(v.slice(0, i)).find(x => !polna(s.k.find(y => y.i === x))) || v[i + 1]; if (nasl) { plo.odpri(nasl); if (naListu) pisi(nasl); } else { izb = null; pl.innerHTML = ''; pl.classList.remove('odprt'); ris(); sporocilce(naListu ? '🎉 Vsi deli so napisani.' : '🎉 Vse kartice so izpolnjene.'); } }, naListu && ((zac, x) => { const c = karta(izb); if (!c) return null; const v = [...c.querySelectorAll('textarea')]; return zac ? v[0] : v.find(t_ => natanko(x).test(t_.value)) || v.find(t_ => t_ === zadnje) || v[0]; }));
    let zadnje = null;
    if (naListu) {
      // Klik v del na listu: pomoč se prilagodi temu delu, stran pa pri tem ne poskoči.
      const izberi = (c, ta) => { zadnje = ta; if (izb === c.dataset.k && pl.firstChild) return; const y = c.getBoundingClientRect().top; plo.odpri(c.dataset.k); const n = c.getBoundingClientRect().top; if (Math.abs(n - y) > 1) scrollBy(0, n - y); };
      D.addEventListener('focusin', e => { const c = e.target.closest('.kart.pise'); if (c && e.target.dataset.f) { izberi(c, e.target); setTimeout(() => { e.target.dataset.kaz = 1; }); } });
      D.addEventListener('click', e => { const c = e.target.closest('.kart.pise'); if (!c || e.target.closest('button, .gr-p')) return; if (e.target.dataset.f) return izberi(c, e.target); vPolje(c.querySelector('textarea')); });
      D.addEventListener('input', e => { const c = e.target.closest('.kart.pise'), K = c && s.k.find(x => x.i === c.dataset.k); if (!K || !e.target.dataset.f) return; K[e.target.dataset.f] = e.target.value; rast(e.target); c.classList.toggle('da', polna(K)); spremenjeno(); slikaj(); plo.oznaci(); const st_ = D.querySelector('.d-em small'), n = c.querySelector('.sest-n'); if (st_) st_.textContent = `${stPolnih()} od ${s.k.length} kartic`; clearTimeout(n._t); n._t = setTimeout(() => { n.innerHTML = del(K.d).tip === 'vpr' ? '' : nasvet(K); }, 700); });
      siroko.addEventListener('change', osvezi); sprosti.push(() => siroko.removeEventListener('change', osvezi));
    }
    ris();
    if (matchMedia('(min-width: 1000px)').matches) { const p = s.k.find(k => !polna(k)) || s.k[0]; const v = vrstni(); const prvi = v.find(i => !polna(s.k.find(k => k.i === i))) || v[0] || p.i; plo.odpri(prvi); if (naListu && !matchMedia('(pointer: coarse)').matches) { const ta = (karta(prvi) || t).querySelector('textarea'); if (ta) vPolje(ta); } } else pl.innerHTML = '';
    D.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k) return plo.odpri(b.dataset.k);
      if (b.dataset.dodaj) { const d = del(b.dataset.dodaj), k = novaK(d); let i = s.k.map(x => x.d).lastIndexOf(d.id); s.k.splice(i + 1, 0, k); spremenjeno(); if (naListu) { ris(); plo.odpri(k.i); return pisi(k.i); } return plo.odpri(k.i); }
      if (b.dataset.premik) { const [i, sm] = b.dataset.premik.split(':'), v = s.k.filter(x => x.d === s.k.find(y => y.i === i).d), a = v.findIndex(x => x.i === i), c = v[a + +sm]; if (!c) return; zamenjaj(s.k.find(x => x.i === i), c); spremenjeno(); ris(); plo.risi(); return; }
      if (b.dataset.koza) { s.koza = +b.dataset.koza; spremenjeno(); return ris(); }
      if (b.dataset.stal != null) { s.stal = b.dataset.stal; spremenjeno(); return ris(); }
      if (b.dataset.sl != null) return klikSlike(+b.dataset.sl, ris, plo);
      if (b.hasAttribute('data-sl-ok')) return preveriSlike(ris, plo);
    });
    sprosti.push(vleci(D, '.vl', '[data-vleci]', (kaj, kam, pred) => { const a = s.k.find(x => x.i === kaj), c = s.k.find(x => x.i === kam); if (!a || !c || a.d !== c.d) return; s.k.splice(s.k.indexOf(a), 1); s.k.splice(s.k.indexOf(c) + (pred ? 0 : 1), 0, a); spremenjeno(); ris(); plo.risi(); }));
  }
  const zamenjaj = (a, c) => { const i = s.k.indexOf(a), j = s.k.indexOf(c); s.k[i] = c; s.k[j] = a; };
  const cel = (sel, o2) => s.k.filter(sel).map(k => kartica(k, o2)).join('');
  const dodajG = d => `<button type="button" class="dodaj" data-dodaj="${d.id}">＋ ${esc(d.dodaj || 'Dodaj kartico')}</button>`;
  const vrsticaV = (k, n) => `<div class="kor" data-vleci="${k.i}"><span class="vl" aria-hidden="true" title="Povleci">⠿</span>${n ? `<b class="kor-n">${n}</b>` : ''}${kartica(k)}<span class="kor-p"><button type="button" data-premik="${k.i}:-1" aria-label="Premakni gor">↑</button><button type="button" data-premik="${k.i}:1" aria-label="Premakni dol">↓</button></span></div>`;
  let izbS = null; // prva izbrana slika za zamenjavo
  const DESKE = {
    lik: { h: () => `<div class="d-lik"><div class="d-sr"><div id="portret"></div><div class="koze" role="group" aria-label="Barva kože">${KOZE.map((c, i) => `<button type="button" data-koza="${i}" aria-pressed="${(s.koza || 0) === i}" aria-label="Odtenek ${i + 1}" style="background:${c}"></button>`).join('')}</div></div>${poDelih().map(k => kartica(k)).join('')}</div>` },
    mreza: { h: () => `<div class="d-lik d-mr"><div class="d-sr"><div class="d-em"><span aria-hidden="true">${(P.izbran && P.izbran.e) || P.emoji}</span><b>${esc((P.izbran && (P.izbran.n || P.izbran.im)) || P.tema || P.ime)}</b><small>${stPolnih()} od ${s.k.length} kartic</small></div></div>${P.deli.map(d => cel(k => k.d === d.id) + (d.vec ? dodajG(d) : '')).join('')}</div>` },
    pot: { h: () => { const vr = poDelih().map(k => ({ k, v: del(k.d).v ?? 1 })); return `<div class="d-pot ${P.gora === false ? 'ravna' : ''}">${vr.map(({ k, v }, i) => { const n = vr[i + 1] ? vr[i + 1].v : v, zadnjaIste = !vr[i + 1] || vr[i + 1].k.d !== k.d, d = del(k.d); return `<div class="pt" style="--v:${v};--k:${barva(d)}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${8 + v * 28} 0 C${8 + v * 28} 60 ${8 + n * 28} 40 ${8 + n * 28} 100" vector-effect="non-scaling-stroke"/></svg><i class="pika" aria-hidden="true"></i><div class="pt-k">${d.vec ? vrsticaV(k) : kartica(k)}${d.vec && zadnjaIste ? dodajG(d) : ''}</div></div>`; }).join('')}</div>`; } },
    koraki: { h: () => P.deli.map(d => { const v = s.k.filter(k => k.d === d.id); return d.vec ? `<section class="d-kor"><h2>${esc(d.naslov || d.ime)}</h2>${v.map((k, i) => vrsticaV(k, i + 1)).join('')}${dodajG(d)}</section>` : `<div class="d-ena">${v.map(k => kartica(k)).join('')}</div>`; }).join('') },
    tehtnica: { h: () => {
      const za = s.k.filter(k => del(k.d).stran === 'za' && polna(k)).length, pr = s.k.filter(k => del(k.d).stran === 'proti' && polna(k)).length, kot = Math.max(-11, Math.min(11, (pr - za) * 5)), dZ = P.deli.filter(d => d.stran === 'za'), dP = P.deli.filter(d => d.stran === 'proti');
      const y = x => (58 + x * Math.tan(kot * Math.PI / 180)).toFixed(1);
      return `${trditev ? `<section class="d-tr"><p>»${esc(trditev)}«</p><div class="izb" role="group" aria-label="Moje mnenje">${(P.stalisca || ['Strinjam se', 'Ne strinjam se', 'Odvisno']).map(x => `<button type="button" data-stal="${esc(x)}" aria-pressed="${s.stal === x}">${esc(x)}</button>`).join('')}</div></section>` : ''}
        ${cel(k => del(k.d).z === 'uvod')}
        <svg class="teh" viewBox="0 0 400 128" role="img" aria-label="Tehtnica: ${za} za, ${pr} proti"><path d="M200 40v72M160 116h80" stroke="#8a7d68" stroke-width="7" stroke-linecap="round"/><path d="M60 ${y(-140)}L340 ${y(140)}" stroke="#3f4a5a" stroke-width="6" stroke-linecap="round"/><circle cx="200" cy="58" r="8" fill="#3f4a5a"/>${[[60, y(-140), za, '#15803d'], [340, y(140), pr, '#b45309']].map(([x, yy, n, c]) => `<path d="M${x} ${yy}l-34 34h68z" fill="none" stroke="#8a93a3" stroke-width="2.5"/><path d="M${x - 40} ${+yy + 34}h80q-8 20-40 20t-40-20z" fill="${c}"/><text x="${x}" y="${+yy + 49}" text-anchor="middle" fill="#fff" font-weight="900" font-size="15">${n}</text>`).join('')}</svg>
        <div class="d-teh"><section><h2 style="color:#15803d">${esc(P.zaIme || 'Razlogi za')}</h2>${dZ.map(d => s.k.filter(k => k.d === d.id).map(k => kartica(k)).join('') + (d.vec ? dodajG(d) : '')).join('')}</section><section><h2 style="color:#b45309">${esc(P.protiIme || 'Druga stran')}</h2>${dP.map(d => s.k.filter(k => k.d === d.id).map(k => kartica(k)).join('') + (d.vec ? dodajG(d) : '')).join('')}</section></div>
        ${cel(k => del(k.d).z !== 'uvod' && !del(k.d).stran)}`; } },
    pismo: { h: () => `<div class="d-list ${P.list || ''}">${P.deli.map(d => `<div class="dl dl-${d.polje || 'telo'}">${cel(k => k.d === d.id)}${d.vec ? dodajG(d) : ''}</div>`).join('')}</div>` },
    intervju: { h: () => P.deli.map(d => { const v = s.k.filter(k => k.d === d.id); return d.vec ? `<section class="d-int"><h2>${esc(d.naslov || 'Vprašanja')}</h2>${v.map((k, i) => `${vrsticaV(k, i + 1)}`).join('')}${dodajG(d)}</section>` : v.map(k => kartica(k)).join(''); }).join('') },
    slike: { h: () => `<section class="d-sl">${s.sl.map((x, i) => { const k = s.slOk ? s.k.filter(y => del(y.d).slika)[i] : null; return `<div class="sl"><button type="button" class="sl-s ${izbS === i ? 'on' : ''}" data-sl="${i}" aria-label="${i + 1}. slika: ${esc(P.slike[x].alt)}"><b>${i + 1}</b>${prizor(P.slike[x])}</button>${k ? kartica(k, { ime: `${i + 1}. slika` }) : ''}</div>`; }).join('')}</section>${s.slOk ? cel(k => !del(k.d).slika) : `<div class="sl-n"><p>Dotakni se dveh slik, da ju zamenjaš. Katera je prva?</p><button class="btn btn-go" type="button" data-sl-ok>✔ Preveri vrstni red</button><p id="sl-o" role="status"></p></div>`}` },
  };
  function klikSlike(i, ris, plo) {
    if (s.slOk) { const k = s.k.filter(y => del(y.d).slika)[i]; if (k) plo.odpri(k.i); return; }
    if (izbS === null) izbS = i; else { if (izbS !== i) { [s.sl[izbS], s.sl[i]] = [s.sl[i], s.sl[izbS]]; spremenjeno(); } izbS = null; }
    ris();
  }
  function preveriSlike(ris, plo) {
    izbS = null; const n = s.sl.findIndex((x, i) => x !== i);
    if (n < 0) { s.slOk = true; spremenjeno(); konfeti(); ris(); const k = s.k.find(y => del(y.d).slika); if (matchMedia('(min-width: 1000px)').matches && k) plo.odpri(k.i); return; }
    ris(); document.getElementById('sl-o').textContent = n === 0 ? 'Poglej prvo sliko: ali se zgodba res začne tako?' : `Do ${n}. slike je v redu. Kaj se zgodi potem?`;
  }

  /* Vlečenje s prstom ali miško: prijem = ročaj, cilji = elementi z data-vleci ali data-cona */
  function vleci(ohr, rocaj, cilj, ob) {
    // S prstom vlečemo za ročaj (da se stran lahko drsa), z miško za celo kartico.
    let v = null, cak = null;
    const brezKlika = x => { x.stopPropagation(); x.preventDefault(); }; // klik, ki sledi vlečenju, ni izbira
    const zac = e => { const h = e.target.closest(rocaj), n = e.target.closest('[data-vleci]'); if (!n || e.button > 0) return; if (h) { e.preventDefault(); return zgrabi(n, e); } if (e.pointerType === 'mouse' && !e.target.closest('.kor-p, .spoj, textarea, .gr-p')) cak = { n, x: e.clientX, y: e.clientY }; };
    const zgrabi = (n, e) => { const r_ = n.getBoundingClientRect(), d = n.cloneNode(true); d.className += ' duh'; d.style.cssText = `width:${r_.width}px;left:${r_.left}px;top:${r_.top}px`; document.body.appendChild(d); n.classList.add('vlecem'); v = { n, d, dx: e.clientX - r_.left, dy: e.clientY - r_.top, id: e.pointerId, kam: null, pred: true }; };
    const pre = e => {
      if (cak && Math.hypot(e.clientX - cak.x, e.clientY - cak.y) > 6) { const n = cak.n; cak = null; zgrabi(n, e); addEventListener('click', brezKlika, true); }
      if (!v || e.pointerId !== v.id) return; e.preventDefault(); v.d.style.left = e.clientX - v.dx + 'px'; v.d.style.top = e.clientY - v.dy + 'px';
      if (e.clientY < 90) scrollBy(0, -10); else if (e.clientY > innerHeight - 90) scrollBy(0, 10);
      ohr.querySelectorAll('.pred, .za, .nad').forEach(x => x.classList.remove('pred', 'za', 'nad')); v.d.style.display = 'none'; const x = document.elementFromPoint(e.clientX, e.clientY); v.d.style.display = '';
      const c = x && x.closest(cilj); v.kam = c && ohr.contains(c) && c !== v.n ? c : null; if (!v.kam) return;
      if (v.kam.dataset.vleci) { const q = v.kam.getBoundingClientRect(); v.pred = e.clientY < q.top + q.height / 2; v.kam.classList.add(v.pred ? 'pred' : 'za'); } else v.kam.classList.add('nad');
    };
    const kon = e => { cak = null; setTimeout(() => removeEventListener('click', brezKlika, true), 60); if (!v || e.pointerId !== v.id) return; const w = v; v = null; w.d.remove(); w.n.classList.remove('vlecem'); ohr.querySelectorAll('.pred, .za, .nad').forEach(x => x.classList.remove('pred', 'za', 'nad')); if (w.kam && e.type === 'pointerup') ob(w.n.dataset.vleci, w.kam.dataset.vleci || w.kam.dataset.cona, w.pred, !!w.kam.dataset.cona && !w.kam.dataset.vleci); };
    ohr.addEventListener('pointerdown', zac); addEventListener('pointermove', pre, { passive: false }); addEventListener('pointerup', kon); addEventListener('pointercancel', kon);
    return () => { removeEventListener('pointermove', pre); removeEventListener('pointerup', kon); removeEventListener('pointercancel', kon); if (v) v.d.remove(); };
  }

  /* ─── 4. Povedi: iz besed v povedi ─── */
  function kPovedi(t) {
    const im = poDelih().filter(polna), v = im.length ? im : poDelih(); izb = (v.find(k => !(k.p || '').trim()) || v[0]).i;
    t.innerHTML = '<div class="pov"><nav class="pov-l" id="pov-l" aria-label="Kartice"></nav><section class="pov-s panel" id="pov-s"></section></div>';
    const L = t.querySelector('#pov-l'), Q = t.querySelector('#pov-s');
    const list = () => { L.innerHTML = v.map(k => `<button type="button" data-k="${k.i}" aria-pressed="${izb === k.i}" class="${(k.p || '').trim() ? 'da' : ''}" style="--k:${barva(del(k.d))}"><span aria-hidden="true">${(k.p || '').trim() ? '✓' : vio === 3 ? '' : del(k.d).e}</span>${esc(imeK(k))}</button>`).join(''); };
    const ris = () => { const k = s.k.find(x => x.i === izb), d = del(k.d), z = stopnja() === 'samostojna' ? [] : P.povezave || []; Q.style.setProperty('--k', barva(d));
      Q.innerHTML = `<h2>${vio === 3 ? '' : `<span aria-hidden="true">${d.e}</span> `}${esc(imeK(k))}</h2>${k.b.length || (k.m || '').trim() ? '' : '<p class="meta">Na tej kartici še ni besed. Lahko se vrneš k idejam ali kar začneš pisati.</p>'}${sestavljalnica(k)}
        ${z.length && (stopnja() === 'polna' || s.odp.povez) ? `<div class="povez"><h3>Besede, ki povezujejo</h3><div class="cip vez">${z.flatMap(oblike).map(x => `<button type="button" data-z="${esc(x)}">${esc(x.trim())}</button>`).join('')}</div></div>` : z.length ? '<button class="btn btn-sm" type="button" data-pomoc="povez">＋ Besede, ki povezujejo</button>' : ''}
        ${d.primer && stopnja() !== 'samostojna' ? `<details class="pl-p" ${stopnja() === 'polna' && !(k.p || '').trim() ? 'open' : ''}><summary>Primer iz zgleda</summary><p>»${esc(d.primer)}«</p></details>` : ''}
        <div class="pl-d"><button class="btn btn-go" type="button" data-nasl>${v.some(x => x !== k && !(x.p || '').trim()) ? 'Naslednja kartica →' : '✓ To je vse'}</button></div>`; };
    const vst = x0 => { const ta = Q.querySelector('textarea[data-p]'), a = ta.selectionStart ?? ta.value.length, pr = ta.value.slice(0, a), x = brezPonovitve(pr, x0), za = ta.value.slice(ta.selectionEnd ?? a), y = (pr && !/\s$/.test(pr) ? ' ' : '') + x + (za && !/^\s/.test(za) && !/\s$/.test(x) ? ' ' : ''); ta.value = pr + y + za; ta.focus({ preventScroll: true }); ta.setSelectionRange((pr + y).length, (pr + y).length); ta.dispatchEvent(new Event('input', { bubbles: true })); };
    list(); ris();
    L.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { izb = b.dataset.k; list(); ris(); if (innerWidth < 800) Q.scrollIntoView({ block: 'start' }); } });
    Q.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = s.k.find(x => x.i === izb);
      if (b.dataset.z != null || b.dataset.w != null) vst(b.dataset.z ?? b.dataset.w);
      else if (b.dataset.pomoc) { s.odp[b.dataset.pomoc] = 1; spremenjeno(); ris(); }
      else if (b.hasAttribute('data-nasl')) { const i = v.indexOf(k), n = v.slice(i + 1).concat(v.slice(0, i)).find(x => !(x.p || '').trim()); if (n) { izb = n.i; list(); ris(); } else { const g = document.getElementById('vod-dalje'); g.scrollIntoView({ block: 'nearest' }); g.focus(); sporocilce('🎉 Povedi so pripravljene. Zdaj jih uredi.'); } } });
    let c = null;
    Q.addEventListener('input', e => { if (!e.target.hasAttribute('data-p')) return; const k = s.k.find(x => x.i === izb), prej = !!(k.p || '').trim(); k.p = e.target.value; spremenjeno(); if (prej !== !!k.p.trim()) list(); clearTimeout(c); c = setTimeout(() => { const n = Q.querySelector('.sest-n'); if (n && izb === k.i) { n.innerHTML = nasvet(k); Q.querySelectorAll('[data-w]').forEach(b => b.classList.toggle('up', jeUporabljena(b.dataset.w, k.p))); } }, 700); });
  }

  /* ─── 5. Uredi: uvod, jedro, zaključek; odstavki ─── */
  function kUredi(t) {
    const C = Object.keys(CONE), viden = () => s.k.filter(polna);
    let izbr = null; pospravi();
    const krt = (k, i, vsi) => { const d = del(k.d), b = (k.p || '').trim() || [...k.b, k.m].filter(Boolean).join(', '); return `<div class="uk ${k.s && i ? 'skupaj' : ''} ${izbr === k.i ? 'on' : ''}" data-vleci="${k.i}" style="--k:${barva(d)}">${i ? `<button type="button" class="spoj" data-spoj="${k.i}" aria-pressed="${!!k.s}" title="${k.s ? 'Loči v nov odstavek' : 'Združi s prejšnjo kartico v en odstavek'}">${k.s ? '✂︎ loči' : '🔗 združi'}</button>` : ''}<span class="vl" aria-hidden="true">⠿</span><button type="button" class="uk-t" data-izb="${k.i}"><b>${vio === 3 ? '' : d.e + ' '}${esc(imeK(k))}</b><span>${esc(b)}</span></button>${k.z ? `<span class="kor-p"><button type="button" data-gor="${k.i}" aria-label="Premakni gor">↑</button><button type="button" data-dol="${k.i}" aria-label="Premakni dol">↓</button></span>` : ''}</div>`; };
    function mnenje() {
      const v = viden(), n = c => v.filter(k => k.z === c), brez = v.filter(k => !k.z), o_ = [];
      if (brez.length) return `Razporedi še ${brez.length === 1 ? 'eno kartico' : brez.length === 2 ? 'dve kartici' : brez.length < 5 ? brez.length + ' kartice' : brez.length + ' kartic'}.`;
      if (!n('uvod').length) o_.push('Uvod je prazen. Kaj mora bralec izvedeti najprej?'); if (!n('zakljucek').length) o_.push('Zaključek je prazen. S čim naj se bralec poslovi?');
      const nap = v.find(k => del(k.d).z && del(k.d).z !== k.z && (del(k.d).z !== 'jedro')); if (nap) o_.push(`Kartica »${esc(imeK(nap))}« je v ${{ uvod: 'uvodu', jedro: 'jedru', zakljucek: 'zaključku' }[nap.z]}. Je tam res najbolj na mestu?`);
      if (P.graditelj === 'pot') { const pr = v.filter(k => k.z).map(k => P.deli.findIndex(d => d.id === k.d)), vr = C.flatMap(c => n(c)).map(k => P.deli.findIndex(d => d.id === k.d)); if (vr.some((x, i) => i && x < vr[i - 1])) o_.push('Preveri vrstni red dogodkov. Lahko ga spremeniš namenoma, a bralec mora slediti.'); }
      return o_.length ? o_.join(' ') : '⭐ Odlično! Načrt je urejen. Zdaj ga samo še spremeniš v besedilo.';
    }
    function ris() {
      const v = viden(), brez = v.filter(k => !k.z);
      if (!v.length) { t.innerHTML = `<div class="panel empty">Najprej izpolni nekaj kartic. <br><a class="btn btn-go" href="${povezava('ideje')}" style="margin-top:12px">💡 K idejam</a></div>`; return; }
      t.innerHTML = `<div class="ur ${brez.length ? '' : 'poln'}"><section class="ur-k" data-cona="-"><h2>Moje kartice</h2>${brez.length ? `<p class="meta">Povleci kartico ali jo klikni in izberi, kam gre.</p>${brez.map(k => krt(k, 0)).join('')}` : '<p class="ur-ok">Vse kartice imajo svoje mesto.</p>'}</section>
        <section class="ur-c">${C.map(c => { const n = v.filter(k => k.z === c); return `<div class="cona ${izbr ? 'caka' : ''}" data-cona="${c}"><h2>${CONE[c]} <small>${esc((P.zone || {})[c] || '')}</small></h2>${n.map((k, i) => krt(k, i, n)).join('') || '<p class="cona-p">Sem položi kartico.</p>'}${izbr && (s.k.find(k => k.i === izbr) || {}).z !== c ? `<button type="button" class="btn btn-sm btn-go sem" data-sem="${c}">Postavi sem</button>` : ''}</div>`; }).join('')}<p class="ur-m" role="status">${mnenje()}</p></section></div>`;
    }
    const naKonec = (k, c) => { s.k.splice(s.k.indexOf(k), 1); k.z = c; k.s = 0; let j = -1; s.k.forEach((x, i) => { if (x.z === c) j = i; }); s.k.splice(j < 0 ? s.k.length : j + 1, 0, k); };
    ris();
    t.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const K = i => s.k.find(k => k.i === i);
      if (b.dataset.izb) { izbr = izbr === b.dataset.izb ? null : b.dataset.izb; return ris(); }
      if (b.dataset.sem) { naKonec(K(izbr), b.dataset.sem); izbr = null; }
      else if (b.dataset.spoj) K(b.dataset.spoj).s = K(b.dataset.spoj).s ? 0 : 1;
      else if (b.dataset.gor || b.dataset.dol) { const k = K(b.dataset.gor || b.dataset.dol), n = viden().filter(x => x.z === k.z), i = n.indexOf(k), c = n[i + (b.dataset.gor ? -1 : 1)]; if (c) zamenjaj(k, c); else { const j = C.indexOf(k.z) + (b.dataset.gor ? -1 : 1); if (!C[j]) return; k.z = C[j]; k.s = 0; const r_ = s.k.splice(s.k.indexOf(k), 1)[0]; if (b.dataset.gor) { naKonec2(r_); } else s.k.unshift(r_); } }
      else return;
      const fok = b.dataset.gor ? 'gor' : b.dataset.dol ? 'dol' : b.dataset.spoj ? 'spoj' : '', fI = fok && b.dataset[fok];
      pospravi(); spremenjeno(); ris(); if (fok) { const x = t.querySelector(`[data-${fok}="${fI}"]`); if (x) x.focus({ preventScroll: true }); }
    });
    const naKonec2 = k => { let j = -1; s.k.forEach((x, i) => { if (x.z === k.z) j = i; }); s.k.splice(j + 1, 0, k); };
    sprosti.push(vleci(t, '.vl', '[data-vleci], [data-cona]', (kaj, kam, pred, cona) => {
      const k = s.k.find(x => x.i === kaj); if (!k) return;
      if (cona) { if (kam === '-') { k.z = undefined; k.s = 0; } else naKonec(k, kam); }
      else { const c = s.k.find(x => x.i === kam); if (!c) return; s.k.splice(s.k.indexOf(k), 1); k.z = c.z; k.s = 0; s.k.splice(s.k.indexOf(c) + (pred ? 0 : 1), 0, k); }
      izbr = null; pospravi(); spremenjeno(); ris();
    }));
  }

  /* ─── 6. Piši: načrt ob urejevalniku ─── */
  // Odstavki načrta: seznam seznamov kartic, po vrsti.
  function odstavkiNacrta() {
    if (pt) return P.deli.map(d => s.k.filter(k => k.d === d.id)).filter(x => x.length);
    const v = s.k.filter(polna), ure = koraki().includes('uredi') && v.some(k => k.z), red = ure ? [...Object.keys(CONE).flatMap(c => v.filter(k => k.z === c)), ...v.filter(k => !k.z)] : v, out = [];
    red.forEach((k, i) => { const pr = red[i - 1]; if (i && k.s && pr && pr.z === k.z) out[out.length - 1].push(k); else out.push([k]); });
    return out;
  }
  let kje = null;
  function nacrtHtml(besedilo) {
    const od = odstavkiNacrta(); if (!od.length) return `<p class="pom-uvod">Načrt je še prazen. S karticami bo pisanje lažje.</p><a class="btn btn-go" href="${povezava('ideje')}">💡 Zberi ideje</a>`;
    if (kje === null || kje >= od.length) { kje = od.findIndex(o_ => o_.some(k => !k.u)); if (kje < 0) kje = od.length; }
    const nap = od.filter(o_ => o_.every(k => k.u)).length, b = s.k.flatMap(k => k.b), up = b.filter(x => jeUporabljena(x, besedilo));
    return `${pt ? pt.uvodOb() : ''}<div class="np-v" role="img" aria-label="Napisanih ${nap} od ${od.length} delov">${od.map(o_ => `<i class="${o_.every(k => k.u) ? 'da' : ''}"></i>`).join('')}</div>
      <p class="pom-uvod">${nap === od.length ? '🎉 Vsi deli načrta so napisani. Preberi besedilo še enkrat in odpri Preglej.' : pt && pt.mali ? 'Piši del za delom. Tapni besedo in dodala se bo v besedilo.' : 'Piši del za delom. Svojo poved lahko klikneš, da jo preneseš v besedilo.'}</p>
      <ol class="np">${od.map((o_, i) => { const z = o_[0].z, d = o_.map(k => imeK(k)).join(' + '), da = o_.every(k => k.u); return `<li class="${i === kje ? 'zdaj' : ''} ${da ? 'da' : ''}" style="--k:${barva(del(o_[0].d))}"><button type="button" class="np-g" data-np="${i}" aria-expanded="${i === kje}"><span>${da ? '✓' : i + 1}</span><b>${esc(d)}</b>${z && koraki().includes('uredi') ? `<small>${CONE[z].toLowerCase()}</small>` : ''}</button>
        ${i === kje ? `<div class="np-t">${o_.map(k => { if (pt) return pt.delOb(k, besedilo); const dd = del(k.d); return `${dd.tip === 'vpr' ? (k.p ? `<button type="button" class="np-p" data-pv-vst="${k.i}">${esc(k.p.trim())}</button>` : '') + (k.m ? `<p class="np-m">${esc(k.m)}</p>` : '') : `${(k.p || '').trim() ? `<button type="button" class="np-p" data-pv-vst="${k.i}" title="Dodaj v besedilo">${esc(k.p.trim())}</button>` : ''}${k.b.length || (k.m || '').trim() ? `<p class="np-b">${[...k.b, k.m].filter(x => (x || '').trim()).map(x => `<em class="${jeUporabljena(x, besedilo) ? 'up' : ''}">${esc(x)}</em>`).join('')}</p>` : ''}`}${!(k.p || '').trim() && stopnja() === 'polna' && (dd.zac || []).length ? `<div class="cip zac">${dd.zac.slice(0, 3).flatMap(oblike).map(x => `<button type="button" data-vstavi="${esc(x)}">${esc(zacIme(x))}</button>`).join('')}</div>` : ''}`; }).join('')}<button type="button" class="btn btn-sm ${da ? '' : 'btn-go'}" data-np-ok="${i}">${da ? '↶ Še pišem ta del' : '✓ Ta del je napisan'}</button></div>` : ''}</li>`; }).join('')}</ol>
      ${b.length ? `<p class="pom-op">Besede iz načrta v besedilu: <b>${up.length} od ${b.length}</b>. Ni treba, da uporabiš vse.</p>` : ''}<p class="pom-op"><a href="${povezava(pt ? 'nacrt' : 'ideje')}">Spremeni načrt</a></p>`;
  }
  function besedeHtml(besedilo) {
    if (pt) return pt.gnezdoOb(besedilo || '');
    const sT = stopnja(); if (sT === 'samostojna' && !s.odp.vse) return `<p class="pom-uvod">Besede in začetki povedi so na voljo, kadar jih potrebuješ.</p><button class="btn btn-go" type="button" data-vp="vse">💡 Pokaži</button>`;
    return `<p class="pom-uvod">Dotakni se začetka ali besede in dodala se bo v besedilo.</p>${(P.povezave || []).length ? `<div class="pom-sk"><b>Povežem misli</b><div>${P.povezave.flatMap(oblike).map(x => `<button type="button" data-vstavi="${esc(x)}">${esc(x.trim())}</button>`).join('')}</div></div>` : ''}
      ${(nast.besede || []).length ? `<div class="pom-sk"><b>Besede našega razreda</b><div>${nast.besede.flatMap(oblike).map(x => `<button type="button" data-vstavi="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>` : ''}
      ${P.deli.filter(d => (d.zac || []).length || (d.besede || []).length).map(d => `<details class="bb" ${s.bb === d.id ? 'open' : ''} data-bb="${d.id}"><summary>${vio === 3 ? '' : d.e + ' '}${esc(d.ime)}</summary><div class="pom-sk"><div>${(d.zac || []).flatMap(oblike).map(x => `<button type="button" data-vstavi="${esc(x)}">${esc(zacIme(x))}</button>`).join('')}</div></div>${(d.besede || []).map(([n, b]) => `<div class="pom-sk bes"><b>${esc(n)}</b><div>${b.flatMap(oblike).map(x => `<button type="button" data-vstavi="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>`).join('')}</details>`).join('')}
      ${P.naslovi ? `<details class="bb"><summary>Zamisli za naslov</summary><ul>${P.naslovi.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>` : ''}`;
  }
  // Klik v pomočniku; vrne true, če ga je obdelal.
  function klikPom(b, ed, risi) {
    if (b.dataset.np != null) { kje = kje === +b.dataset.np ? odstavkiNacrta().length : +b.dataset.np; risi(); return true; }
    if (b.dataset.npOk != null) { const i = +b.dataset.npOk, od = odstavkiNacrta(), da = od[i].every(k => k.u); od[i].forEach(k => { k.u = da ? 0 : 1; }); kje = da ? i : null; spremenjeno(); risi(); return true; }
    if (b.dataset.pvVst) { const k = s.k.find(x => x.i === b.dataset.pvVst), t = ed.trenutno().besedilo; if (t.includes(k.p.trim())) { const i = t.indexOf(k.p.trim()); pojdiNaMesto(ed, { zZac: i, zKon: i + k.p.trim().length, polje: 'besedilo' }); sporocilce('Ta poved je že v besedilu.'); } else { const od = odstavkiNacrta().find(o_ => o_.includes(k)) || [k]; ed.vstaviDel(k.p.trim() + ' ', !od.some(x => x !== k && (x.p || '').trim() && t.includes(x.p.trim()))); } return true; }
    if (b.dataset.vp) { s.odp[b.dataset.vp] = 1; spremenjeno(); risi(); return true; }
    return false;
  }
  const merilaNasveti = Object.fromEntries((P.merila || []).map(m => [m[0], m[1]]));
  if (!o.predogled) obOdhodu.push(keep => { clearTimeout(tik); shrani(keep); });
  if (umazano) tik = setTimeout(shrani, 1500);
  return { pot: pt, narisi, sled, trditev, kjeSem, koraki, gumbStopnja, izberiStopnjo, nacrtHtml, besedeHtml, klikPom, shrani, merilaNasveti, vio, get P() { return P; }, get s() { return s; }, naPisanje() { if (s.korak !== 'pisi') { s.korak = 'pisi'; spremenjeno(); } }, oddano() { s.bil.pisi = 1; spremenjeno(); } };
}

/* Prizor za zgodbo v slikah: ozadje in liki iz znakov. el: [znak, x %, y %, velikost, obrnjen] */
function prizor(x) {
  return `<span class="prizor" style="background:${x.o}" aria-hidden="true">${x.el.map(([z, l, t, v, ob]) => `<i style="left:${l}%;top:${t}%;font-size:${v}cqw${ob ? ';transform:translate(-50%,-50%) scaleX(-1)' : ''}">${z}</i>`).join('')}</span>`;
}
