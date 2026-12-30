/* Moja besedila: UČNA POT, od zgleda do svojega besedila (graditelj »lok«).
   Koraki: Spoznaj (seznam ali doživetje), Zgledi (več vzorčnih besedil), Sraka (zbirka izrazov), Delavnica (kratke vaje
   posameznih tehnik), Izberi (en spomin, en trenutek), Načrt (drobci in lok zgodbe), Piši (načrt, izrazi in triki ob besedilu).
   Vsebina je v knjiznica/<id>.mjs, tukaj je samo delovanje. Opis polj: knjiznica/NAVODILA.md, razdelek »Učna pot«.
   Učenčevo stanje je v istem zapisu kot pri drugih vodenih projektih (sola_pis_besedila.vodeno):
   ab: povedi, ki jih je razvrstil v koraku Spoznaj · br: {zgled: {o: odkrito, n: naloge, t: izposojeni trik}} · mg: zbirka [{t, k: vrsta, o: kje je našel}]
   vj: {vaja: {i: izbira, t: poskus, s: položaj, k: kljukice}} · sp: [{q: vprašanje, t}] · iz: izbrani spomin · tst · dan · tm: trenutek · vr: vrsta doživetja
   dr: [{l: leča, q: vprašanje, t}] · pv: {del: število povedi} · zl: zlata poved. Kartice načrta (k) so deli loka: b = drobci, m = opomba, p = poved, iz = vrsta začetka. */
'use strict';
const KATEG = {
  zvok: ['Zvoki', '👂', '#0369a1'], vonj: ['Vonji in okusi', '👃', '#b45309'], dotik: ['Dotik', '✋', '#9d174d'], gib: ['Gibanje in močni glagoli', '🏃', '#15803d'],
  prid: ['Natančni opisi', '🎨', '#6d28d9'], obc: ['Občutki', '💓', '#be123c'], vzd: ['Vzdušje', '🌤️', '#0f766e'], zac: ['Začetki povedi', '🚪', '#1d4ed8'],
  vez: ['Povezave', '🔗', '#a16207'], mis: ['Misli in razmislek', '💭', '#4338ca'], moje: ['Moje najdbe', '⭐', '#475569'],
};
const POT_OZNAKE = { c: ['Čuti', '#bbf7d0'], g: ['Natančna beseda', '#fde68a'], o: ['Pokaže občutek', '#fbcfe8'], m: ['Misel', '#ddd6fe'], z: ['Zgradba', '#bfdbfe'], b: ['Govor', '#fed7aa'] };
const SRAKA = `<svg class="sraka" viewBox="0 0 150 110" aria-hidden="true"><path d="M84 58 L146 88 Q150 94 142 94 L78 74Z" fill="#1c2340"/><path d="M92 64 L140 88 L120 85 L84 70Z" fill="#1f8a8c"/><path d="M28 40 Q26 86 66 86 Q96 86 100 62 Q92 34 58 30Z" fill="#fff" stroke="#1c2340" stroke-width="2"/><path d="M50 36 Q92 30 104 66 Q82 80 62 66 Q48 54 50 36Z" fill="#1c2340"/><path d="M62 46 Q88 44 98 66 Q80 70 68 60Z" fill="#2563a8"/><path d="M20 30 Q22 8 44 10 Q64 14 62 40 Q56 58 40 56 Q22 50 20 30Z" fill="#1c2340"/><path d="M22 26 L2 33 L22 37Z" fill="#33384f"/><circle cx="36" cy="26" r="4.4" fill="#fff"/><circle cx="35" cy="26" r="2.4" fill="#0b0e1f"/><path d="M58 86v14M72 85v15" stroke="#33384f" stroke-width="3.5" stroke-linecap="round"/><path d="M8 38 l3 5 5 1 -4 4 1 6 -5 -3 -5 3 1 -6 -4 -4 5 -1z" fill="#ffc94d" stroke="#d99a16"/></svg>`;
const GNEZDO = `<svg class="gnezdo-s" viewBox="0 0 120 46" aria-hidden="true"><g fill="#ffe08a" stroke="#d99a16"><path d="M42 8l4 7 8 1-6 6 2 8-8-4-7 4 1-8-6-6 8-1z"/><path d="M74 5l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/></g><path d="M8 22 Q60 38 112 22 Q104 46 60 46 Q16 46 8 22Z" fill="#8a5a2b"/><path d="M6 24l24 12M20 22l30 18M112 22L88 38M98 22L70 42M34 30l52 8M88 28L40 40" stroke="#5f3a17" stroke-width="3" stroke-linecap="round"/><path d="M14 30l30 4M104 30l-26 6" stroke="#b98549" stroke-width="2.5" stroke-linecap="round"/></svg>`;
const POSTAJE = {
  spoznaj: 'Odkriješ, kaj loči seznam od doživetja.', zgledi: 'Prebereš, kako pišejo drugi, in odkriješ njihove trike.', sraka: 'Nabereš besede in izraze, ki jih želiš imeti pri sebi.',
  vaje: 'Preizkusiš pisateljske trike, vsakega posebej.', izberi: 'Med spomini poiščeš enega, ki je vreden zgodbe.', nacrt: 'Zbereš drobce spomina in jih razporediš.', pisi: 'Vse, kar si pripravil/-a, uporabiš v svojem besedilu.',
};

/* Zgled z dvema vrstama oznak: [[odlomek|vrsta|razlaga]] razloži tehniko, ((izraz|vrsta)) se sveti in ga lahko odneseš v zbirko.
   → { t: golo besedilo, o: [{zac, kon, k, r}], s: [{zac, kon, k}] } */
function razcleniPot(t) {
  const o = [], s = [], sk = []; let g = '', p = 0;
  for (const m of t.matchAll(/\[\[|\(\(|\|(\w)\|([^\]]*)\]\]|\|(\w+)\)\)/g)) {
    g += t.slice(p, m.index); p = m.index + m[0].length;
    if (m[0] === '[[' || m[0] === '((') sk.push(g.length);
    else if (m[1]) o.push({ zac: sk.pop(), kon: g.length, k: m[1], r: m[2] });
    else s.push({ zac: sk.pop(), kon: g.length, k: m[3] });
  }
  return { t: g + t.slice(p), o, s: s.sort((a, b) => a.zac - b.zac) };
}
const potPredpona = a => new RegExp(`(?<!\\p{L})(?:${a})`, 'iu');
// Navedek v » «; če so narekovaji že v besedilu, jih ne podvoji.
const cit = x => /^»|»[^«]*«/.test(x) ? esc(x) : `»${esc(x)}«`;
const vprBesedilo = v => typeof v === 'string' ? v : v.v;
const stPovedi = n => n === 1 ? '1 poved' : n === 2 ? '2 povedi' : n < 5 ? `${n} povedi` : `${n} povedi`;
const stIzrazov = n => `${n} ${n % 100 === 1 ? 'izraz' : n % 100 === 2 ? 'izraza' : [3, 4].includes(n % 100) ? 'izrazi' : 'izrazov'}`;
const stDrobcev = n => `${n} ${n % 100 === 1 ? 'drobec' : n % 100 === 2 ? 'drobca' : [3, 4].includes(n % 100) ? 'drobci' : 'drobcev'}`;

/* Vaja: kljukice pod poskusom. Program preveri samo, kar je res mogoče preveriti; drugo ('sam') presodi učenec. */
function vajaPreveri(v, x) {
  const t = (x && x.t || '').trim(), pv = P_.povedi(t);
  return (v.pr || []).map(([ime, tip, a], i) => {
    if (tip === 'sam') return { ime, sam: 1, ok: !!(x && x.k && x.k[i]) };
    if (!t) return { ime, ok: null };
    const ok = tip === 'brez' ? !potPredpona(a).test(t) : tip === 'ima' ? new RegExp(a, 'iu').test(t) : tip === 'vsaj' ? P_.stBesed(t) >= a : tip === 'povedi' ? pv.length >= a
      : tip === 'kratka' ? pv.some(y => P_.stBesed(y.t) <= a) : tip === 'dolga' ? pv.some(y => P_.stBesed(y.t) >= a) : null;
    return { ime, ok };
  });
}

/* C: stanje in pomočniki iz vodeno.js ({ s, P, vio, stopnja, spremenjeno, sprosti, beriGumb, poveziBeri, del, barva, povezava, nast }) */
function ucnaPot(C) {
  // Najmlajši (1. in 2. razred) nabirajo »besede«, police pa imajo kratka imena.
  const mali = C.P.razredi[0] <= 2, KAT_M = { prid: 'Kakšno?', gib: 'Kaj delam?', obc: 'Kako mi je?', zvok: 'Kaj slišim?', dotik: 'Kaj čutim?', vonj: 'Kaj voham?', vez: 'Po vrsti', moje: 'Moje besede' };
  const imeKat = k => mali && KAT_M[k] || KATEG[k][0], stI = n => mali ? `${n} ${n % 100 === 1 ? 'beseda' : n % 100 === 2 ? 'besedi' : [3, 4].includes(n % 100) ? 'besede' : 'besed'}` : stIzrazov(n);
  const vio = C.vio, star = vio === 3, IMENA = star ? { g: 'Zbirka', m: 'Moja zbirka izrazov', v: 'v zbirko', k: 'v zbirki', i: 'iz zbirke' } : { g: 'Gnezdo', m: 'Moje gnezdo', v: 'v gnezdo', k: 'v gnezdu', i: 'iz gnezda' };
  function uredi() { const s = C.s; s.mg = s.mg || []; s.br = s.br || {}; s.vj = s.vj || {}; s.sp = s.sp || []; s.dr = s.dr || []; s.pv = s.pv || {}; s.tst = s.tst || {}; s.ab = s.ab || { a: [], b: [] }; }
  uredi();
  const pom = (klj, html, napis) => C.stopnja() === 'polna' || C.s.odp[klj] ? html : `<button class="btn btn-sm" type="button" data-pomoc="${klj}">💡 ${napis || 'Pokaži pomoč'}</button>`;
  const beri = (k, i) => C.P[k].find(x => x.id === i);
  const zgore = () => { const x = document.getElementById('vod-telo'); if (x && x.getBoundingClientRect().top < 0) x.scrollIntoView(); };
  const odvisno = (t, n) => esc(t).replace(/\n/g, '<br>');

  /* ─── Zbirka izrazov (sračje gnezdo) ─── */
  const N = () => C.P.sraka, kjeJe = t => C.s.mg.findIndex(x => x.t.toLowerCase() === t.trim().toLowerCase());
  const stevec = () => document.querySelectorAll('.gn-n').forEach(x => { x.textContent = C.s.mg.length; });
  function vGnezdo(t, k, o) {
    t = t.replace(/\s+/g, ' ').trim().slice(0, 90); if (!t || kjeJe(t) >= 0) return !!t;
    if (C.s.mg.length >= N().naj) { sporocilce(star ? 'Zbirka je polna. Izberi izraz, ki ga boš izpustil/-a.' : 'Gnezdo je polno. Tudi sraka mora izbirati: kateri izraz boš izpustil/-a?'); return false; }
    C.s.mg.push({ t, k: KATEG[k] ? k : 'moje', ...(o && { o }) }); C.spremenjeno(); stevec(); return true;
  }
  const izGnezda = t => { const i = kjeJe(t); if (i < 0) return; C.s.mg.splice(i, 1); C.spremenjeno(); stevec(); };
  const skupineG = (f, prazno) => { const v = Object.keys(KATEG).map(k => [k, C.s.mg.filter(x => x.k === k)]).filter(x => x[1].length); return v.length ? v.map(([k, m]) => `<div class="gn-k" style="--k:${KATEG[k][2]}"><h3>${star ? '' : KATEG[k][1] + ' '}${imeKat(k)}</h3><div class="cip">${m.map(f).join('')}</div></div>`).join('') : prazno; };
  const zaOdstranit = x => `<button type="button" data-ven="${esc(x.t)}" title="Izpusti">${esc(x.t)} <i aria-label="Izpusti">✕</i></button>`;
  const gumbGnezdo = () => `<button class="vod-st gn-b" type="button" data-gnezdo title="${IMENA.m}">✨ ${IMENA.g} <b class="gn-n">${C.s.mg.length}</b></button>`;
  const svojIzraz = `<form data-svoj class="gn-svoj"><input type="text" maxlength="90" autocomplete="off" enterkeyhint="done" aria-label="Moj izraz" placeholder="${mali ? 'Dodaj svojo besedo' : 'Dodaj svoj izraz'}"><select aria-label="Vrsta izraza" ${mali ? 'hidden' : ''}><option value="moje">Moje najdbe</option>${Object.entries(KATEG).filter(x => x[0] !== 'moje').map(([k, x]) => `<option value="${k}">${x[0]}</option>`).join('')}</select><button class="btn btn-sm" type="submit">Dodaj</button></form>`;
  const poveziSvoj = (el, po) => el.addEventListener('submit', e => { const f = e.target.closest('[data-svoj]'); if (!f) return; e.preventDefault(); const i = f.querySelector('input'); if (i.value.trim() && vGnezdo(i.value, f.querySelector('select').value)) { po(); const n = el.querySelector('[data-svoj] input'); if (n) n.focus(); } });
  function odpriGnezdo(po) {
    const d = okno('<div id="gn-o"></div>'), o = d.querySelector('#gn-o');
    const ris = () => { o.innerHTML = `<h2>${star ? '' : SRAKA}${IMENA.m} <small>${C.s.mg.length} od ${N().naj}</small></h2>${skupineG(zaOdstranit, `<p class="okno-u">Še prazno. Med branjem zgledov odnesi izraze, ki so ti všeč.</p>`)}${svojIzraz}`; }; ris();
    o.addEventListener('click', e => { const b = e.target.closest('[data-ven]'); if (b) { izGnezda(b.dataset.ven); ris(); } }); poveziSvoj(o, ris);
    if (po) d.addEventListener('close', po);
  }

  /* ─── 1. Spoznaj: seznam ali doživetje ─── */
  function kUvod(t) {
    const P = C.P, U = P.uganka, S = P.seznam, u = P.uvod;
    const vrstica = (x, i, kje) => `<button type="button" class="ab-p ${C.s.ab[kje].includes(i) ? 'on' : ''}" data-ab="${kje}:${i}" ${x[2] ? 'data-dog' : ''}><span>${esc(x[0])}</span><em>${esc(x[1])}</em></button>`;
    // Tretje polje povedi: 'd' dogodek, 's' sodba, brez njega podrobnost.
    const stolpec = (kje, x) => { const od = C.s.ab[kje]; const d = od.filter(i => x.p[i][2] === 'd').length, m = od.filter(i => !x.p[i][2]).length; return `<section class="panel ab-s"><h3>${esc(x.n)} ${C.beriGumb(x.p.map(y => y[0]).join(' '))}</h3><div class="ab-b">${x.p.map((y, i) => vrstica(y, i, kje)).join('')}</div><p class="ab-n" role="status"><span class="dog">Dogodki <b>${d}</b></span><span class="pod">Podrobnosti <b>${m}</b></span></p></section>`; };
    const ris = () => {
      const ab = C.s.ab, vse = S.a.p.length + S.b.p.length, od = ab.a.length + ab.b.length, konec = od >= vse;
      t.innerHTML = `<div class="sp pt-u">
        <section class="sp-mot ${star ? '' : 'z-srako'}">${star ? '' : SRAKA}<p>${esc(u.mot)} ${C.beriGumb(u.mot)}</p></section>
        <section class="panel ug"><h2>${esc(U.v)}</h2><div class="ug-k">${U.m.map(([e, n, x]) => `<div><span aria-hidden="true">${e}</span><b>${esc(n)}</b><p>${esc(x)}</p></div>`).join('')}</div><p><b>${esc(U.q)}</b></p><div class="izb">${U.odg.map(([o], i) => `<button type="button" data-ug="${i}" aria-pressed="${C.s.ug === i}">${esc(o)}</button>`).join('')}</div>${C.s.ug != null ? `<div class="ug-o" role="status"><p>${esc(U.odg[C.s.ug][1])}</p><p><b>${esc(U.sklep)}</b></p></div>` : ''}</section>
        <section class="ab"><h2>${esc(S.v)}</h2><p>${esc(S.uvod)}</p><div class="ab-d">${stolpec('a', S.a)}${stolpec('b', S.b)}</div>
          ${konec ? `<div class="ab-k" role="status">${S.sklep.map(x => `<p>${esc(x)}</p>`).join('')}</div>` : od >= 4 ? '<p class="ab-g"><button class="btn btn-sm" type="button" data-ab-vse>Pokaži še ostale</button></p>' : ''}</section>
        ${konec ? `<section class="panel sp-zn"><h2>${esc(P.znNaslov)}</h2><div class="zn">${P.znacilnosti.map(([e, n, x]) => `<div><span aria-hidden="true">${e}</span><b>${esc(n)}</b><p>${esc(x)}</p></div>`).join('')}</div></section>` : ''}
        <section class="panel sp-pot"><h2>Tvoja pot do besedila</h2><ol>${C.koraki().slice(1).map(k => `<li><span aria-hidden="true">${C.imeKoraka(k)[1]}</span><div><b>${esc(C.imeKoraka(k)[0])}</b><small>${esc(POSTAJE[k].replace(/\/-a/, '/-a'))}</small></div></li>`).join('')}</ol><p class="meta">${esc(u.kaj)} ${esc(u.komu)}</p>${C.opis ? `<p class="sp-uc"><b>Navodilo učitelja:</b> ${esc(C.opis)}</p>` : ''}</section>
        <section class="panel sp-cilji"><h2>Tega se boš naučil/-a</h2><ul>${P.cilji.map(c => `<li>${esc(c)}</li>`).join('')}</ul></section></div>`;
      t.querySelectorAll('[data-beri]').forEach(b => { b.hidden = !glasZa('sl'); });
    };
    ris(); C.poveziBeri(t);
    t.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.ug != null) { C.s.ug = +b.dataset.ug; C.spremenjeno(); ris(); t.querySelector(`[data-ug="${C.s.ug}"]`).focus({ preventScroll: true }); }
      else if (b.dataset.ab) { const [k, i] = b.dataset.ab.split(':'); if (C.s.ab[k].includes(+i)) return; C.s.ab[k].push(+i); C.spremenjeno(); ris(); t.querySelector(`[data-ab="${k}:${i}"]`).focus({ preventScroll: true }); }
      else if (b.hasAttribute('data-ab-vse')) { C.s.ab = { a: S.a.p.map((_, i) => i), b: S.b.p.map((_, i) => i) }; C.spremenjeno(); ris(); }
    });
  }

  /* ─── 2. Zgledi: polica besedil, branje, raziskovanje, nabiranje ─── */
  let odprt = null, nacin = 'beri', kaz = null, odg = '', zad = null;
  const zapis = id => C.s.br[id] = C.s.br[id] || { o: [], n: [] };
  function kZgledi(t) {
    const Z = () => C.P.zgledi.find(z => z.id === odprt), OZ = POT_OZNAKE;
    const razdeli = z => z.odst.map(([d, x]) => ({ d, ...razcleniPot(x) }));
    function polica() {
      const br = Object.keys(C.s.br).filter(i => C.s.br[i].b).length;
      return `<div class="pol-u"><p>${esc(C.P.zglediUvod)}</p><b class="zg-st">Prebrano: ${br} od ${C.P.zgledi.length}</b></div><div class="polica-z">${C.P.zgledi.map((z, i) => { const x = C.s.br[z.id] || {}; return `<button type="button" data-zg="${z.id}" class="${x.b ? 'da' : ''}" style="--k:${BARVE_K[i % BARVE_K.length]}"><span class="pz-e" aria-hidden="true">${z.e}</span><small>${esc(z.vrsta)}</small><b>${esc(z.naslov)}</b><em>${esc(z.avtor)}</em>${x.b ? `<i>✓ prebrano${x.t != null ? ' · trik izbran' : ''}</i>` : ''}</button>`; }).join('')}</div>`;
    }
    function besedilo(z, od) {
      const x0 = zapis(z.id), zac = od.map((_, i) => od.slice(0, i).reduce((n, y) => n + y.o.length, 0));
      return od.map((x, i) => {
        if (nacin === 'nabiraj') {
          const nab = C.s.mg.filter(g => g.o && g.o[0] === `${z.id}:${i}`), ima = (a, b) => nab.some(g => g.o[1] <= a && g.o[2] >= b);
          const besede = (a, b) => { let h = '', p = a; for (const m of x.t.slice(a, b).matchAll(/\p{L}[\p{L}\p{N}’'-]*/gu)) { const q = a + m.index, r = q + m[0].length; h += esc(x.t.slice(p, q)) + `<span class="bs ${ima(q, r) ? 'v' : ''}" data-bs="${i}:${q}:${r}">${esc(m[0])}</span>`; p = r; } return h + esc(x.t.slice(p, b)); };
          let h = '', p = 0; x.s.forEach(y => { h += besede(p, y.zac) + `<span class="sij ${ima(y.zac, y.kon) ? 'v' : ''}" role="button" tabindex="0" data-bs="${i}:${y.zac}:${y.kon}:${y.k}">${esc(x.t.slice(y.zac, y.kon))}</span>`; p = y.kon; });
          return `<div class="zg-o"><p>${h + besede(p, x.t.length)}</p></div>`;
        }
        let h = '', p = 0; const raz = nacin === 'razisci';
        const ozn = (a, b) => { let g = '', q = a; x.o.forEach((o, j) => { if (o.kon <= a || o.zac >= b) return; const A = Math.max(a, o.zac), B = Math.min(b, o.kon), n = zac[i] + j; g += esc(x.t.slice(q, A)) + (raz ? `<mark tabindex="0" role="button" data-o="${n}" class="${x0.o.includes(n) ? 'da' : ''}${kaz === n ? ' zdaj' : ''}" style="--o:${OZ[o.k][1]}">${esc(x.t.slice(A, B))}</mark>` : esc(x.t.slice(A, B))); q = B; }); return g + esc(x.t.slice(q, b)); };
        P_.povedi(x.t).forEach(v => { h += esc(x.t.slice(p, v.zac)) + `<span class="pv" data-pv="${i}:${v.zac}">${ozn(v.zac, v.kon)}</span>`; p = v.kon; });
        return `<div class="zg-o"${raz && CONE[x.d] && (!i || od[i - 1].d !== x.d) ? ` data-cona="${CONE[x.d]}"` : ''}><p>${h}${esc(x.t.slice(p))}</p></div>`;
      }).join('');
    }
    function obStrani(z, od) {
      const x = zapis(z.id), vse = od.flatMap(y => y.o), m = kaz == null ? null : vse[kaz], ni = (z.isci || []).findIndex((_, i) => !x.n.includes(i));
      if (nacin === 'beri') return `<h2>Najprej samo beri</h2><p>Med branjem si predstavljaj prizor. Kje bi stal/-a, če bi bil/-a zraven?</p>${C.beriGumb(z.naslov + '. ' + od.map(y => y.t).join(' '))}<button class="btn btn-go" type="button" data-nac="razisci">🔎 Prebral/-a sem</button>`;
      if (nacin === 'seznam') return `<h2>Isti dan kot seznam</h2><p>Vse, kar piše, je res. Primerjaj ga z besedilom: kaj si si prej lahko predstavljal/-a, zdaj pa ne več?</p><button class="btn btn-go" type="button" data-nac="nabiraj">✨ Nabiraj izraze</button>`;
      if (nacin === 'nabiraj') return `<h2>${star ? '' : SRAKA}Vzemi, kar ti je všeč</h2><p>${star ? 'Dotakni se izraza ali katerekoli besede, ki bi jo želel/-a uporabiti.' : mali ? 'Tapni besedo, ki ti je všeč.' : 'Sraka pobira, kar se sveti. Dotakni se izraza, ki ti je všeč. Lahko je tudi čisto navadna beseda.'}${mali ? '' : ' Če se dotakneš še sosednje besede, se izraz podaljša.'}</p><p class="gn-st">${IMENA.k[0].toUpperCase() + IMENA.k.slice(1)}: <b>${C.s.mg.length}</b> od ${N().naj}</p>${skupineG(zaOdstranit, '')}`;
      return `<h2>Zakaj je to besedilo dobro?</h2><p>Dotakni se obarvanih mest. <b class="zg-st">${x.o.length} od ${vse.length}</b></p>
        ${m ? `<div class="zg-r" style="--o:${OZ[m.k][1]}"><b>${OZ[m.k][0]}</b><p>${esc(m.r)}</p></div>` : `<ul class="zg-l">${[...new Set(vse.map(y => y.k))].map(k => `<li><i style="background:${OZ[k][1]}"></i>${OZ[k][0]}</li>`).join('')}</ul>`}
        ${(z.isci || []).length ? `<div class="zg-n">${odg[0] === '✓' ? `<p class="zg-od" role="status">${odg}</p>` : ''}<h3>🕵️ ${star ? 'Naloga' : 'Detektivska naloga'} ${ni < 0 ? '' : `${ni + 1} od ${z.isci.length}`}</h3>${ni < 0 ? '<p>Vse naloge so rešene.</p>' : `<p>${esc(z.isci[ni][0])} <small>Klikni poved v besedilu.</small></p>`}${odg && odg[0] !== '✓' ? `<p class="zg-od" role="status">${odg}</p>` : ''}</div>` : ''}
        ${x.o.length >= Math.min(3, vse.length) ? `<div class="trik-i"><h3>Kaj si boš izposodil/-a od tega pisatelja?</h3>${z.triki.map((y, i) => `<button type="button" data-trik="${i}" aria-pressed="${x.t === i}">${esc(y)}</button>`).join('')}</div>` : ''}`;
    }
    function ris() {
      const z = Z();
      if (!z) { t.innerHTML = polica(); return; }
      const od = razdeli(z), brano = zapis(z.id).b;
      t.innerHTML = `<div class="zg-z" role="tablist"><button type="button" class="nazaj-p" data-polica>← Vsi zgledi</button>${[['beri', '📖 Preberi'], ['razisci', '🔎 Razišči'], ['nabiraj', '✨ Nabiraj'], ['seznam', '📋 Kot seznam']].map(([k, n]) => `<button type="button" role="tab" aria-selected="${nacin === k}" data-nac="${k}" ${!brano && k !== 'beri' && k !== 'razisci' ? 'disabled title="Najprej preberi besedilo"' : ''}>${n}</button>`).join('')}</div>
        <div class="zg"><article class="zg-b ${nacin === 'beri' ? '' : nacin === 'razisci' ? 'raz' : nacin}"><h2>${esc(z.naslov)}</h2>${nacin === 'seznam' ? `<div class="zg-o"><p>${esc(z.seznam)}</p></div>` : besedilo(z, od)}<p class="podpis">${esc(z.avtor)}</p></article><aside class="panel zg-s">${obStrani(z, od)}</aside></div>`;
      t.querySelectorAll('[data-beri]').forEach(b => { b.hidden = !glasZa('sl'); });
    }
    const vzemi = m => {
      const [i, a, b, k] = m.dataset.bs.split(':'), z = Z(), kje = `${z.id}:${i}`, x = razdeli(z)[+i], A = +a, B = +b, j = C.s.mg.findIndex(g => g.o && g.o[0] === kje && g.o[1] <= A && g.o[2] >= B);
      if (j >= 0) { C.s.mg.splice(j, 1); zad = null; C.spremenjeno(); stevec(); return ris(); }
      const med = zad && zad[0] === kje && C.s.mg.some(g => g.o && g.o[0] === zad[0] && g.o[1] === zad[1]) && (B <= zad[1] ? x.t.slice(B, zad[1]) : A >= zad[2] ? x.t.slice(zad[2], A) : null);
      if (med != null && med !== false && /^\s*$/.test(med)) { const c = [Math.min(A, zad[1]), Math.max(B, zad[2])], g = C.s.mg.find(y => y.o && y.o[0] === kje && y.o[1] === zad[1]); g.t = x.t.slice(...c).slice(0, 90); g.o = [kje, ...c]; if (k && g.k === 'moje') g.k = k; zad = g.o; C.spremenjeno(); return ris(); }
      const o = [kje, A, B]; if (vGnezdo(x.t.slice(A, B), k || 'moje', o)) zad = o; ris();
    };
    ris(); C.poveziBeri(t);
    t.addEventListener('click', e => {
      const b = e.target.closest('button'), pv = e.target.closest('[data-pv]'), m = e.target.closest('mark'), bs = e.target.closest('[data-bs]');
      if (bs) return vzemi(bs);
      if (b && b.dataset.zg) { odprt = b.dataset.zg; nacin = zapis(odprt).b ? 'razisci' : 'beri'; kaz = null; odg = ''; ris(); return zgore(); }
      if (b && b.hasAttribute('data-polica')) { odprt = null; ris(); return zgore(); }
      if (b && b.dataset.nac) { const x = zapis(odprt); if (b.dataset.nac !== 'beri' && !x.b) { x.b = 1; C.spremenjeno(); } nacin = b.dataset.nac; kaz = null; odg = ''; zad = null; ris(); return zgore(); }
      if (b && b.dataset.trik != null) { const x = zapis(odprt); x.t = x.t === +b.dataset.trik ? undefined : +b.dataset.trik; C.spremenjeno(); return ris(); }
      if (b && b.dataset.ven) { izGnezda(b.dataset.ven); return ris(); }
      if (nacin !== 'razisci' || !odprt) return;
      const z = Z(), x = zapis(odprt), ni = (z.isci || []).findIndex((_, i) => !x.n.includes(i)); odg = '';
      if (pv && ni >= 0) { const [a, c] = pv.dataset.pv.split(':'), v = P_.povedi(razdeli(z)[+a].t).find(y => y.zac === +c); if (z.isci[ni].slice(1).some(y => v.t.includes(y))) { x.n.push(ni); odg = `✓ Tako je: ${cit(v.t)}`; C.spremenjeno(); } else if (!m) odg = 'Ta poved govori o nečem drugem. Poglej še enkrat.'; }
      if (m) { kaz = +m.dataset.o; if (!x.o.includes(kaz)) { x.o.push(kaz); C.spremenjeno(); } }
      if (m || pv) ris();
    });
    t.addEventListener('keydown', e => { const m = e.target.closest('mark, .sij'); if (m && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); m.click(); } });
  }

  /* ─── 3. Sraka: zbirka izrazov ─── */
  let podZ = 'puscoba';
  function kSraka(t) {
    const zbirka = () => N().kat, kat = Object.keys(zbirka());
    const izb = (x, k) => oblike(x[0] || x).map(y => `<button type="button" data-vzemi="${esc(y)}" data-kat="${k}" aria-pressed="${kjeJe(y) >= 0}">${esc(y)}</button>`).join('');
    const ris = () => {
      const s = C.s, P = N();
      t.innerHTML = `<div class="sr"><section class="panel sr-l"><div class="sr-g">${star ? '' : SRAKA}<div><h2>${IMENA.m}</h2><p>${esc(P.uvod)}</p></div></div>
          <div class="sr-m" role="img" aria-label="${s.mg.length} od ${P.naj}">${Array.from({ length: P.naj }, (_, i) => `<i class="${i < s.mg.length ? 'da' : ''}"></i>`).join('')}</div><p class="gn-st"><b>${stI(s.mg.length)}</b>, prostora je za ${P.naj}. ${s.mg.length < P.najmanj ? `Naberi jih vsaj ${P.najmanj}.` : s.mg.length >= P.naj ? 'Odslej mora za nov izraz eden ven.' : '✓ Dovolj za pisanje.'}</p>
          ${skupineG(zaOdstranit, `<div class="gn-p">${star ? '' : GNEZDO}<p>${mali ? 'Gnezdo je še prazno. Tapni besedo.' : 'Še prazno. Izberi izraz na desni ali se vrni k zgledom.'}</p></div>`)}${svojIzraz}</section>
        <section class="panel sr-d"><div class="zg-z sr-z" role="tablist"><button type="button" role="tab" data-pod="puscoba" aria-selected="${podZ === 'puscoba'}">${mali ? '✨ Povej bolje' : '🔁 Zamenjaj pusto poved'}</button>${kat.map(k => `<button type="button" role="tab" data-pod="${k}" aria-selected="${podZ === k}">${star ? '' : KATEG[k][1] + ' '}${imeKat(k)}</button>`).join('')}</div>
          ${podZ === 'puscoba' ? `<p>${esc(P.puscobaUvod)}</p>${P.puscoba.map((x, i) => { const iz = x.m.findIndex(y => oblike(y[0]).some(z => kjeJe(z) >= 0)); return `<div class="pus ${iz >= 0 ? 'da' : ''}"><p class="pus-p">»${esc(x.p)}«</p><p class="pus-v">${esc(x.v)}</p><div class="cip">${x.m.map(y => izb(y, y[2])).join('')}</div>${iz >= 0 ? `<p class="pus-o" role="status">${esc(x.m[iz][1])}</p>` : ''}</div>`; }).join('')}`
            : `<div class="cip vel" style="--k:${KATEG[podZ][2]}">${zbirka()[podZ].map(x => izb(x, podZ)).join('')}</div><p class="meta">${mali ? 'Je bilo tako tudi pri tebi?' : 'Izberi samo tisto, kar bi pri svojih počitnicah res lahko uporabil/-a.'}</p>`}</section></div>`;
    };
    ris(); poveziSvoj(t, ris);
    t.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.ven) { izGnezda(b.dataset.ven); ris(); }
      else if (b.dataset.pod) { podZ = b.dataset.pod; ris(); }
      else if (b.dataset.vzemi) { const x = b.dataset.vzemi; if (kjeJe(x) >= 0) izGnezda(x); else vGnezdo(x, b.dataset.kat); const y = scrollY; ris(); scrollTo(0, y); const n = [...t.querySelectorAll('[data-vzemi]')].find(z => z.dataset.vzemi === x); if (n) n.focus({ preventScroll: true }); }
    });
  }

  /* ─── 4. Delavnica: ena tehnika naenkrat (primerjaj, odkrij trik, poskusi) ─── */
  let odprtaV = null;
  const vajaOk = v => { const x = C.s.vj[v.id]; return !!x && P_.stBesed(x.t || '') >= (vio === 1 ? 2 : 4); };
  const narejene = () => C.P.vaje.filter(vajaOk);
  function kVaje(t) {
    const v = () => beri('vaje', odprtaV), st = () => C.s.vj[odprtaV] = C.s.vj[odprtaV] || {};
    const kljukice = () => vajaPreveri(v(), st()).map((x, i) => x.sam ? `<li class="${x.ok ? 'da' : ''}"><label><input type="checkbox" data-kl="${i}" ${x.ok ? 'checked' : ''}> ${esc(x.ime)}</label></li>` : `<li class="${x.ok ? 'da' : x.ok === false ? 'ne' : ''}"><span aria-hidden="true">${x.ok ? '✓' : x.ok === false ? '→' : '·'}</span> ${esc(x.ime)}</li>`).join('');
    function seznam() {
      const n = narejene().length;
      return `<div class="pol-u"><p>${esc(C.P.vajeUvod)}</p><b class="zg-st">Preizkušeno: ${n} od ${C.P.vaje.length}</b></div><div class="vj-l">${C.P.vaje.map((x, i) => `<button type="button" data-vj="${x.id}" class="${vajaOk(x) ? 'da' : ''}" style="--k:${BARVE_K[i % BARVE_K.length]}"><span aria-hidden="true">${vajaOk(x) ? '✓' : star ? i + 1 : x.e}</span><b>${esc(x.ime)}</b><small>${esc(x.zakaj)}</small>${x.jedro ? '<i>priporočeno</i>' : ''}</button>`).join('')}</div>`;
    }
    function ena() {
      const x = v(), a = st(), iz = a.i != null, moj = C.s.mg.filter(g => !x.kat || x.kat.includes(g.k) || g.k === 'moje').slice(0, 10);
      return `<div class="zg-z"><button type="button" class="nazaj-p" data-vsi>← Vse vaje</button></div><div class="vj" style="--k:${BARVE_K[C.P.vaje.indexOf(x) % BARVE_K.length]}"><h2><span aria-hidden="true">${x.e}</span> ${esc(x.ime)}</h2>
        <section class="panel"><h3><i>1</i> Primerjaj</h3><p>${esc(x.moz.v)}</p><div class="vj-m">${x.moz.m.map(([b, o, p], i) => `<button type="button" data-moz="${i}" aria-pressed="${a.i === i}" class="${a.i === i ? p ? 'prav' : 'premisli' : ''}"><span>${cit(b)}</span>${a.i === i ? `<small>${esc(o)}</small>` : ''}</button>`).join('')}</div></section>
        ${iz ? `<section class="panel vj-t"><h3><i>2</i> Skrivnost</h3><p>${esc(x.trik)}</p><div class="pred-po"><div><small>Prej</small><p>${esc(x.pred)}</p></div><span aria-hidden="true">→</span><div><small>Potem</small><p>${esc(x.po)}</p></div></div></section>
        <section class="panel vj-n"><h3><i>3</i> Poskusi</h3><p>${esc(x.naloga)}</p>${x.sit ? `<div class="izb">${x.sit.map((y, i) => `<button type="button" data-sit="${i}" aria-pressed="${(a.s || 0) === i}">${esc(y)}</button>`).join('')}</div>` : ''}
          <textarea data-vaja rows="${vio === 1 ? 2 : 4}" maxlength="700" aria-label="Moj poskus" placeholder="${esc(x.pl || 'Piši tukaj …')}">${esc(a.t || '')}</textarea>
          ${(x.zac || []).length || moj.length ? pom('v' + x.id, `${(x.zac || []).length ? `<div class="vj-c"><small>Začni takole</small><div class="cip zac">${x.zac.flatMap(oblike).map(y => `<button type="button" data-vst="${esc(y)}">${esc(zacIme(y))}</button>`).join('')}</div></div>` : ''}${moj.length ? `<div class="vj-c"><small>${IMENA.i[0].toUpperCase() + IMENA.i.slice(1)}</small><div class="cip">${moj.map(y => `<button type="button" data-vst="${esc(y.t)}">${esc(y.t)}</button>`).join('')}</div></div>` : ''}`, 'Začetki in izrazi') : ''}
          <ul class="vj-k" role="status">${kljukice()}</ul><div class="dejanja"><button class="btn btn-go" type="button" data-koncaj>✓ Shrani in naprej</button></div></section>` : '<p class="vj-c-p">Izberi eno možnost in poglej, kaj se zgodi.</p>'}</div>`;
    }
    const ris = () => { t.innerHTML = odprtaV ? ena() : seznam(); };
    ris();
    t.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.vj) { odprtaV = b.dataset.vj; ris(); zgore(); }
      else if (b.hasAttribute('data-vsi')) { odprtaV = null; ris(); zgore(); }
      else if (b.dataset.moz != null) { st().i = +b.dataset.moz; C.spremenjeno(); ris(); t.querySelector(`[data-moz="${st().i}"]`).focus({ preventScroll: true }); }
      else if (b.dataset.sit != null) { st().s = +b.dataset.sit; C.spremenjeno(); t.querySelectorAll('[data-sit]').forEach(x => x.setAttribute('aria-pressed', x === b)); t.querySelector('[data-vaja]').focus({ preventScroll: true }); }
      else if (b.dataset.pomoc) { C.s.odp[b.dataset.pomoc] = 1; C.spremenjeno(); ris(); }
      else if (b.dataset.vst != null) vstaviV(t.querySelector('[data-vaja]'), b.dataset.vst);
      else if (b.hasAttribute('data-koncaj')) {
        if (!vajaOk(v())) { t.querySelector('[data-vaja]').focus(); return sporocilce('Najprej napiši svoj poskus. Ni treba, da je popoln.'); }
        const vse = C.P.vaje, i = vse.indexOf(v()), n = vse.slice(i + 1).concat(vse.slice(0, i)).find(x => !vajaOk(x) && (x.jedro || narejene().length < C.P.vajeN)); odprtaV = null; ris(); zgore();
        sporocilce(n ? `✓ Trik je tvoj. Naslednji: ${esc(n.ime)}.` : '✓ Trik je tvoj. Zdaj jih imaš dovolj za pisanje.');
      }
    });
    t.addEventListener('input', e => { if (e.target.hasAttribute('data-vaja')) { st().t = e.target.value; C.spremenjeno(); t.querySelector('.vj-k').innerHTML = kljukice(); } });
    t.addEventListener('change', e => { if (e.target.dataset.kl != null) { const a = st(); a.k = a.k || {}; a.k[e.target.dataset.kl] = e.target.checked ? 1 : 0; C.spremenjeno(); e.target.closest('li').classList.toggle('da', e.target.checked); } });
  }
  // Vstavi začetek ali izraz na mesto kazalca (oziroma na konec, če polje še ni bilo uporabljeno).
  function vstaviV(ta, x0) {
    if (!ta) return; const a = ta.dataset.kaz ? ta.selectionStart : ta.value.length, pr = ta.value.slice(0, a), za = ta.value.slice(ta.dataset.kaz ? ta.selectionEnd : a), x = brezPonovitve(pr, x0), y = (pr && !/\s$/.test(pr) ? ' ' : '') + x + (za && !/^[\s,.!?]/.test(za) && !/\s$/.test(x) ? ' ' : '');
    ta.value = pr + y + za; ta.dataset.kaz = 1; ta.focus({ preventScroll: true }); ta.setSelectionRange((pr + y).length, (pr + y).length); ta.dispatchEvent(new Event('input', { bubbles: true }));
  }

  /* ─── 5. Izberi: od mnogo spominov do enega trenutka ─── */
  const spomini = () => C.s.sp.filter(x => (x.t || '').trim() || C.P.izberi.slike);
  const izbran = () => C.s.sp.find(x => x.q === C.s.iz && ((x.t || '').trim() || C.P.izberi.slike));
  const vrstaD = () => (C.P.izberi.vrste || []).find(x => x.id === C.s.vr);
  const VELIKO = /(?<!\p{L})(ves|vsak dan|cel\p{L}*|teden|tedn\p{L}*|počitnice|potem smo|nato smo|in potem|vse dni|skoz\p{L}*)(?!\p{L})/iu;
  function kIzberi(t) {
    const I = C.P.izberi;
    t.innerHTML = '<div class="iz"><section class="panel" id="iz-a"></section><div id="iz-b"></div><div id="iz-c"></div><div id="iz-d"></div></div>';
    const g = i => t.querySelector('#iz-' + i);
    const a = () => {
      g('a').innerHTML = `<h2><i class="st-k">1</i> ${esc(I.naslov)} ${C.beriGumb(I.uvod)}</h2><p>${esc(I.uvod)}</p><div class="sp-m ${I.slike ? 'slike' : ''}">${I.vpr.map(([e, v, pr], q) => { const x = C.s.sp.find(y => y.q === q); return I.slike ? `<button type="button" data-spo="${q}" aria-pressed="${!!x}"><span aria-hidden="true">${e}</span><b>${esc(v)}</b></button>`
        : `<label class="${x && x.t.trim() ? 'da' : ''}"><span aria-hidden="true">${e}</span><b>${esc(v)}</b><textarea rows="2" maxlength="240" data-sp="${q}" placeholder="Npr. ${esc(pr)}">${esc(x ? x.t : '')}</textarea></label>`; }).join('')}</div>`;
      g('a').querySelectorAll('[data-beri]').forEach(b => { b.hidden = !glasZa('sl'); });
    };
    const uspeh = () => { const n = I.test.filter((_, j) => C.s.tst[j]).length; return n >= I.test.length - 1 ? '⭐ Ta spomin ima dovolj drobcev za dobro besedilo.' : n ? 'Pomisli še malo. Če se ne spomniš podrobnosti, poskusi z drugim spominom.' : ''; };
    const b = () => {
      const v = spomini(), i = izbran();
      if (v.length < (I.naj || 1) && !i) { g('b').innerHTML = `<p class="iz-n">${v.length ? `Zapiši še ${I.naj - v.length === 1 ? 'en spomin' : I.naj - v.length === 2 ? 'dva spomina' : 'nekaj spominov'}. Ko imaš več možnosti, lažje izbereš dobro.` : esc(I.namig)}</p>`; return; }
      g('b').innerHTML = `<section class="panel"><h2><i class="st-k">2</i> ${esc(I.izberiN)}</h2><p>${esc(I.izberiU)}</p><div class="iz-s">${v.map(x => `<button type="button" data-iz="${x.q}" aria-pressed="${C.s.iz === x.q}"><span aria-hidden="true">${I.vpr[x.q][0]}</span>${esc(I.slike ? I.vpr[x.q][1] : x.t.trim())}</button>`).join('')}</div>
        ${i && I.test.length ? `<div class="iz-t"><h3>Preizkusi ga</h3>${I.test.map((y, j) => `<label><input type="checkbox" data-tst="${j}" ${C.s.tst[j] ? 'checked' : ''}> ${esc(y)}</label>`).join('')}<p role="status" class="iz-o" id="iz-u">${uspeh()}</p></div>` : ''}</section>`;
    };
    const lupa = () => `<div class="lupa" aria-hidden="true"><div><span>vse počitnice</span><div><span>${esc((C.s.dan || '').trim() || 'en dan')}</span><div><b>${esc((C.s.tm || '').trim() || 'en trenutek')}</b></div></div></div></div>`;
    const veliko = () => { const x = (C.s.tm || '').trim(); return !x ? '' : VELIKO.test(x) || P_.stBesed(x) > 28 ? '🔍 To je še vedno veliko. Kaj se je zgodilo v samo nekaj minutah?' : '✓ To je dovolj majhno, da lahko opišeš do podrobnosti.'; };
    const c = () => {
      if (!izbran()) { g('c').innerHTML = ''; return; }
      g('c').innerHTML = I.slike ? `<section class="panel"><h2><i class="st-k">3</i> ${esc(I.trenutek.v)} ${C.beriGumb(I.trenutek.v)}</h2><p>${esc(I.trenutek.u)}</p><textarea data-pl="tm" rows="2" maxlength="200" placeholder="${esc(I.trenutek.pl)}" aria-label="${esc(I.trenutek.v)}">${esc(C.s.tm || '')}</textarea></section>`
        : `<section class="panel"><h2><i class="st-k">3</i> Povečaj ga</h2><p>${esc(I.povecaj)}</p><div class="iz-l"><div id="lupa">${lupa()}</div><div><label class="pl-m">${esc(I.dan.v)}<input type="text" maxlength="90" data-pl="dan" value="${esc(C.s.dan || '')}" placeholder="Npr. ${esc(I.dan.pl)}"></label><label class="pl-m">${esc(I.trenutek.v)}<textarea data-pl="tm" rows="3" maxlength="240" placeholder="Npr. ${esc(I.trenutek.pl)}">${esc(C.s.tm || '')}</textarea></label><p class="iz-o" id="iz-v" role="status">${veliko()}</p></div></div></section>`;
      g('c').querySelectorAll('[data-beri]').forEach(x => { x.hidden = !glasZa('sl'); });
    };
    const d = () => { g('d').innerHTML = izbran() && !I.slike && (C.s.tm || '').trim() ? `<section class="panel"><h2><i class="st-k">4</i> Kakšno doživetje je to?</h2><p>Od tega je odvisno, katera vprašanja te čakajo v načrtu.</p><div class="iz-v">${I.vrste.map(x => `<button type="button" data-vr="${x.id}" aria-pressed="${C.s.vr === x.id}"><span aria-hidden="true">${x.e}</span><b>${esc(x.ime)}</b></button>`).join('')}</div></section>` : ''; };
    a(); b(); c(); d(); C.poveziBeri(t);
    let tk = null;
    t.addEventListener('input', e => {
      const x = e.target;
      if (x.dataset.sp != null) { const q = +x.dataset.sp, m = C.s.sp.find(y => y.q === q); if (m) m.t = x.value; else C.s.sp.push({ q, t: x.value }); C.s.sp = C.s.sp.filter(y => y.t.trim()); if (C.s.iz === q && !x.value.trim()) C.s.iz = undefined; x.closest('label').classList.toggle('da', !!x.value.trim()); C.spremenjeno(); clearTimeout(tk); tk = setTimeout(() => { if (t.isConnected) { b(); if (!izbran()) { c(); d(); } } }, 500); }
      else if (x.dataset.pl) { const imel = !!(C.s.tm || '').trim(); C.s[x.dataset.pl] = x.value; C.spremenjeno(); const l = t.querySelector('#lupa'); if (l) { l.innerHTML = lupa(); t.querySelector('#iz-v').textContent = veliko(); } if (imel !== !!(C.s.tm || '').trim()) d(); }
    });
    t.addEventListener('change', e => { if (e.target.dataset.tst != null) { C.s.tst[e.target.dataset.tst] = e.target.checked ? 1 : 0; C.spremenjeno(); t.querySelector('#iz-u').textContent = uspeh(); } });
    t.addEventListener('click', e => {
      const x = e.target.closest('button'); if (!x) return;
      if (x.dataset.spo != null) { const q = +x.dataset.spo, j = C.s.sp.findIndex(y => y.q === q); if (j >= 0) { C.s.sp.splice(j, 1); if (C.s.iz === q) C.s.iz = undefined; } else C.s.sp.push({ q, t: '' }); C.spremenjeno(); a(); b(); c(); t.querySelector(`[data-spo="${q}"]`).focus({ preventScroll: true }); }
      else if (x.dataset.iz != null) { if (C.s.iz !== +x.dataset.iz) { C.s.iz = +x.dataset.iz; C.s.tst = {}; if (I.slike) C.s.vr = I.vpr[C.s.iz][3]; } C.spremenjeno(); b(); c(); d(); }
      else if (x.dataset.vr) { C.s.vr = x.dataset.vr; C.spremenjeno(); d(); }
    });
  }

  /* ─── 6. Načrt: drobci spomina, nato lok zgodbe ─── */
  let leca = null, delI = null;
  const vprasanja = l => { const v = vrstaD(), x = v && v.vpr && v.vpr[l.id]; return x || l.vpr; };
  const kart = id => C.s.k.find(k => k.d === id);
  const povediZa = d => C.s.pv[d.id] ?? d.n;
  const naLoku = () => new Set(C.s.k.flatMap(k => k.b));
  function kNacrt(t) {
    const faza = () => C.s.fz || 'potopi', siroko = matchMedia('(min-width: 1000px)');
    const naslovT = () => (C.s.tm || '').trim() || (izbran() && (C.P.izberi.slike ? C.P.izberi.vpr[C.s.iz][1] : izbran().t)) || '';
    const zavihka = () => `<div class="zg-z" role="tablist"><button type="button" role="tab" data-fz="potopi" aria-selected="${faza() === 'potopi'}">🔎 1. ${mali ? 'Slike in besede' : 'Zberi drobce'} <b class="dr-n">${C.s.dr.length}</b></button><button type="button" role="tab" data-fz="sestavi" aria-selected="${faza() === 'sestavi'}">🧩 2. ${mali ? 'Moja zgodba' : 'Sestavi lok'}</button></div>`;
    /* 6a. Leče: vprašanja, ki iz spomina potegnejo drobce */
    function potopi() {
      const L = C.P.lece, l = L.find(x => x.id === leca) || L[0]; leca = l.id;
      const izG = C.s.mg.filter(g => !l.kat || l.kat.includes(g.k) || g.k === 'moje').slice(0, 8), n = x => C.s.dr.filter(y => y.l === x.id).length;
      return `<div class="pt-p"><div class="kolo" style="--n:${L.length}"><div class="kolo-s"><small>Moj trenutek</small><b>${esc(naslovT())}</b></div>${L.map((x, i) => `<button type="button" data-leca="${x.id}" aria-pressed="${x.id === l.id}" class="${n(x) ? 'da' : ''}" style="--i:${i};--k:${BARVE_K[i]}"><span aria-hidden="true">${x.e}</span><b>${esc(x.ime)}</b>${n(x) ? `<i>${n(x)}</i>` : ''}</button>`).join('')}</div>
        <section class="panel leca" style="--k:${BARVE_K[L.indexOf(l)]}"><h2><span aria-hidden="true">${l.e}</span> ${esc(l.ime)} ${C.beriGumb(vprasanja(l).map(vprBesedilo).join(' '))}</h2><p>${esc(l.opis)}</p>
          ${vprasanja(l).map((v, q) => { const dr = C.s.dr.filter(x => x.l === l.id && x.q === q), m = v.m || []; return `<form class="dr-f" data-dr="${q}"><label for="dr-${q}">${esc(vprBesedilo(v))}</label>${m.length ? `<div class="cip dr-m">${m.map(([e, b]) => oblike(b).map(y => `<button type="button" data-izbd="${esc(y)}" aria-pressed="${dr.some(x => x.t === y)}"><span aria-hidden="true">${e}</span> ${esc(y)}</button>`).join('')).join('')}</div>` : ''}<div class="dr-v"><input id="dr-${q}" type="text" maxlength="160" autocomplete="off" enterkeyhint="done" placeholder="${esc(v.pl || (m.length ? 'Ali napiši svoje' : 'Na kratko, kot pade na misel'))}"><button class="btn btn-sm" type="submit">Dodaj</button></div>${dr.filter(x => !m.some(y => oblike(y[1]).includes(x.t))).length ? `<div class="cip moje">${dr.filter(x => !m.some(y => oblike(y[1]).includes(x.t))).map(x => `<button type="button" data-drv="${esc(x.t)}" title="Odstrani">${esc(x.t)} <i aria-label="Odstrani">✕</i></button>`).join('')}</div>` : ''}</form>`; }).join('')}
          ${izG.length ? `<div class="vj-c"><small>${IMENA.i[0].toUpperCase() + IMENA.i.slice(1)}${mali ? '' : ': bi kateri izraz pomagal?'}</small><div class="cip">${izG.map(x => `<button type="button" data-g="${esc(x.t)}">${esc(x.t)}</button>`).join('')}</div></div>` : ''}
          ${l.primer ? pom('l' + l.id, `<p class="leca-p"><b>${esc(l.primer[0])}</b> ${cit(l.primer[1])}</p>`, 'Pokaži primer') : ''}
          <div class="dejanja"><button class="btn btn-go" type="button" data-lnas>${L.indexOf(l) < L.length - 1 ? `Naprej: ${esc(L[L.indexOf(l) + 1].ime)}` : mali ? '🧩 Moja zgodba' : '🧩 Sestavi lok'} →</button></div></section></div>`;
    }
    /* 6b. Lok: deli zgodbe, izbrani drobci, število povedi */
    function lok() {
      const D = C.P.deli, vs = D.reduce((n, d) => n + povediZa(d), 0) || 1, W = 640, H = 150; let x = 0;
      const tc = D.map(d => { const w = povediZa(d) / vs * W, r = { d, x, w, c: x + w / 2, y: H - 26 - (d.v || 0) * 34 }; x += w; return r; });
      const pot_ = `M0 ${H - 22} ` + tc.map((p, i) => { const pr = i ? tc[i - 1] : { c: 0, y: H - 22 }, m = (pr.c + p.c) / 2; return `C${m} ${pr.y} ${m} ${p.y} ${p.c} ${p.y}`; }).join(' ') + ` C${(tc.at(-1).c + W) / 2} ${tc.at(-1).y} ${W - 6} ${H - 30} ${W} ${H - 22}`;
      return `<svg class="lok" viewBox="0 0 ${W} ${H}" role="img" aria-label="Lok zgodbe: ${D.map(d => `${d.ime} ${povediZa(d)}`).join(', ')}"><defs><clipPath id="lok-c"><path d="${pot_} L${W} ${H} L0 ${H}Z"/></clipPath></defs><g clip-path="url(#lok-c)">${tc.map(p => `<rect x="${p.x}" y="0" width="${p.w}" height="${H}" fill="${C.barva(p.d)}" opacity="${p.d.id === delI ? .55 : .24}"/>`).join('')}</g><path d="${pot_}" fill="none" stroke="#1f2340" stroke-width="3.5"/>${tc.map(p => `<g data-ld="${p.d.id}"><circle cx="${p.c}" cy="${p.y}" r="15" fill="#fff" stroke="${C.barva(p.d)}" stroke-width="3"/><text x="${p.c}" y="${p.y + 5.5}" text-anchor="middle" font-size="15">${star ? D.indexOf(p.d) + 1 : p.d.e}</text></g>`).join('')}</svg>`;
    }
    function mnenje() {
      const D = C.P.deli, tr = D.find(d => d.vrh), naj = [...D].sort((a, b) => povediZa(b) - povediZa(a))[0], o = [], kT = kart(tr.id), nad = naLoku();
      if (mali) return !C.s.dr.length ? ['Najprej izberi nekaj slik ali besed.'] : !kT.b.length ? [`»${tr.ime}« je še prazno. Dodaj besedo.`] : ['⭐ Tvoja zgodba je pripravljena. Povej jo na glas!'];
      if (!C.s.dr.length) return ['Najprej zberi nekaj drobcev. Brez njih je lok prazen.'];
      if (C.P.stejPovedi !== false && naj !== tr && povediZa(naj) >= povediZa(tr)) o.push(`Največ prostora ima »${naj.ime}«. Kje naj se bralec ustavi najdlje?`);
      if (kT.b.length < (vio === 1 ? 1 : 3)) o.push(kT.b.length ? `»${tr.ime}« ima šele ${stDrobcev(kT.b.length)}. Tja postavi najboljše.` : `»${tr.ime}« je še brez drobcev. Tja postavi najboljše.`);
      const brezI = D.find(d => d.iz && !kart(d.id).iz && !(kart(d.id).p || '').trim()); if (brezI) o.push(`Izberi še: ${brezI.vprIz[0].toLowerCase() + brezI.vprIz.slice(1)}`);
      if (!o.length) { const ost = C.s.dr.filter(x => !nad.has(x.t)).length; return [`⭐ Načrt drži skupaj.${ost ? ` Neporabljenih je ${stDrobcev(ost)}. To je dobro: pisatelj vedno nabere več, kot uporabi.` : ''}`]; }
      return o.slice(0, 2);
    }
    const zaloga = d => {
      const nad = naLoku(), pr = C.s.dr.filter(x => !nad.has(x.t)), l = x => C.P.lece.find(y => y.id === x.l), sem = pr.filter(x => (l(x) || {}).del === d.id), ost = pr.filter(x => (l(x) || {}).del !== d.id), g = C.s.mg.filter(x => !nad.has(x.t));
      const sk = (n, m) => m.length ? `<div class="vj-c"><small>${n}</small><div class="cip">${m.map(x => `<button type="button" data-daj="${esc(x.t)}">＋ ${esc(x.t)}</button>`).join('')}</div></div>` : '';
      return `<div class="pl zal" style="--k:${C.barva(d)}"><div class="pl-g"><h2>Dodaj v »${esc(d.ime)}«</h2></div><div class="pl-t">${sk(mali ? 'Sodi sem' : 'Drobci, ki sodijo sem', sem)}${sk(mali ? 'Moje besede' : sem.length ? 'Drugi drobci' : 'Drobci', ost)}${sk(IMENA.i[0].toUpperCase() + IMENA.i.slice(1), g)}${pr.length || g.length ? '' : mali ? '<p>Vse besede so že v zgodbi. ✓</p>' : `<p>Vse, kar si zbral/-a, je že na loku. ${C.s.dr.length ? '' : 'Vrni se in zberi drobce.'}</p>`}${d.primer ? pom('z' + d.id, `<p class="leca-p"><b>Iz zgleda</b> ${cit(d.primer)}</p>`, 'Pokaži primer') : ''}</div></div>`;
    };
    function delHtml(d) {
      const k = kart(d.id), on = delI === d.id, v0 = C.koraki().includes('vaje') ? C.P.vaje.find(v => v.del === d.id) : null, vj = v0 && vajaOk(v0) ? v0 : null, pv = povediZa(d), iz = (d.iz || []).find(x => x[0] === k.iz);
      return `<section class="ld ${on ? 'on' : ''} ${C.polna(k) ? 'da' : ''} ${d.vrh ? 'vrh' : ''}" data-del="${d.id}" style="--k:${C.barva(d)}"><div class="ld-g"><button type="button" data-odpri="${d.id}" aria-expanded="${on}"><span aria-hidden="true">${star ? C.P.deli.indexOf(d) + 1 : d.e}</span><span><b>${esc(d.ime)}</b><small>${esc(d.namen)}</small></span></button>${C.P.stejPovedi === false ? '' : `<span class="ld-s"><button type="button" data-pv="${d.id}:-1" aria-label="Manj povedi">−</button><b>${stPovedi(pv)}</b><button type="button" data-pv="${d.id}:1" aria-label="Več povedi">+</button></span>`}</div>
        ${k.b.length ? `<div class="cip moje">${k.b.map(x => `<button type="button" data-vzami="${d.id}" data-x="${esc(x)}" title="Vrni med drobce">${esc(x)} <i aria-label="Odstrani">✕</i></button>`).join('')}</div>` : on ? '' : `<p class="ld-v">${esc(vprBesedilo(d.vpr[0]))}</p>`}
        ${iz && !on ? `<p class="ld-iz">${esc(iz[1])}</p>` : ''}${!on && (k.p || '').trim() ? `<p class="ld-p">${cit(k.p.trim())}</p>` : ''}
        ${on ? `<div class="ld-t">${d.iz ? `<h3>${esc(d.vprIz)}</h3><div class="ld-i">${d.iz.map(([i, n, p]) => `<button type="button" data-izv="${i}" aria-pressed="${k.iz === i}"><b>${esc(n)}</b><small>${cit(p)}</small></button>`).join('')}</div>` : ''}
          ${mali ? '' : `<label class="pl-m">${esc(d.povedN || 'Poved, ki jo že slišiš v glavi')} <small>(po želji)</small><textarea data-ldp rows="2" maxlength="600" placeholder="${esc(iz && iz[3] ? iz[3].trim() + ' …' : 'Lahko jo pozneje preneseš v besedilo.')}">${esc(k.p || '')}</textarea></label>`}${v0 && !vj ? `<button class="btn btn-sm" type="button" data-vadi="${v0.id}">🛠️ Trik za ta del: ${esc(v0.ime)}</button>` : ''}${vj && !(vj.sit && C.s.vj[vj.id].s) && !(k.p || '').includes((C.s.vj[vj.id].t || '').trim()) ? `<button class="btn btn-sm" type="button" data-izvaje="${vj.id}">🛠️ Uporabi poskus iz delavnice</button>` : ''}</div>` : ''}</section>`;
    }
    const povejHtml = () => `<div class="panel povej"><h2>🗣️ ${esc(C.P.povej.n)}</h2><p>${esc(C.P.povej.t)}</p><form class="dr-v" data-sos><input type="text" maxlength="160" autocomplete="off" enterkeyhint="done" aria-label="${esc(C.P.povej.pl)}" placeholder="${esc(C.P.povej.pl)}"><button class="btn btn-sm" type="submit">${mali ? 'Dodaj' : 'Dodaj med drobce'}</button></form></div>`;
    function sestavi() {
      if (!delI) delI = (C.P.deli.find(d => !C.polna(kart(d.id))) || C.P.deli[0]).id;
      return `<div class="gr pt-s"><div class="gr-d"><div class="panel lok-o">${lok()}<div class="lok-m" role="status">${mnenje().map(x => `<p>${esc(x)}</p>`).join('')}</div></div>${mali ? povejHtml() : ''}${C.P.deli.map(delHtml).join('')}${mali ? '' : povejHtml()}</div><aside class="gr-p" id="zal" aria-label="Zaloga drobcev"></aside></div>`;
    }
    const postavi = () => { const z = t.querySelector('#zal'), d = C.P.deli.find(x => x.id === delI); if (!z || !d) return; z.innerHTML = zaloga(d); const kam = siroko.matches ? t.querySelector('.pt-s') : t.querySelector(`[data-del="${delI}"]`); if (z.parentElement !== kam) kam.append(z); };
    const ris = () => { const y = scrollY; t.innerHTML = zavihka() + (naslovT() ? faza() === 'potopi' ? potopi() : sestavi() : `<div class="panel empty">Najprej izberi spomin, o katerem boš pisal/-a.<br><a class="btn btn-go" href="${C.povezava('izberi')}" style="margin-top:12px">🔍 Izberi spomin</a></div>`); postavi(); t.querySelectorAll('[data-beri]').forEach(b => { b.hidden = !glasZa('sl'); }); scrollTo(0, y); };
    ris(); C.poveziBeri(t); siroko.addEventListener('change', ris); C.sprosti.push(() => siroko.removeEventListener('change', ris));
    const dodajDr = (l, q, x) => { const v = x.replace(/\s+/g, ' ').trim(); if (!v || C.s.dr.some(y => y.t === v)) return false; if (C.s.dr.length >= 60) { sporocilce('Drobcev je že zelo veliko. Zdaj izbiraj.'); return false; } C.s.dr.push({ l, q, t: v });
      // Najmlajšim se slika ali beseda sama postavi v pravi del zgodbe.
      if (mali) { const x_ = C.P.lece.find(y => y.id === l), d = C.P.deli.find(y => x_ ? y.id === x_.del : y.vrh); if (d) kart(d.id).b.push(v); }
      C.spremenjeno(); return true; };
    const izDr = x => { C.s.dr = C.s.dr.filter(y => y.t !== x); C.s.k.forEach(k => { k.b = k.b.filter(y => y !== x); }); C.spremenjeno(); };
    let zadnjePolje = null;
    t.addEventListener('focusin', e => { if (e.target.matches('.dr-f input')) { zadnjePolje = e.target.id; setTimeout(() => { e.target.dataset.kaz = 1; }); } });
    t.addEventListener('submit', e => {
      e.preventDefault(); const f = e.target, i = f.querySelector('input');
      if (f.dataset.dr != null) { const id = i.id; if (dodajDr(leca, +f.dataset.dr, i.value)) ris(); const n = t.querySelector('#' + id); if (n) { n.value = ''; n.focus({ preventScroll: true }); } }
      else if (f.hasAttribute('data-sos') && dodajDr('sosolec', 0, i.value)) { sporocilce(mali ? '✓ Dodano v tvojo zgodbo.' : '✓ Drobec je med tvojimi. Postavi ga na lok.'); ris(); }
    });
    // Napisan, a ne dodan drobec se ne sme izgubiti.
    t.addEventListener('focusout', e => { const x = e.target; if (x.matches && x.matches('.dr-f input') && x.value.trim() && !(e.relatedTarget && x.closest('form').contains(e.relatedTarget)) && !(e.relatedTarget && e.relatedTarget.dataset && e.relatedTarget.dataset.g)) { if (dodajDr(leca, +x.closest('form').dataset.dr, x.value)) { x.value = ''; const kam = e.relatedTarget && e.relatedTarget.id; setTimeout(() => { if (!t.isConnected) return; ris(); const n = kam && t.querySelector('#' + CSS.escape(kam)); if (n) n.focus({ preventScroll: true }); }, 180); } } });
    t.addEventListener('mousedown', e => { if (e.target.closest('[data-g]')) e.preventDefault(); });
    t.addEventListener('input', e => { if (e.target.hasAttribute('data-ldp')) { kart(delI).p = e.target.value; C.spremenjeno(); } });
    t.addEventListener('click', e => {
      const g = e.target.closest('[data-ld]'); if (g) { delI = g.dataset.ld; ris(); return t.querySelector(`[data-del="${delI}"]`).scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      const b = e.target.closest('button'); if (!b) { const s_ = e.target.closest('.ld:not(.on)'); if (s_) { delI = s_.dataset.del; ris(); } return; }
      if (b.dataset.fz) { C.s.fz = b.dataset.fz; C.spremenjeno(); ris(); zgore(); }
      else if (b.dataset.leca) { leca = b.dataset.leca; ris(); if (!siroko.matches) t.querySelector('.leca').scrollIntoView({ block: 'start', behavior: 'smooth' }); }
      else if (b.hasAttribute('data-lnas')) { const L = C.P.lece, i = L.findIndex(x => x.id === leca); if (L[i + 1]) leca = L[i + 1].id; else C.s.fz = 'sestavi'; C.spremenjeno(); ris(); zgore(); }
      else if (b.dataset.izbd) { const x = b.dataset.izbd, q = +b.closest('form').dataset.dr; if (C.s.dr.some(y => y.t === x)) izDr(x); else dodajDr(leca, q, x); ris(); }
      else if (b.dataset.drv) { izDr(b.dataset.drv); ris(); }
      else if (b.dataset.g) vstaviV(t.querySelector('#' + (zadnjePolje || 'dr-0')) || t.querySelector('.dr-f input'), b.dataset.g);
      else if (b.dataset.pomoc) { C.s.odp[b.dataset.pomoc] = 1; C.spremenjeno(); ris(); }
      else if (b.dataset.pv) { const [i, n] = b.dataset.pv.split(':'), d = C.P.deli.find(x => x.id === i); C.s.pv[i] = Math.max(1, Math.min(20, povediZa(d) + +n)); C.spremenjeno(); ris(); const x = t.querySelector(`[data-pv="${b.dataset.pv}"]`); if (x) x.focus({ preventScroll: true }); }
      else if (b.dataset.odpri) { delI = b.dataset.odpri; ris(); }
      else if (b.dataset.daj) { kart(delI).b.push(b.dataset.daj); C.spremenjeno(); ris(); }
      else if (b.dataset.vzami) { const k = kart(b.dataset.vzami); k.b = k.b.filter(x => x !== b.dataset.x); C.spremenjeno(); ris(); }
      else if (b.dataset.izv) { const k = kart(delI); k.iz = k.iz === b.dataset.izv ? undefined : b.dataset.izv; C.spremenjeno(); ris(); }
      else if (b.dataset.vadi) { odprtaV = b.dataset.vadi; location.hash = C.povezava('vaje'); }
      else if (b.dataset.izvaje) { const k = kart(delI), x = C.s.vj[b.dataset.izvaje].t.trim(); k.p = (k.p || '').trim() ? k.p.trim() + ' ' + x : x; C.spremenjeno(); ris(); }
    });
  }

  /* ─── Tik pred pisanjem: kaj vse že imaš (pokaže se enkrat) ─── */
  function slavje(naprej) {
    const s = C.s, P = C.P, br = P.zgledi.filter(z => (s.br[z.id] || {}).b), vj = narejene(), dr = s.k.reduce((n, k) => n + k.b.length, 0);
    if (s.sv || !(s.mg.length || br.length || vj.length || dr)) return false;
    s.korak = 'pisi'; C.spremenjeno(); $main.classList.remove('siroko');
    const trik = P.zgledi.map(z => [z, (s.br[z.id] || {}).t]).filter(x => x[1] != null).map(([z, i]) => z.triki[i]);
    const vr = (e, n, x) => `<li><span aria-hidden="true">${e}</span><div><b>${n}</b>${x}</div></li>`;
    $main.innerHTML = `<div class="vodeno v${vio}"><section class="slavje"><h1>${star ? 'Pripravljeno je' : 'Pripravljen/-a si!'}</h1><p class="sl-u">${esc(P.slavje.uvod)}</p><ul>
      ${(s.tm || '').trim() ? vr('🔍', 'Tvoj trenutek', `<p>${cit(s.tm.trim())}</p>`) : ''}
      ${br.length ? vr('📖', `Od drugih pisateljev`, `<p>${trik.length ? trik.map(esc).join(' ') : `Prebral/-a si ${br.map(z => `»${esc(z.naslov)}«`).join(' in ')}.`}</p>`) : ''}
      ${s.mg.length ? vr('✨', `${stI(s.mg.length)} ${IMENA.k}`, `<div class="cip">${s.mg.slice(0, 8).map(x => `<em>${esc(x.t)}</em>`).join('')}${s.mg.length > 8 ? `<em>+${s.mg.length - 8}</em>` : ''}</div>`) : ''}
      ${vj.length ? vr('🛠️', star ? 'Preizkušene tehnike' : 'Preizkušeni triki', `<p>${vj.map(v => esc(v.ime)).join(', ')}</p>`) : ''}
      ${dr ? vr('🗺️', 'Načrt', `<p>${mali ? 'Zgodba je urejena po vrsti.' : `${stDrobcev(dr)} na loku zgodbe`}</p>`) : ''}</ul><p class="sl-k">${esc(P.slavje.sklep)}</p><button class="btn btn-go" type="button" id="sl-ok">✏️ Zdaj pišem</button></section></div>`;
    document.getElementById('sl-ok').addEventListener('click', () => { s.sv = 1; C.spremenjeno(); naprej(); });
    konfeti(); scrollTo(0, 0); return true;
  }

  /* ─── Ob pisanju: del načrta, izrazi, triki ─── */
  const ups = (x, t) => jeUporabljena(x, t);
  function delOb(k, besedilo) {
    const d = C.del(k.d), iz = (d.iz || []).find(x => x[0] === k.iz), polna = C.stopnja() === 'polna';
    return `<p class="np-n">${esc(d.namen)}${C.P.stejPovedi === false ? '' : ` <b>Približno ${stPovedi(povediZa(d))}.</b>`}</p>
      ${iz ? `<p class="np-m"><b>${esc(iz[1])}</b> Npr. ${cit(iz[2])}</p>` : ''}
      ${(k.p || '').trim() ? `<button type="button" class="np-p" data-pv-vst="${k.i}" title="Dodaj v besedilo">${esc(k.p.trim())}</button>` : iz && iz[3] ? `<div class="cip zac">${oblike(iz[3]).map(x => `<button type="button" data-vstavi="${esc(x)}">${esc(zacIme(x))}</button>`).join('')}</div>` : polna && (mali || !k.b.length) ? `<div class="cip zac">${(d.zac || []).slice(0, 3).flatMap(oblike).map(x => `<button type="button" data-vstavi="${esc(x)}">${esc(zacIme(x))}</button>`).join('')}</div>` : ''}
      ${k.b.length ? `<p class="np-b">${k.b.map(x => mali ? `<button type="button" class="${ups(x, besedilo) ? 'up' : ''}" data-vstavi="${esc(x)}">${esc(x)}</button>` : `<em class="${ups(x, besedilo) ? 'up' : ''}">${esc(x)}</em>`).join('')}</p>` : ''}${d.trik ? `<p class="np-t2">💡 ${esc(d.trik)}</p>` : ''}`;
  }
  const uvodOb = () => (C.s.tm || '').trim() ? `<p class="np-tm"><small>Moj trenutek</small>${esc(C.s.tm.trim())}</p>` : '';
  function gnezdoOb(besedilo) {
    const g = C.s.mg, up = g.filter(x => ups(x.t, besedilo)).length, z = (C.P.povezave || []).flatMap(oblike);
    return `<p class="pom-uvod">${g.length ? `${mali ? 'Tapni besedo in dodala se bo v besedilo.' : 'Dotakni se izraza in dodal se bo v besedilo.'} ${up ? `Uporabljenih: <b>${up}</b>.` : ''}${mali ? '' : ' Uporabi samo tiste, ki res povedo, kar misliš.'}` : `${IMENA.m[0] + IMENA.m.slice(1)} je še prazno. <a href="${C.povezava('sraka')}">${mali ? 'Naberi besede' : 'Naberi izraze'}</a>`}</p>
      ${skupineG(x => `<button type="button" class="${ups(x.t, besedilo) ? 'up' : ''}" data-vstavi="${esc(x.t)}">${esc(x.t)}</button>`, '')}
      ${(C.nast.besede || []).length ? `<div class="gn-k"><h3>Besede našega razreda</h3><div class="cip">${C.nast.besede.flatMap(oblike).map(x => `<button type="button" data-vstavi="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>` : ''}
      ${z.length ? `<details class="bb" ${C.stopnja() === 'polna' ? 'open' : ''}><summary>Povežem misli</summary><div class="cip vez">${z.map(x => `<button type="button" data-vstavi="${esc(x)}">${esc(x.trim())}</button>`).join('')}</div></details>` : ''}
      ${Object.entries(N().kat).map(([k, m]) => `<details class="bb" data-bb="${k}"><summary>${star ? '' : KATEG[k][1] + ' '}${imeKat(k)}</summary><div class="cip">${m.flatMap(x => oblike(x)).filter(x => kjeJe(x) < 0).map(x => `<button type="button" data-vstavi="${esc(x)}">${esc(x)}</button>`).join('')}</div></details>`).join('')}
      ${C.P.naslovi ? `<details class="bb"><summary>Zamisli za naslov</summary><ul>${C.P.naslovi.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>` : ''}`;
  }
  function trikiOb() {
    const s = C.s, sp = C.P.zgledi.filter(z => (s.br[z.id] || {}).t != null);
    return `${sp.length ? `<div class="gn-k"><h3>Izposojeno od drugih</h3><ul class="tr-s">${sp.map(z => `<li>${esc(z.triki[s.br[z.id].t])} <small>${esc(z.naslov)}</small></li>`).join('')}</ul></div>` : ''}
      ${C.P.vaje.map((v, i) => { const da = vajaOk(v), x = s.vj[v.id] || {}; return `<details class="bb ${da ? 'da' : ''}" data-bb="v-${v.id}"><summary>${star ? '' : v.e + ' '}${esc(v.ime)}${da ? ' ✓' : ''}</summary><p>${esc(v.trik)}</p><p class="np-m">${esc(v.po)}</p>${da ? `<p><small>Moj poskus</small></p><button type="button" class="np-p" data-vstavi="${esc(x.t.trim())}">${esc(x.t.trim())}</button>` : `<p><a href="${C.povezava('vaje')}">Preizkusi v delavnici</a></p>`}</details>`; }).join('')}`;
  }

  /* ─── Po oddaji: zlata poved za razredno razstavo ─── */
  function zlata(el, besedilo) {
    const pv = P_.povedi(besedilo).filter(x => P_.stBesed(x.t) >= 3); if (pv.length < 2) return;
    const ris = () => { el.innerHTML = `<div class="zlata"><h3>🏅 Izberi svojo zlato poved</h3><p>${esc(C.P.slavje.zlata)}</p><div>${pv.map(x => `<button type="button" data-zl="${esc(x.t)}" aria-pressed="${C.s.zl === x.t}">${esc(x.t)}</button>`).join('')}</div>${C.s.zl ? '<p role="status">✓ Shranjena je. Izbiro lahko spremeniš.</p>' : ''}</div>`; }; ris();
    el.addEventListener('click', e => { const b = e.target.closest('[data-zl]'); if (!b) return; C.s.zl = C.s.zl === b.dataset.zl ? undefined : b.dataset.zl.slice(0, 500); C.spremenjeno(); C.shrani(); const y = el.querySelector('.zlata > div').scrollTop; ris(); el.querySelector('.zlata > div').scrollTop = y; });
  }

  function namig(k) {
    const s = C.s, sam = C.stopnja() === 'samostojna';
    if (k === 'zgledi') { const n = Object.values(s.br).filter(x => x.b).length; return n < 1 ? 'Preberi vsaj en zgled.' : n < 2 && !sam ? 'Preberi še enega. Izberi takega, ki je čisto drugačen.' : ''; }
    if (sam && (k === 'sraka' || k === 'vaje')) return '';
    if (k === 'sraka') return s.mg.length < N().najmanj ? `${IMENA.k[0].toUpperCase() + IMENA.k.slice(1)} imaš ${stI(s.mg.length)}. Naberi jih vsaj ${N().najmanj}.` : '';
    if (k === 'vaje') { const n = narejene().length; return n < C.P.vajeN ? `Preizkusi še ${C.P.vajeN - n === 1 ? 'en trik' : C.P.vajeN - n === 2 ? 'dva trika' : 'nekaj trikov'}. Pri pisanju ti bo lažje.` : ''; }
    if (k === 'izberi') return !izbran() ? 'Najprej izberi en spomin.' : !(s.tm || '').trim() ? 'Zapiši še svoj trenutek.' : !C.P.izberi.slike && !s.vr ? 'Izberi še, kakšno doživetje je to.' : '';
    if (k === 'nacrt') return s.dr.length < (C.P.drobcev || 5) ? (mali ? 'Izberi še kakšno sliko ali besedo.' : 'Zberi še nekaj drobcev. Iz njih bo nastalo besedilo.') : !s.k.some(x => x.b.length) ? 'Drobce postavi še na lok zgodbe.' : '';
    return '';
  }
  // Ob gumbu za naprej v načrtu: najprej drobci, nato lok, šele potem pisanje.
  function prestrezi(k) { if (k === 'nacrt' && (C.s.fz || 'potopi') === 'potopi' && C.s.dr.length >= (C.P.drobcev || 5) && (mali || !C.s.k.some(x => x.b.length))) { C.s.fz = 'sestavi'; C.spremenjeno(); return true; } return false; }

  return { koraki: { spoznaj: kUvod, zgledi: kZgledi, sraka: kSraka, vaje: kVaje, izberi: kIzberi, nacrt: kNacrt }, uredi, namig, prestrezi, gumbGnezdo, odpriGnezdo, slavje, delOb, uvodOb, gnezdoOb, trikiOb, zlata, IMENA, mali, triki: C.koraki().includes('vaje') };
}

/* ─── Učitelj: kaj je učenec pripravil (ob pregledu besedila) ─── */
function potUcitelju(P, v) {
  const mg = v.mg || [], dr = v.dr || [], nad = new Set((v.k || []).flatMap(k => k.b || [])), vj = P.vaje.filter(x => v.vj && v.vj[x.id] && (v.vj[x.id].t || '').trim()), vr = ((P.izberi.vrste || []).find(x => x.id === v.vr) || {}).ime;
  const ne = dr.filter(x => !nad.has(x.t));
  return `${(v.tm || '').trim() ? `<p><b>Trenutek:</b> ${cit(v.tm.trim())}${vr ? ` <small>(${esc(vr.toLowerCase())})</small>` : ''}</p>` : ''}${v.zl ? `<p><b>🏅 Zlata poved:</b> ${cit(v.zl)}</p>` : ''}${mg.length ? `<p><b>✨ Zbrani izrazi:</b> ${mg.map(x => esc(x.t)).join(' · ')}</p>` : ''}${ne.length ? `<p><b>Neuporabljeni drobci:</b> ${ne.map(x => esc(x.t)).join(' · ')}</p>` : ''}${vj.length ? `<details><summary>🛠️ Poskusi iz delavnice (${vj.length})</summary>${vj.map(x => `<p><b>${esc(x.ime)}:</b> ${esc(v.vj[x.id].t.trim())}</p>`).join('')}</details>` : ''}`;
}
/* Učitelj v knjižnici: zgledi, delavnica in načrtovanje v celoti. */
function potKnjiznica(P) {
  const zg = z => `<details class="bb kn-zgl"><summary>${z.e} <b>${esc(z.naslov)}</b> <small>${esc(z.vrsta)}</small></summary><div class="zg-b kn-zg">${z.odst.map(([, x]) => { const { t: g, o } = razcleniPot(x); let h = '', i = 0; for (const m of o) { h += esc(g.slice(i, m.zac)) + `<mark class="da" style="--o:${POT_OZNAKE[m.k][1]}" title="${esc(m.r)}">${esc(g.slice(m.zac, m.kon))}</mark>`; i = m.kon; } return `<p class="zg-o">${h + esc(g.slice(i))}</p>`; }).join('')}<p class="meta">${esc(z.avtor)}</p></div><p><b>Isti dan kot seznam:</b> ${esc(z.seznam)}</p></details>`;
  return `<h2 class="kn-h">📖 Zgledi z razlago</h2>${P.zgledi.map(zg).join('')}
    <div class="panel"><h2>🛠️ Delavnica: ena tehnika naenkrat</h2><p class="meta">Vsaka vaja ima tri dele: primerjaj, odkrij trik, poskusi. Vzemite jih kot uvod v uro na tabli ali naj učenci delajo sami.</p>${P.vaje.map(v => `<details class="bb"><summary>${v.e} ${esc(v.ime)}${v.jedro ? ' <small>(priporočeno)</small>' : ''}</summary><p>${esc(v.trik)}</p><p><b>Prej:</b> ${esc(v.pred)}<br><b>Potem:</b> ${esc(v.po)}</p><p><b>Naloga:</b> ${esc(v.naloga)}</p></details>`).join('')}</div>
    <div class="panel"><h2>✨ Zbirka izrazov</h2>${Object.entries(P.sraka.kat).map(([k, b]) => `<details class="bb"><summary>${KATEG[k][1]} ${KATEG[k][0]}</summary><p>${esc(b.join(', '))}</p></details>`).join('')}</div>
    <div class="panel"><h2>🗺️ Načrtovanje</h2><p class="meta">Učenec izbere spomin, ga poveča v en trenutek in z vprašanji zbere drobce. Nato jih razporedi na lok zgodbe.</p>${(P.izberi.vrste || []).map(v => `<details class="bb"><summary>${v.e} ${esc(v.ime)}</summary>${P.lece.map(l => `<p><b>${esc(l.ime)}:</b> ${((v.vpr || {})[l.id] || l.vpr).map(x => esc(vprBesedilo(x))).join(' ')}</p>`).join('')}</details>`).join('')}</div>`;
}
/* Razstava zlatih povedi: velik prikaz za tablo, brez imen. */
async function razstava(p) {
  const id = p.besedila.filter(b => b.oddaj || b.oddano).map(b => b.id); if (!id.length) return sporocilce('Ko učenci oddajo besedila, izberejo zlato poved. Takrat jih boste videli tukaj.');
  const r = await rpc('sola_pis_u_besedila', { p_seja: S(), p_ids: id }); if (!Array.isArray(r)) return sporocilce(NI_POVEZAVE);
  const v = r.map(x => x.vodeno && x.vodeno.zl).filter(Boolean).sort((a, b) => (a.length * 7) % 11 - (b.length * 7) % 11); let i = 0;
  if (!v.length) return sporocilce('Zlate povedi še ni izbral noben učenec.');
  const d = okno('<div class="razst"><p id="rz-t"></p><div class="row"><button class="btn" type="button" data-rz="-1">←</button><span id="rz-n"></span><button class="btn" type="button" data-rz="1">→</button></div></div>', 'razstava');
  const ris = () => { d.querySelector('#rz-t').textContent = v[i]; d.querySelector('#rz-n').textContent = `${i + 1} od ${v.length}`; }, pre = n => { i = (i + n + v.length) % v.length; ris(); }; ris();
  d.addEventListener('click', e => { const b = e.target.closest('[data-rz]'); if (b) pre(+b.dataset.rz); }); d.addEventListener('keydown', e => { if (e.key === 'ArrowRight') pre(1); if (e.key === 'ArrowLeft') pre(-1); });
}
