/* Moja besedila: učiteljev del učnih projektov (knjižnica, vklop za razred, nastavitve pomoči, napredek učenca).
   Funkcije iz glavne skripte (rpc, esc, okno, $main …) kliče šele med delovanjem. */
'use strict';
const razrediIme = r => r.length > 1 && r[r.length - 1] - r[0] === r.length - 1 ? `${r[0]}.–${r[r.length - 1]}. razred` : r.map(x => x + '.').join(', ') + ' razred';
/* Skupine besedilnih vrst za izbiro v knjižnici (točna vrsta piše na kartici). */
const KN_SKUPINE = { 'Opis in predstavitev': ['opis'], 'Zgodba in doživetje': ['zgodba', 'dozivljaj'], 'Pismo, vabilo, sporočilo': ['pismo'], 'Navodila in postopki': ['navodilo'], 'Obnova, ocena, interpretacija': ['obnova', 'ocena'], 'Poročilo in intervju': ['porocilo'], 'Mnenje, razprava, govor': ['mnenje', 'splosno'] };
const knjFilter = { r: 0, z: '', q: '' };

/* ─── Seznam ─── */
async function knjiznica() {
  const jaz = pot, vsi = await ucniKazalo(); if (jaz !== pot) return;
  if (!vsi) return napaka('Knjižnice ni bilo mogoče naložiti. <a href="#/">Nazaj</a>');
  $main.classList.add('siroko');
  $main.innerHTML = `<div class="crumb"><a href="#/">← Vsi projekti</a></div>
    <section class="hero nizek"><div><h1>📚 Knjižnica učnih projektov</h1><p>Pripravljeni projekti od motivacije do vrednotenja. Izberite razred, poglejte vsebino in jo vključite za svoje učence.</p></div></section>
    <div class="kn-f"><div class="filtri" role="group" aria-label="Razred"><button type="button" data-r="0">Vsi razredi</button>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(r => `<button type="button" data-r="${r}">${r}. r</button>`).join('')}</div>
      <div class="row"><select id="kn-z" aria-label="Besedilna vrsta"><option value="">Vse besedilne vrste</option>${Object.keys(KN_SKUPINE).map(z => `<option ${knjFilter.z === z ? 'selected' : ''}>${esc(z)}</option>`).join('')}</select>
      <input type="search" id="kn-q" placeholder="Išči, npr. pismo" aria-label="Išči po knjižnici" value="${esc(knjFilter.q)}"></div></div>
    <p class="meta" id="kn-st" role="status"></p><div class="cards" id="kn"></div>`;
  const brez = t => (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const risi = () => {
    $main.querySelectorAll('[data-r]').forEach(b => { const on = +b.dataset.r === knjFilter.r; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    const q = brez(knjFilter.q).split(/\s+/).filter(Boolean).map(x => x.length > 5 ? x.slice(0, -2) : x.length > 4 ? x.slice(0, -1) : x); // »slike« najde tudi »slikah«
    const s = vsi.filter(p => (!knjFilter.r || p.razredi.includes(knjFilter.r)) && (!knjFilter.z || KN_SKUPINE[knjFilter.z].includes(p.vrsta)) && q.every(x => brez([p.ime, p.zvrst, p.kratko, ...p.cilji].join(' ')).includes(x)));
    // Projekt z različico za vsak razred je brez izbranega razreda ena sama kartica z gumbi za razrede.
    const sk = {}; if (!knjFilter.r) s.forEach(p => { if (p.skupina) (sk[p.skupina] = sk[p.skupina] || []).push(p); });
    const skupine = Object.values(sk).filter(x => x.length > 1), posam = s.filter(p => !skupine.some(x => x.includes(p)));
    const st = skupine.length + posam.length; document.getElementById('kn-st').textContent = st ? `${st} ${st % 100 === 1 ? 'projekt' : st % 100 === 2 ? 'projekta' : [3, 4].includes(st % 100) ? 'projekti' : 'projektov'}` : '';
    document.getElementById('kn').innerHTML = s.length ? skupine.map(x => `<article class="card kn-k kn-sk"><div class="card-vrh"><span class="vrsta" aria-hidden="true">${x[0].emoji}</span><div><h3>${esc(x[0].ime)}</h3><div class="meta">${razrediIme(x.map(p => p.razredi[0]))} · učna pot od zgledov do zlate povedi</div></div></div>
      <p class="opis">Vsak razred ima svojo različico: svoje zglede, izraze, vaje in merila. Izberite razred.</p>
      <div class="row dno">${x.map(p => `<a class="btn" href="#/knjiznica/${p.id}" aria-label="${esc(p.ime)}, ${p.razredi[0]}. razred">${p.razredi[0]}. r</a>`).join('')}</div></article>`).join('') + posam.map(p => `<article class="card kn-k"><div class="card-vrh"><span class="vrsta" aria-hidden="true">${p.emoji}</span><div><h3><a href="#/knjiznica/${p.id}">${esc(p.ime)}</a></h3><div class="meta">${razrediIme(p.razredi)} · ${esc(p.zvrst.toLowerCase())}</div></div></div>
      <p class="opis">${esc(p.kratko)}</p><div class="meta">⏱ ${esc(p.ure)}${p.cilj ? ` · približno ${besed(p.cilj)}` : ''}</div>
      <div class="row dno"><a class="btn" href="#/knjiznica/${p.id}">Poglej</a><button class="btn btn-go" type="button" data-vkl="${p.id}">Vključi za razred</button></div></article>`).join('')
      : '<div class="panel empty">Za ta izbor ni projekta. Poskusite z drugim razredom ali vrsto.</div>';
  };
  $main.querySelector('.filtri').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) { knjFilter.r = +b.dataset.r; risi(); } });
  document.getElementById('kn-z').addEventListener('change', e => { knjFilter.z = e.target.value; risi(); });
  document.getElementById('kn-q').addEventListener('input', e => { knjFilter.q = e.target.value; risi(); });
  document.getElementById('kn').addEventListener('click', async e => { const b = e.target.closest('[data-vkl]'); if (!b) return; const P = await ucniNalozi(b.dataset.vkl); if (P) vkljuciProjekt(P); else sporocilce('Projekta ni bilo mogoče naložiti.'); });
  risi();
}

/* ─── Zgled z oznakami za učitelja ─── */
function zgledUcitelju(P) {
  return `<div class="zg-b kn-zg"><h2>${esc(P.zgled.naslov)}</h2>${P.zgled.odst.map(([, t]) => { const { t: g, o } = razcleni(t); let h = '', i = 0;
    for (const x of o) { h += esc(g.slice(i, x.zac)) + `<mark class="da" style="--o:${OZNAKE[x.k][1]}" title="${esc(x.r)}">${esc(g.slice(x.zac, x.kon))}</mark>`; i = x.kon; } return `<p class="zg-o${P.graditelj === 'intervju' && /\?$/.test(g.trim()) ? ' vp' : ''}">${h + esc(g.slice(i))}</p>`; }).join('')}${P.zgled.avtor ? `<p class="meta">${esc(P.zgled.avtor)}</p>` : ''}</div>`;
}

/* ─── Predstavitev projekta ─── */
async function knjiznicaProjekt(id) {
  const jaz = pot, P0 = await ucniNalozi(id); if (jaz !== pot) return;
  if (!P0) return napaka('Tega projekta ni v knjižnici. <a href="#/knjiznica">Nazaj v knjižnico</a>');
  const kz = P0.skupina ? await ucniKazalo() || [] : []; if (jaz !== pot) return;
  const P = ucniPrilagodi(P0), pt = !!GRADITELJI[P.graditelj].pot, imeK_ = k => (P.imenaKorakov || {})[k] || KORAKI_V[k], u = P.ucitelj, ul = (a, c) => `<ul${c ? ` class="${c}"` : ''}>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  $main.classList.add('siroko');
  $main.innerHTML = `<div class="crumb"><a href="#/knjiznica">← Knjižnica</a></div>
    <section class="glava-pr"><div class="glava-pr-l"><h1><span aria-hidden="true">${P.emoji}</span> ${esc(P.ime)}</h1><div class="meta">${razrediIme(P.razredi)} · ${esc(P.zvrst.toLowerCase())} · ⏱ ${esc(P.ure)}${P.cilj ? ` · približno ${besed(P.cilj)}` : ''}</div><p class="navodilo">${esc(P.kratko)}</p></div>
      <div class="row"><a class="btn" href="#/knjiznica/${id}/ucenec">👀 Preizkusi kot učenec</a><button class="btn btn-go" type="button" id="vkl">Vključi za razred</button></div></section>
    ${P.skupina ? `<nav class="filtri kn-raz" aria-label="Različice po razredih"><span class="meta">Različica za razred:</span>${kz.filter(x => x.skupina === P.skupina).map(x => `<a href="#/knjiznica/${x.id}" class="${x.id === id ? 'on' : ''}" ${x.id === id ? 'aria-current="page"' : ''}>${x.razredi[0]}. r</a>`).join('')}</nav>` : ''}
    <div class="kn-p"><div>
      <div class="panel"><h2>🎯 Cilji za učenca</h2>${ul(P.cilji)}<p class="meta">${esc(P.un)}</p></div>
      <div class="panel"><h2>🗓️ Potek</h2><p>${esc(u.uvod)}</p>${ul(u.potek)}<p><b>Graditelj:</b> ${esc(GRADITELJI[P.graditelj].ime)}. Koraki učenca: ${korakiZa(P, 'polna').map(k => imeK_(k)[0]).join(' → ')}.</p></div>
      ${u.napredek ? `<div class="panel"><h2>📈 Kako projekt raste od 1. do 9. razreda</h2><ul class="kn-rast">${u.napredek.map(([r, x]) => `<li class="${r === String(P.razredi[0]) ? 'on' : ''}"><b>${r}.</b> ${esc(x)}</li>`).join('')}</ul></div>` : ''}
      ${u.obcutljivo ? `<div class="panel kn-oz"><h2>🤝 Bodite pozorni</h2><p>${esc(u.obcutljivo)}</p></div>` : ''}
      <div class="panel"><h2>🚀 Za učence, ki zmorejo več</h2><p>${esc(u.nadgradnja)}</p></div>
      <div class="panel"><h2>✅ Merila in nasveti</h2><dl class="kn-m">${P.merila.map(([m, n]) => `<dt>${esc(m)}</dt><dd>${esc(n)}</dd>`).join('')}</dl></div>
      <div class="panel"><h2>⭐⭐🪄 Dve zvezdici in želja</h2><p>Sošolec med branjem pazi na to:</p>${ul(P.sosed.glej)}</div>
    </div><div>
      ${pt ? potKnjiznica(P) : `<h2 class="kn-h">📖 Zgled z razlago</h2>${zgledUcitelju(P)}`}
      <div class="panel"><h2>💬 ${pt ? 'Deli besedila in začetki' : 'Besedna banka in začetki povedi'}</h2>${P.deli.filter(d => d.besede && d.besede.length || (d.zac || []).length).map(d => `<details class="bb"><summary>${d.e} ${esc(d.ime)}</summary>${(d.besede || []).map(([n, b]) => `<p><b>${esc(n)}</b> ${esc(b.join(', '))}</p>`).join('')}${(d.zac || []).length ? `<p><b>Začetki:</b> ${d.zac.map(x => esc(x.trim()) + ' …').join(' · ')}</p>` : ''}</details>`).join('')}</div>
    </div></div>`;
  document.getElementById('vkl').addEventListener('click', () => vkljuciProjekt(P0));
}

/* ─── Učitelj gleda kot učenec: nič se ne shrani ─── */
let predogledV = null;
async function knjiznicaUcenec(id, korak) {
  const jaz = pot, P = await ucniNalozi(id); if (jaz !== pot) return;
  if (!P) return napaka('Tega projekta ni v knjižnici. <a href="#/knjiznica">Nazaj v knjižnico</a>');
  if (!predogledV || predogledV.id !== id) predogledV = { id, v: narediVodeno(id, { id: 'predogled-' + id, projekt: { ime: P.ime, ucni_nast: { stopnja: 'polna', menjava: true } } }, P, { predogled: true }) };
  const k = korak && KORAKI_V[korak] ? korak : 'spoznaj', v = predogledV.v;
  if (k === 'pisi') {
    $main.classList.add('siroko');
    const nap = v.nacrtHtml('');
    $main.innerHTML = `<div class="vodeno v${v.vio}"><header class="vod-g"><div class="vod-n"><h1><span aria-hidden="true">${P.emoji}</span> ${esc(P.ime)}</h1></div>${v.sled('pisi')}</header>
      <p class="vod-zdaj"><b>Zdaj:</b> Po svojem načrtu napiši besedilo. ${esc(P.navodilo)}</p><div class="gr"><div class="panel"><h2>Tukaj učenec piše v urejevalniku</h2><p>Desno ima ves čas svoj načrt, besede in samopregled. Ko odda, označi, kaj mu je uspelo, in dobi nasvet za vsako merilo.</p></div><div class="panel">${nap}</div></div></div>`;
    $main.querySelectorAll('.gr button').forEach(b => { b.disabled = true; });
  } else v.narisi(k);
  $main.insertAdjacentHTML('afterbegin', `<div class="note info row kn-pred"><span>👀 <b>Predogled za učitelja.</b> Tako projekt vidi učenec. Nič se ne shrani.</span><span class="row"><a class="btn btn-sm" href="#/knjiznica/${id}">Končaj predogled</a></span></div>`);
}

/* ─── Izbira stopnje pomoči (skupno za vklop in nastavitve) ─── */
function stopnjaPolja(n, P) {
  n = n || {};
  return `${P && P.trditev ? `<div class="field"><label for="kn-trd">Trditev ali vprašanje <small>(o tem učenci pišejo; lahko ga zamenjate)</small></label><input type="text" id="kn-trd" maxlength="300" value="${esc(n.trditev || P.trditev)}"></div>` : ''}<fieldset class="field kn-s"><legend>Koliko pomoči naj imajo učenci?</legend>${Object.entries(STOPNJE_P).map(([k, x]) => `<label><input type="radio" name="kn-stopnja" value="${k}" ${(n.stopnja || 'polna') === k ? 'checked' : ''}><span>${x.e}</span><b>${x.ime} <small>(${x.u})</small></b><small>${x.uc}</small></label>`).join('')}</fieldset>
    <label class="kljuk"><input type="checkbox" id="kn-men" ${n.menjava === false ? '' : 'checked'}> Učenec sme sam izbrati več ali manj pomoči</label>
    <div class="field"><label for="kn-bes">Besede našega razreda <small>(neobvezno; vsaka v svojo vrstico, učenci jih vidijo med pisanjem)</small></label><textarea id="kn-bes" maxlength="3000" style="min-height:70px">${esc((n.besede || []).join('\n'))}</textarea></div>`;
}
const beriStopnjo = k => ({ stopnja: (k.querySelector('[name="kn-stopnja"]:checked') || {}).value || 'polna', menjava: k.querySelector('#kn-men').checked, ...(k.querySelector('#kn-trd') && k.querySelector('#kn-trd').value.trim() ? { trditev: k.querySelector('#kn-trd').value.trim() } : {}),
  besede: [...new Set(k.querySelector('#kn-bes').value.split('\n').map(x => x.trim().slice(0, 80)).filter(Boolean))].slice(0, 60) });

/* ─── Vklop za razred ─── */
function vkljuciProjekt(P) {
  const raz = knjFilter.r && P.razredi.includes(knjFilter.r) ? knjFilter.r : P.razredi[0], privzeto = P.privzeto ? { stopnja: P.privzeto } : null;
  const d = okno(`<h2>${P.emoji} ${esc(P.ime)}: vključi za razred</h2><p class="meta">Učencem se pokaže takoj, ko potrdite. Vse lahko pozneje spremenite.</p>
    <div class="obr-2"><div class="field"><label for="kn-ime">Ime projekta</label><input type="text" id="kn-ime" maxlength="120" value="${esc(P.ime)}"></div>
      <div class="field"><label for="kn-raz">Razred <small>(npr. 4 ali 4A)</small></label><input type="text" id="kn-raz" maxlength="10" value="${raz}"></div>
      <div class="field"><label for="kn-cilj">Cilj <small>(število besed)</small></label><input type="number" id="kn-cilj" min="1" max="2000" value="${P.cilj || ''}" placeholder="brez"></div></div>
    <div class="field"><label for="kn-nav">Navodilo za učence</label><textarea id="kn-nav" maxlength="2000" style="min-height:70px">${esc(ucniPrilagodi(P).navodilo)}</textarea></div>
    ${stopnjaPolja(privzeto, P)}<div class="msg" id="kn-msg" role="alert"></div>
    <div class="row" style="justify-content:flex-end"><button class="btn" type="button" data-zapri-okno>Prekliči</button><button class="btn btn-go" type="button" id="kn-ok">Vključi za učence</button></div>`, 'siroko');
  const g = x => d.querySelector('#' + x); let id = null;
  g('kn-ok').addEventListener('click', async e => {
    const b = e.currentTarget, msg = g('kn-msg'), ime = g('kn-ime').value.trim(), cilj = parseInt(g('kn-cilj').value, 10), raz_ = g('kn-raz').value.replace(/[\s.]/g, '');
    msg.textContent = '';
    if (!ime) { msg.textContent = 'Vpišite ime projekta.'; return g('kn-ime').focus(); }
    if (!raz_) { msg.textContent = 'Vpišite razred, npr. 4 ali 4A.'; return g('kn-raz').focus(); }
    if (g('kn-cilj').value && !(cilj >= 1 && cilj <= 2000)) { msg.textContent = 'Cilj naj bo število od 1 do 2000.'; return g('kn-cilj').focus(); }
    b.disabled = true;
    const x = await rpc('sola_pis_u_projekt_shrani', { p_seja: S(), p_id: id, p_ime: ime, p_opis: g('kn-nav').value.trim(), p_razred: raz_ });
    if (typeof x !== 'string') { b.disabled = false; msg.textContent = x === NEDOSEGLJIVO ? NI_POVEZAVE : 'Projekta ni bilo mogoče ustvariti.'; return; }
    id = x; // ob ponovnem poskusu ne nastane še en projekt
    const [n, v] = [await rpc('sola_pis_u_nastavi', { p_seja: S(), p_id: id, p_vrsta: P.vrsta, p_cilj: cilj || null, p_merila: P.merila.map(m => m[0]), p_predloga: null, p_pomoc: true }),
      await rpc('sola_pis_u_ucni', { p_seja: S(), p_id: id, p_ucni: P.id, p_nast: beriStopnjo(d) })];
    b.disabled = false;
    if (n !== true || v !== true) { msg.textContent = 'Projekt še ni v celoti nastavljen. Preverite povezavo in poskusite znova.'; return; }
    d.close(); sporocilce(`✓ ${esc(ime)} je vključen za ${esc(razredIme(raz_.toUpperCase()))}.`); location.hash = `#/u/${id}`;
  });
}

/* ─── Na strani projekta: koraki razreda, stopnje pomoči ─── */
function ucniPregled(p, P) {
  const v = p.besedila.filter(b => b.korak && !['oddano', 'popravlja', 'koncano'].includes(b.faza)), s = {}; v.forEach(b => { s[b.korak] = (s[b.korak] || 0) + 1; });
  return `<div class="kn-u"><span>📚 Projekt iz knjižnice: <a href="#/knjiznica/${p.ucni}">${esc(P ? P.ime : p.ucni)}</a></span>${P && GRADITELJI[P.graditelj].pot ? '<button class="btn btn-sm" type="button" id="razst">🏅 Razstava zlatih povedi</button>' : ''}${v.length ? `<span class="kn-kje"><b>Pred oddajo so tukaj:</b> ${Object.entries(KORAKI_V).filter(([k]) => s[k]).map(([k, x]) => `<i>${x[1]} ${x[0]} <b>${s[k]}</b></i>`).join('')}</span>` : ''}</div>`;
}
function ucniNastavitveHtml(p, P) {
  const n = p.ucni_nast || {}, st = n.stopnje || {}, vsi = [...p.besedila.map(b => ({ ...b.ucenec, izbral: b.stopnja })), ...(p.niso_zaceli || [])].sort((a, b) => (a.razred || '').localeCompare(b.razred || '') || a.ime.localeCompare(b.ime, 'sl'));
  return `<details class="panel zlozi" id="ucni-okvir"><summary>🧭 Pomoč pri pisanju: ${STOPNJE_P[n.stopnja || 'polna'].ime.toLowerCase()}${Object.keys(st).length ? ` · posebej za ${Object.keys(st).length === 1 ? 'enega učenca' : Object.keys(st).length === 2 ? 'dva učenca' : Object.keys(st).length + (Object.keys(st).length < 5 ? ' učence' : ' učencev')}` : ''}</summary><div style="margin-top:12px">${stopnjaPolja(n, P)}
    ${vsi.length ? `<details class="kn-po"><summary>Drugače za posameznega učenca</summary><p class="meta">Drugi učenci tega ne vidijo.</p><div class="kn-uc">${vsi.map(u => `<label>${esc(u.emoji || '')} ${esc(u.ime)}<select data-st="${u.id}"><option value="">kot razred</option>${Object.entries(STOPNJE_P).map(([k, x]) => `<option value="${k}" ${st[u.id] === k ? 'selected' : ''}>${x.ime}</option>`).join('')}</select></label>`).join('')}</div></details>` : ''}
    <div class="msg" id="ucni-msg" role="alert"></div><button class="btn btn-go" type="button" id="ucni-ok">Shrani pomoč</button></div></details>`;
}
function poveziUcniNastavitve(p, osvezi) {
  const el = document.getElementById('ucni-okvir'); if (!el) return;
  el.querySelector('#ucni-ok').addEventListener('click', async e => {
    const b = e.currentTarget, stopnje = Object.fromEntries([...el.querySelectorAll('[data-st]')].filter(x => x.value).map(x => [x.dataset.st, x.value])); b.disabled = true;
    const r = await rpc('sola_pis_u_ucni', { p_seja: S(), p_id: p.id, p_ucni: p.ucni, p_nast: { ...beriStopnjo(el), stopnje } }); b.disabled = false;
    if (r !== true) { el.querySelector('#ucni-msg').textContent = NI_POVEZAVE; return; }
    sporocilce('✓ Pomoč je nastavljena.'); osvezi();
  });
}
/* Merila razreda: pri katerem merilu potrebujejo največ pomoči (učiteljeva ocena, sicer samoocena). */
function merilaRazreda(p) {
  const v = (p.merila || []).map(m => { let da = 0, ne = 0; for (const b of p.besedila) { const u = b.merila_u || {}, s = (b.samoocena || {}).merila || {}, x = m in u ? !!u[m] : m in s ? s[m] : null; if (x === true) da++; else if (x === false) ne++; } return { m, da, ne }; }).filter(x => x.da + x.ne);
  if (!v.length || Math.max(...v.map(x => x.da + x.ne)) < 3) return '';
  return `<h2>🎯 Merila v razredu</h2><p class="meta" style="margin:-4px 0 10px">Vaše vrednotenje; kjer ga še ni, velja samoocena učenca. Zgoraj je tisto, pri čemer učenci potrebujejo največ pomoči.</p>
    <ul class="vpogled">${v.sort((a, b) => b.ne / (b.da + b.ne) - a.ne / (a.da + a.ne)).map(x => `<li><b>${esc(x.m)}</b><span class="stolp"><i class="kn-da" style="width:${Math.round(100 * x.da / (x.da + x.ne))}%"></i></span><span>${x.da} od ${x.da + x.ne} uspelo</span></li>`).join('')}</ul>`;
}

/* ─── Učenčev načrt ob pregledu besedila ─── */
function vodenoUcitelju(P, v) {
  if (!P || !v || !Array.isArray(v.k)) return '';
  const Pi = ucniPrilagodi(P, v.izb), k = v.k.filter(x => (x.b || []).length || (x.m || '').trim() || (x.p || '').trim()); if (!k.length && !(v.mg || v.dr || []).length) return '';
  const red = ['uvod', 'jedro', 'zakljucek', undefined, null];
  const pt = GRADITELJI[P.graditelj].pot;
  return `<details class="nacrt-u" ${pt ? 'open' : ''}><summary>🗺️ Učenčev načrt${v.stopnja && STOPNJE_P[v.stopnja] ? ` <small>(izbral/-a: ${STOPNJE_P[v.stopnja].ime.toLowerCase()})</small>` : ''}</summary>${pt ? potUcitelju(P, v) : ''}${Pi.izbran ? `<p class="meta">Izbral/-a: ${esc(Pi.izbran.im)}</p>` : ''}<dl>${[...k].sort((a, b) => red.indexOf(a.z) - red.indexOf(b.z)).map(x => { const d = Pi.deli.find(y => y.id === x.d) || {};
    return `<dt>${esc(d.ime || '')}${x.z ? ` <small>${CONE[x.z].toLowerCase()}</small>` : ''}</dt><dd>${(x.b || []).length ? `<em>${esc(x.b.join(', '))}</em>` : ''}${(x.m || '').trim() ? `<div>${esc(x.m)}</div>` : ''}${(x.p || '').trim() ? `<div>${cit(x.p.trim())}</div>` : ''}</dd>`; }).join('')}</dl></details>`;
}

/* ─── Napredek enega učenca ─── */
async function uciteljUcenec(sid) {
  const jaz = pot, r = await rpc('sola_pis_u_ucenec', { p_seja: S(), p_student: sid }); if (jaz !== pot) return;
  if (r === NEDOSEGLJIVO) return napaka(NI_POVEZAVE);
  if (!r || !r.besedila) return napaka('Za tega učenca še ni besedil. <a href="#/">Nazaj</a>');
  const b = r.besedila, pr = {}; let st = 0;
  for (const x of b) if (x.popravki && x.popravki.pred && x.popravki.po) { st++; for (const [k, n] of podrocjaMed(x.popravki.pred, x.popravki.po)) { pr[k] = pr[k] || { n: 0, u: 0 }; pr[k].n += n; pr[k].u++; } }
  const moc = {}; b.forEach(x => Object.entries(x.merila_u || {}).forEach(([m, v]) => { moc[m] = moc[m] || { da: 0, ne: 0, zadnje: null }; moc[m][v ? 'da' : 'ne']++; moc[m].zadnje = !!v; }));
  const vsa = Object.entries(moc), naj = Math.max(1, ...b.map(x => x.besed || 0));
  $main.innerHTML = `<div class="crumb"><a href="#/">← Vsi projekti</a></div>
    <section class="glava-pr"><div class="glava-pr-l"><h1>${esc(r.ucenec.emoji || '')} ${esc(r.ucenec.ime)}</h1><div class="meta">${r.ucenec.razred ? esc(razredIme(r.ucenec.razred)) + ' · ' : ''}${besedil(b.length)} v vaših projektih · končanih ${b.filter(x => x.faza === 'koncano').length}</div></div></section>
    <div class="panel"><h2>📈 Besedila po vrsti</h2><ul class="kn-n">${b.map(x => `<li><a href="#/u/${x.projekt_id}/${x.id}">${esc(x.projekt)}</a><span class="stolp"><i style="width:${Math.max(3, Math.round(100 * x.besed / naj))}%"></i></span><span>${besed(x.besed)}${x.prva && x.prva.besed !== x.besed ? ` <small>(prva oddaja ${x.prva.besed})</small>` : ''}</span><span class="tag ${FAZE[x.faza][1]}">${FAZE[x.faza][0]}</span></li>`).join('')}</ul></div>
    ${vsa.length ? `<div class="odziv-m"><div class="panel"><h2>💪 Že obvlada</h2>${vsa.some(x => x[1].zadnje) ? `<ul>${vsa.filter(x => x[1].zadnje).map(([m, v]) => `<li>${esc(m)}${v.da > 1 ? ` <small>(${v.da}×)</small>` : ''}</li>`).join('')}</ul>` : '<p class="meta">Tu bodo merila, ki jih označite kot dosežena.</p>'}</div>
      <div class="panel"><h2>→ Naslednji koraki</h2>${vsa.some(x => !x[1].zadnje) ? `<ul>${vsa.filter(x => !x[1].zadnje).map(([m, v]) => `<li>${esc(m)}${v.ne > 1 ? ` <small>(${v.ne}×)</small>` : ''}</li>`).join('')}</ul>` : '<p class="meta">Pri zadnjih besedilih je dosegel/-la vsa merila.</p>'}</div></div>` : '<div class="note info">Ko pri besedilu označite merila, se tukaj pokaže, kaj učenec že obvlada in kaj je naslednji korak.</div>'}
    ${st ? `<div class="panel"><h2>✏️ Kaj najpogosteje popravljate</h2><ul class="vpogled">${Object.entries(pr).sort((x, y) => y[1].n - x[1].n).slice(0, 5).map(([k, x]) => `<li><b>${P_.PODROCJA[k][0]}</b><span class="stolp"><i style="width:${Math.max(4, Math.round(100 * x.u / st))}%"></i></span><span>${x.n}× v ${x.u === 1 ? '1 besedilu' : `${x.u} besedilih`}</span></li>`).join('')}</ul></div>` : ''}`;
}
