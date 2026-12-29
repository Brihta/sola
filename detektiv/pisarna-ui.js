/* Brihtina pisarna: prikaz in igranje posebnih primerov. Pravila so v pisarna.js, primeri v pisarna-primeri.js. Zaženi z PisarnaUI(api) iz igra.js. */
window.PisarnaUI = api => {
  const $ = s => document.querySelector(s), V = Pisarna.VRSTE, { ime, sp } = Pisarna, { slika } = api, tla = document.body.classList;
  const glava = (k, r = '') => slika(GLAVE[k], r), plen = k => slika(PLEN[k]), stvar = t => `<svg class="gl" viewBox="0 0 100 100" aria-hidden="true">${STVARI[t](100)}</svg>`;
  const VSE = PREDALI.flatMap(q => q.primeri), predal = g => PREDALI.find(q => q.id === g.vrsta), OSUMLJENI = ['izjave', 'opis', 'alibi'];
  let g, r, T;            // primer, njegova rešitev in stanje te igre (T ni shranjen: primer je kratek)
  const resenih = q => q.primeri.filter(p => api.jeResen(p.id)).length, reci = t => { $('#uPove').textContent = t; };
  const srcno = () => ({ x: [], izb: null, pom: 0, napak: 0, konec: false, v: g.vrsta === 'vrsta' ? g.kdo.map(() => null) : [], b: g.vrsta === 'sifra' ? [...g.beseda].map(() => '') : [], m: 0, polje: null, vid: 0, t: {}, k: g.vrsta === 'sef' ? Array(g.mest).fill(g.od) : g.vrsta === 'tehtnica' ? g.skatle.map(() => 1) : [] });
  /* Kdo ima kaj: T.t[žival|stolpec] = 1 (✗) ali 2 (✓). Ob ✓ so druga polja v isti vrstici in stolpcu prekrižana sama od sebe. */
  const skup = () => [['stvari', g.stvari], ...(g.kraji ? [['kraji', g.kraji]] : [])], samX = (k, x, vs) => vs.some(y => y !== x && T.t[k + '|' + y] === 2) || g.kdo.some(q => q !== k && T.t[q + '|' + x] === 2);
  const imaK = (k, vs) => vs.find(x => T.t[k + '|' + x] === 2) || null, skK = x => skup().find(([, vs]) => vs.includes(x))[1];

  /* Začetna stran: predali. */
  function doma() {
    const n = VSE.filter(p => api.jeResen(p.id)).length, pec = PREDALI.filter(q => resenih(q) === 4).length;
    $('#pisStevilo').textContent = `${n} od ${VSE.length}`;
    $('#pisPove').textContent = pec === PREDALI.length ? 'Vsi predali so opečateni. Pisarna je tvoja!' : n ? `Opečatenih predalov: ${pec} od ${PREDALI.length}. Predal dobi pečat, ko so rešeni vsi štirje primeri.` : 'V vsakem predalu je druga vrsta uganke. Začni pri lahki, potem gre vedno težje.';
    $('#predali').innerHTML = PREDALI.map(q => { const c = resenih(q); return `<article class="${c === 4 ? 'resen' : ''}">${plen(q.plen)}<div><h3>${q.ime}</h3><small>${q.kaj}</small></div>${c === 4 ? '<span class="pecat">Rešeno</span>' : ''}<div class="uganke stiri">${q.primeri.map(p => { const s = api.jeResen(p.id); return `<button type="button" data-u="${p.id}" class="${s ? 'resen' : ''}" aria-label="${q.ime}, ${p.raven.toLowerCase()} uganka: ${p.ime}${s ? ', rešena' : ''}${api.zvezda(p.id) ? ', z zvezdico' : ''}">${plen(p.plen)}<span>${s ? 'Rešeno' : p.raven}</span>${api.zvezda(p.id) ? api.ZVEZDA : ''}</button>`; }).join('')}</div></article>`; }).join('');
  }
  $('#predali').addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (b) odpri(b.dataset.u); });

  function odpri(id) {
    const p = VSE.find(x => x.id === id); if (!p) return false;
    g = p; r = Pisarna.resitve(g)[0]; T = srcno(); const q = predal(g);
    tla.remove('doma', 'gradi', 'tozi'); tla.add('urad'); try { history.replaceState(null, '', '#' + id); } catch {}
    $('#urIme').textContent = g.ime; $('#urKaj').textContent = `${q.ime} · ${g.raven.toLowerCase()} (${g.st} od 4)`; $('#urPlen').innerHTML = plen(g.plen);
    $('#uZgodba').textContent = g.zgodba; $('#uPravilo').innerHTML = `<b>Pravilo</b> ${V[g.vrsta].pravilo(g)}`;
    $('#uNavodilo').innerHTML = q.navodilo.map(x => `<li>${x}</li>`).join(''); $('#uKako').open = !resenih(q);
    reci(api.jeResen(id) ? 'Ta primer je že rešen. Lahko ga rešiš še enkrat.' : 'Zvezdico dobiš, če primer rešiš v prvem poskusu in brez pomoči.');
    risi(); scrollTo(0, 0); return true;
  }

  /* Žival z dodatki (za opis storilca). */
  const OCI = { lisica: [35, 65, 52], medved: [33, 67, 47], zajec: [37, 63, 58], zaba: [29, 71, 29], jez: [37, 63, 56], raca: [34, 66, 43], pujs: [32, 68, 46] }, TEME = { lisica: 28, medved: 21, zajec: 38, zaba: 34, jez: 20, raca: 17, pujs: 24 };
  function oblecen(k, o) {
    const [a, b, y] = OCI[k], t = TEME[k], B = x => Pisarna.BARVE[x][1]; let s = GLAVE[k];
    if (o.sal) s += `<path d="M20 88q30 16 60 0l3 12q-33 17-66 0Z" fill="${B(o.sal)}" ${o_}/><path d="M60 100l16-3 5 23-15 3Z" fill="${B(o.sal)}" ${o_}/>`;
    if (o.klobuk) s += `<path d="M31 ${t}c0-24 8-31 19-31s19 7 19 31Z" fill="${B(o.klobuk)}" ${o_}/><path d="M22 ${t}q28-9 56 0 3 9-4 9-24-7-48 0-7 0-4-9Z" fill="${B(o.klobuk)}" ${o_}/>`;
    if (o.ocala) s += `<g fill="#fff" fill-opacity=".45" stroke="#1f2340" stroke-width="4.5"><circle cx="${a}" cy="${y}" r="12.5"/><circle cx="${b}" cy="${y}" r="12.5"/><path d="M${a + 12.5} ${y}Q50 ${y - 5} ${b - 12.5} ${y}" fill="none"/></g>`;
    return `<svg class="gl ob" viewBox="-4 -14 108 140" aria-hidden="true">${s}</svg>`;
  }
  const o_ = 'stroke="#3a2a2e" stroke-width="4" stroke-linejoin="round"';

  const RISI = {
    /* Skupno za izjave, opis in alibi: kartice osumljencev, tap prekriža. */
    osumljeni(vsebina) { return `<div class="osum ${g.vrsta}">${V[g.vrsta].kdo(g).map(k => `<button type="button" data-k="${k}" aria-pressed="${T.x.includes(k)}" class="${T.x.includes(k) ? 'ne' : ''}${T.konec && k === r ? ' kriv' : ''}" aria-label="${ime(k)}${T.x.includes(k) ? ', prekrižano' : ''}">${vsebina(k)}</button>`).join('')}</div>`; },
    izjave: () => RISI.osumljeni(k => `${glava(k)}<span class="obl"><b>${ime(k)}</b>»${V.izjave.zapis(g.izjave[k], k)}«</span>`),
    opis: () => `<ol class="podatki">${g.price.map((c, i) => `<li><button type="button" data-od="${i}" aria-pressed="${!!T.v[i]}"><b>${i + 1}. priča</b> ${V.opis.besedilo(c)}</button></li>`).join('')}</ol>` + RISI.osumljeni(k => `${oblecen(k, g.osumljeni[k])}<b>${ime(k)}</b><small>${V.opis.opisi(g.osumljeni[k])}</small>`),
    alibi: () => RISI.osumljeni(k => `${glava(k)}<span class="obl"><b>${ime(k)}</b>${g.urniki[k].map(a => `<span>${V.alibi.zapis(a)}</span>`).join('')}${T.konec || T.vidni?.includes(k) ? RISI.trak(k) : ''}</span>`),
    trak(k) { const a0 = Math.min(g.od, ...g.urniki[k].map(a => a.od)) , L = g.do - g.od, x = t => Math.max(0, Math.min(100, (t - g.od) / L * 100)), p = V.alibi.prosto(g, k);
      return `<span class="trak" role="img" aria-label="Prost od ${Pisarna.cas(p.od)} do ${Pisarna.cas(p.do)}"><i class="pr" style="left:${x(p.od)}%;width:${x(p.do) - x(p.od)}%"></i>${g.urniki[k].map(a => `<i style="left:${x(a.od - (a.pot || 0))}%;width:${x(a.od + a.tr + (a.pot || 0)) - x(a.od - (a.pot || 0))}%"></i>`).join('')}</span><small class="ure"><span>${Pisarna.cas(g.od)}</span><span>najdaljši prosti čas: ${V.alibi.minut(p.do - p.od).replace('minuto', 'minuta')}</span><span>${Pisarna.cas(g.do)}</span></small>`; },
    vrsta: () => `<ol class="podatki">${g.pogoji.map((c, i) => `<li><button type="button" data-od="${i}" aria-pressed="${!!T.od?.[i]}">${V.vrsta.besedilo(c, g)}</button></li>`).join('')}</ol><div class="mesta" style="--n:${g.kdo.length}">${T.v.map((k, i) => `<button type="button" data-m="${i}" class="${i === g.mesto - 1 ? 'iskano' : ''}" aria-label="${i + 1}. mesto${k ? ': ' + ime(k) : ', prazno'}"><small>${i + 1}.</small>${k ? glava(k) : ''}</button>`).join('')}</div><div class="zaloga">${g.kdo.map(k => `<button type="button" data-z="${k}" aria-pressed="${T.izb === k}" class="${T.v.includes(k) ? 'je' : ''}">${glava(k)}<b>${ime(k)}</b></button>`).join('')}</div>`,
    sifra() {
      const zn = V.sifra.zapisi(g), A = Pisarna.ABECEDA;
      const tab = g.nacin === 'mreza' ? `<table class="mrezaC"><tr><td></td>${[1, 2, 3, 4, 5].map(x => `<th>${x}</th>`).join('')}</tr>${[0, 1, 2, 3, 4].map(v => `<tr><th>${v + 1}</th>${A.slice(v * 5, v * 5 + 5).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>` : `<div class="trakC">${A.map((c, i) => `<span><b>${c}</b>${g.nacin === 'stevilke' ? `<small>${i + 1}</small>` : ''}</span>`).join('')}</div>`;
      return `<div class="znaki">${zn.map((z, i) => `<button type="button" data-c="${i}" class="${T.m === i && !T.konec ? 'zdaj' : ''}${T.slab?.includes(i) ? ' slab' : ''}" aria-label="${i + 1}. znak ${z}${T.b[i] ? ', črka ' + T.b[i] : ''}"><b>${z}</b>${g.nacin === 'rastoci' ? `<small>${i + 1} nazaj</small>` : ''}<span>${T.b[i] || ''}</span></button>`).join('')}</div>${tab}<div class="crke" aria-label="Tipkovnica">${A.map(c => `<button type="button" data-a="${c}">${c}</button>`).join('')}<button type="button" data-a="" class="brisi">Pobriši</button></div>`;
    },
    sledi() {
      const pot = V.sledi.pot(g), n = g.n, N = n * 100, vid = T.konec ? pot.length - 1 : T.vid, P = pot.slice(0, vid + 1).map(([a, b]) => [b * 100 + 50, a * 100 + 50]);
      const st = Object.entries(g.predmeti).map(([t, [a, b]]) => `<g transform="translate(${b * 100} ${a * 100})">${STVARI[t](100)}</g>`).join('');
      const [zr, zc] = g.zacetek; let mr = ''; for (let i = 1; i < n; i++) mr += `M${i * 100} 0V${N}M0 ${i * 100}H${N}`;
      const zast = `<g transform="translate(${zc * 100} ${zr * 100})"><path d="M30 88V14" stroke="#3a2a2e" stroke-width="7" stroke-linecap="round"/><path d="M33 16 80 32 33 50Z" fill="#d9412f" ${o_}/></g>`;
      const prej = g.nazaj ? vid : 0;
      return `<div class="sledi"><div class="kompas"><span></span><b>Sever</b><span></span><b>Zahod</b><div class="tlaS" style="--n:${n}"><svg viewBox="0 0 ${N} ${N}" aria-hidden="true"><rect width="${N}" height="${N}" fill="${g.tla}"/><path d="${mr}" stroke="#3a2a2e" stroke-width="2" opacity=".35"/>${st}${zast}${P.length > 1 ? `<polyline points="${P.map(p => p.join()).join(' ')}" fill="none" stroke="#6c5ce7" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 18"/><circle cx="${P[P.length - 1][0]}" cy="${P[P.length - 1][1]}" r="15" fill="#6c5ce7" stroke="#fff" stroke-width="5"/>` : ''}</svg><div class="poljaS">${Array.from({ length: n * n }, (_, i) => { const a = Math.floor(i / n), b = i % n, t = Object.keys(g.predmeti).find(k => g.predmeti[k].join() === a + ',' + b); return `<button type="button" data-p="${a},${b}" aria-pressed="${T.polje === a + ',' + b}" aria-label="${a + 1}. vrstica, ${b + 1}. stolpec${t ? ': ' + Logika.PREDMETI[t].ime : ''}${a === zr && b === zc ? ': zastavica' : ''}"></button>`; }).join('')}</div></div><b>Vzhod</b><span></span><b>Jug</b><span></span></div>
        <ol class="podatki koraki">${g.koraki.map((k, i) => `<li><button type="button" data-od="${i}" aria-pressed="${!!T.od?.[i]}" class="${(g.nazaj ? i >= g.koraki.length - prej : i < vid) ? 'prej' : ''}">${V.sledi.besedilo(k)}</button></li>`).join('')}</ol></div>`;
    },
    sef() {
      const st = []; for (let i = g.od; i <= g.do; i++) st.push(i);
      return `<ol class="podatki">${g.namigi.map((c, i) => `<li><button type="button" data-od="${i}" aria-pressed="${!!T.od?.[i]}">${c.poskus ? `<span class="posk">${c.poskus.map(x => `<i>${x}</i>`).join('')}</span>` : ''}${V.sef.besedilo(c)}</button></li>`).join('')}</ol>
        <div class="vrataS ${T.konec ? 'odprta' : ''}">${T.k.map((x, i) => `<div><button type="button" data-g="${i}" aria-label="${i + 1}. številka za eno več">▲</button><output aria-label="${i + 1}. številka">${x}</output><button type="button" data-d="${i}" aria-label="${i + 1}. številka za eno manj">▼</button></div>`).join('')}</div><p class="podnaslov">Prekrižaj, česar v kodi ne more biti:</p><div class="stevk">${st.map(x => `<button type="button" data-s="${x}" aria-pressed="${T.x.includes(x)}" class="${T.x.includes(x) ? 'ne' : ''}">${x}</button>`).join('')}</div>`;
    },
    imetje: () => `<ol class="podatki dvaP">${g.podatki.map((c, i) => `<li><button type="button" data-od="${i}" aria-pressed="${!!T.od?.[i]}">${V.imetje.besedilo(c)}</button></li>`).join('')}</ol><div class="tabG">${skup().map(([vr, vs]) => `<table class="tabI"><tr><td></td>${vs.map(x => `<th class="${x === g.plen ? 'iskano' : ''}">${vr === 'stvari' ? plen(x) : stvar(Pisarna.KRAJ[x][2])}<small>${vr === 'stvari' ? Logika.PLENI[x].ime : Pisarna.KRAJ[x][1]}</small></th>`).join('')}</tr>${g.kdo.map(k => `<tr><th>${glava(k)}<small>${ime(k)}</small></th>${vs.map(x => { const s = T.t[k + '|' + x], a = !s && samX(k, x, vs); return `<td><button type="button" data-t="${k}|${x}" class="${s === 2 ? 'da' : s === 1 ? 'nne' : a ? 'sam' : ''}" aria-label="${ime(k)}, ${vr === 'stvari' ? Logika.PLENI[x].ime : Pisarna.KRAJ[x][1]}: ${s === 2 ? 'drži' : s === 1 || a ? 'ne drži' : 'prazno'}">${s === 2 ? '✓' : s === 1 || a ? '✗' : ''}</button></td>`; }).join('')}</tr>`).join('')}</table>`).join('')}</div>`,
    slike() {
      const N = g.n * 100, mr = Array.from({ length: g.n - 1 }, (_, i) => `M0 ${(i + 1) * 100}H${N}M${(i + 1) * 100} 0V${N}`).join('');
      const slika2 = (o, druga) => { const ob = (r, c) => druga ? V.slike.obrni(g, r, c) : [r, c], [vr, vc] = ob(g.vrata, 0);
        return `<svg viewBox="0 0 ${N} ${N}" aria-hidden="true"><rect width="${N}" height="${N}" fill="${g.tla}"/><path d="${mr}" stroke="#3a2a2e" stroke-width="2" opacity=".35"/>${Object.entries(o).map(([t, p]) => { const [r, c] = ob(...p); return `<g transform="translate(${c * 100 + 9} ${r * 100 + 9}) scale(.82)">${STVARI[t](100)}</g>`; }).join('')}<rect x="${vc ? N - 13 : 0}" y="${vr * 100 + 14}" width="13" height="72" fill="#7a4a21"/></svg>`; };
      return `<div class="dveS"><figure><figcaption>1. slika: prej</figcaption><div class="tlaS">${slika2(g.prej)}</div></figure><figure><figcaption>2. slika: pozneje</figcaption><div class="tlaS" style="--n:${g.n}">${slika2(g.zdaj, true)}<div class="poljaS">${Array.from({ length: g.n * g.n }, (_, i) => { const a = Math.floor(i / g.n), b = i % g.n, p = V.slike.obrni(g, a, b).join(), t = V.slike.na(g.zdaj, p), da = T.konec ? r.includes(p) : T.x.includes(p); return `<button type="button" data-r="${p}" aria-pressed="${da}" aria-label="2. slika, ${a + 1}. vrstica, ${b + 1}. stolpec: ${t ? Logika.PREDMETI[t].ime : 'prazno'}"></button>`; }).join('')}</div></div></figure></div><p class="podnaslov">Rjavi pravokotnik na robu so vrata. Označenih polj: ${T.x.length} od ${r.length}.</p>`;
    },
    tehtnica() {
      const S = Pisarna.SKATLE, sk = x => typeof x === 'number' ? `<i class="utez">${x} kg</i>` : `<i class="skat" style="background:${S[x][2]}">${S[x][1]}</i>`, st = a => `<span class="posoda">${a.map(sk).join('')}</span>`, naj = T.konec ? V.tehtnica.najtezja(g, r) : null;
      return `<ol class="tehtS">${g.tehtnice.map((t, i) => `<li aria-label="${i + 1}. tehtnica. ${V.tehtnica.besedilo(t)}"><b>${i + 1}.</b><div class="teht">${st(t.l)}<span class="osT"></span>${st(t.d)}</div></li>`).join('')}</ol><div class="vrataS tezeS">${g.skatle.map((x, i) => `<div class="${x === naj ? 'naj' : ''}"><i class="skat" style="background:${S[x][2]}">${S[x][1]}</i><small>${S[x][0]}</small><button type="button" data-g="${i}" aria-label="${S[x][0]} škatla: 1 kg več">▲</button><output aria-label="${S[x][0]} škatla">${T.k[i]}</output><button type="button" data-d="${i}" aria-label="${S[x][0]} škatla: 1 kg manj">▼</button><small>kg</small></div>`).join('')}</div>`;
    },
  };
  function risi() {
    const a = document.activeElement, kl = a && a.closest('#uMiza') && Object.entries(a.dataset)[0];
    $('#uMiza').innerHTML = RISI[g.vrsta]();
    if (kl) document.querySelector(`#uMiza [data-${kl[0]}="${kl[1]}"]`)?.focus({ preventScroll: true });
    const os = OSUMLJENI.includes(g.vrsta), ost = os ? V[g.vrsta].kdo(g).filter(k => !T.x.includes(k)) : [];
    const b = $('#uPreveri'); b.textContent = os ? (ost.length === 1 ? `Obtoži: ${ime(ost[0])}` : `Prekrižaj še ${ost.length - 1}`) : g.vrsta === 'sef' ? 'Odkleni' : 'Preveri';
    b.disabled = T.konec || (os ? ost.length !== 1 : g.vrsta === 'vrsta' ? T.v.includes(null) : g.vrsta === 'sifra' ? T.b.includes('') : g.vrsta === 'sledi' ? !T.polje : g.vrsta === 'imetje' ? skup().some(([, vs]) => g.kdo.some(k => !imaK(k, vs))) : g.vrsta === 'slike' ? T.x.length !== r.length : false);
    $('#uPomoc').disabled = T.konec;
  }

  $('#uMiza').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || T.konec) return; const d = b.dataset; T.slab = null;
    if (d.k) { T.x = T.x.includes(d.k) ? T.x.filter(x => x !== d.k) : V[g.vrsta].kdo(g).length - T.x.length === 1 ? T.x : [...T.x, d.k]; if (T.x.length === V[g.vrsta].kdo(g).length - 1) reci('Ostal je en sam osumljenec. Preveri še enkrat, nato ga obtoži.'); }
    else if (d.od != null) { T.od = { ...T.od, [d.od]: !T.od?.[d.od] }; if (g.vrsta === 'opis') { T.v = [...T.v]; T.v[d.od] = !T.v[d.od]; } }
    else if (d.z) { T.izb = T.izb === d.z ? null : d.z; if (T.izb) reci(`${ime(d.z)}: zdaj tapni mesto v vrsti.`); }
    else if (d.m != null) { const i = +d.m; if (T.izb) { const prej = T.v.indexOf(T.izb), tu = T.v[i]; if (prej >= 0) T.v[prej] = tu !== T.izb ? tu : null; T.v[i] = T.izb; T.izb = null; } else if (T.v[i]) { T.izb = T.v[i]; reci(`${ime(T.izb)}: tapni novo mesto.`); } else reci('Najprej tapni žival, potem mesto.'); }
    else if (d.c != null) T.m = +d.c;
    else if (d.a != null) { T.b[T.m] = d.a; if (d.a) { const n = T.b.findIndex((x, i) => i > T.m && !x); T.m = n >= 0 ? n : T.b.includes('') ? T.b.indexOf('') : Math.min(T.m + 1, T.b.length - 1); } }
    else if (d.p) T.polje = d.p;
    else if (d.t) { const [k, x] = d.t.split('|'), vs = skK(x), s = T.t[d.t]; if (!s && samX(k, x, vs)) return reci('To polje je že izločeno, ker je ✓ v isti vrstici ali stolpcu. Če ne drži, najprej odstrani ✓.'); T.t = { ...T.t, [d.t]: ((s || 0) + 1) % 3 }; if (T.t[d.t] === 2) { vs.forEach(y => { if (y !== x && T.t[k + '|' + y] === 2) T.t[k + '|' + y] = 0; }); g.kdo.forEach(q => { if (q !== k && T.t[q + '|' + x] === 2) T.t[q + '|' + x] = 0; }); } }
    else if (d.r) { if (!T.x.includes(d.r) && T.x.length === r.length) return reci(`Označiš lahko ${r.length} ${r.length < 5 ? 'polja' : 'polj'}. Najprej eno oznako odstrani.`); T.x = T.x.includes(d.r) ? T.x.filter(x => x !== d.r) : [...T.x, d.r]; }
    else if (d.g != null || d.d != null) { const i = +(d.g ?? d.d), od = g.od || 1, L = g.do - od + 1; T.k[i] = (T.k[i] - od + (d.g != null ? 1 : L - 1)) % L + od; }
    else if (d.s) { const x = +d.s; T.x = T.x.includes(x) ? T.x.filter(y => y !== x) : [...T.x, x]; }
    risi();
  });

  /* Preveri odgovor. Ob napaki sova pove, kaj se ne ujema. */
  $('#uPreveri').onclick = () => {
    const nar = t => { T.napak++; risi(); reci(t); };
    if (OSUMLJENI.includes(g.vrsta)) { const k = V[g.vrsta].kdo(g).find(k => !T.x.includes(k)); if (k === r) return konec(k); T.x = []; (T.vidni = T.vidni || []).push(k); nar(`${V[g.vrsta].zakaj(g, k)} Začni znova.`); return; }
    if (g.vrsta === 'vrsta') { const z = V.vrsta.zakaj(g, T.v); return z ? nar(z) : konec(V.vrsta.krivec(g, T.v)); }
    if (g.vrsta === 'sifra') { T.slab = [...g.beseda].map((c, i) => c === T.b[i] ? -1 : i).filter(i => i >= 0); if (!T.slab.length) return konec(); T.m = T.slab[0]; return nar(T.slab.length === 1 ? 'Skoraj! Ena črka še ni prava.' : `Črke, ki še niso prave: ${T.slab.length}. Označene so.`); }
    if (g.vrsta === 'sledi') { if (T.polje === r) return konec(); const t = Object.keys(g.predmeti).find(k => g.predmeti[k].join() === T.polje); return nar(`${t ? `Tu je ${Logika.PREDMETI[t].ime}, sledi pa se ${g.nazaj ? 'tu niso začele' : 'tu ne končajo'}.` : 'Tu ni ničesar.'} Pojdi še enkrat korak za korakom.`); }
    if (g.vrsta === 'imetje') { const s = g.kdo.map(k => imaK(k, g.stvari)), p = g.kraji ? g.kdo.map(k => imaK(k, g.kraji)) : [], z = V.imetje.zakaj(g, s, p); return z ? nar(z) : konec(V.imetje.krivec(g, r)); }
    if (g.vrsta === 'slike') { const ok = T.x.filter(p => r.includes(p)).length; return ok === r.length ? konec() : nar(ok ? `Pravih polj: ${ok} od ${r.length}. ${T.x.length - ok === 1 ? 'Eno označeno polje se ni spremenilo.' : 'Druga označena polja se niso spremenila.'}` : `Ta polja se niso spremenila.${g.pogled ? ' Je druga slika obrnjena? Pomagaj si z vrati.' : ''}`); }
    if (g.vrsta === 'tehtnica') { const z = V.tehtnica.zakaj(g, T.k); return z ? nar(z) : konec(); }
    if (new Set(T.k).size < T.k.length) return reci('Vse številke v kodi so različne.');
    const z = V.sef.zakaj(g, T.k); z ? nar(z) : konec();
  };

  $('#uPomoc').onclick = () => {
    if (T.konec) return; T.pom++;
    if (OSUMLJENI.includes(g.vrsta)) {
      if (T.x.includes(r)) { T.x = T.x.filter(x => x !== r); risi(); return reci(`${ime(r)} še ne sme biti ${sp(r, 'prekrižan', 'prekrižana')}. Vse se še ujema.`); }
      const k = V[g.vrsta].kdo(g).find(k => k !== r && !T.x.includes(k)); if (!k) return reci('Ostal je en sam osumljenec. Obtoži ga!');
      T.x.push(k); (T.vidni = T.vidni || []).push(k); risi(); return reci(V[g.vrsta].zakaj(g, k));
    }
    if (g.vrsta === 'vrsta') { const i = r.findIndex((k, i) => T.v[i] !== k), k = r[i]; if (i < 0) return reci('Vrsta je že prava. Tapni Preveri.'); const p = T.v.indexOf(k); if (p >= 0) T.v[p] = null; T.v[i] = k; T.izb = null; risi(); return reci(`${ime(k)} je na ${i + 1}. mestu. Poglej, kateri podatki so zdaj lažji.`); }
    if (g.vrsta === 'sifra') { const i = [...g.beseda].findIndex((c, i) => T.b[i] !== c); if (i < 0) return reci('Beseda je že prava. Tapni Preveri.'); T.b[i] = g.beseda[i]; T.slab = null; const n = T.b.findIndex(x => !x); T.m = n < 0 ? i : n; risi(); const z = V.sifra.zapisi(g)[i]; return reci(g.nacin === 'stevilke' ? `${z}. črka abecede je ${g.beseda[i]}.` : g.nacin === 'mreza' ? `${z}: ${z[0]}. vrstica in ${z[1]}. stolpec, torej ${g.beseda[i]}.` : `Od ${z} pojdi v abecedi ${(n => n === 1 ? '1 mesto' : n === 2 ? '2 mesti' : n < 5 ? n + ' mesta' : n + ' mest')(g.nacin === 'zamik' ? g.za : i + 1)} nazaj. Prideš do ${g.beseda[i]}.`); }
    if (g.vrsta === 'sledi') { T.vid = Math.min(T.vid + 1, g.koraki.length); risi(); const i = g.nazaj ? g.koraki.length - T.vid : T.vid - 1; return reci(g.nazaj ? (T.vid === 1 ? 'Hodi po poti nazaj: začni z zadnjim navodilom in ga obrni. ' : '') + `Navodilo »${V.sledi.besedilo(g.koraki[i])}« obrnemo in gremo v nasprotno smer. Tu je vijolična pika.` : `${T.vid}. navodilo: ${V.sledi.besedilo(g.koraki[i])} Zdaj si pri vijolični piki.`); }
    if (g.vrsta === 'imetje') {
      const prav = (k, x) => (g.stvari.includes(x) ? r.stvari : r.kraji)[g.kdo.indexOf(k)] === x, nap = Object.keys(T.t).filter(q => { const [k, x] = q.split('|'); return T.t[q] && (T.t[q] === 2) !== prav(k, x); });
      if (nap.length) { const [k, x] = nap[0].split('|'); nap.forEach(q => { T.t[q] = 0; }); risi(); return reci(`${ime(k)} in ${(g.stvari.includes(x) ? Logika.PLENI[x].ime : Pisarna.KRAJ[x][1]).toLowerCase()}: ta oznaka ni bila prava, zato je zbrisana. Podatke preberi še enkrat.`); }
      for (const [vr, vs] of skup()) for (const k of g.kdo) if (!imaK(k, vs)) { const x = vs.find(x => prav(k, x)); T.t[k + '|' + x] = 2; risi(); return reci(V.imetje.besedilo(vr === 'stvari' ? { ima: [k, x] } : { bil: [k, x] }) + ' Kaj zdaj povedo drugi podatki?'); }
      return reci('Tabela je prava. Tapni Preveri.');
    }
    if (g.vrsta === 'slike') { const nap = T.x.filter(p => !r.includes(p)); if (nap.length) { T.x = T.x.filter(p => r.includes(p)); risi(); return reci('Polja, ki se niso spremenila, niso več označena. Primerjaj še enkrat.'); } const p = r.find(p => !T.x.includes(p)); if (!p) return reci('Vsa polja so prava. Tapni Preveri.'); T.x = [...T.x, p]; risi(); return reci(V.slike.razlaga(g, p)); }
    if (g.vrsta === 'tehtnica') { const i = r.findIndex((x, i) => T.k[i] !== x); if (i < 0) return reci('Vse teže so prave. Tapni Preveri.'); T.k[i] = r[i]; risi(); return reci(`${Pisarna.SKATLE[g.skatle[i]][0]} škatla tehta ${r[i]} kg. Na kateri tehtnici ti to pomaga?`); }
    const v = []; for (let x = g.od; x <= g.do; x++) if (!r.includes(x) && !T.x.includes(x)) v.push(x);
    const nap = T.x.filter(x => r.includes(x)); if (nap.length) { T.x = T.x.filter(x => !r.includes(x)); risi(); return reci(`${nap.join(', ')}: to je v kodi, zato ne sme biti prekrižano.`); }
    if (v.length && T.pom <= 3) { T.x.push(v[0]); risi(); return reci(`Številke ${v[0]} v kodi ni.`); }
    const i = r.findIndex((x, i) => T.k[i] !== x); if (i < 0) return reci('Koda je prava. Tapni Odkleni.'); T.k[i] = r[i]; risi(); reci(`${i + 1}. številka je ${r[i]}.`);
  };
  $('#uZnova').onclick = () => { const { pom, napak, vidni } = T; T = { ...srcno(), pom, napak, vidni }; risi(); reci('Začni znova. Uspelo bo!'); };

  function konec(kriv) {
    T.konec = true; const nov = !api.jeResen(g.id), zv = !T.pom && !T.napak, q = predal(g), prej = resenih(q), P = Logika.PLENI[g.plen];
    if (nov) api.reseno(g.id, zv, g.plen); risi(); reci('Primer je rešen!');
    $('#uKNaslov').textContent = kriv ? `${sp(kriv, 'Kriv je', 'Kriva je')} ${ime(kriv)}!` : g.vrsta === 'sef' ? 'Sef je odprt!' : `Našli smo: ${P.ime.toLowerCase()}!`;
    $('#uKGlava').innerHTML = (kriv ? (g.vrsta === 'opis' ? oblecen(kriv, g.osumljeni[kriv]) : glava(kriv)) : g.predmet ? stvar(g.predmet) : '') + plen(g.plen); $('#uKBesedilo').textContent = (g.vrsta === 'tehtnica' ? `${Pisarna.SKATLE[V.tehtnica.najtezja(g, r)][0]} škatla je najtežja, zato je v njej ${P.ime.toLowerCase()}. ` : '') + g.konec;
    const raz = OSUMLJENI.includes(g.vrsta) ? V[g.vrsta].kdo(g).filter(k => k !== kriv).map(k => V[g.vrsta].zakaj(g, k)) : [];
    $('#uKRazlaga').innerHTML = raz.length ? `<summary>Zakaj ne drugi?</summary><ul>${raz.map(x => `<li>${x}</li>`).join('')}</ul>` : ''; $('#uKRazlaga').hidden = !raz.length; $('#uKRazlaga').open = false;
    $('#uKDosezek').innerHTML = [nov && zv ? `${api.ZVEZDA} V prvem poskusu in brez pomoči!` : '', nov && prej === 3 ? `<b>Predal »${q.ime}« ima pečat!</b>` : `V tem predalu: ${resenih(q)} od 4.`].filter(Boolean).join('<br>');
    const n = naslednji(); $('#uNaprej').hidden = !n; if (n) $('#uNaprej').textContent = n.vrsta === g.vrsta ? `Naslednji: ${n.raven.toLowerCase()}` : 'Naslednji predal';
    $('#uKonec').showModal();
  }
  /* Naslednji nerešeni: najprej v tem predalu, potem v drugih. */
  const naslednji = () => { const i = VSE.indexOf(g), a = [...VSE.slice(i + 1), ...VSE.slice(0, i)]; return a.find(p => p.vrsta === g.vrsta && !api.jeResen(p.id)) || a.find(p => !api.jeResen(p.id)); };
  $('#uNaprej').onclick = () => { $('#uKonec').close(); odpri(naslednji().id); };
  $('#uVse2').onclick = () => { $('#uKonec').close(); api.domov('pisarna'); }; $('#uZapri').onclick = () => $('#uKonec').close();
  $('#uNazaj').onclick = () => api.domov('pisarna');
  return { doma, odpri, VSE };
};
