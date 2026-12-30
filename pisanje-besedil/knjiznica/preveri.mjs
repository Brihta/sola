// Preveri vse učne projekte (kontrolni seznam kakovosti) in naredi kazalo.json za knjižnico.
// Zagon: node knjiznica/preveri.mjs        (samo preveri: node knjiznica/preveri.mjs --brez-kazala)
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const tu = path.dirname(fileURLToPath(import.meta.url)), POMOC = createRequire(import.meta.url)('../pomocnik.js');
const ctx = vm.createContext({ console, window: {}, document: {}, matchMedia: () => ({ matches: false }) });
vm.runInContext(fs.readFileSync(path.join(tu, '../vodeno.js'), 'utf8') + '\nthis.X = { GRADITELJI, KORAKI_V, OZNAKE, CONE, korakiZa, razcleni, zgledGolo, ucniPrilagodi, obdobje };', ctx);
const { GRADITELJI, OZNAKE, CONE, korakiZa, razcleni, zgledGolo, ucniPrilagodi, obdobje } = ctx.X;

const POLJA = ['id', 'ime', 'razredi', 'emoji', 'vrsta', 'zvrst', 'graditelj', 'ure', 'kratko', 'un', 'navodilo', 'uvod', 'cilji', 'znacilnosti', 'kviz', 'zgled', 'nastaja', 'deli', 'merila', 'sosed', 'ucitelj'];
const SLOG = [[/"/, 'ravni narekovaji (uporabi » «)'], [/\.\.\./, 'tri pike (uporabi …)'], [/ [—–] /, 'pomišljaj kot vrinek'], [/\s{2,}/, 'dvojni presledek'], [/ [,.!?;:](?!\w)/, 'presledek pred ločilom'], [/(?<![\p{L}-])(\p{L}+) \1(?!\p{L})/iu, 'ponovljena beseda'], [/[а-яА-Я]/, 'cirilica']];
export function preveri(P, ime) {
  const n = [], o = [], v = obdobje(P), manj = P.zdruzi || GRADITELJI[P.graditelj]?.zdruzi;
  for (const k of POLJA) if (P[k] == null || P[k].length === 0) n.push(`manjka: ${k}`);
  if (n.length) return { n, o };
  if (P.id !== ime) n.push(`id ${P.id} ni enak imenu datoteke`);
  if (!POMOC.VRSTE[P.vrsta]) n.push(`neznana vrsta ${P.vrsta}`);
  const G = GRADITELJI[P.graditelj]; if (!G) return { n: [...n, `neznan graditelj ${P.graditelj}`], o };
  for (const k of ['mot', 'kaj', 'zakaj', 'komu']) if (!P.uvod[k]) n.push(`uvod.${k} manjka`);
  if (P.cilji.length < 2 || P.cilji.length > 5) n.push('cilji: 2 do 5');
  if (P.znacilnosti.length < 2) n.push('značilnosti: vsaj 2');
  if (!(P.kviz.da.length >= 2 && P.kviz.ne.length >= 1)) n.push('kviz: vsaj 2 pravilna in 1 napačen odgovor');
  // zgled in razčlenitev
  const golo = zgledGolo(P.zgled).join(' '), oz = P.zgled.odst.flatMap(x => razcleni(x[1]).o), besed = POMOC.stBesed(golo);
  if (/\[\[|\]\]|\|/.test(golo)) n.push('zgled: pokvarjena oznaka');
  if (oz.length < (v === 1 ? 3 : 5)) n.push(`zgled: premalo oznak (${oz.length})`);
  for (const x of oz) if (!OZNAKE[x.k]) n.push(`zgled: neznana oznaka ${x.k}`);
  if (new Set(oz.map(x => x.k)).size < (v === 1 ? 2 : 3)) o.push('zgled: malo različnih vrst oznak');
  if (P.cilj && besed < P.cilj * .8) o.push(`zgled ima ${besed} besed, cilj je ${P.cilj}`);
  for (const [c] of P.zgled.odst) if (c && !CONE[c]) n.push(`zgled: neznana cona ${c}`);
  for (const [vp, ...od] of P.zgled.isci || []) if (!od.length || !od.every(x => golo.includes(x))) n.push(`zgled.isci: odgovora ni v besedilu: ${vp}`);
  if (!(P.zgled.isci || []).length) n.push('zgled.isci manjka');
  if (!P.nastaja.every(s => s.length >= 2 && s.every(x => x[0] && x[1]))) n.push('nastaja: vsaka stopnja ima poved in razlago');
  // graditelj
  const ids = P.deli.map(d => d.id); if (new Set(ids).size !== ids.length) n.push('deli: podvojen id');
  for (const d of P.deli) {
    if (!d.ime || !d.e || !(d.vpr || []).length) n.push(`del ${d.id}: ime, znak in vprašanja so obvezni`);
    if (G.cone && !P.zdruzi && !CONE[d.z]) n.push(`del ${d.id}: manjka cona`);
    if (P.graditelj !== 'intervju' && !(d.zac || []).length) o.push(`del ${d.id}: ni začetkov povedi`);
    if (!d.primer) o.push(`del ${d.id}: ni primera`);
    if (!(d.besede || []).length && P.graditelj !== 'pismo' && P.graditelj !== 'intervju') o.push(`del ${d.id}: ni besedne banke`);
  }
  if (G.cone && !P.zdruzi) { if (!P.zone) n.push('zone manjka'); for (const c of Object.keys(CONE)) if (!P.deli.some(d => d.z === c)) n.push(`ni kartice za: ${CONE[c]}`); }
  if (P.graditelj === 'tehtnica' && !(P.trditev && P.stalisca && P.deli.some(d => d.stran === 'za') && P.deli.some(d => d.stran === 'proti'))) n.push('tehtnica: trditev, stališča, razlogi za in proti');
  if (P.graditelj === 'pismo' && !P.deli.every(d => d.polje)) n.push('pismo: vsak del potrebuje polje');
  if (P.graditelj === 'slike' && !(P.slike || []).length) n.push('slike manjkajo');
  if (P.graditelj === 'slike' && P.deli.filter(d => d.slika).reduce((s, d) => s + (d.vec || 1), 0) !== (P.slike || []).length) n.push('slike: število kartic ni enako številu slik');
  if (P.izbira) for (const m of P.izbira.m) for (const k of new Set(JSON.stringify({ ...P, izbira: 0 }).match(/\{\p{L}+\}/gu) || [])) if (!(k.slice(1, -1).toLowerCase() in m)) n.push(`izbira ${m.id}: manjka oblika ${k}`);
  const po = JSON.stringify(ucniPrilagodi(P)).replace(/"izbira":.*$/, ''); if (/\{\p{L}+\}/u.test(JSON.stringify({ ...ucniPrilagodi(P), izbira: 0 }))) n.push('ostala je oznaka {…}');
  // vrednotenje
  if (P.merila.length < 3 || P.merila.length > 8 || !P.merila.every(m => m[0] && m[1])) n.push('merila: 3 do 8, vsako z nasvetom');
  if (!P.merila.some(m => /začetnic|ločil|pravopis|napak|velik/i.test(m[0]))) o.push('merila: ni merila za pravopis');
  for (const k of ['glej', 'z1', 'z2', 'ze']) if (!(P.sosed[k] || []).length) n.push(`sosed.${k} manjka`);
  for (const k of ['uvod', 'potek', 'nadgradnja', 'pohvale', 'koraki']) if (!P.ucitelj[k] || !P.ucitelj[k].length) n.push(`ucitelj.${k} manjka`);
  // jezik in slog
  const niti = []; (function hodi(x, k) { if (typeof x === 'string') niti.push([k, x]); else if (x && typeof x === 'object') for (const [i, y] of Object.entries(x)) if (i !== 'slike' && i !== 'o') hodi(y, k ? `${k}.${i}` : i); })(P, '');
  for (const [k, x] of niti) { for (const [re, t] of SLOG) if (re.test(x.trim()) && !(t.startsWith('ponovljena') && P.dovoli?.some(d => x.includes(d)))) n.push(`${k}: ${t}: ${x.slice(0, 60)}`); if (/\p{Ll}/u.test(x[0]) && /[.!?]$/.test(x.trim()) && /^(cilji|merila|navodilo|kratko)/.test(k)) o.push(`${k}: mala začetnica`); }
  for (const h of POMOC.pregled(P.zgled.naslov, zgledGolo(P.zgled).join('\n'), P.vrsta).najdbe) o.push(`samopregled v zgledu (${h.nuja}): ${h.t} »${golo ? zgledGolo(P.zgled).join('\n').slice(h.zac, h.kon).slice(0, 50) : ''}«`);
  return { n, o, besed };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const kaz = []; let napak = 0, opozoril = 0;
  for (const f of fs.readdirSync(tu).filter(x => x.endsWith('.mjs') && !['preveri.mjs', 'skupno.mjs'].includes(x)).sort()) {
    const ime = f.slice(0, -4), P = (await import('./' + f)).default, r = preveri(P, ime); napak += r.n.length; opozoril += r.o.length;
    if (r.n.length || (r.o.length && process.argv.includes('-v'))) console.log(`\n${ime}\n` + r.n.map(x => '  ✗ ' + x).join('\n') + (process.argv.includes('-v') ? '\n' + r.o.map(x => '  · ' + x).join('\n') : ''));
    kaz.push({ id: P.id, ime: P.ime, emoji: P.emoji, razredi: P.razredi, vrsta: P.vrsta, zvrst: P.zvrst, graditelj: P.graditelj, kratko: P.kratko, ure: P.ure, cilj: P.cilj || null, cilji: P.cilji });
  }
  kaz.sort((a, b) => a.razredi[0] - b.razredi[0] || a.razredi.at(-1) - b.razredi.at(-1) || a.ime.localeCompare(b.ime, 'sl'));
  if (!process.argv.includes('--brez-kazala') && !napak) fs.writeFileSync(path.join(tu, 'kazalo.json'), '[\n' + kaz.map(x => JSON.stringify(x)).join(',\n') + '\n]\n');
  console.log(`\nProjektov: ${kaz.length}, napak: ${napak}, opozoril: ${opozoril}${napak ? ' (kazalo ni posodobljeno)' : ''}`); process.exit(napak ? 1 : 0);
}
