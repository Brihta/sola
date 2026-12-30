// Preveri vse učne projekte (kontrolni seznam kakovosti) in naredi kazalo.json za knjižnico.
// Zagon: node knjiznica/preveri.mjs        (samo preveri: node knjiznica/preveri.mjs --brez-kazala)
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const tu = path.dirname(fileURLToPath(import.meta.url)), POMOC = createRequire(import.meta.url)('../pomocnik.js');
const ctx = vm.createContext({ P_: POMOC, console, window: {}, document: {}, matchMedia: () => ({ matches: false }) });
vm.runInContext(fs.readFileSync(path.join(tu, '../vodeno.js'), 'utf8') + '\n' + fs.readFileSync(path.join(tu, '../ucna-pot.js'), 'utf8').replace("'use strict';", '') + '\nthis.X = { KATEG, POT_OZNAKE, razcleniPot, vajaPreveri, oblike, GRADITELJI, KORAKI_V, OZNAKE, CONE, korakiZa, razcleni, zgledGolo, ucniPrilagodi, obdobje };', ctx);
const { KATEG, POT_OZNAKE, razcleniPot, vajaPreveri, GRADITELJI, OZNAKE, CONE, korakiZa, razcleni, zgledGolo, ucniPrilagodi, obdobje } = ctx.X;

const POLJA = ['id', 'ime', 'razredi', 'emoji', 'vrsta', 'zvrst', 'graditelj', 'ure', 'kratko', 'un', 'navodilo', 'uvod', 'cilji', 'znacilnosti', 'kviz', 'zgled', 'nastaja', 'deli', 'merila', 'sosed', 'ucitelj'];
const POLJA_POT = ['id', 'ime', 'razredi', 'emoji', 'vrsta', 'zvrst', 'graditelj', 'ure', 'kratko', 'un', 'navodilo', 'uvod', 'zdaj', 'cilji', 'znNaslov', 'znacilnosti', 'uganka', 'seznam', 'zglediUvod', 'zgledi', 'zgled', 'sraka', 'vajeUvod', 'vajeN', 'vaje', 'izberi', 'lece', 'deli', 'povej', 'slavje', 'merila', 'sosed', 'ucitelj'];
const SLOG = [[/"/, 'ravni narekovaji (uporabi » «)'], [/\.\.\./, 'tri pike (uporabi …)'], [/ [—–] /, 'pomišljaj kot vrinek'], [/\s{2,}/, 'dvojni presledek'], [/ [,.!?;:](?!\w)/, 'presledek pred ločilom'], [/(?<![\p{L}-])(?!si si )(\p{L}+) \1(?!\p{L})/iu, 'ponovljena beseda'], [/[а-яА-Я]/, 'cirilica']];
/* Učna pot (graditelj »lok«): več zgledov, zbirka izrazov, vaje, izbira trenutka, leče in lok. */
function preveriPot(P, n, o, v) {
  const D = new Set(P.deli.map(d => d.id)), L = P.lece.map(l => l.id);
  if (P.zgledi.length < 4) n.push('zgledi: vsaj 4');
  for (const z of P.zgledi) {
    const d = z.odst.map(x => razcleniPot(x[1])), t = d.map(x => x.t).join('\n'), oz = d.flatMap(x => x.o), si = d.flatMap(x => x.s), b = POMOC.stBesed(t);
    if (/\[\[|\]\]|\(\(|\)\)|\|/.test(t)) n.push(`zgled ${z.id}: pokvarjena oznaka: ${t.match(/.{0,30}(\[\[|\]\]|\(\(|\)\)|\|).{0,30}/)[0]}`);
    for (const x of oz) if (!POT_OZNAKE[x.k] || x.zac == null || !x.r) n.push(`zgled ${z.id}: slaba oznaka ${x.k}`);
    for (const x of si) if (!KATEG[x.k] || x.zac == null) n.push(`zgled ${z.id}: slab izraz ${x.k}`);
    if (oz.length < (v === 1 ? 3 : 5) || si.length < (v === 1 ? 4 : 6)) n.push(`zgled ${z.id}: premalo oznak (${oz.length}) ali izrazov (${si.length})`);
    for (const [c] of z.odst) if (!CONE[c]) n.push(`zgled ${z.id}: neznana cona ${c}`);
    for (const [vp, ...od] of z.isci || []) if (!od.length || !od.every(x => d.some(y => POMOC.povedi(y.t).some(p => p.t.includes(x))))) n.push(`zgled ${z.id}: odgovora ni v nobeni povedi: ${vp}`);
    if ((z.isci || []).length < 2 || (z.triki || []).length < 2 || !z.seznam || !z.naslov || !z.avtor || !z.vrsta || !z.e) n.push(`zgled ${z.id}: manjka naloga, trik, seznam, naslov ali avtor`);
    if (P.cilj && b < P.cilj * .55) o.push(`zgled ${z.id} ima ${b} besed, cilj je ${P.cilj}`);
    if (P.cilj && b > P.cilj * 1.7) o.push(`zgled ${z.id} je dolg: ${b} besed, cilj je ${P.cilj}`);
    for (const h of POMOC.pregled(z.naslov, t, P.vrsta, null, P.pregled).najdbe) o.push(`samopregled v zgledu ${z.id} (${h.nuja}): ${h.t} »${t.slice(h.zac, h.kon).slice(0, 60)}«`);
  }
  for (const s of ['a', 'b']) if (!P.seznam[s].n || P.seznam[s].p.length < 3 || !P.seznam[s].p.every(x => x[0] && x[1])) n.push(`seznam.${s}`);
  if (!P.uganka.odg.every(x => x[0] && x[1]) || !P.uganka.sklep) n.push('uganka: vsak odgovor potrebuje odziv');
  for (const [k, m] of Object.entries(P.sraka.kat)) { if (!KATEG[k]) n.push(`sraka: neznana vrsta ${k}`); if (m.length < 3) o.push(`sraka.${k}: malo izrazov`); if (new Set(m).size !== m.length) n.push(`sraka.${k}: podvojen izraz`); }
  if (!(P.sraka.naj > P.sraka.najmanj)) n.push('sraka: naj mora biti večji od najmanj');
  for (const x of P.sraka.puscoba) if (!x.p || !x.v || !x.m.every(y => y[0] && y[1] && KATEG[y[2]])) n.push(`sraka: pusta poved »${x.p}«`);
  if (P.vajeN > P.vaje.length || new Set(P.vaje.map(x => x.id)).size !== P.vaje.length) n.push('vaje: število ali podvojen id');
  for (const x of P.vaje) {
    if (!x.ime || !x.e || !x.zakaj || !x.trik || !x.pred || !x.po || !x.naloga || !x.pr.length) n.push(`vaja ${x.id}: manjka polje`);
    if (x.moz.m.length < 2 || !x.moz.m.some(y => y[2]) || !x.moz.m.some(y => !y[2]) || !x.moz.m.every(y => y[0] && y[1])) n.push(`vaja ${x.id}: možnosti`);
    if (x.del && !D.has(x.del)) n.push(`vaja ${x.id}: neznan del ${x.del}`);
    for (const k of x.kat || []) if (!KATEG[k]) n.push(`vaja ${x.id}: neznana vrsta ${k}`);
    // Zgled »potem« mora sam prestati preverjanje, ki ga zahtevamo od učenca.
    for (const y of vajaPreveri(x, { t: x.po })) if (!y.sam && !y.ok && !/vsaj|povedi/.test(x.pr.find(p => p[0] === y.ime)[1])) n.push(`vaja ${x.id}: zgled »potem« ne ustreza: ${y.ime}`);
  }
  const I = P.izberi; if (I.vpr.length < (v === 1 ? 6 : 6)) n.push('izberi: vsaj 6 vprašanj'); if (!I.trenutek || !I.izberiN) n.push('izberi: trenutek');
  if (I.slike) { for (const x of I.vpr) if (x[3] && !(I.vrste || []).some(y => y.id === x[3])) n.push(`izberi: neznana vrsta ${x[3]}`); } else if ((I.vrste || []).length < 4) n.push('izberi: vsaj 4 vrste');
  for (const x of I.vrste || []) for (const [k, vp] of Object.entries(x.vpr || {})) { if (!L.includes(k)) n.push(`vrsta ${x.id}: neznana leča ${k}`); if (!vp.length) n.push(`vrsta ${x.id}.${k}: brez vprašanj`); }
  if (!I.slike) for (const x of I.vrste) for (const k of L) if (!x.vpr[k]) n.push(`vrsta ${x.id}: manjka leča ${k}`);
  for (const l of P.lece) { if (!l.ime || !l.e || !l.opis || !l.vpr.length || !D.has(l.del)) n.push(`leča ${l.id}: manjka polje`); if (!l.primer) o.push(`leča ${l.id}: ni primera`); for (const k of l.kat || []) if (!KATEG[k]) n.push(`leča ${l.id}: neznana vrsta ${k}`); }
  if (P.deli.filter(d => d.vrh).length !== 1) n.push('deli: natanko en vrh');
  for (const d of P.deli) { if (!d.namen || !d.n) n.push(`del ${d.id}: namen in n`); if (d.iz && (!d.vprIz || !d.iz.every(x => x.length >= 3))) n.push(`del ${d.id}: vrste začetka`); }
  for (const k of ['uvod', 'sklep', 'zlata']) if (!P.slavje[k]) n.push(`slavje.${k}`);
  for (const k of ['spoznaj', 'zgledi', 'sraka', 'vaje', 'izberi', 'nacrt', 'pisi']) if (!P.zdaj[k]) n.push(`zdaj.${k}`);
  return POMOC.stBesed(razcleniPot(P.zgled.odst.map(x => x[1]).join('\n')).t);
}
export function preveri(P, ime) {
  const pot = !!GRADITELJI[P.graditelj]?.pot;
  const n = [], o = [], v = obdobje(P), manj = P.zdruzi || GRADITELJI[P.graditelj]?.zdruzi;
  for (const k of pot ? POLJA_POT : POLJA) if (P[k] == null || P[k].length === 0) n.push(`manjka: ${k}`);
  if (n.length) return { n, o };
  if (P.id !== ime) n.push(`id ${P.id} ni enak imenu datoteke`);
  if (!POMOC.VRSTE[P.vrsta]) n.push(`neznana vrsta ${P.vrsta}`);
  const G = GRADITELJI[P.graditelj]; if (!G) return { n: [...n, `neznan graditelj ${P.graditelj}`], o };
  for (const k of ['mot', 'kaj', 'zakaj', 'komu']) if (!P.uvod[k]) n.push(`uvod.${k} manjka`);
  if (P.cilji.length < 2 || P.cilji.length > 5) n.push('cilji: 2 do 5');
  if (P.znacilnosti.length < 2) n.push('značilnosti: vsaj 2');
  let besed; if (pot) besed = preveriPot(P, n, o, v); else {
  if (!(P.kviz.da.length >= 2 && P.kviz.ne.length >= 1)) n.push('kviz: vsaj 2 pravilna in 1 napačen odgovor');
  // zgled in razčlenitev
  const golo = zgledGolo(P.zgled).join(' '), oz = P.zgled.odst.flatMap(x => razcleni(x[1]).o); besed = POMOC.stBesed(golo);
  if (/\[\[|\]\]|\|/.test(golo)) n.push('zgled: pokvarjena oznaka');
  if (oz.length < (v === 1 ? 3 : 5)) n.push(`zgled: premalo oznak (${oz.length})`);
  for (const x of oz) if (!OZNAKE[x.k]) n.push(`zgled: neznana oznaka ${x.k}`);
  if (new Set(oz.map(x => x.k)).size < (v === 1 ? 2 : 3)) o.push('zgled: malo različnih vrst oznak');
  if (P.cilj && besed < P.cilj * .8) o.push(`zgled ima ${besed} besed, cilj je ${P.cilj}`);
  for (const [c] of P.zgled.odst) if (c && !CONE[c]) n.push(`zgled: neznana cona ${c}`);
  for (const [vp, ...od] of P.zgled.isci || []) if (!od.length || !od.every(x => golo.includes(x))) n.push(`zgled.isci: odgovora ni v besedilu: ${vp}`);
  if (!(P.zgled.isci || []).length) n.push('zgled.isci manjka');
  if (!P.nastaja.every(s => s.length >= 2 && s.every(x => x[0] && x[1]))) n.push('nastaja: vsaka stopnja ima poved in razlago');
  for (const h of POMOC.pregled(P.zgled.naslov, zgledGolo(P.zgled).join('\n'), P.vrsta).najdbe) o.push(`samopregled v zgledu (${h.nuja}): ${h.t} »${zgledGolo(P.zgled).join('\n').slice(h.zac, h.kon).slice(0, 50)}«`);
  }
  // graditelj
  const ids = P.deli.map(d => d.id); if (new Set(ids).size !== ids.length) n.push('deli: podvojen id');
  for (const d of P.deli) {
    if (!d.ime || !d.e || !(d.vpr || []).length) n.push(`del ${d.id}: ime, znak in vprašanja so obvezni`);
    if (G.cone && !P.zdruzi && !CONE[d.z]) n.push(`del ${d.id}: manjka cona`);
    if (P.graditelj !== 'intervju' && !(d.zac || []).length) o.push(`del ${d.id}: ni začetkov povedi`);
    if (!d.primer) o.push(`del ${d.id}: ni primera`);
    if (!(d.besede || []).length && !pot && P.graditelj !== 'pismo' && P.graditelj !== 'intervju') o.push(`del ${d.id}: ni besedne banke`);
  }
  if (pot) { for (const c of Object.keys(CONE)) if (!P.deli.some(d => d.z === c)) n.push(`ni dela za: ${CONE[c]}`); }
  if (G.cone && !P.zdruzi) { if (!P.zone) n.push('zone manjka'); for (const c of Object.keys(CONE)) if (!P.deli.some(d => d.z === c)) n.push(`ni kartice za: ${CONE[c]}`); }
  if (P.graditelj === 'tehtnica' && !(P.trditev && P.stalisca && P.deli.some(d => d.stran === 'za') && P.deli.some(d => d.stran === 'proti'))) n.push('tehtnica: trditev, stališča, razlogi za in proti');
  if (P.graditelj === 'pismo' && !P.deli.every(d => d.polje)) n.push('pismo: vsak del potrebuje polje');
  if (P.graditelj === 'slike' && !(P.slike || []).length) n.push('slike manjkajo');
  if (P.graditelj === 'slike' && P.deli.filter(d => d.slika).reduce((s, d) => s + (d.vec || 1), 0) !== (P.slike || []).length) n.push('slike: število kartic ni enako številu slik');
  if (P.izbira) for (const m of P.izbira.m) for (const k of new Set(JSON.stringify({ ...P, izbira: 0 }).match(/\{\p{L}+\}/gu) || [])) if (!(k.slice(1, -1).toLowerCase() in m)) n.push(`izbira ${m.id}: manjka oblika ${k}`);
  const po = JSON.stringify(ucniPrilagodi(P)).replace(/"izbira":.*$/, ''); if (/\{\p{L}+\}/u.test(JSON.stringify({ ...ucniPrilagodi(P), izbira: 0 }, (k, x) => k === 'pr' ? 0 : x))) n.push('ostala je oznaka {…}');
  // vrednotenje
  if (P.merila.length < 3 || P.merila.length > 8 || !P.merila.every(m => m[0] && m[1])) n.push('merila: 3 do 8, vsako z nasvetom');
  if (!P.merila.some(m => /začetnic|ločil|pravopis|napak|velik/i.test(m[0]))) o.push('merila: ni merila za pravopis');
  for (const k of ['glej', 'z1', 'z2', 'ze']) if (!(P.sosed[k] || []).length) n.push(`sosed.${k} manjka`);
  for (const k of ['uvod', 'potek', 'nadgradnja', 'pohvale', 'koraki']) if (!P.ucitelj[k] || !P.ucitelj[k].length) n.push(`ucitelj.${k} manjka`);
  // jezik in slog
  const niti = []; (function hodi(x, k) { if (typeof x === 'string') niti.push([k, x]); else if (x && typeof x === 'object') for (const [i, y] of Object.entries(x)) if (i !== 'slike' && i !== 'o') hodi(y, k ? `${k}.${i}` : i); })(P, '');
  for (const [k, x0] of niti) { if (/\.pr\.\d+\.2$/.test(k)) continue; const x = pot ? razcleniPot(x0).t : x0; if (!x) continue; for (const [re, t] of SLOG) if (re.test(x.trim()) && !(t.startsWith('ponovljena') && P.dovoli?.some(d => x.includes(d)))) n.push(`${k}: ${t}: ${x.slice(0, 60)}`); if (/\p{Ll}/u.test(x[0]) && /[.!?]$/.test(x.trim()) && /^(cilji|merila|navodilo|kratko)/.test(k)) o.push(`${k}: mala začetnica`); }
  return { n, o, besed };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const kaz = []; let napak = 0, opozoril = 0;
  for (const f of fs.readdirSync(tu).filter(x => x.endsWith('.mjs') && !['preveri.mjs', 'skupno.mjs'].includes(x)).sort()) {
    const ime = f.slice(0, -4), P = (await import('./' + f)).default, r = preveri(P, ime); napak += r.n.length; opozoril += r.o.length;
    if (r.n.length || (r.o.length && process.argv.includes('-v'))) console.log(`\n${ime}\n` + r.n.map(x => '  ✗ ' + x).join('\n') + (process.argv.includes('-v') ? '\n' + r.o.map(x => '  · ' + x).join('\n') : ''));
    kaz.push({ id: P.id, ime: P.ime, ...(P.skupina && { skupina: P.skupina }), emoji: P.emoji, razredi: P.razredi, vrsta: P.vrsta, zvrst: P.zvrst, graditelj: P.graditelj, kratko: P.kratko, ure: P.ure, cilj: P.cilj || null, cilji: P.cilji });
  }
  // Projekti istega imena po razredih (Moje počitnice, 1. do 9. razred) ostanejo ločeni: vsak razred ima svojo vsebino.
  kaz.sort((a, b) => a.razredi[0] - b.razredi[0] || a.razredi.at(-1) - b.razredi.at(-1) || a.ime.localeCompare(b.ime, 'sl'));
  if (!process.argv.includes('--brez-kazala') && !napak) fs.writeFileSync(path.join(tu, 'kazalo.json'), '[\n' + kaz.map(x => JSON.stringify(x)).join(',\n') + '\n]\n');
  console.log(`\nProjektov: ${kaz.length}, napak: ${napak}, opozoril: ${opozoril}${napak ? ' (kazalo ni posodobljeno)' : ''}`); process.exit(napak ? 1 : 0);
}
