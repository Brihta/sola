/* Brihta samostojna ura: zasloni z nalogami, ki se preverijo sami. */
(function () {
  const $ = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Napredek je vezan na prijavljenega učenca in celo pot strani: računalniki so skupni, imena korakov se ponavljajo med urami.
  const PROFIL = (() => { try { return JSON.parse(localStorage.getItem('brihta_profile_v1') || 'null') || {}; } catch (e) { return {}; } })();
  const UID = PROFIL.id || '';
  const KEY = 'brihta_ura8:' + UID + ':' + decodeURIComponent(location.pathname);
  const load = () => { try { return parseInt(localStorage.getItem(KEY) || '0', 10) || 0; } catch (e) { return 0; } };
  const save = (v) => { try { localStorage.setItem(KEY, String(v)); } catch (e) {} };

  window.addEventListener('message', (e) => {
    const d = e.data; if (!d || d.tip !== 'brihta-naprej' || e.source !== window.parent) return;
    const nb = document.getElementById('naprejB');
    if (nb) nb.innerHTML = d.ime ? 'Naprej: ' + esc(d.ime) + ' ▶' : 'Konec ure ✓';
  });
  const tell = (stanje) => { try { if (window.parent !== window) window.parent.postMessage({ tip: 'brihta-korak', stanje }, '*'); } catch (e) {} };
  const P = window.PAGE;
  const screens = P.screens.concat([{ type: 'end' }]);
  let cur = Math.min(load(), screens.length - 1);
  let best = cur;

  const app = document.getElementById('app');
  app.innerHTML = `
    <header><h1>${esc(P.title)}</h1><div class="dots" id="dots"></div></header>
    <main id="card"></main>
    <footer>
      <button class="btn ghost" id="back">◀ Nazaj</button>
      <span class="sp"></span>
      <button class="btn hint" id="hint">💡 Namig</button>
      <button class="btn ghost" id="solve" hidden>Pokaži rešitev</button>
      <button class="btn ghost" id="skip" hidden>Preskoči</button>
      <button class="btn go" id="next" disabled>Naslednja naloga ▶</button>
    </footer>`;
  const card = document.getElementById('card');
  const bNext = document.getElementById('next'), bBack = document.getElementById('back');
  const bHint = document.getElementById('hint'), bSolve = document.getElementById('solve'), bSkip = document.getElementById('skip');

  function dots() {
    const d = document.getElementById('dots');
    d.innerHTML = screens.slice(0, -1).map((s, i) => `<span class="dot${i < best || i < cur ? ' ok' : ''}${i === cur ? ' now' : ''}"></span>`).join('') +
      `<span class="cnt">${Math.min(cur + 1, screens.length - 1)} / ${screens.length - 1}</span>`;
  }

  let solver = null, hintN = 0, poskusi = 0, resitev = false, podatki = null, napake = 0;
  /* Namigi in rešitev se odklepajo s poskusi (Nino, 26. 11. 2026: učenci so klikali Namig, dokler niso dobili rešitve).
     Po vsakem napačnem poskusu se odklene en namig; »Pokaži rešitev« šele po vseh namigih in še 2 poskusih.
     Velja za naloge, kjer učenec rešuje sam; pri igrah (ugibanje, karte, tipkanje) so namigi strategija in so prosti.
     preveri.py (navigator.webdriver) zaklepa ne upošteva. */
  const ZAKLEP = { choose: 1, order: 1, match: 1, grid: 1, risar: 1, trace: 1, zrcali: 1, slogi: 1, lovec: 1, arkada: 1, slikar: 1, preimenuj: 1 };
  const TEST = navigator.webdriver === true;
  const zaklenjeno = () => !TEST && ZAKLEP[screens[cur].type];
  const PO_NAMIGIH = 2;

  /* ---------- izdelki: shranjevanje dela učenca za učiteljevo poročilo (supabase_izdelki.sql) ---------- */
  const IZD = P.izdelki;   // {ura: 'racunalnistvo-3/2026-11-06-simetrija'}
  const SB = { url: 'https://ldczgbajbarlgwqzcggh.supabase.co', key: 'sb_publishable_888IYcEb-nSmGO0d67hEwA_rBFuXnv8' };
  const CAKA = 'brihta_izdelki_cakajo:' + UID;
  const cakajo = () => { try { return JSON.parse(localStorage.getItem(CAKA) || '[]'); } catch (e) { return []; } };
  const naj = (v) => { try { localStorage.setItem(CAKA, JSON.stringify(v)); } catch (e) {} };
  async function poslji(z) {
    const r = await fetch(SB.url + '/rest/v1/rpc/sola_izdelek_shrani', { method: 'POST',
      headers: { apikey: SB.key, Authorization: 'Bearer ' + SB.key, 'Content-Type': 'application/json' }, body: JSON.stringify(z) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return (await r.text()).trim() === 'true';
  }
  async function izprazni() {
    const v = cakajo(); if (!v.length) return;
    const ostane = [];
    for (const z of v) { try { await poslji(z); } catch (e) { ostane.push(z); } }
    naj(ostane);
  }
  function zabelezi(stopnja, zap, pod) {
    if (!IZD || !UID) return;
    const z = { p_student: UID, p_ura: IZD.ura, p_stopnja: stopnja, p_zap: zap, p_podatki: pod };
    poslji(z).then(izprazni).catch(() => { const v = cakajo().filter((x) => x.p_stopnja !== stopnja); v.push(z); naj(v); });
  }
  function zabeleziZaslon(i) {
    const s = screens[i]; if (!IZD || s.type === 'info' || s.type === 'end' || s.demo) return;
    const stanje = s.type === 'check' ? 'potrjeno' : s.prosto ? 'ustvarjeno' : resitev ? 'resitev' : hintN > 0 ? 'namig' : 'sam';
    // Ponovno rešena naloga se pošlje, če ni slabša od že poslane (rešitev < namig < sam), da »pokaži rešitev« ne povozi samostojne rešitve.
    const stopnja = s.id || ('s' + String(i).padStart(2, '0'));
    const rang = { resitev: 0, namig: 1 }[stanje] ?? 2;
    const PK = 'brihta_izdelki_poslano:' + UID + ':' + IZD.ura;
    let poslano = {}; try { poslano = JSON.parse(localStorage.getItem(PK) || '{}'); } catch (e) {}
    if (!s.prosto && poslano[stopnja] !== undefined && rang < poslano[stopnja]) return;
    poslano[stopnja] = rang; try { localStorage.setItem(PK, JSON.stringify(poslano)); } catch (e) {}
    zabelezi(stopnja, i,
      Object.assign({ naslov: (s.title || '').replace(/<[^>]*>/g, ''), vrsta: s.type, stanje, poskusi, namigi: hintN }, podatki ? podatki() : {}));
  }

  function done(msg) {
    bNext.disabled = false; bNext.classList.add('pulse');
    bHint.hidden = true; bSolve.hidden = true; bSkip.hidden = true;
    if (cur + 1 > best) { best = cur + 1; save(best); }
    zabeleziZaslon(cur);
    if (msg) feedback(msg, 'ok');
    dots();
  }
  function feedback(msg, kind) {
    let f = card.querySelector('.fb');
    if (!f) { f = $('<div class="fb"></div>'); card.appendChild(f); }
    f.className = 'fb ' + (kind || ''); f.innerHTML = msg;
    if (kind === 'bad') { napake++; f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); }
  }

  function show(i) {
    cur = i; const s = screens[i];
    card.innerHTML = ''; solver = null; hintN = 0; poskusi = 0; resitev = false; podatki = null; napake = 0;
    bNext.classList.remove('pulse');
    bBack.disabled = i === 0;
    const hints = s.hints || [];
    bHint.hidden = !hints.length; bSolve.hidden = true;
    bSkip.hidden = !s.optional;
    bNext.hidden = s.type === 'end';
    if (s.stars) card.appendChild($(`<div class="stars">${s.stars} izziv</div>`));
    if (s.title) card.appendChild($(`<h2>${s.title}</h2>`));
    if (s.intro) card.appendChild($(`<div class="intro">${s.intro}</div>`));
    const R = TYPES[s.type];
    const r = R(s, card);
    pisiPokazi(card);
    solver = r && r.solve; podatki = r && r.podatki;
    const already = i < best;
    bNext.disabled = !(s.type === 'info' || already);
    if (s.type === 'info') { if (i + 1 > best) { best = i + 1; save(best); } bHint.hidden = true; }
    if (already && s.type !== 'info' && s.type !== 'end') { bHint.hidden = true; feedback('To nalogo si že rešil/a. Lahko jo rešiš še enkrat ali klikneš Naprej.', 'ok'); }
    dots();
    card.scrollTop = 0; window.scrollTo(0, 0);
  }

  bNext.onclick = () => { if (cur < screens.length - 1) show(cur + 1); };
  bBack.onclick = () => { if (cur > 0) show(cur - 1); };
  bSkip.onclick = () => { if (cur + 1 > best) { best = cur + 1; save(best); } show(cur + 1); };
  bHint.onclick = () => {
    const h = screens[cur].hints || [];
    if (zaklenjeno() && hintN >= napake) {
      feedback(hintN === 0 ? '✋ Najprej poskusi sam/a. Ko enkrat poskusiš, dobiš prvi namig.' : '✋ Uporabi namig in poskusi znova. Naslednji namig dobiš po novem poskusu.', 'hint');
      return;
    }
    if (hintN < h.length) { feedback('💡 ' + h[hintN], 'hint'); hintN++; }
    if (hintN >= h.length && solver) { bHint.hidden = true; bSolve.hidden = false; }
  };
  bSolve.onclick = () => {
    if (zaklenjeno() && napake < hintN + PO_NAMIGIH) {
      const ost = hintN + PO_NAMIGIH - napake;
      feedback(`✋ Rešitev se odklene po še <b>${ost}</b> ${ost === 1 ? 'poskusu' : 'poskusih'}. Preberi namige in poskusi znova.`, 'hint');
      return;
    }
    if (solver) { resitev = true; solver(); feedback('Tukaj je rešitev. Dobro si jo oglej, nato klikni Naprej.', 'hint'); done(); } };

  /* ---------- vrste zaslonov ---------- */
  const TYPES = {};
  TYPES.info = (s, c) => { c.appendChild($(`<div class="body">${s.html}</div>`)); };
  TYPES.end = (s, c) => {
    c.appendChild($(`<div class="end"><div class="big">🎉</div><h2>Končano!</h2>
      <p>${esc(P.endText || 'Ta korak je opravljen.')}</p>
      ${window.parent !== window ? '<p><button class="btn go naprejbig" id="naprejB" type="button">Naprej ▶</button></p><p class="arrow" hidden>Klikni velik gumb <b>»Naprej«</b> spodaj desno, pod tem okvirjem. ⬇</p>'
        : '<p class="arrow">Zapri ta zavihek in se vrni na Brihto. Tam klikni <b>»Naprej«</b>.</p>'}
      <p><button class="btn ghost" id="again">Začni ta korak znova</button></p></div>`));
    c.querySelector('#again').onclick = () => { best = 0; save(0); show(0); };   // znova = vse naloge se rešijo in shranijo znova
    /* Velik gumb Naprej kar na zaslonu Končano (Nino, 17. 12. 2026: otroci ne najdejo gumba pod okvirjem).
       Brihta (index.html) na 'koncano' odgovori z {tip:'brihta-naprej', ime} in na 'naprej' odpre naslednji korak.
       Če Brihta ne odgovori (stara stran), se pokaže puščica na gumb pod okvirjem. */
    const nb = c.querySelector('#naprejB');
    if (nb) nb.onclick = () => { tell('naprej'); setTimeout(() => { if (document.body.contains(nb)) { const a = c.querySelector('.arrow'); if (a) a.hidden = false; } }, 1200); };
    tell('koncano');
  };
  TYPES.check = (s, c) => {
    c.appendChild($(`<div class="body">${s.html}</div>`));
    const l = $(`<label class="chk"><input type="checkbox"> ${s.label}</label>`); c.appendChild(l);
    const x = l.querySelector('input');
    x.onchange = () => { if (x.checked) done('Odlično.'); };
    return { solve: () => { x.checked = true; } };
  };

  TYPES.choose = (s, c) => {
    const box = $('<div class="opts"></div>'); c.appendChild(box);
    const btns = (s.abcd ? s.options.map((o, i) => ({ ...o, t: `<b>${'ABCDEFGH'[i]}</b> &nbsp;${o.t}` })) : shuffle(s.options)).map((o) => {
      const b = $(`<button class="opt">${o.t}</button>`);
      b.onclick = () => {
        if (o.ok) { poskusi++; btns.forEach((x) => (x.disabled = true)); b.classList.add('good'); done('✅ ' + (o.why || 'Pravilno!')); }
        else { poskusi++; b.classList.add('bad'); b.disabled = true; feedback('❌ ' + (o.why || 'Ne še. Poskusi drugo možnost.'), 'bad'); }
      };
      box.appendChild(b); b._o = o; return b;
    });
    return { solve: () => btns.forEach((b) => { b.disabled = true; if (b._o.ok) b.classList.add('good'); }) };
  };

  TYPES.order = (s, c) => {
    const list = $('<ol class="olist"></ol>'), pool = $('<div class="pool"></div>');
    c.appendChild($('<p class="small">Klikaj korake v pravem vrstnem redu. Najprej tistega, ki je prvi.</p>'));
    c.appendChild(list); c.appendChild(pool);
    let k = 0;
    const btns = shuffle(s.items.map((t, i) => ({ t, i }))).map((o) => {
      const b = $(`<button class="chip">${o.t}</button>`);
      b.onclick = () => {
        if (o.i === k) { list.appendChild($(`<li>${o.t}</li>`)); b.remove(); k++; if (k === s.items.length) done('✅ Pravi vrstni red!'); else feedback('Dobro. Kaj pride naslednje?', ''); }
        else { b.classList.add('wob'); setTimeout(() => b.classList.remove('wob'), 400); feedback('❌ Ne še. ' + (k === 0 ? 'Kaj narediš čisto na začetku?' : 'Kaj moraš narediti pred tem?'), 'bad'); }
      };
      pool.appendChild(b); return b;
    });
    return { solve: () => { list.innerHTML = s.items.map((t) => `<li>${t}</li>`).join(''); pool.innerHTML = ''; } };
  };

  TYPES.match = (s, c) => {
    const wrap = $('<div class="match"><div class="col l"></div><div class="col r"></div></div>'); c.appendChild(wrap);
    c.appendChild($('<p class="small">Klikni levo, nato pravo razlago desno.</p>'));
    let sel = null, n = 0;
    const L = s.pairs.map((p, i) => { const b = $(`<button class="opt">${p[0]}</button>`); b._i = i; b.onclick = () => { L.forEach((x) => x.classList.remove('sel')); sel = b; b.classList.add('sel'); }; wrap.querySelector('.l').appendChild(b); return b; });
    const R = shuffle(s.pairs.map((p, i) => ({ t: p[1], i }))).map((o) => {
      const b = $(`<button class="opt">${o.t}</button>`); b._i = o.i;
      b.onclick = () => {
        if (!sel) { feedback('Najprej klikni pojem na levi.', 'hint'); return; }
        if (sel._i === o.i) { sel.classList.remove('sel'); sel.classList.add('good'); sel.disabled = true; b.classList.add('good'); b.disabled = true; sel = null; n++; if (n === s.pairs.length) done('✅ Vse povezano!'); else feedback('Pravilno.', ''); }
        else { b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 500); feedback('❌ To ne spada skupaj. Poskusi drugo.', 'bad'); }
      };
      wrap.querySelector('.r').appendChild(b); return b;
    });
    return { solve: () => { L.concat(R).forEach((b) => { b.classList.add('good'); b.disabled = true; }); } };
  };

  /* ---- robot na mreži ---- */
  const TOK = { U: '↑', D: '↓', L: '←', R: '→', P: '■', ')': ')' };
  const tokLabel = (t) => t[0] === 'N' ? `ponovi ${t.slice(1)}× (` : TOK[t];
  function expand(tokens) {
    let i = 0;
    function block(top) {
      const out = [];
      while (i < tokens.length) {
        const t = tokens[i++];
        if (t === ')') { if (top) throw new Error('Preveč zaklepajev »)«. Pobriši enega.'); return out; }
        if (t[0] === 'N') { const n = +t.slice(1); const inner = block(false); if (inner._open) throw new Error('Zanko »ponovi« moraš zapreti z gumbom »)«.'); for (let k = 0; k < n; k++) out.push(...inner); }
        else out.push(t);
      }
      if (!top) out._open = true;
      return out;
    }
    return block(true);
  }
  TYPES.grid = (s, c) => {
    const n = s.n || 5, target = new Set(s.target.map(([r, k]) => r + ',' + k));
    const tools = s.tools || ['R', 'L', 'D', 'U', 'P'];
    const loops = s.loops || [];
    const ui = $(`<div class="gridtask">
      <div class="g" style="grid-template-columns:repeat(${n},var(--cs))"></div>
      <div class="side">
        <div class="legend"><span class="lt"></span> pobarvaj ta polja &nbsp; <span class="lp"></span> pobarval robot</div>
        <div class="prog" aria-label="Program"></div>
        <div class="tools"></div>
        <div class="row"><button class="btn run">▶ Zaženi</button><button class="btn ghost del">⌫ Briši zadnjega</button><button class="btn ghost clr">Pobriši vse</button></div>
        <div class="count"></div>
      </div></div>`);
    c.appendChild(ui);
    const g = ui.querySelector('.g'), prog = ui.querySelector('.prog'), cnt = ui.querySelector('.count');
    const cells = [];
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) { const d = $(`<div class="cell${target.has(r + ',' + k) ? ' t' : ''}"></div>`); if (r === 0 && k === 0) d.dataset.s = 'S'; g.appendChild(d); cells.push(d); }
    let program = (s.start || []).slice(), running = false, zadnji = null;
    const fixed = !!s.locked;
    const count = () => program.length; // šteje vsak gumb v programu, tudi »)«
    function draw() {
      prog.innerHTML = program.length ? program.map((t) => `<span class="tk${t[0] === 'N' || t === ')' ? ' loop' : ''}">${tokLabel(t)}</span>`).join('') : '<span class="ph">Tvoj program je prazen. Klikaj ukaze spodaj.</span>';
      cnt.innerHTML = `Ukazov: <b>${count()}</b>${s.max ? ` &nbsp;(največ ${s.max})` : ''} &nbsp;<span class="small">Šteje vsak gumb v programu, tudi »)«.</span>`;
    }
    const tb = ui.querySelector('.tools');
    if (!fixed) {
      tools.forEach((t) => { const b = $(`<button class="btn tool">${TOK[t]}</button>`); b.onclick = () => { program.push(t); draw(); }; tb.appendChild(b); });
      loops.forEach((m) => { const b = $(`<button class="btn tool loop">ponovi ${m}× (</button>`); b.onclick = () => { program.push('N' + m); draw(); }; tb.appendChild(b); });
      if (loops.length) { const b = $(`<button class="btn tool loop">)</button>`); b.onclick = () => { program.push(')'); draw(); }; tb.appendChild(b); }
      tb.appendChild($('<div class="tiphelp">→ ← ↓ ↑ premakne robota za 1 polje. ■ pobarva polje, na katerem robot stoji.</div>'));
    } else { ui.querySelector('.del').hidden = true; ui.querySelector('.clr').hidden = true; }
    ui.querySelector('.del').onclick = () => { if (!running) { program.pop(); draw(); } };
    ui.querySelector('.clr').onclick = () => { if (!running) { program = []; draw(); reset(); } };
    function reset() { cells.forEach((d) => { d.classList.remove('p', 'bot', 'miss', 'wrong'); }); }
    function put(r, k, cls) { cells[r * n + k].classList.add(cls); }
    ui.querySelector('.run').onclick = () => {
      if (running) return;
      let acts;
      try { acts = expand(program); } catch (e) { feedback('❌ ' + e.message, 'bad'); return; }
      if (!acts.length) { feedback('Program je prazen. Klikni nekaj ukazov.', 'hint'); return; }
      if (zadnji !== null && zadnji === program.join(' ') && !fixed) { feedback('✋ Ta program si že preizkusil/a. Spremeni nekaj, preden ga zaženeš znova.', 'hint'); return; }
      zadnji = program.join(' ');
      reset(); running = true;
      let r = 0, k = 0, i = 0; const painted = new Set();
      cells[0].classList.add('bot');
      const step = () => {
        if (i >= acts.length) return finish();
        const a = acts[i++];
        if (a === 'P') { painted.add(r + ',' + k); put(r, k, 'p'); }
        else {
          const nr = r + (a === 'D') - (a === 'U'), nk = k + (a === 'R') - (a === 'L');
          if (nr < 0 || nk < 0 || nr >= n || nk >= n) { running = false; feedback(`❌ Robot bi padel z mreže (ukaz ${TOK[a]}). Popravi program in poskusi znova.`, 'bad'); return; }
          cells[r * n + k].classList.remove('bot'); r = nr; k = nk; cells[r * n + k].classList.add('bot');
        }
        setTimeout(step, s.fast ? 120 : 260);
      };
      const finish = () => {
        running = false;
        let wrong = 0, miss = 0;
        painted.forEach((x) => { if (!target.has(x)) { wrong++; const [a, b] = x.split(','); put(+a, +b, 'wrong'); } });
        target.forEach((x) => { if (!painted.has(x)) { miss++; const [a, b] = x.split(','); put(+a, +b, 'miss'); } });
        if (!wrong && !miss) {
          if (s.max && count() > s.max) { napake++; feedback(`Slika je prava! 👍 A program ima ${count()} ukazov, dovoljenih je ${s.max}. Skrajšaj ga z zanko »ponovi«.`, 'hint'); return; }
          done(s.win || '✅ Bravo! Robot je narisal točno pravo sliko.');
        } else {
          const parts = [];
          const f = (n, a, b, c, d) => n === 1 ? a : n === 2 ? b : n < 5 ? c : d;
          if (miss) parts.push(`<b>${miss}</b> ${f(miss, 'polje manjka', 'polji manjkata', 'polja manjkajo', 'polj manjka')} (utripa oranžno)`);
          if (wrong) parts.push(`<b>${wrong}</b> ${f(wrong, 'polje je pobarvano', 'polji sta pobarvani', 'polja so pobarvana', 'polj je pobarvanih')} napačno (rdeče)`);
          feedback('❌ Še ne. ' + parts.join(', ') + '. To je hrošč: poišči, pri katerem ukazu gre robot narobe.', 'bad');
        }
      };
      setTimeout(step, 200);
    };
    draw();
    return { solve: () => { program = s.solution.slice(); draw(); } };
  };

  /* ---- diagram poteka (SVG) ---- */
  const FN = [
    { id: 'z', k: 'o', x: 3.5, y: 9.0, t: 'ZAČETEK' },
    { id: 'i', k: 'r', x: 3.5, y: 7.9, t: 'Izmisli si število', w: 3.9 },
    { id: 'v', k: 'r', x: 3.5, y: 6.8, t: 'Vprašaj: »Tvoj ugib?«', w: 3.9 },
    { id: 'e', k: 'd', x: 3.5, y: 5.35, t: 'ugib = število?' },
    { id: 'l', k: 'd', x: 3.5, y: 3.45, t: 'ugib < število?' },
    { id: 'm1', k: 'r', x: 1.7, y: 1.75, t: 'Izpiši »Več!«', w: 2.7 },
    { id: 'm2', k: 'r', x: 5.3, y: 1.75, t: 'Izpiši »Manj!«', w: 2.7 },
    { id: 'b', k: 'r', x: 8.0, y: 5.35, t: 'Izpiši »Bravo!«', w: 2.9 },
    { id: 'k', k: 'o', x: 8.0, y: 3.85, t: 'KONEC' },
  ];
  function flowSVG() {
    const S = 56, X = (x) => x * S + 10, Y = (y) => (9.6 - y) * S;
    let h = `<svg viewBox="0 0 590 500" class="flow" xmlns="http://www.w3.org/2000/svg"><defs><marker id="ah" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto"><path d="M0,0 L10,4 L0,8 z" fill="#333"/></marker></defs>`;
    const ln = (pts, arrow) => `<polyline points="${pts.map(([x, y]) => X(x) + ',' + Y(y)).join(' ')}" fill="none" stroke="#333" stroke-width="2" ${arrow ? 'marker-end="url(#ah)"' : ''}/>`;
    const lab = (x, y, t) => `<text x="${X(x)}" y="${Y(y)}" class="lab">${t}</text>`;
    h += ln([[3.5, 8.6], [3.5, 8.3]], 1) + ln([[3.5, 7.5], [3.5, 7.2]], 1) + ln([[3.5, 6.4], [3.5, 6.0]], 1);
    h += ln([[5.3, 5.35], [6.55, 5.35]], 1) + lab(5.6, 5.5, 'da') + ln([[8.0, 4.95], [8.0, 4.25]], 1);
    h += ln([[3.5, 4.7], [3.5, 4.1]], 1) + lab(3.65, 4.3, 'ne');
    h += ln([[1.7, 3.45], [1.7, 2.15]], 1) + lab(1.2, 2.7, 'da') + ln([[5.3, 3.45], [5.3, 2.15]], 1) + lab(5.45, 2.7, 'ne');
    h += ln([[1.7, 1.35], [1.7, 0.8], [5.3, 0.8], [5.3, 1.35]], 0) + ln([[1.7, 0.8], [0.3, 0.8], [0.3, 6.8], [1.55, 6.8]], 1);
    FN.forEach((n) => {
      const cx = X(n.x), cy = Y(n.y);
      let shp;
      if (n.k === 'o') shp = `<ellipse cx="${cx}" cy="${cy}" rx="70" ry="22" class="so"/>`;
      else if (n.k === 'r') { const w = (n.w || 3.4) * S; shp = `<rect x="${cx - w / 2}" y="${cy - 22}" width="${w}" height="44" class="sr"/>`; }
      else shp = `<polygon points="${cx},${cy - 36} ${cx + 100},${cy} ${cx},${cy + 36} ${cx - 100},${cy}" class="sd"/>`;
      h += `<g class="node" data-id="${n.id}">${shp}<text x="${cx}" y="${cy + 5}" text-anchor="middle">${n.t}</text></g>`;
    });
    return h + '</svg>';
  }
  window.flowSVG = flowSVG;
  TYPES.trace = (s, c) => {
    const w = $(`<div class="trace"><div class="fl">${flowSVG()}</div><div class="tside"><div class="qa"></div></div></div>`);
    c.appendChild(w);
    const qa = w.querySelector('.qa');
    const nodes = {}; w.querySelectorAll('.node').forEach((g) => (nodes[g.dataset.id] = g));
    let i = 0, waitAns = false;
    const mark = () => { Object.values(nodes).forEach((g) => g.classList.remove('cur')); nodes[s.path[i].n].classList.add('cur'); s.path.slice(0, i).forEach((p) => nodes[p.n].classList.add('was')); };
    function ask() {
      const p = s.path[i];
      if (p.a) {
        waitAns = true;
        qa.innerHTML = `<p><b>${p.q}</b></p><button class="btn ans">da</button> <button class="btn ans">ne</button>`;
        qa.querySelectorAll('.ans').forEach((b) => (b.onclick = () => {
          if (b.textContent === p.a) { waitAns = false; feedback('✅ ' + (p.why || 'Prav.') + ' Zdaj klikni lik, kamor kaže puščica »' + p.a + '«.', ''); qa.innerHTML = `<p>Odgovor: <b>${p.a}</b></p>`; }
          else feedback('❌ Poglej še enkrat: ' + (p.why || ''), 'bad');
        }));
      } else qa.innerHTML = i === 0 ? `<p>Začnemo pri liku, ki je obarvan. Klikni lik, ki pride <b>naslednji</b>.</p>` : `<p>Klikni lik, ki pride <b>naslednji</b>.</p>`;
    }
    Object.values(nodes).forEach((g) => (g.onclick = () => {
      if (i >= s.path.length - 1) return;
      if (waitAns) { feedback('Najprej odgovori na vprašanje: da ali ne?', 'hint'); return; }
      if (g.dataset.id === s.path[i + 1].n) { i++; mark(); if (i === s.path.length - 1) { qa.innerHTML = ''; done('✅ ' + s.win); } else ask(); }
      else { g.classList.add('no'); setTimeout(() => g.classList.remove('no'), 450); feedback('❌ Ne še. Sledi puščici iz obarvanega lika.', 'bad'); }
    }));
    mark(); ask();
    return { solve: () => { i = s.path.length - 1; mark(); qa.innerHTML = ''; } };
  };

  TYPES.guess = (s, c) => {
    const secret = 1 + Math.floor(Math.random() * 100); let tries = 0;
    const w = $(`<div class="guess"><p>Računalnik si je izmislil število od <b>1</b> do <b>100</b>.</p>
      <div class="row"><input type="number" min="1" max="100" inputmode="numeric" placeholder="ugib"><button class="btn go2">Ugibaj</button></div>
      <ul class="hist"></ul></div>`);
    c.appendChild(w);
    const inp = w.querySelector('input'), hist = w.querySelector('.hist');
    const go = () => {
      const v = parseInt(inp.value, 10);
      if (!(v >= 1 && v <= 100)) { feedback('Vpiši celo število od 1 do 100.', 'hint'); return; }
      tries++;
      const r = v === secret ? 'Bravo!' : v < secret ? 'Več!' : 'Manj!';
      hist.insertAdjacentHTML('afterbegin', `<li><b>${v}</b> → ${r}</li>`); inp.value = ''; inp.focus();
      if (v === secret) { w.querySelector('.go2').disabled = true; done(`✅ Uganil/a si v <b>${tries}</b> poskusih. ${tries <= 7 ? 'Odlično, to je pametna strategija!' : 'Namig za naslednjič: vedno ugibaj <b>sredino</b> (50, nato 25 ali 75 …). Tako nikoli ne rabiš več kot 7 poskusov.'}`); }
      else feedback(r === 'Več!' ? '⬆ Število je <b>večje</b>.' : '⬇ Število je <b>manjše</b>.', '');
    };
    w.querySelector('.go2').onclick = go; inp.onkeydown = (e) => { if (e.key === 'Enter') go(); };
    return { solve: () => { hist.insertAdjacentHTML('afterbegin', `<li>Skrito število je bilo <b>${secret}</b>.</li>`); } };
  };

  TYPES.cards = (s, c) => {
    const nums = shuffle(Array.from({ length: 90 }, (_, i) => i + 10)).slice(0, s.n || 8);
    const w = $(`<div class="cards"><div class="deck"></div>
      <div class="memo">V glavi si zapomnim: <span class="mem">nič</span> &nbsp; · &nbsp; Primerjav: <b class="cmp">0</b></div>
      <div class="ctrl"></div></div>`);
    c.appendChild(w);
    const deck = w.querySelector('.deck'), ctrl = w.querySelector('.ctrl'), memEl = w.querySelector('.mem'), cmpEl = w.querySelector('.cmp');
    const cs = nums.map((v) => { const d = $(`<div class="card">?</div>`); deck.appendChild(d); return d; });
    let i = 0, mem = null, cmp = 0;
    function turn() {
      cs[i].textContent = nums[i]; cs[i].classList.add('up');
      if (mem === null) { ctrl.innerHTML = `<button class="btn" data-a="keep">Zapomni si ${nums[i]}</button>`; }
      else ctrl.innerHTML = `<p>Primerjaj: karta <b>${nums[i]}</b> ali v glavi <b>${mem}</b>?</p><button class="btn" data-a="keep">${nums[i]} je večje: zapomni si ${nums[i]}</button> <button class="btn" data-a="drop">${nums[i]} je manjše: zavrzi karto</button>`;
      ctrl.querySelectorAll('button').forEach((b) => (b.onclick = () => act(b.dataset.a)));
    }
    function act(a) {
      const v = nums[i];
      if (mem !== null) {
        const right = v > mem ? 'keep' : 'drop';
        if (a !== right) { feedback(`❌ Pozor: ${v} je ${v > mem ? 'VEČJE' : 'MANJŠE'} od ${mem}. Poskusi znova.`, 'bad'); return; }
        cmp++; cmpEl.textContent = cmp;
      }
      if (a === 'keep') mem = v;
      memEl.textContent = mem; cs[i].classList.add(a === 'keep' ? 'kept' : 'gone');
      feedback(a === 'keep' ? 'Zapomnil/a si novo največje število.' : 'Karto zavržeš, v glavi ostane ' + mem + '.', '');
      i++;
      if (i < nums.length) { ctrl.innerHTML = `<button class="btn go2">Obrni naslednjo karto</button>`; ctrl.querySelector('button').onclick = turn; }
      else { ctrl.innerHTML = ''; done(`✅ Največje število je <b>${mem}</b>. Pri ${nums.length} kartah si naredil/a <b>${cmp}</b> primerjav. Prvo karto si si samo zapomnil/a, vsako naslednjo pa enkrat primerjal/a.`); }
    }
    ctrl.innerHTML = `<button class="btn go2">Obrni prvo karto</button>`; ctrl.querySelector('button').onclick = turn;
    return { solve: () => { cs.forEach((d, k) => { d.textContent = nums[k]; d.classList.add('up'); }); mem = Math.max(...nums); memEl.textContent = mem; ctrl.innerHTML = ''; } };
  };

  /* ---------- tipkovnica (slovenska QWERTZ) ---------- */
  const KB = [['q','w','e','r','t','z','u','i','o','p','š','đ'], ['a','s','d','f','g','h','j','k','l','č','ć','ž'], ['y','x','c','v','b','n','m',',','.','-']];
  const FING = { '1':'lm','2':'lp','3':'ls','4':'lk','5':'lk','6':'dk','7':'dk','8':'ds','9':'dp','0':'dm', q:'lm',a:'lm',y:'lm', w:'lp',s:'lp',x:'lp', e:'ls',d:'ls',c:'ls', r:'lk',f:'lk',v:'lk',t:'lk',g:'lk',b:'lk',
    z:'dk',h:'dk',n:'dk',u:'dk',j:'dk',m:'dk', i:'ds',k:'ds',',':'ds', o:'dp',l:'dp','.':'dp', p:'dm','č':'dm','š':'dm','đ':'dm','ć':'dm','ž':'dm','-':'dm', ' ':'pa' };
  const FNAME = { lm:'levi mezinec', lp:'levi prstanec', ls:'levi sredinec', lk:'levi kazalec', dk:'desni kazalec', ds:'desni sredinec', dp:'desni prstanec', dm:'desni mezinec', pa:'palec' };
  // Če je na računalniku nastavljena angleška razporeditev, tipka Č pošlje »;«.
  const norm = (k) => { k = (k || '').toLowerCase(); return k === ';' ? 'č' : k; };
  function keyboard(digits) {
    const w = $(`<div class="kb"></div>`);
    if (digits) { const d = $(`<div class="kbr rn"></div>`); '1234567890'.split('').forEach((k) => d.appendChild($(`<span class="kk f-${FING[k]}" data-k="${k}">${k}</span>`))); w.appendChild(d); }
    KB.forEach((row, r) => {
      const d = $(`<div class="kbr r${r}"></div>`);
      row.forEach((k) => d.appendChild($(`<span class="kk f-${FING[k]}${k === 'f' || k === 'j' ? ' bump' : ''}" data-k="${esc(k)}">${esc(k.toUpperCase())}</span>`)));
      w.appendChild(d);
    });
    w.appendChild($(`<div class="kbr"><span class="kk f-pa space" data-k=" ">presledek</span></div>`));
    w.mark = (k) => { w.querySelectorAll('.kk').forEach((e) => e.classList.toggle('hot', e.dataset.k === k)); };
    return w;
  }

  // Pritisni označeno tipko. s.keys: niz dovoljenih tipk, s.n: koliko pravilnih, s.min: najmanjša natančnost v %.
  TYPES.keys = (s, c) => {
    const pool = (s.keys || 'asdfjklč').split('');
    const need = s.n || 20, min = s.min || 85;
    const w = $(`<div class="keys"><div class="target"><span class="tkey"></span><span class="tfing"></span></div>
      <div class="kstat">Pravilno: <b class="ok">0</b> / ${need} &nbsp;·&nbsp; Narobe: <b class="no">0</b></div></div>`);
    c.appendChild(w); const kb = keyboard(s.digits || /[0-9]/.test(pool.join(''))); c.appendChild(kb);
    const tk = w.querySelector('.tkey'), tf = w.querySelector('.tfing'), okE = w.querySelector('.ok'), noE = w.querySelector('.no');
    let ok = 0, no = 0, want = '', fin = false;
    const pick = () => { let k; do { k = pool[Math.floor(Math.random() * pool.length)]; } while (k === want && pool.length > 1); want = k;
      tk.textContent = k === ' ' ? '␣' : k.toUpperCase(); tf.textContent = FNAME[FING[k]]; if (s.showKb !== false) kb.mark(k); };
    const onkey = (e) => {
      if (fin || !document.body.contains(w)) { document.removeEventListener('keydown', onkey); return; }
      if (e.key.length !== 1 && e.key !== ';') return;
      e.preventDefault();
      if (norm(e.key) === want) { ok++; okE.textContent = ok; tk.classList.remove('miss'); }
      else { no++; noE.textContent = no; tk.classList.remove('miss'); void tk.offsetWidth; tk.classList.add('miss'); return; }
      if (ok >= need) {
        const acc = Math.round(100 * ok / (ok + no));
        if (acc >= min) { fin = true; kb.mark(''); tk.textContent = '✓'; tf.textContent = ''; done(`✅ Natančnost: <b>${acc} %</b>. ${s.win || 'Odlično!'}`); }
        else { feedback(`Natančnost je ${acc} %, potrebuješ vsaj ${min} %. Začni znova in počasneje. Natančnost je pomembnejša od hitrosti.`, 'bad'); ok = 0; no = 0; okE.textContent = 0; noE.textContent = 0; pick(); }
        return;
      }
      pick();
    };
    document.addEventListener('keydown', onkey); pick();
    feedback('Postavi prste na osnovno vrsto in pritisni označeno tipko. Ne glej na tipkovnico, glej sem.', '');
    return { solve: () => { fin = true; document.removeEventListener('keydown', onkey); kb.mark(''); } };
  };

  // Natipkaj besedilo. s.text, s.min (%), s.save: shrani kot izhodišče, s.compare: primerjaj z izhodiščem.
  const BKEY = 'brihta_tipkanje_izhodisce:' + UID;
  function lev(a, b) {
    const m = a.length, n = b.length; let p = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) { const q = [i]; for (let j = 1; j <= n; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; }
    return p[n];
  }
  TYPES.type = (s, c) => {
    const min = s.min === undefined ? 90 : s.min;
    const w = $(`<div class="typ"><div class="ttext"></div>
      <textarea rows="2" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="Tipkaj tukaj …"></textarea>
      <div class="row"><button class="btn go2">Preveri</button> <span class="small">ali pritisni Enter</span></div></div>`);
    c.appendChild(w);
    const tt = w.querySelector('.ttext'), ta = w.querySelector('textarea'), btn = w.querySelector('.go2');
    tt.innerHTML = [...s.text].map((ch) => `<span>${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('');
    const spans = tt.querySelectorAll('span');
    let t0 = 0, fin = false;
    ta.onpaste = (e) => { e.preventDefault(); feedback('Lepljenje ne šteje. Natipkaj sam/a. 🙂', 'hint'); };
    ta.oninput = () => {
      if (!t0 && ta.value) t0 = Date.now();
      const v = ta.value.replace(/;/g, 'č').replace(/:/g, 'Č');
      spans.forEach((sp, i) => { sp.className = i < v.length ? (v[i] === s.text[i] ? 'tg' : 'tb') : i === v.length ? 'tc' : ''; });
    };
    const check = () => {
      if (fin) return;
      const v = ta.value.replace(/\n/g, '').replace(/;/g, 'č').replace(/:/g, 'Č').trimEnd();
      if (v.length < s.text.length * 0.8) { feedback('Natipkaj celo vrstico do konca, nato klikni Preveri.', 'hint'); return; }
      const acc = Math.max(0, Math.round(100 * (1 - lev(v, s.text) / s.text.length)));
      const sec = Math.max(1, (Date.now() - (t0 || Date.now())) / 1000);
      const wpm = Math.round((v.length / 5) / (sec / 60));
      let msg = `Natančnost: <b>${acc} %</b> &nbsp;·&nbsp; hitrost: <b>${wpm}</b> besed na minuto`;
      if (s.save) { try { if (!localStorage.getItem(BKEY)) localStorage.setItem(BKEY, JSON.stringify({ acc, wpm })); } catch (e) {} }
      if (s.compare) { let b = null; try { b = JSON.parse(localStorage.getItem(BKEY) || 'null'); } catch (e) {}
        if (b) msg += `<br>Na začetku ure: <b>${b.acc} %</b> in <b>${b.wpm}</b> besed na minuto. ${acc >= b.acc ? 'Natančnost se je izboljšala ali ostala enaka. 💪' : 'Natančnost je nižja kot na začetku: upočasni in ne glej tipk.'}`; }
      if (acc >= min) { fin = true; ta.disabled = true; btn.disabled = true; done('✅ ' + msg + (s.win ? '<br>' + s.win : '')); }
      else { feedback(`${msg}<br>❌ Potrebuješ vsaj <b>${min} %</b>. Pobriši in poskusi znova, počasneje.`, 'bad'); ta.value = ''; t0 = 0; ta.oninput(); ta.focus(); }
    };
    btn.onclick = check; ta.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); check(); } };
    ta.oninput(); setTimeout(() => ta.focus(), 50);
    return { solve: () => { fin = true; ta.value = s.text; ta.oninput(); ta.disabled = true; btn.disabled = true; } };
  };

  // Poštevanka s tipkanjem. s.tables: [2,3,...], s.n: koliko pravilnih, s.save/compare: čas
  const TKEY = 'brihta_postevanka_cas:' + UID;
  TYPES.times = (s, c) => {
    const tabs = s.tables || [2, 3, 4, 5], need = s.n || 10;
    const w = $(`<div class="times"><div class="tq"></div>
      <div class="row"><input type="text" inputmode="numeric" autocomplete="off" placeholder="?"><button class="btn go2">OK</button></div>
      <div class="kstat">Pravilno: <b class="ok">0</b> / ${need} &nbsp;·&nbsp; Napak: <b class="no">0</b></div></div>`);
    c.appendChild(w); const kb = keyboard(true); c.appendChild(kb);
    const q = w.querySelector('.tq'), inp = w.querySelector('input'), okE = w.querySelector('.ok'), noE = w.querySelector('.no'), btn = w.querySelector('.go2');
    let a = 0, b = 0, ok = 0, no = 0, t0 = 0, fin = false, last = '';
    const next = () => { let k; do { a = tabs[Math.floor(Math.random() * tabs.length)]; b = 1 + Math.floor(Math.random() * 10); k = a + 'x' + b; } while (k === last); last = k;
      q.innerHTML = `${a} · ${b} = <span class="qm">?</span>`; inp.value = ''; inp.focus(); };
    const go = () => {
      if (fin) return; const v = inp.value.trim(); if (!v) return;
      if (!t0) t0 = Date.now();
      if (parseInt(v, 10) === a * b) { ok++; okE.textContent = ok; feedback('✅ ' + a + ' · ' + b + ' = ' + (a * b), 'ok'); }
      else { no++; noE.textContent = no; feedback(`❌ ${a} · ${b} = <b>${a * b}</b>, ne ${esc(v)}. Pogledaj zaslon, ne tipk.`, 'bad'); }
      if (ok >= need) {
        fin = true; inp.disabled = true; btn.disabled = true;
        const sec = Math.round((Date.now() - t0) / 1000);
        let msg = `Čas: <b>${sec} s</b> &nbsp;·&nbsp; napak: <b>${no}</b>.`;
        if (s.save) { try { localStorage.setItem(TKEY, String(sec)); } catch (e) {} }
        if (s.compare) { let p = null; try { p = parseInt(localStorage.getItem(TKEY), 10); } catch (e) {}
          if (p) msg += ` Prej: <b>${p} s</b>. ${sec < p ? 'Hitrejši/a si! 🚀' : 'Tokrat počasneje, nič hudega: natančnost je pomembnejša.'}`; }
        done('✅ ' + msg + (s.win ? '<br>' + s.win : ''));
        return;
      }
      next();
    };
    btn.onclick = go; inp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
    next(); feedback('Natipkaj rezultat s številkami v zgornji vrsti tipkovnice in pritisni Enter.', '');
    return { solve: () => { fin = true; inp.disabled = true; btn.disabled = true; q.innerHTML = `${a} · ${b} = ${a * b}`; } };
  };

  // Slogi v urejevalniku besedila. s.paras: [[besedilo, slog, zakaj?], ...]; slogi: 'Naslov', 'Naslov 1', 'Naslov 2', 'Navadno'.
  const SLOGI = ['Naslov', 'Naslov 1', 'Naslov 2', 'Navadno'];
  const scls = (st) => 'st' + SLOGI.indexOf(st);
  TYPES.slogi = (s, c) => {
    const styles = s.styles || SLOGI;
    const w = $(`<div class="slogi"><div class="ribbon"><span class="rl">Slogi:</span></div>
      <div class="sdoc"><div class="page"></div><div class="nav"><div class="navh">Podokno za krmarjenje</div><div class="navl"></div></div></div>
      <div class="row"><button class="btn go2">Preveri</button> <span class="small">Klikni odstavek, nato slog zgoraj.</span></div></div>`);
    c.appendChild(w);
    const page = w.querySelector('.page'), navl = w.querySelector('.navl'), rib = w.querySelector('.ribbon'), btn = w.querySelector('.go2');
    const cur = s.paras.map((p) => p[3] || 'Navadno');
    let sel = 0, fin = false;
    const P = s.paras.map((p, i) => { const d = $(`<p class="para" tabindex="0"></p>`); d.textContent = p[0];
      d.onclick = () => { sel = i; draw(); }; page.appendChild(d); return d; });
    const B = styles.map((st) => { const b = $(`<button class="sbtn ${scls(st)}">${st}</button>`);
      b.onclick = () => { if (fin) return; cur[sel] = st; P[sel].classList.remove('wrong'); if (sel < P.length - 1) sel++; draw(); }; rib.appendChild(b); return b; });
    function draw() {
      P.forEach((d, i) => { d.className = 'para ' + scls(cur[i]) + (i === sel && !fin ? ' sel' : '') + (d.classList.contains('wrong') ? ' wrong' : ''); });
      B.forEach((b, k) => b.classList.toggle('on', cur[sel] === styles[k]));
      const h = s.paras.map((p, i) => [p[0], cur[i]]).filter((x) => x[1] !== 'Navadno');
      navl.innerHTML = h.length ? h.map((x) => `<div class="nv ${scls(x[1])}">${esc(x[0])}</div>`).join('') : '<div class="small">Tu se pokažejo naslovi.</div>';
    }
    function why(i) {
      const [t, st, z] = s.paras[i]; if (z) return z;
      if (st === 'Naslov') return `»${esc(t)}« je ime celega besedila na vrhu. Zanj je slog <b>Naslov</b>.`;
      if (st === 'Naslov 1') return `»${esc(t)}« je kratek naslov poglavja. Zanj je slog <b>Naslov 1</b>.`;
      if (st === 'Naslov 2') { let k = i; while (k >= 0 && s.paras[k][1] !== 'Naslov 1') k--;
        return `»${esc(t)}« je manjši del znotraj poglavja »${esc(k >= 0 ? s.paras[k][0] : '')}«. Zanj je slog <b>Naslov 2</b>.`; }
      return `»${esc(t.length > 40 ? t.slice(0, 40) + ' …' : t)}« je cel stavek z razlago, torej navaden odstavek. Zanj je slog <b>Navadno</b>.`;
    }
    btn.onclick = () => {
      if (fin) return;
      const bad = s.paras.map((p, i) => (cur[i] === p[1] ? -1 : i)).filter((i) => i >= 0);
      P.forEach((d, i) => d.classList.toggle('wrong', bad.includes(i)));
      if (!bad.length) { fin = true; draw(); done('✅ ' + (s.win || 'Vsi slogi so pravi. Poglej podokno za krmarjenje: to je zemljevid tvojega besedila.')); return; }
      sel = bad[0]; draw();
      feedback(`❌ Narobe ${bad.length === 1 ? 'je 1 odstavek' : bad.length === 2 ? 'sta 2 odstavka' : bad.length < 5 ? 'so ' + bad.length + ' odstavki' : 'je ' + bad.length + ' odstavkov'} (rdeče). ${why(bad[0])}`, 'bad');
    };
    draw();
    return { solve: () => { s.paras.forEach((p, i) => (cur[i] = p[1])); P.forEach((d) => d.classList.remove('wrong')); fin = true; draw(); } };
  };

  /* ---------- pisi: učenec sam napiše naslove in odstavek, stran preveri obliko in sproti riše slog ----------
     {type:'pisi', id, title, intro, shrani:'ime', pred:[['Narava','Naslov 1'], ...],
      polja:[{slog:'Naslov 1', oznaka, zgled}, {slog:'Navadno', oznaka, zgled, povedi:2, besed:10}], hints}
     Naslov: 1 do 6 besed, z veliko začetnico, brez pike. Odstavek: brez Enter, vsaj »povedi« povedi in »besed« besed.
     Besedilo se shrani v brskalnik (pisiKey), da ga zaslon z <div data-pisi="ime"></div> na drugi strani pokaže znova. */
  const pisiKey = (ime) => 'brihta_pisi:' + UID + ':' + ime;
  const pisiBeri = (ime) => { try { return JSON.parse(localStorage.getItem(pisiKey(ime)) || 'null'); } catch (e) { return null; } };
  TYPES.pisi = (s, c) => {
    const prej = (s.shrani && pisiBeri(s.shrani)) || [];
    const w = $(`<div class="slogi pisi"><div class="sdoc"><div class="pform"></div>
      <div class="nav"><div class="navh">Podokno za krmarjenje</div><div class="navl"></div></div></div>
      <div class="pprev"><div class="navh">Tako bo videti v Wordu</div><div class="page"></div></div>
      <div class="row"><button class="btn go2">Preveri</button></div></div>`);
    c.appendChild(w);
    const form = w.querySelector('.pform'), navl = w.querySelector('.navl'), page = w.querySelector('.page');
    const E = s.polja.map((f, i) => {
      const odst = f.slog === 'Navadno';
      const r = $(`<label class="pf"><span class="pl"><span class="ptag ${scls(f.slog)}">${f.slog}</span> ${f.oznaka}</span>
        ${odst ? '<textarea rows="3"></textarea>' : '<input type="text" maxlength="60">'}</label>`);
      const x = r.querySelector('input,textarea'); x.placeholder = f.zgled ? 'npr. ' + f.zgled : ''; x.value = prej[i] || '';
      x.oninput = () => { x.classList.remove('wrong'); draw(); };
      form.appendChild(r); return x;
    });
    const val = () => E.map((x) => x.value.trim());
    function draw() {
      const v = val();
      page.innerHTML = s.polja.map((f, i) => `<p class="para ${scls(f.slog)}">${v[i] ? esc(v[i]).replace(/\n/g, ' <b class="pil">¶</b><br>') : '<span class="small">…</span>'}</p>`).join('');
      const h = (s.pred || []).concat(s.polja.map((f, i) => [v[i], f.slog]).filter((x) => x[1] !== 'Navadno' && x[0]));
      navl.innerHTML = h.length ? h.map((x) => `<div class="nv ${scls(x[1])}${(s.pred || []).includes(x) ? '' : ' moj'}">${esc(x[0])}</div>`).join('') : '<div class="small">Tu se pokažejo naslovi.</div>';
    }
    const besede = (t) => t.split(/\s+/).filter(Boolean).length;
    const bes = (n) => n + ' ' + (n % 100 === 1 ? 'beseda' : n % 100 === 2 ? 'besedi' : n % 100 === 3 || n % 100 === 4 ? 'besede' : 'besed');
    function napaka(f, t, vse) {
      const ime = f.slog === 'Navadno' ? 'Odstavek' : `Naslov (${f.slog})`;
      if (!t) return `${ime} je še prazen. Napiši ga.`;
      if (f.zgled && t.toLowerCase() === f.zgled.toLowerCase()) return `${ime}: to je primer. Napiši <b>svoje</b> besede.`;
      if (/^[a-zčšžćđ]/.test(t)) return `${ime} se začne z <b>veliko začetnico</b>.`;
      if (f.slog !== 'Navadno') {
        if (/\n/.test(t)) return `${ime} je ena sama vrstica.`;
        if (/[.!?]$/.test(t)) return `${ime} nima pike na koncu. Naslov ni poved, je kažipot.`;
        if (besede(t) > 6) return `${ime} je predolg (${bes(besede(t))}). Naslov je kratek: največ 6 besed. Razlago daj v odstavek.`;
        if (vse.filter((x) => x.toLowerCase() === t.toLowerCase()).length > 1) return 'Dva naslova sta enaka. Vsak del besedila ima svoj naslov.';
        return '';
      }
      if (/\n/.test(t)) return 'V odstavku si pritisnil/a <b>Enter</b> (glej ¶ v predogledu). Odstavek je ena celota: vrstico prelomi Word sam. Enter pobriši.';
      if (!/[.!?]$/.test(t)) return 'Odstavek je iz povedi, zato se konča s <b>piko</b>.';
      const p = (t.match(/[.!?](\s|$)/g) || []).length;
      if (p < (f.povedi || 1)) return `Odstavek ima ${p} ${p === 1 ? 'poved' : 'povedi'}. Napiši vsaj <b>${f.povedi}</b> povedi o svojem naslovu.`;
      if (besede(t) < (f.besed || 1)) return `Odstavek je prekratek (${bes(besede(t))}). Napiši vsaj <b>${f.besed}</b> besed: povej, kaj, kje ali zakaj.`;
      return '';
    }
    w.querySelector('.go2').onclick = () => {
      const v = val(); poskusi++;
      E.forEach((x) => x.classList.remove('wrong'));
      for (let i = 0; i < v.length; i++) {
        const m = napaka(s.polja[i], v[i], v.filter((_, k) => s.polja[k].slog !== 'Navadno'));
        if (m) { E[i].classList.add('wrong'); E[i].focus(); feedback('❌ ' + m, 'bad'); return; }
      }
      if (s.shrani) { try { localStorage.setItem(pisiKey(s.shrani), JSON.stringify(v)); } catch (e) {} }
      E.forEach((x) => (x.readOnly = true));
      done('✅ ' + (s.win || 'Tvoje besedilo je pripravljeno. Naslovi so kratki, odstavek je cel.'));
    };
    draw();
    return { podatki: () => ({ besedilo: val() }),
      solve: TEST ? () => { E.forEach((x, i) => { x.value = s.polja[i].zgled || 'Primer.'; }); draw(); } : null };
  };
  /* ---------- eposta: učenec napiše e-poštno sporočilo, stran preveri zgradbo in bonton ----------
     {type:'eposta', id, title, intro, za:'knjiznica@os-primer.si', start:{za, zadeva, besedilo}, zakleni_za:True,
      prejeto:'<html prejetega sporočila>', kljucne:[['knjig', 'Napiši, za katero knjigo gre.'], ...], besed:12, zgled:{za, zadeva, besedilo}, win, hints}
     Preveri: naslov, zadeva (2 do 8 besed), nagovor v svoji vrstici (ne »hej«), jasen namen (prošnja ali vprašanje),
     bonton (brez kričanja z VELIKIMI črkami in brez !!), pozdrav in ime na koncu. Rešitve ni (zgled samo za preveri.py). */
  TYPES.eposta = (s, c) => {
    const st = s.start || {};
    const w = $(`<div class="eposta">
      ${s.prejeto ? `<div class="mail prejeto"><div class="mbar">📥 Prejeto sporočilo</div><div class="mtxt">${s.prejeto}</div></div>` : ''}
      <div class="mwrap"><div class="mail"><div class="mbar">✉️ ${s.prejeto ? 'Odgovor' : 'Novo sporočilo'}</div>
        <label class="mrow"><span>Za:</span><input class="mza" type="text" autocomplete="off" spellcheck="false"></label>
        <label class="mrow"><span>Zadeva:</span><input class="mzad" type="text" maxlength="90" autocomplete="off"></label>
        ${s.priponka ? `<div class="mrow mpri"><span>Priponka:</span><span class="mchip"></span><button class="btn ghost mpin" type="button">📎 Pripni datoteko</button></div>
        <div class="mdat" hidden><div class="mbar">📁 Moje datoteke: klikni datoteko, ki jo želiš pripeti</div><div class="mdlist"></div></div>` : ''}
        <textarea class="mbody" rows="9" placeholder="Tukaj napiši sporočilo. Vsak del v svojo vrstico (Enter)."></textarea>
        <div class="row"><button class="btn go2">📨 Preveri sporočilo</button></div></div>
      <ul class="mchk"></ul></div></div>`);
    c.appendChild(w);
    const fZa = w.querySelector('.mza'), fZad = w.querySelector('.mzad'), fB = w.querySelector('.mbody'), chk = w.querySelector('.mchk');
    fZa.value = st.za || ''; fZad.value = st.zadeva || ''; fB.value = st.besedilo || '';
    if (s.zakleni_za) fZa.readOnly = true;
    const KRIT = [['za', 'Pravi naslov prejemnika'], ['zadeva', 'Zadeva pove, o čem pišem']].concat(s.priponka ? [['priponka', 'Prava priponka']] : [],
      [['nagovor', 'Vljuden nagovor'], ['namen', 'Jasen namen'], ['bonton', 'Brez kričanja'], ['pozdrav', 'Pozdrav in moje ime']]);
    /* priponka: {datoteke: [['Plakat-Slovenija-Ana.pdf', True], ['Plakat-Avstrija-Ana.pdf', False, 'zakaj ne'], ...]} */
    let pripeta = null;
    const bPin = w.querySelector('.mpin'), mDat = w.querySelector('.mdat'), mChip = w.querySelector('.mchip');
    function narisiChip() {
      if (!mChip) return;
      mChip.innerHTML = pripeta ? `<span class="chip">${ikonaDat(pripeta[0])} ${esc(pripeta[0])} <button type="button" class="chx" title="Odstrani">✖</button></span>` : '<span class="small">(ni priponke)</span>';
      const x = mChip.querySelector('.chx'); if (x) x.onclick = () => { pripeta = null; narisiChip(); };
    }
    if (s.priponka) {
      const lst = w.querySelector('.mdlist');
      shuffle(s.priponka.datoteke).forEach((d) => {
        const b = $(`<button type="button" class="dtile"><span class="dico">${ikonaDat(d[0])}</span><span class="dime">${esc(d[0])}</span></button>`);
        b.onclick = () => { pripeta = d; mDat.hidden = true; narisiChip(); };
        lst.appendChild(b);
      });
      bPin.onclick = () => { mDat.hidden = !mDat.hidden; };
      narisiChip();
    }
    const besede = (t) => t.split(/\s+/).filter(Boolean).length;
    const VEL = /(^|[^A-Za-zČŠŽĆĐčšžćđ])([A-ZČŠŽĆĐ]{4,})(?=$|[^A-Za-zČŠŽĆĐčšžćđ])/;
    const POZ = /(lep pozdrav|lepo pozdravljen|lp\b|hvala|s spoštovanjem)/i;
    function ocena() {
      const za = fZa.value.trim().toLowerCase(), zad = fZad.value.trim(), vr = fB.value.split('\n').map((x) => x.trim()).filter(Boolean);
      const r = {};
      if (!za) r.za = 'Polje <b>Za</b> je prazno. Vanj napiši e-poštni naslov prejemnika.';
      else if (/\s/.test(za)) r.za = 'V e-poštnem naslovu ni presledkov.';
      else if (!za.includes('@')) r.za = 'Naslov nima afne <b>@</b>. Vsak e-poštni naslov ima obliko ime@domena.';
      else if (s.za && za !== s.za.toLowerCase()) r.za = `Naslov ni pravi. Že ena črka narobe in sporočilo ne pride. Natančno prepiši: <b>${esc(s.za)}</b>`;
      if (!zad) r.zadeva = 'Zadeva je prazna. Prejemnik iz zadeve vidi, o čem pišeš, še preden odpre sporočilo.';
      else if (besede(zad.replace(/^re:\s*/i, '')) < 2) r.zadeva = 'Zadeva je prekratka. V <b>2 do 8 besedah</b> povej, o čem je sporočilo.';
      else if (besede(zad) > 8) r.zadeva = 'Zadeva je predolga. Naj ima največ 8 besed. Podrobnosti napiši v sporočilo.';
      const vse = zad + '\n' + vr.join('\n'), m = vse.match(VEL);
      if (m) r.bonton = `Beseda <b>${esc(m[2])}</b> je napisana z VELIKIMI črkami. To pomeni kričanje. Napiši jo z malimi.`;
      else if (/!!|\?\?/.test(vse)) r.bonton = 'Več klicajev ali vprašajev zapored deluje nestrpno. En je dovolj.';
      if (s.priponka) {
        if (!pripeta) r.priponka = 'Pozabil/a si <b>priponko</b>! Klikni <b>📎 Pripni datoteko</b> in izberi pravo datoteko.';
        else if (!pripeta[1]) r.priponka = '📎 ' + esc(pripeta[0]) + ': ' + (pripeta[2] || 'To ni prava datoteka. Preberi ime datoteke še enkrat.') + ' Klikni ✖ in pripni pravo.';
      }
      const prva = vr[0] || '';
      if (!vr.length) r.nagovor = 'Sporočilo je prazno. Začni z nagovorom, npr. »Pozdravljeni,«.';
      else if (/^(hej|hejla|heja|živjo|zivjo|živijo|ej|čau|cau|ojla|halo|hello|hi)\b/i.test(prva)) r.nagovor = `»${esc(prva.split(/[\s,!]/)[0])}« je pozdrav za prijatelje. Odrasli osebi napiši <b>Pozdravljeni</b>, <b>Spoštovani</b> ali <b>Dober dan</b>.`;
      else if (!/^(spoštovan|spostovan|pozdravljen|dober dan|dobro jutro|draga|dragi)/i.test(prva)) r.nagovor = 'Sporočilo začni z <b>nagovorom</b>, npr. »Pozdravljeni,« ali »Spoštovana gospa knjižničarka,«.';
      else if (besede(prva) > 6) r.nagovor = 'Nagovor napiši v <b>svojo vrstico</b>: za njim pritisni Enter in šele nato piši, kaj želiš.';
      let konec = vr.length; // vrstice s pozdravom in imenom
      const zad1 = vr[vr.length - 1] || '', zad2 = vr[vr.length - 2] || '';
      if (vr.length >= 2 && POZ.test(zad2) && !POZ.test(zad1) && besede(zad1) <= 4) konec = vr.length - 2;
      else if (vr.length >= 2 && POZ.test(zad1)) { konec = vr.length - 1; r.pozdrav = 'Pod pozdrav napiši še svoje <b>ime</b> (v novo vrstico). Prejemnik mora vedeti, kdo piše.'; }
      else r.pozdrav = 'Sporočilo konča s <b>pozdravom</b> (npr. Lep pozdrav) in v naslednji vrstici s tvojim <b>imenom</b>.';
      if (!r.pozdrav && !/^[A-ZČŠŽĆĐ]/.test(zad1)) r.pozdrav = 'Ime pod pozdravom napiši z <b>veliko začetnico</b>.';
      const jedro = vr.slice(1, konec).join(' ');
      const kl = (s.kljucne || []).find((k) => !k[0].split('|').some((x) => jedro.toLowerCase().includes(x)));   // 'risb|slik' = katera koli
      if (besede(jedro) < (s.besed || 12)) r.namen = `Osrednji del je prekratek (${besede(jedro)} besed). V vsaj <b>${s.besed || 12} besedah</b> ${s.priponka ? 'povej, kaj pošiljaš (npr. »V priponki vam pošiljam …«).' : 'povej, kaj želiš in zakaj.'}`;
      else if (!/\?|prosim|ali bi|ali lahko|bi lahko|rad bi|rada bi|rad\/a bi|želim|zelim|sporočam|sporocam|potrebujem|hvala za|pošiljam|posiljam|v priponki/i.test(jedro)) r.namen = 'Ne vidim, kaj želiš. Napiši jasno prošnjo ali vprašanje, npr. »Ali lahko …?« ali »Prosim, …«.';
      else if (kl) r.namen = kl[1];
      return r;
    }
    function pokazi(r, prvic) {
      chk.innerHTML = '<li class="mh">Moje sporočilo ima:</li>' + KRIT.map(([k, t]) => `<li class="${prvic ? '' : r[k] ? 'ne' : 'da'}">${prvic ? '⬜' : r[k] ? '❌' : '✅'} ${t}</li>`).join('');
    }
    pokazi({}, true);
    [fZa, fZad, fB].forEach((x) => (x.oninput = () => x.classList.remove('wrong')));
    w.querySelector('.go2').onclick = () => {
      poskusi++;
      const r = ocena(); pokazi(r, false);
      [fZa, fZad, fB].forEach((x) => x.classList.remove('wrong'));
      const prva = KRIT.map((k) => k[0]).find((k) => r[k]);
      if (prva) { const el = prva === 'za' ? fZa : prva === 'zadeva' ? fZad : prva === 'priponka' ? bPin : fB; el.classList.add('wrong'); el.focus(); feedback('❌ ' + r[prva], 'bad'); return; }
      [fZa, fZad, fB].forEach((x) => (x.readOnly = true));
      if (bPin) { bPin.disabled = true; const x = mChip.querySelector('.chx'); if (x) x.remove(); }
      done('✅ ' + (s.win || 'Sporočilo je pripravljeno za pošiljanje: naslov, zadeva, nagovor, namen, pozdrav in ime.'));
    };
    return { podatki: () => ({ za: fZa.value, zadeva: fZad.value, besedilo: fB.value, priponka: pripeta ? pripeta[0] : '' }),
      solve: TEST && s.zgled ? () => { if (s.priponka) { pripeta = s.priponka.datoteke.find((d) => d[1]); narisiChip(); } fZa.value = s.zgled.za || s.za || ''; fZad.value = s.zgled.zadeva || ''; fB.value = s.zgled.besedilo || ''; w.querySelector('.go2').click(); } : null };
  };

  /* Ikona datoteke po končnici (priponka, preimenuj). */
  const IKONE = { jpg: '🖼️', jpeg: '🖼️', png: '🖼️', gif: '🖼️', docx: '📝', doc: '📝', pdf: '📕', pptx: '📊', ppt: '📊', xlsx: '📗', mp3: '🎵', wav: '🎵', mp4: '🎬', sb3: '🐱', txt: '📄' };
  const koncnica = (ime) => { const m = /\.([a-z0-9]{2,4})$/i.exec(ime || ''); return m ? m[1].toLowerCase() : ''; };
  const ikonaDat = (ime) => IKONE[koncnica(ime)] || '📄';

  /* ---------- zabava: arkadna igra za konec ure (Nino, 17. 12. 2026: hitri učenci zadnjih 5 do 7 minut igrajo, učitelj pomaga drugim) ----------
     {type:'zabava', id, title, intro, igra:'lovilec', krogi:[{pravilo:'Ujemi SLIKE', prave:['grad.jpg', ...], napacne:[['spis.docx','To je besedilo.'], ...]}, ...],
      zivljenja:3, junak:'🧺', win, hints}
     Lovilec: besede padajo z neba, s puščicama ← → (ali miško, prstom) premikaš junaka. Ujemi prave (točke, niz), napačna stane srček
     in pove zakaj. Vsakih 8 pravih je nov krog (novo pravilo, hitreje). Brez srčkov: konec igre, rekord, Igraj znova.
     Korak se odklene po prvi končani igri; Brihta odpre korak »Zabava …« šele, ko so rešeni vsi koraki in kviz. */
  TYPES.zabava = (s, c) => {
    const W = 760, H = 430, PAS = 8;
    const w = $(`<div class="zabava">
      <div class="phud"><span class="zsrca"></span><span>⭐ <b class="ztoc">0</b></span><span class="zkrog"></span><span class="sp"></span><span class="small">🏆 rekord: <b class="zrek">0</b></span></div>
      <div class="zpravilo"></div>
      <div class="zokvir"><canvas width="${W}" height="${H}"></canvas>
        <div class="zkarta"><div class="zk1">🎮 ${esc(s.title || 'Igra')}</div><div class="small">Premikaj se s puščicama <b>← →</b> ali z miško. Ujemi samo PRAVE besede!</div>
        <button class="btn go zstart" type="button">▶ Igraj</button></div></div>
      <div class="zgumbi"><button class="btn zl" type="button">◀</button><button class="btn zd" type="button">▶</button></div></div>`);
    c.appendChild(w);
    w.querySelector('.phud').appendChild(gumbZvok());
    const cv = w.querySelector('canvas'), g = cv.getContext('2d'), karta = w.querySelector('.zkarta');
    const elT = w.querySelector('.ztoc'), elK = w.querySelector('.zkrog'), elS = w.querySelector('.zsrca'), elP = w.querySelector('.zpravilo'), elR = w.querySelector('.zrek');
    let rek = beriRekord(s); elR.textContent = rek;
    const ZIV = s.zivljenja || 3, junak = s.junak || '🧺';
    let st = null, raf = 0, zadnji = 0, tipke = {}, odigrano = false;
    function nova() {
      st = { x: W / 2, toc: 0, niz: 0, ziv: ZIV, krog: 0, ujetih: 0, padajo: [], napis: null, cas: 0, naslednja: 0, konec: false };
      pravilo();
    }
    const krog = () => s.krogi[st.krog % s.krogi.length];
    function pravilo() {
      const k = krog();
      elP.innerHTML = `🎯 ${k.pravilo}`; elK.textContent = `Krog ${st.krog + 1}`;
      elP.classList.remove('nov'); void elP.offsetWidth; elP.classList.add('nov');
      st.napis = { t: `Krog ${st.krog + 1}: ${k.pravilo.replace(/<[^>]*>/g, '')}`, d: 2.2 };
    }
    function hud() { elT.textContent = st.toc; elS.textContent = '❤️'.repeat(st.ziv) + '🤍'.repeat(Math.max(0, ZIV - st.ziv)); }
    function spusti() {
      const k = krog(), prava = Math.random() < 0.5;
      const t = prava ? k.prave[Math.floor(Math.random() * k.prave.length)] : k.napacne[Math.floor(Math.random() * k.napacne.length)];
      const besedilo = Array.isArray(t) ? t[0] : t;
      g.font = 'bold 18px system-ui,sans-serif';
      const sir = g.measureText(besedilo).width + 26;
      st.padajo.push({ t: besedilo, why: Array.isArray(t) ? t[1] : '', ok: prava, w: sir, x: 10 + Math.random() * (W - sir - 20), y: -30, v: 55 + st.krog * 14 + Math.random() * 20 });
    }
    function pill(x, y, wd, txt, barva) {
      g.fillStyle = barva; g.beginPath(); g.roundRect(x, y, wd, 34, 17); g.fill();
      g.fillStyle = '#fff'; g.font = 'bold 18px system-ui,sans-serif'; g.textBaseline = 'middle'; g.fillText(txt, x + 13, y + 18);
    }
    function risi() {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1e3a8a'); gr.addColorStop(1, '#0f766e');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 30; i++) g.fillRect((i * 97) % W, (i * 53 + st.cas * 8 * (1 + i % 3)) % H, 2, 2);
      st.padajo.forEach((p) => pill(p.x, p.y, p.w, p.t, p.zadet ? (p.ok ? '#16a34a' : '#dc2626') : '#7c3aed'));
      g.font = '54px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(junak, st.x, H - 14); g.textAlign = 'left';
      if (st.napis) { g.globalAlpha = Math.min(1, st.napis.d); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, H / 2 - 34, W, 60); g.fillStyle = '#fff';
        g.font = 'bold 24px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(st.napis.t, W / 2, H / 2 - 4, W - 30); g.textAlign = 'left'; g.globalAlpha = 1; }
    }
    function korak(t) {
      const dt = Math.min(0.05, (t - zadnji) / 1000 || 0); zadnji = t;
      st.cas += dt;
      const hitrost = 420;
      if (tipke.l) st.x -= hitrost * dt; if (tipke.d) st.x += hitrost * dt;
      st.x = Math.max(30, Math.min(W - 30, st.x));
      if (st.napis) { st.napis.d -= dt; if (st.napis.d <= 0) st.napis = null; }
      st.naslednja -= dt;
      if (st.naslednja <= 0 && !st.napis) { spusti(); st.naslednja = Math.max(0.7, 1.6 - st.krog * 0.15); }
      for (const p of st.padajo) {
        p.y += p.v * dt;
        if (!p.zadet && p.y + 34 >= H - 62 && p.y < H - 20 && st.x > p.x - 22 && st.x < p.x + p.w + 22) {
          p.zadet = true; p.odstrani = st.cas + 0.25;
          if (p.ok) {
            st.niz++; st.ujetih++; const dob = 10 * (st.niz >= 3 ? 2 : 1); st.toc += dob; pisk('ok');
            feedback(`✅ ${esc(p.t)} ${st.niz >= 3 ? '🔥 ×2' : ''}`, 'ok');
            if (st.ujetih % PAS === 0) { st.krog++; pravilo(); pisk('win'); }
          } else {
            st.niz = 0; st.ziv--; pisk('bad');
            feedback(`❌ <b>${esc(p.t)}</b>: ${p.why || 'Ta ne spada k pravilu.'}`, 'bad');
          }
          hud();
        }
      }
      st.padajo = st.padajo.filter((p) => p.y < H + 10 && !(p.odstrani && st.cas > p.odstrani));
      risi();
      if (st.ziv <= 0) return konec();
      raf = requestAnimationFrame(korak);
    }
    function konec() {
      st.konec = true; cancelAnimationFrame(raf);
      const novRek = st.toc > rek; if (novRek) { rek = st.toc; piRekord(s, rek); elR.textContent = rek; }
      karta.innerHTML = `<div class="zk1">${novRek ? '🏆 Nov rekord!' : '🎮 Konec igre'}</div><div>Točke: <b>${st.toc}</b> · prišel/la si do kroga <b>${st.krog + 1}</b></div>
        <button class="btn go zstart" type="button">🔁 Igraj znova</button>`;
      karta.hidden = false; karta.querySelector('.zstart').onclick = zacni;
      if (!odigrano) { odigrano = true; done('🎉 ' + (s.win || 'Bravo! Igraš lahko še naprej in podreš svoj rekord.')); }
    }
    function zacni() { nova(); hud(); karta.hidden = true; zadnji = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(korak); }
    w.querySelector('.zstart').onclick = zacni;
    const kl = (e) => { if (!document.body.contains(w)) { document.removeEventListener('keydown', kl); document.removeEventListener('keyup', kl); cancelAnimationFrame(raf); return; }
      const v = e.type === 'keydown';
      if (e.key === 'ArrowLeft' || e.key === 'a') { tipke.l = v; e.preventDefault(); }
      if (e.key === 'ArrowRight' || e.key === 'd') { tipke.d = v; e.preventDefault(); } };
    document.addEventListener('keydown', kl); document.addEventListener('keyup', kl);
    const mis = (e) => { if (!st || st.konec) return; const r = cv.getBoundingClientRect(), x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left; st.x = x * W / r.width; };
    cv.addEventListener('mousemove', mis); cv.addEventListener('touchmove', (e) => { mis(e); e.preventDefault(); }, { passive: false });
    const drzi = (el, k) => { const on = (v) => (e) => { tipke[k] = v; e.preventDefault(); };
      el.addEventListener('pointerdown', on(true)); ['pointerup', 'pointerleave', 'pointercancel'].forEach((x) => el.addEventListener(x, on(false))); };
    drzi(w.querySelector('.zl'), 'l'); drzi(w.querySelector('.zd'), 'd');
    nova(); risi();
    return { solve: TEST ? () => { odigrano = true; done('🎉 ' + (s.win || 'Bravo!')); } : null };
  };

  /* ---------- preimenuj: učenec datoteki da razumljivo ime (KAJ je v njej + ČIGAVA je), končnica ostane ----------
     {type:'preimenuj', id, title, intro, ime:'IMG_4821.jpg', slika:'🏰' (velik predogled, emoji ali HTML),
      opis:[['grad','Napiši, KAJ je na sliki (grad).'], ...]  (vsaka skupina: podniz, ki mora biti v imenu, in sporočilo),
      vsebina:['grad','risb','slik'] (besede, ki opisujejo vsebino; ostalo šteje za ime), zgled:'Grad-risba-Ana.jpg', win, hints}
     Preveri: ni prazno, brez prepovedanih znakov, končnica ostane, ni staro ali splošno ime, opis vsebine, še ime (lastnik). */
  TYPES.preimenuj = (s, c) => {
    const kon = koncnica(s.ime), staro = s.ime.slice(0, s.ime.length - kon.length - 1);
    const w = $(`<div class="preim"><div class="mail"><div class="mbar">📁 Moje datoteke</div>
      <div class="pwrap"><div class="pprev">${s.slika || ikonaDat(s.ime)}</div>
      <div class="pdesno"><div class="pime">${ikonaDat(s.ime)} <b class="pstaro">${esc(s.ime)}</b></div>
      <label class="small">Novo ime datoteke:</label><input class="pin" type="text" maxlength="80" autocomplete="off" spellcheck="false">
      <div class="row"><button class="btn go2" type="button">✏️ Preimenuj</button></div></div></div></div></div>`);
    c.appendChild(w);
    const inp = w.querySelector('.pin'); inp.value = s.ime;
    let prviFokus = true;   // kot v Windows: ob prvem kliku je označeno ime brez končnice
    inp.onfocus = () => { if (!prviFokus) return; prviFokus = false; setTimeout(() => { try { inp.setSelectionRange(0, Math.max(0, inp.value.lastIndexOf('.'))); } catch (e) {} }, 0); };
    inp.oninput = () => inp.classList.remove('wrong');
    inp.onkeydown = (e) => { if (e.key === 'Enter') w.querySelector('.go2').click(); };
    const SPLOSNO = /^(img|dsc|dokument|document|nova|novi|new|slika|posnetek|untitled|brez ?naslova|datoteka|file|asdf|aaa+|xxx+|test|naloga|risba|moje?|moja)?[\s_\-.\d()]*$/i;
    function napaka(v) {
      if (!v) return 'Ime je prazno. Napiši novo ime datoteke.';
      const zn = /[\\/:*?"<>|]/.exec(v);
      if (zn) return `Znak <b>${esc(zn[0])}</b> v imenu datoteke ni dovoljen. Uporabi črke, številke in vezaj -.`;
      if (koncnica(v) !== kon || v.length <= kon.length + 1) return `Končnica <b>.${esc(kon)}</b> mora ostati na koncu! Po njej računalnik ve, s katerim programom datoteko odpre.`;
      const osn = v.slice(0, v.length - kon.length - 1).trim();
      if (!osn) return 'Pred piko napiši ime.';
      if (koncnica(osn)) return `Končnica je v imenu dvakrat (<b>${esc(osn.slice(osn.lastIndexOf('.')))}.${esc(kon)}</b>). Na koncu naj bo samo ena: <b>.${esc(kon)}</b>`;
      if (osn.toLowerCase() === staro.toLowerCase()) return 'To je še vedno staro ime. Iz njega nihče ne ve, kaj je v datoteki.';
      if (SPLOSNO.test(osn)) return `»${esc(osn)}« ne pove dovolj. Iz imena se mora videti, <b>KAJ</b> je v datoteki in <b>ČIGAVA</b> je.`;
      if (osn.length > 40) return 'Ime je predolgo. Dovolj so 2 do 4 besede, ločene z vezajem -.';
      const mal = osn.toLowerCase();
      const ma = (s.opis || []).find((o) => !mal.includes(o[0]));
      if (ma) return ma[1];
      const vs = s.vsebina || (s.opis || []).map((o) => o[0]);
      const deli = osn.split(/[\s_\-.]+/).filter(Boolean);
      const ime = deli.filter((d) => /[a-zčšžćđ]{2,}/i.test(d) && !vs.some((x) => d.toLowerCase().includes(x)) && !SPLOSNO.test(d));
      if (!ime.length) return 'Dodaj še svoje <b>ime</b>, da prejemnik ve, čigava je datoteka (npr. <b>-Ana</b> na koncu).';
      return '';
    }
    w.querySelector('.go2').onclick = () => {
      const v = inp.value.trim(); poskusi++;
      const m = napaka(v);
      if (m) { inp.classList.add('wrong'); inp.focus(); feedback('❌ ' + m, 'bad'); return; }
      inp.readOnly = true; w.querySelector('.go2').disabled = true;
      const st = w.querySelector('.pstaro'); st.textContent = v; st.classList.add('novo');
      done('✅ ' + (s.win || 'Odlično! Iz imena takoj vidiš, kaj je v datoteki in čigava je.'));
    };
    return { podatki: () => ({ ime: inp.value }), solve: TEST && s.zgled ? () => { inp.value = s.zgled; w.querySelector('.go2').click(); } : null };
  };

  /* <div data-pisi="ime"></div> v html zaslona pokaže besedilo, ki ga je učenec napisal na zaslonu pisi s shrani:'ime'. */
  function pisiPokazi(c) {
    c.querySelectorAll('[data-pisi]').forEach((el) => {
      const v = pisiBeri(el.dataset.pisi), sl = (el.dataset.slogi || '').split(',');
      el.innerHTML = v && v.length ? '<div class="page pisiout">' + v.map((t, i) => `<p class="para ${scls(sl[i] || 'Navadno')}">${esc(t)}</p>`).join('') + '</div>'
        : '<div class="warn">Svojega besedila tukaj ne vidim (morda delaš na drugem računalniku). Vrni se na prejšnji korak ali ga napiši na novo.</div>';
    });
  }

  /* ---------- zrcali: simetrija na mreži z barvami ----------
     {type:'zrcali', title, intro, os:'v'|'h', pol:['..R', ...], obrni:False, demo:False, hints}
       pol = dana polovica (pri 'v' levi stolpci, pri 'h' zgornje vrstice); '.' je prazno polje.
       obrni = dana polovica je desno / spodaj. demo = učenec samo pogleda, kako se zrcali.
     {type:'zrcali', prosto:True, w:12, h:10, os:'v'|'h', barve:'RYGB'}  prosto ustvarjanje, zrcalo riše samo. */
  const BARVE = { R: ['#ef4444', 'rdeča'], Y: ['#facc15', 'rumena'], G: ['#22c55e', 'zelena'], B: ['#3b82f6', 'modra'],
    O: ['#fb923c', 'oranžna'], P: ['#a855f7', 'vijolična'], K: ['#92400e', 'rjava'], C: ['#1f2937', 'črna'] };
  const stevilo = (n, a, b, c) => n === 1 ? a : n === 2 ? b : c;
  /* ---- risar: pisalo kot v Scratchu (pojdi, obrni se, ponovi, spremenljivka dolžina, če, barva pisala) ---- */
  const RBARVA = { g: '#0FBD8C', r: '#E6443C', v: '#9966FF' }, RIME = { g: 'zelena', r: 'rdeča', v: 'vijolična' };
  const VAR = '<span class="vpill">dolžina</span>';
  function rLab(t, zapri) {
    const k = t[0], v = t.slice(1);
    if (t === 'FV') return `pojdi ${VAR} korakov`;
    if (k === 'F') return `pojdi <b>${v}</b> korakov`;
    if (k === 'T') return `obrni se ↻ <b>${v}</b>°`;
    if (k === 'Q') return `obrni se ↺ <b>${v}</b>°`;
    if (k === 'N') return `ponovi <b>${v}</b>-krat`;
    if (k === 'S') return `nastavi ${VAR} na <b>${v}</b>`;
    if (k === 'A') return `spremeni ${VAR} za <b>${v}</b>`;
    if (k === 'I') return `če <span class="opill">${VAR} ${v[0] === '<' ? '&lt;' : '&gt;'} <b>${v.slice(1)}</b></span> potem`;
    if (k === 'E') return 'sicer';
    if (k === 'C') return `nastavi barvo pisala na <span class="cpill" style="background:${RBARVA[v]}"></span> ${RIME[v]}`;
    if (k === 'B') return esc(v);   // klic lastnega bloka (Scratch: Moji bloki)
    return zapri === 'I' ? 'konec če' : 'konec ponovi';
  }
  const rKat = (t) => t[0] === 'N' || t[0] === 'I' || t === 'E' || t === ')' ? 'ctl' : t[0] === 'S' || t[0] === 'A' ? 'var' : t[0] === 'C' ? 'pen' : t[0] === 'B' ? 'moj' : 'mot';
  function rDrevo(tokens) {   // ponovi/če/sicer v drevo; napake v besedah učenca
    let i = 0;
    function blok(top) {
      const out = [];
      while (i < tokens.length) {
        const t = tokens[i++];
        if (t === ')' || t === 'E') { if (top) throw new Error(t === 'E' ? 'Blok »sicer« je lahko samo znotraj »če«.' : 'Preveč blokov »konec«. Pobriši enega.'); out._kon = t; return out; }
        if (t[0] === 'N') { const telo = blok(false); if (!telo._kon) throw new Error('Zanko »ponovi« moraš zapreti z blokom »konec ponovi«.'); if (telo._kon === 'E') throw new Error('Blok »sicer« je lahko samo znotraj »če«, ne v »ponovi«.'); out.push({ n: +t.slice(1), telo }); }
        else if (t[0] === 'I') {
          const telo = blok(false); let sicer = [];
          if (telo._kon === 'E') sicer = blok(false);
          if (!(sicer._kon || telo._kon) || (telo._kon === 'E' && !sicer._kon)) throw new Error('Blok »če« moraš zapreti z blokom »konec če«.');
          if (sicer._kon === 'E') throw new Error('V enem »če« je lahko samo en »sicer«.');
          out.push({ op: t[1], m: +t.slice(2), telo, sicer });
        } else out.push(t);
      }
      return out;
    }
    return blok(true);
  }
  function rTeci(tokens, bloki) {   // izvede program: dogodki za animacijo in črte [x1,y1,x2,y2,barva]; bloki = {ime: [žetoni]} lastni bloki
    const drevo = rDrevo(tokens);
    const defs = {};
    Object.keys(bloki || {}).forEach((k) => { try { defs[k] = rDrevo(bloki[k]); } catch (e) { throw new Error('V bloku »' + k + '«: ' + e.message); } });
    let globina = 0;
    const st = { x: 0, y: 0, h: 90, d: 0, b: 'g', imaD: false }, ev = [], segs = [];
    let koraki = 0;
    const pojdi = (v) => { const r = st.h * Math.PI / 180, nx = st.x + Math.sin(r) * v, ny = st.y - Math.cos(r) * v; const sg = [st.x, st.y, nx, ny, st.b]; segs.push(sg); st.x = nx; st.y = ny; ev.push({ sg, x: nx, y: ny, h: st.h }); };
    function teci(bl) {
      for (const t of bl) {
        if (++koraki > 4000) throw new Error('Program je predolg (pisalo bi risalo predolgo). Zmanjšaj število ponovitev.');
        if (typeof t === 'object' && 'n' in t) { for (let k = 0; k < t.n; k++) teci(t.telo); continue; }
        if (typeof t === 'object') { const res = t.op === '>' ? st.d > t.m : st.d < t.m; ev.push({ pogoj: res }); teci(res ? t.telo : t.sicer); continue; }
        if (t[0] === 'B') {
          const ime = t.slice(1);
          if (!defs[ime]) throw new Error('Blok »' + ime + '« ni definiran.');
          if (++globina > 20) throw new Error('Blok »' + ime + '« kliče samega sebe. Odstrani ga iz njegove definicije.');
          ev.push({ klic: ime }); teci(defs[ime]); globina--; continue;
        }
        const v = +t.slice(1);
        if (t === 'FV') { if (!st.imaD) throw new Error('Spremenljivka dolžina še nima vrednosti. Na začetek daj blok »nastavi dolžina na …«.'); pojdi(st.d); }
        else if (t[0] === 'F') pojdi(v);
        else if (t[0] === 'T' || t[0] === 'Q') { st.h += t[0] === 'T' ? v : -v; ev.push({ x: st.x, y: st.y, h: st.h }); }
        else if (t[0] === 'S' || t[0] === 'A') { st.d = t[0] === 'S' ? v : st.d + v; st.imaD = true; ev.push({ d: st.d }); }
        else if (t[0] === 'C') { st.b = t[1]; ev.push({ b: st.b }); }
      }
    }
    teci(drevo);
    return { ev, segs, imaD: tokens.some((t) => t[0] === 'S') };
  }
  const rKey = (s) => { const q = (v) => Math.round(v * 2) / 2; const a = q(s[0]) + ',' + q(s[1]), b = q(s[2]) + ',' + q(s[3]); return a < b ? a + '|' + b : b + '|' + a; };
  const rSet = (segs) => { const m = new Map(); segs.forEach((s) => { if (Math.hypot(s[2] - s[0], s[3] - s[1]) > 0.1) m.set(rKey(s), s); }); return m; };
  /* ---------- igre (Nino, 10. 12. 2026: ura je bila suhoparna, otroci so samo klikali pravilne odgovore) ---------- */
  // Kratki zvoki (Web Audio), privzeto izklopljeni: v računalnici je 25 učencev. Gumb 🔇/🔊 velja za vse igre na napravi.
  const ZVOK_K = 'brihta_igre_zvok';
  let zvokVkl = (() => { try { return localStorage.getItem(ZVOK_K) === '1'; } catch (e) { return false; } })();
  let actx = null;
  function pisk(vrsta) {
    if (!zvokVkl) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime;
      const ton = (f, z, d, tip) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = tip || 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + z); g.gain.exponentialRampToValueAtTime(0.18, t + z + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + z + d);
        o.connect(g); g.connect(actx.destination); o.start(t + z); o.stop(t + z + d + 0.05); };
      if (vrsta === 'ok') { ton(660, 0, 0.12); ton(880, 0.08, 0.16); }
      else if (vrsta === 'bad') { ton(200, 0, 0.25, 'sawtooth'); }
      else if (vrsta === 'win') { [523, 659, 784, 1047].forEach((f, i) => ton(f, i * 0.12, 0.22)); }
    } catch (e) {}
  }
  function gumbZvok() {
    const b = $(`<button class="btn ghost zvok" type="button" title="Zvok">${zvokVkl ? '🔊' : '🔇'}</button>`);
    b.onclick = () => { zvokVkl = !zvokVkl; b.textContent = zvokVkl ? '🔊' : '🔇'; try { localStorage.setItem(ZVOK_K, zvokVkl ? '1' : '0'); } catch (e) {} pisk('ok'); };
    return b;
  }
  const rekordK = (s) => 'brihta_igre_rekord:' + UID + ':' + decodeURIComponent(location.pathname) + ':' + (s.id || s.title);
  const beriRekord = (s) => { try { return parseInt(localStorage.getItem(rekordK(s)) || '0', 10) || 0; } catch (e) { return 0; } };
  const piRekord = (s, v) => { try { localStorage.setItem(rekordK(s), String(v)); } catch (e) {} };
  function pokaziTocke(el, txt, cls) {
    const p = $(`<span class="pop ${cls || ''}">${txt}</span>`); el.appendChild(p); setTimeout(() => p.remove(), 900);
  }

  /* Poštar: karta (del sporočila) pride na trak, učenec jo klikne v pravi predal (ali tipka 1 do 5) preden poteče čas.
     s.predali: [{k, t, why}], s.karte: [[besedilo, k, why?]], s.n: koliko kart v igri (naključno izbrane), s.zivljenja, s.cas (s na karto).
     Napaka: karta gre vseeno v pravi predal (učenec vidi, kam spada) in pove zakaj; izgubi srček. Brez srčkov: igra znova.
     Točke: 100 + hitrost (do 100), niz 3 pravilnih zapored = ×2. Rekord je samo na napravi. */
  TYPES.postar = (s, c) => {
    const ZIV = s.zivljenja || 4, N = Math.min(s.n || s.karte.length, s.karte.length);
    const w = $(`<div class="postar">
      <div class="phud"><span class="psrc"></span><span class="ptoc">⭐ <b>0</b></span><span class="pniz"></span><span class="pkolk"></span><span class="sp"></span><span class="prek"></span></div>
      <div class="ptrak"><div class="pcas"><i></i></div><div class="pkarta"></div></div>
      <div class="ppredali"></div></div>`);
    c.appendChild(w);
    w.querySelector('.phud').appendChild(gumbZvok());
    const trak = w.querySelector('.ptrak'), karta = w.querySelector('.pkarta'), casEl = w.querySelector('.pcas i'), pred = w.querySelector('.ppredali');
    const srcEl = w.querySelector('.psrc'), tocEl = w.querySelector('.ptoc b'), nizEl = w.querySelector('.pniz'), kolEl = w.querySelector('.pkolk'), rekEl = w.querySelector('.prek');
    const P_ = {};
    s.predali.forEach((p, i) => {
      const b = $(`<button class="ppred" type="button" data-k="${p.k}"><span class="pst">${i + 1}</span><span class="pime">${p.t}</span><span class="pnum">0</span></button>`);
      b.onclick = () => izberi(p.k); pred.appendChild(b); P_[p.k] = b;
    });
    let kup = [], i = 0, ziv = ZIV, toc = 0, niz = 0, zac = 0, cas = 0, tim = null, igra = false, napak = 0, igre = 0;
    const rekord = () => { const r = beriRekord(s); rekEl.innerHTML = r ? `🏆 Rekord: <b>${r}</b>` : ''; };
    function hud() {
      srcEl.textContent = '❤️'.repeat(ziv) + '🤍'.repeat(ZIV - ziv);
      tocEl.textContent = toc; kolEl.textContent = `📨 ${Math.min(i + (igra ? 1 : 0), N)} / ${N}`;
      nizEl.innerHTML = niz >= 3 ? `🔥 <b>${niz}</b> zapored ×2` : niz ? `🔥 ${niz}` : '';
    }
    function zacetek() {
      karta.className = 'pkarta zac';
      karta.innerHTML = `<div>${s.navodilo || 'Pošta prihaja! Vsak del sporočila klikni v pravi predal, preden poteče čas.'}<br><span class="small">Lahko tudi s tipkami ${s.predali.map((_, k) => k + 1).join(', ')}. Hitreje = več točk. 3 pravilni zapored = dvojne točke 🔥</span></div><button class="btn go pstart" type="button">▶ Začni igro</button>`;
      karta.querySelector('.pstart').onclick = igraj;
    }
    function igraj() {
      igre++;
      kup = shuffle(s.karte).slice(0, N); i = 0; ziv = ZIV; toc = 0; niz = 0; napak = 0;
      Object.values(P_).forEach((b) => { b.querySelector('.pnum').textContent = '0'; b.classList.remove('svet', 'narobe'); });
      igra = true; nova();
    }
    function nova() {
      if (!document.body.contains(w)) return;
      const [t] = kup[i];
      karta.className = 'pkarta pride'; karta.innerHTML = `<span class="ptxt">${t}</span>`;
      void karta.offsetWidth; karta.classList.add('tu');
      cas = Math.max(6, (s.cas || 14) - Math.floor(i / 3)); zac = performance.now();
      clearInterval(tim); tim = setInterval(tik, 100); tik(); hud();
    }
    function tik() {
      if (!document.body.contains(w)) { clearInterval(tim); return; }
      const ost = cas - (performance.now() - zac) / 1000;
      casEl.style.width = Math.max(0, ost / cas * 100) + '%';
      casEl.classList.toggle('malo', ost < 3);
      if (ost <= 0) izberi(null);
    }
    function izberi(k) {
      if (!igra) return;
      clearInterval(tim);
      const [t, prav, why] = kup[i], p = s.predali.find((x) => x.k === prav);
      const b = P_[prav];
      if (k === prav) {
        niz++; poskusi++;
        const ost = Math.max(0, cas - (performance.now() - zac) / 1000);
        const dob = Math.round((100 + 100 * ost / cas) * (niz >= 3 ? 2 : 1));
        toc += dob; pisk('ok');
        b.classList.add('svet'); setTimeout(() => b.classList.remove('svet'), 400);
        pokaziTocke(b, '+' + dob, niz >= 3 ? 'x2' : '');
        feedback(`✅ <b>${t}</b> → ${p.t}`, 'ok');
      } else {
        niz = 0; ziv--; napak++; poskusi++; pisk('bad');
        if (k) { P_[k].classList.add('narobe'); setTimeout(() => P_[k].classList.remove('narobe'), 600); }
        b.classList.add('svet'); setTimeout(() => b.classList.remove('svet'), 900);
        feedback(`${k ? '❌' : '⏰ Čas je potekel.'} <b>${t}</b> spada v predal <b>${p.t}</b>. ${why || p.why || ''}`, 'bad');
      }
      b.querySelector('.pnum').textContent = +b.querySelector('.pnum').textContent + 1;
      i++; hud();
      karta.classList.add(k === prav ? 'proc' : 'tres');
      if (ziv <= 0) { igra = false; setTimeout(konec, 700); return; }
      if (i >= N) { igra = false; setTimeout(konec, 500); return; }
      igra = false; setTimeout(() => { igra = true; nova(); }, k === prav ? 450 : 1600);
    }
    function konec() {
      clearInterval(tim);
      const zmaga = ziv > 0, r = beriRekord(s), nov = zmaga && toc > r;
      if (nov) piRekord(s, toc);
      karta.className = 'pkarta zac';
      karta.innerHTML = zmaga
        ? `<div class="pkon">🎉 Vsa pošta je razvrščena!<br>⭐ <b>${toc}</b> točk ${nov ? '· 🏆 <b>NOV REKORD!</b>' : r ? `· rekord ${r}` : ''}<br><span class="small">Zmoreš več? Igraj znova in podri rekord. Ali pa klikni Naslednja naloga.</span></div><button class="btn go2 pstart" type="button">🔁 Igraj znova</button>`
        : `<div class="pkon">💔 Zmanjkalo je srčkov.<br><span class="small">Preberi, zakaj je bilo narobe, in poskusi znova. Karte so vsakič druge.</span></div><button class="btn go pstart" type="button">🔁 Poskusi znova</button>`;
      karta.querySelector('.pstart').onclick = igraj;
      rekord(); hud();
      if (zmaga) { pisk('win'); done(s.win ? '✅ ' + s.win : `✅ Bravo! ${toc} točk.`); }
    }
    const tipke = (e) => {
      if (!document.body.contains(w)) { document.removeEventListener('keydown', tipke); clearInterval(tim); return; }
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= s.predali.length && igra) { e.preventDefault(); izberi(s.predali[n - 1].k); }
    };
    document.addEventListener('keydown', tipke);
    rekord(); hud(); zacetek();
    return { solve: TEST ? () => { igra = false; clearInterval(tim); } : null,
      podatki: () => ({ tocke: toc, napake: napak, iger: igre }) };
  };

  /* Bonton detektiv: v sporočilu poišči napake (klikni jih). Najdena napaka se popravi pred tvojimi očmi.
     s.deli: [ ['dobro besedilo'] | ['slabo', 'popravljeno', 'zakaj'] | '\n' | ['Za:', null, null, 'oznaka'] ]
     Klik na pravilni del: lupa manj (ni konec igre), in pove, zakaj je ta del v redu. Zvezdice glede na zgrešene klike. */
  TYPES.lovec = (s, c) => {
    const vsi = s.deli.filter((d) => Array.isArray(d) && d[1]).length;
    const w = $(`<div class="lovec">
      <div class="phud"><span class="lnaj">🔍 Najdenih: <b>0</b> / ${vsi}</span><span class="lzgr"></span><span class="sp"></span></div>
      <div class="mail lmail"><div class="mbar">${s.glava || '✉️ Sporočilo, ki ga NE smemo poslati'}</div><div class="ltxt"></div></div></div>`);
    c.appendChild(w);
    w.querySelector('.phud').appendChild(gumbZvok());
    const txt = w.querySelector('.ltxt'), najEl = w.querySelector('.lnaj b'), zgrEl = w.querySelector('.lzgr');
    let naj = 0, zgr = 0;
    const deli = s.deli.map((d) => {
      if (d === '\n') { txt.appendChild(document.createElement('br')); return null; }
      if (d[3] === 'oznaka') { txt.appendChild($(`<b class="loz">${d[0]}</b>`)); return null; }
      const sp = $(`<span class="ldel" tabindex="0" role="button">${d[0]}</span>`);
      txt.appendChild(sp); txt.appendChild(document.createTextNode(' '));
      const klik = () => {
        if (sp.classList.contains('popr') || sp.classList.contains('dobr')) return;
        poskusi++;
        if (d[1]) {
          naj++; najEl.textContent = naj; pisk('ok');
          sp.classList.add('ujet');
          setTimeout(() => { sp.innerHTML = d[1]; sp.classList.remove('ujet'); sp.classList.add('popr'); }, 450);
          pokaziTocke(sp, '✔');
          if (naj === vsi) {
            const zv = zgr === 0 ? '⭐⭐⭐' : zgr <= 2 ? '⭐⭐' : '⭐';
            setTimeout(() => { pisk('win'); done(`✅ Vse napake so ujete in popravljene! ${zv}<br>${s.win || 'Zdaj je sporočilo jasno in vljudno.'}`); }, 500);
          } else feedback(`🔍 Ujeto! ${d[2] || ''} Popravljeno v: <b>${d[1]}</b>`, 'ok');
        } else {
          zgr++; napake++; pisk('bad');
          zgrEl.textContent = '❌ zgrešeno: ' + zgr;
          sp.classList.add('dobr');
          feedback(`🙂 <b>${d[0]}</b> je v redu. ${d[2] || 'Ta del lahko ostane. Išči naprej.'}`, 'bad');
        }
      };
      sp.onclick = klik; sp.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); klik(); } };
      return { sp, d };
    }).filter(Boolean);
    return { solve: () => { deli.forEach(({ sp, d }) => { if (d[1]) { sp.innerHTML = d[1]; sp.classList.add('popr'); } }); },
      podatki: () => ({ najdenih: naj, zgresenih: zgr }) };
  };

  /* Slikar: mini Word (6. r, 7. ura Slika in PDF, 11. 12. 2026; Nino: ura je bila suhoparna, naj bo bolj igriva in intuitivna).
     Tri faze na enem zaslonu: 1) sliko iz odložišča povleci (ali klikni sliko, nato črto) k pravemu odstavku,
     2) pomanjšaj jo s krogcem: krogec v kotu ohrani obliko, krogec na stranici jo raztegne (Razveljavi / Ctrl + Z),
     dobra širina je zelena na ravnilu, 3) pod sliko natipkaj vir.
     s.dok: [[besedilo, 'naslov'|'n1'|'n2'|'p'], ...]; s.slika: data URI; s.razmerje: širina/višina slike;
     s.mesto: indeks odstavka, ZA katerim je slika prav; s.zakaj: {indeks: 'zakaj tam ne'};
     s.sirina: [min, max] v px (stran je široka 440 px); s.zacetna: začetna širina (večja od strani);
     s.vir: [[del, ...], ...] skupine malih črk (iz vsake skupine mora biti v viru vsaj en del); s.virImena: ime skupine za odziv;
     s.virResitev: zgled vira; s.podatki: html s podatki ob sliki (levo pod odložiščem). */
  TYPES.slikar = (s, c) => {
    const SW = 440, MIN = (s.sirina || [150, 230])[0], MAX = (s.sirina || [150, 230])[1], R = s.razmerje || 1.2;
    const w = $(`<div class="slikar">
      <div class="sl-faze"><span class="on">1 📍 Mesto</span><span>2 ↘️ Velikost</span><span>3 ✍️ Vir</span></div>
      <div class="sl-trak"><b>W</b><span>Datoteka</span><span>Osnovno</span><span class="on">Vstavljanje</span><span>Postavitev</span><span>Pogled</span></div>
      <div class="sl-del">
        <div class="sl-levo"><div class="sl-odl"><div class="sl-ozn">📋 Odložišče</div><img class="sl-mini" draggable="true" alt="kopirana slika" src="${s.slika}">
          <div class="sl-pomoc">Povleci sliko v dokument, na črto <b>＋</b>.<br><span class="small">Ali: klikni sliko, nato črto.</span></div></div>
          <div class="sl-pod">${s.podatki || ''}</div></div>
        <div class="sl-ovoj"><div class="sl-ravnilo" title="Ravnilo: zeleno = dobra širina slike"><i class="sl-zel"></i><i class="sl-ozn2"></i></div><div class="sl-stran"></div></div>
      </div></div>`);
    c.appendChild(w);
    // odziv je tik nad oknom Worda, da ga učenec vidi tudi, ko je slika velika (feedback() vzame prvi .fb)
    w.insertBefore($('<div class="fb hint">👉 Povleci sliko iz odložišča (levo) na črto <b>＋</b> pod pravim odstavkom.</div>'), w.querySelector('.sl-trak'));
    const stran = w.querySelector('.sl-stran'), mini = w.querySelector('.sl-mini'), odl = w.querySelector('.sl-odl');
    const fazeEl = [...w.querySelectorAll('.sl-faze span')], ravn = w.querySelector('.sl-ravnilo'), oznR = w.querySelector('.sl-ozn2');
    const zel = w.querySelector('.sl-zel'); zel.style.left = (MIN / SW * 100) + '%'; zel.style.width = ((MAX - MIN) / SW * 100) + '%';
    let faza = 0, izbrana = false, fig = null, sl = null, vir = null, sw = s.zacetna || 560, sh = sw / R, dobro = { w: sw, h: sh }, undo = null;
    const nastaviFazo = (f) => { faza = f; fazeEl.forEach((e, i) => { e.classList.toggle('on', i === f); e.classList.toggle('ok', i < f); }); stran.classList.toggle('cone', f === 0); };
    const cone = [];
    const dodajCono = (i) => {
      const z = $(`<div class="sl-cona" data-i="${i}"><span>＋ sem</span></div>`);
      z.ondragover = (e) => { if (faza === 0) { e.preventDefault(); z.classList.add('nad'); } };
      z.ondragleave = () => z.classList.remove('nad');
      z.ondrop = (e) => { e.preventDefault(); z.classList.remove('nad'); spusti(i, z); };
      z.onclick = () => { if (faza !== 0) return; if (!izbrana) { feedback('Najprej klikni sliko v odložišču (levo), nato črto.', 'hint'); return; } spusti(i, z); };
      stran.appendChild(z); cone.push(z);
    };
    const TAG = { naslov: 'sl-nas', n1: 'sl-n1', n2: 'sl-n2', p: 'sl-p' };
    dodajCono(-1);
    s.dok.forEach(([t, k], i) => { stran.appendChild($(`<div class="${TAG[k] || 'sl-p'}">${t}</div>`)); dodajCono(i); });
    nastaviFazo(0);
    mini.onclick = () => { if (faza !== 0) return; izbrana = !izbrana; mini.classList.toggle('izb', izbrana); if (izbrana) feedback('Zdaj klikni črto <b>＋</b> v dokumentu, kamor naj gre slika.', 'hint'); };
    mini.ondragstart = (e) => { if (faza !== 0) { e.preventDefault(); return; } try { e.dataTransfer.setData('text/plain', 'slika'); } catch (x) {} stran.classList.add('vleci'); };
    mini.ondragend = () => stran.classList.remove('vleci');

    function spusti(i, z) {
      izbrana = false; mini.classList.remove('izb'); poskusi++;
      if (i !== s.mesto) {
        z.classList.add('narobe'); setTimeout(() => z.classList.remove('narobe'), 700); pisk('bad');
        feedback('❌ ' + ((s.zakaj || {})[i] || 'Poglej, o čem govori besedilo tik nad črto. Ali slika kaže prav to?'), 'bad');
        return;
      }
      pisk('ok');
      fig = $(`<div class="sl-fig"><div class="sl-okvir"><img alt="slika" src="${s.slika}">
        ${['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].map((h) => `<span class="sl-h ${h}${h.length === 2 ? ' kot' : ''}" data-h="${h}"></span>`).join('')}
        <span class="sl-cez">⚠️ sega čez rob strani</span></div>
        <div class="sl-virvr"><input class="sl-vir" type="text" placeholder="Natipkaj vir: kdo, kje, licenca" autocomplete="off" spellcheck="false"><button class="btn go2 sl-pv" type="button">Preveri vir</button></div>
        <div class="sl-orodja"><button class="btn ghost sl-undo" type="button" hidden>↶ Razveljavi (Ctrl + Z)</button></div></div>`);
      z.after(fig); odl.classList.add('prazno');
      sl = fig.querySelector('.sl-okvir'); vir = fig.querySelector('.sl-vir'); undo = fig.querySelector('.sl-undo');
      fig.querySelectorAll('.sl-h').forEach((h) => { h.onpointerdown = (e) => zgrabi(e, h.dataset.h); });
      undo.onclick = razveljavi;
      fig.querySelector('.sl-pv').onclick = preveriVir;
      vir.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); preveriVir(); } };
      nastaviFazo(1); risi();
      feedback('✅ Prav mesto! Slika je pri odstavku, ki ga pojasni.<br>Ampak je <b>prevelika</b>. Povleci enega od krogcev ob sliki, da bo oznaka na ravnilu v <b>zelenem</b>.', 'ok');
    }
    function risi() {
      if (!sl) return;
      const img = sl.querySelector('img'); img.style.width = sw + 'px'; img.style.height = sh + 'px';
      sl.classList.toggle('cez', sw > SW);
      oznR.style.left = Math.min(100, sw / SW * 100) + '%';
      oznR.className = 'sl-ozn2 ' + (sw >= MIN && sw <= MAX ? 'v' : 'iz');
    }
    const raztegnjena = () => Math.abs((sw / sh) / R - 1) > 0.06;
    function zgrabi(e, h) {
      if (faza !== 1) return;
      e.preventDefault(); sl.classList.add('akt');
      const x0 = e.clientX, y0 = e.clientY, w0 = sw, h0 = sh;
      if (!raztegnjena()) dobro = { w: sw, h: sh };
      const kot = h.length === 2, levo = h.includes('w'), gor = h.includes('n');
      const mv = (ev) => {
        const dx = (ev.clientX - x0) * (levo ? -1 : 1), dy = (ev.clientY - y0) * (gor ? -1 : 1);
        if (kot) { sw = Math.max(40, Math.min(720, w0 + dx)); sh = sw / R; }
        else if (h === 'e' || h === 'w') sw = Math.max(40, Math.min(720, w0 + dx));
        else sh = Math.max(30, Math.min(620, h0 + dy));
        risi();
      };
      const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); if (Math.abs(sw - w0) + Math.abs(sh - h0) > 3) oceni(kot); };
      document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
    }
    function oceni(kot) {
      poskusi++;
      if (raztegnjena()) {
        undo.hidden = false; pisk('bad');
        feedback('❌ Hmelj je zdaj <b>raztegnjen</b>, ni več prave oblike. Vlekel/a si krogec na <b>sredini stranice</b>: ta spremeni samo širino ali samo višino.<br>Klikni <b>↶ Razveljavi</b> in vleci krogec v <b>kotu</b>.', 'bad');
        return;
      }
      undo.hidden = true;
      if (sw > MAX) { feedback(`👍 Oblika je prava. Slika je še ${sw > SW ? 'širša od strani' : 'malo prevelika'}: povleci kot še bolj noter, da pride oznaka na ravnilu v <b>zeleno</b>.`, 'hint'); return; }
      if (sw < MIN) { pisk('bad'); feedback('❌ Zdaj je premajhna: hmelja skoraj ne vidiš. Povleci kot malo nazaj ven, v <b>zeleno</b>.', 'bad'); return; }
      pisk('ok'); nastaviFazo(2); sl.classList.remove('akt'); sl.classList.add('gotovo');
      fig.querySelector('.sl-virvr').classList.add('vidi'); vir.focus();
      feedback('✅ Prava velikost in prava oblika! Zadnja stvar: pod sliko natipkaj <b>vir</b>. Podatke najdeš levo.', 'ok');
    }
    function razveljavi() { if (faza !== 1) return; sw = dobro.w; sh = dobro.h; risi(); undo.hidden = true; feedback('↶ Razveljavljeno. Zdaj primi krogec v <b>kotu</b>.', 'hint'); }
    const tipke = (e) => {
      if (!document.body.contains(w)) { document.removeEventListener('keydown', tipke); return; }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z') && faza === 1) { e.preventDefault(); razveljavi(); }
    };
    document.addEventListener('keydown', tipke);
    function preveriVir() {
      if (faza !== 2) return;
      const v = vir.value.toLowerCase().trim(); poskusi++;
      if (!v) { feedback('Pod sliko še ni nič. Natipkaj vir.', 'hint'); return; }
      const manj = (s.vir || []).map((g, i) => (g.some((d) => v.includes(d)) ? null : (s.virImena || [])[i] || 'del vira')).filter(Boolean);
      if (manj.length) {
        pisk('bad');
        const sam = /internet|google|splet\b/.test(v) ? 'Internet in Google nista avtorja. ' : '';
        feedback(`❌ ${sam}V viru manjka: <b>${manj.join(', ')}</b>. Poglej podatke levo.`, 'bad'); return;
      }
      vir.readOnly = true; vir.classList.add('ok'); fig.querySelector('.sl-pv').hidden = true; nastaviFazo(3);
      pisk('win'); done('✅ ' + (s.win || 'Slika je na pravem mestu, prave velikosti in z virom. Tako to narediš v Wordu!'));
    }
    return {
      solve: () => {
        if (faza === 0) { izbrana = true; spusti(s.mesto, cone[s.mesto + 1]); }
        sw = Math.round((MIN + MAX) / 2); sh = sw / R; risi(); undo.hidden = true;
        nastaviFazo(2); fig.querySelector('.sl-virvr').classList.add('vidi');
        vir.value = s.virResitev || ''; vir.readOnly = true; vir.classList.add('ok'); fig.querySelector('.sl-pv').hidden = true; nastaviFazo(3);
      },
      podatki: () => ({ faza, sirina: Math.round(sw) }),
    };
  };

  /* Arkada: igra iz funkcij (6. do 9. r, 13. ura, 11. 12. 2026). Učenec sestavi glavni program iz klicev funkcij
     (lastnih blokov) in igro takoj igra s puščicama. Program se izvaja dobesedno: bloki pred zanko enkrat, bloki v
     zanki ponavljaj vsako sličico. Zato so napake prave napake programa (pripravi v zanki: točke so ves čas 0;
     padaj pred zanko: predmet se premakne samo enkrat). Po 4 s teka stran pove simptom (ne rešitve).
     s.zacetek, s.zanka: začetni program; s.tools: funkcije v paleti; s.resitev: {zacetek, zanka}; s.cilj: točke za zmago;
     s.potrebne: funkcije, ki morajo biti v programu; s.max: največ blokov; s.locked: program se ne da spreminjati;
     s.izberi: učenec izbere junaka, predmet in nevarnost; s.junak, s.predmet, s.nevarnost: emoji; s.cas: sekund igre. */
  const ARK = {
    pripravi: { ime: 'pripravi', def: [['var', 'nastavi <span class="vpill">točke</span> na <b>0</b>'], ['var', 'nastavi <span class="vpill">življenja</span> na <b>3</b>'], ['mot', 'junak: pojdi na sredino'], ['mot', 'predmet: pojdi na vrh']] },
    junak: { ime: 'premikaj junaka', def: [['ctl', 'če tipka <b>←</b> pritisnjena potem'], ['mot', 'spremeni x za <b>−8</b>', 1], ['ctl', 'če tipka <b>→</b> pritisnjena potem'], ['mot', 'spremeni x za <b>8</b>', 1]] },
    padaj: { ime: 'padaj', def: [['mot', 'predmet: spremeni y za <b>−4</b>'], ['ctl', 'če predmet na dnu potem'], ['mot', 'pojdi na vrh', 1]] },
    ulov: { ime: 'preveri ulov', def: [['ctl', 'če se predmet dotika junaka potem'], ['var', 'spremeni <span class="vpill">točke</span> za <b>1</b>', 1], ['mot', 'predmet: pojdi na vrh', 1]] },
    nevarnost: { ime: 'nevarnost', def: [['mot', 'nevarnost: spremeni y za <b>−5</b>'], ['ctl', 'če se nevarnost dotika junaka potem'], ['var', 'spremeni <span class="vpill">življenja</span> za <b>−1</b>', 1], ['mot', 'nevarnost: pojdi na vrh', 1]] },
    vrti: { ime: 'zavrti junaka', def: [['mot', 'junak: obrni se ↻ <b>15</b>°']] },
    mijav: { ime: 'reci mijav', def: [['pen', 'junak: reci <b>Mijav!</b>']] },
  };
  TYPES.arkada = (s, c) => {
    const W = 480, H = 300, CIL = s.cilj || 5, CAS = s.cas || 40, MAX = s.max || 9;
    const prog = { zacetek: (s.zacetek || []).slice(), zanka: (s.zanka || []).slice() };
    let cilj = 'zanka';
    const skin = { junak: s.junak || '🐱', predmet: s.predmet || '🍎', nevarnost: s.nevarnost || '💣' };
    const IZB = { junak: ['🐱', '🐶', '🦊', '🐸', '🚀', '🧺'], predmet: ['🍎', '⭐', '🍕', '💎', '🍩', '⚽'], nevarnost: ['💣', '👻', '🌵', '⚡', '🦠', '🧊'] };
    const w = $(`<div class="arkada">
      ${s.izberi ? '<div class="aizb"></div>' : ''}
      <div class="arow">
        <div class="aigra"><div class="phud ahud"><span class="atoc">⭐ <b>❓</b> / ${CIL}</span><span class="aziv"></span><span class="acas">⏱ ${CAS}</span><span class="sp"></span></div>
          <canvas width="${W}" height="${H}"></canvas>
          <div class="actrl"><button class="btn go arun" type="button">▶ Zaženi</button><button class="btn ghost astop" type="button" disabled>■ Ustavi</button>
          <span class="sp"></span><button class="btn ghost akey" data-k="L" type="button">◀</button><button class="btn ghost akey" data-k="R" type="button">▶</button></div>
          <div class="small">Junaka premikaš s puščicama <b>←</b> <b>→</b> na tipkovnici (ali z gumboma ◀ ▶).</div></div>
        <div class="akod">
          <span class="sb hat">ko kliknem 🏁</span>
          <div class="aslot" data-s="zacetek"></div>
          <span class="sb ctl">ponavljaj</span>
          <div class="aslot zanka" data-s="zanka"></div>
          <span class="sb ctl kon">konec ponavljaj</span>
          ${s.locked ? '' : `<div class="small">Klikni okvir (pred zanko ali v zanko), nato funkcijo spodaj. Klik na blok v programu ga odstrani. Največ <b>${MAX}</b> blokov.</div><div class="apal"></div>`}
        </div>
      </div>
      <details class="adef"${s.def_odprto ? ' open' : ''}><summary>📖 Kaj naredi vsaka funkcija? (definicije)</summary><div class="adefs"></div></details></div>`);
    c.appendChild(w);
    w.querySelector('.ahud').appendChild(gumbZvok());
    const cv = w.querySelector('canvas'), g = cv.getContext('2d');
    const tocEl = w.querySelector('.atoc b'), zivEl = w.querySelector('.aziv'), casEl = w.querySelector('.acas');
    const bRun = w.querySelector('.arun'), bStop = w.querySelector('.astop');
    const vsi = () => prog.zacetek.concat(prog.zanka);
    const blok = (f) => `<span class="sb moj" data-f="${f}">${ARK[f].ime}</span>`;
    function risiKod() {
      ['zacetek', 'zanka'].forEach((k) => {
        const sl = w.querySelector(`.aslot[data-s="${k}"]`);
        sl.classList.toggle('izbran', !s.locked && cilj === k);
        sl.innerHTML = prog[k].map((f, i) => blok(f).replace('<span ', `<span data-i="${i}" title="Klikni, da odstraniš" `)).join('') || '<span class="aprazno">prazno</span>';
        if (!s.locked) sl.querySelectorAll('.sb').forEach((b) => {
          b.onclick = (e) => { e.stopPropagation(); if (tek) return; prog[k].splice(+b.dataset.i, 1); risiKod(); };
        });
        sl.onclick = () => { if (s.locked) return; cilj = k; risiKod(); };
      });
      const imena = [...new Set((s.tools || []).concat(vsi()))];
      w.querySelector('.adefs').innerHTML = imena.map((f) => `<div class="adf"><span class="sb moj hat">definiraj <span class="mime">${ARK[f].ime}</span></span><br>` +
        ARK[f].def.map(([k, t, z]) => `<span class="sb ${k}"${z ? ' style="margin-left:26px"' : ''}>${t}</span>`).join('<br>') + '</div>').join('');
    }
    if (!s.locked) {
      const pal = w.querySelector('.apal');
      (s.tools || []).forEach((f) => {
        const b = $(`<button class="tool sb moj" type="button">${ARK[f].ime}</button>`);
        b.onclick = () => {
          if (tek) { feedback('Najprej ustavi igro (■ Ustavi), nato spreminjaj program.', 'hint'); return; }
          if (vsi().length >= MAX) { feedback(`Največ ${MAX} blokov. Klikni blok v programu, da ga odstraniš.`, 'hint'); return; }
          prog[cilj].push(f); risiKod();
        };
        pal.appendChild(b);
      });
    }
    if (s.izberi) {
      const iz = w.querySelector('.aizb');
      [['junak', 'Junak'], ['predmet', 'Lovi'], ['nevarnost', 'Nevarnost']].forEach(([k, t]) => {
        const r = $(`<div class="airow"><b>${t}:</b> </div>`);
        IZB[k].forEach((e) => { const b = $(`<button type="button" class="aem${skin[k] === e ? ' on' : ''}">${e}</button>`);
          b.onclick = () => { skin[k] = e; r.querySelectorAll('.aem').forEach((x) => x.classList.toggle('on', x === b)); risi(); }; r.appendChild(b); });
        iz.appendChild(r);
      });
    }
    // ---- stanje igre ----
    const rx = () => 30 + Math.random() * (W - 60);
    let st, tek = false, tim = null, t0 = 0, zadnji = '', diagT = null, sporoceno = false, zmag = false;
    const keys = { L: false, R: false };
    function novo() { st = { tocke: null, ziv: null, hx: W / 2, ix: rx(), iy: 24, nx: rx(), ny: -40, rot: 0, bub: 0, brez: false }; }
    const dotik = (x, y) => Math.abs(x - st.hx) < 36 && Math.abs(y - (H - 34)) < 30;
    const FN = {
      pripravi: () => { st.tocke = 0; st.ziv = 3; st.hx = W / 2; st.iy = 24; st.ix = rx(); st.ny = -40; },
      junak: () => { if (keys.L) st.hx -= 8; if (keys.R) st.hx += 8; st.hx = Math.max(20, Math.min(W - 20, st.hx)); },
      padaj: () => { st.iy += 4 * (s.hitrost || 1); if (st.iy > H - 8) { st.iy = 24; st.ix = rx(); } },
      ulov: () => { if (dotik(st.ix, st.iy)) { if (st.tocke === null) st.brez = true; else { st.tocke++; pisk('ok'); } st.iy = 24; st.ix = rx(); } },
      nevarnost: () => { st.ny += 5; if (st.ny > H - 8) { st.ny = -20; st.nx = rx(); }
        if (dotik(st.nx, st.ny)) { if (st.ziv !== null) { st.ziv--; pisk('bad'); } st.ny = -20; st.nx = rx(); } },
      vrti: () => { st.rot += 15; },
      mijav: () => { st.bub = 25; },
    };
    function risi() {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#cfeaff'); gr.addColorStop(1, '#f2fbff');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = '#7ccf6a'; g.fillRect(0, H - 12, W, 12);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '30px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      g.fillText(skin.predmet, st.ix, st.iy);
      if (vsi().includes('nevarnost') && st.ny > -30) g.fillText(skin.nevarnost, st.nx, st.ny);
      g.save(); g.translate(st.hx, H - 34); g.rotate(st.rot * Math.PI / 180); g.font = '40px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.fillText(skin.junak, 0, 0); g.restore();
      if (st.bub > 0) { g.fillStyle = '#fff'; g.strokeStyle = '#555'; g.lineWidth = 2; g.beginPath(); g.roundRect ? g.roundRect(st.hx + 18, H - 92, 80, 30, 10) : g.rect(st.hx + 18, H - 92, 80, 30); g.fill(); g.stroke();
        g.fillStyle = '#333'; g.font = 'bold 16px sans-serif'; g.fillText('Mijav!', st.hx + 58, H - 77); }
    }
    function hud() {
      tocEl.textContent = st.tocke === null ? '❓' : st.tocke;
      zivEl.textContent = st.ziv === null ? (vsi().includes('nevarnost') ? '❤️ ❓' : '') : st.ziv > 0 ? '❤️'.repeat(st.ziv) : '💔';
      casEl.textContent = '⏱ ' + Math.max(0, Math.ceil(CAS - (tek ? (performance.now() - t0) / 1000 : 0)));
    }
    function diag() {
      const Z = prog.zacetek, L = prog.zanka;
      if (L.includes('pripravi')) return 'Točke ostajajo <b>0</b>, čeprav loviš. Kolikokrat se izvede blok, ki je v zanki ponavljaj?';
      if (!Z.includes('pripravi')) return 'Točke kažejo <b>❓</b>: nihče jim ni dal začetne vrednosti. Katera funkcija pripravi igro, preden se začne?';
      if (Z.includes('padaj') && !L.includes('padaj')) return 'Predmet se je premaknil samo enkrat in obvisel. Bloki pred zanko se izvedejo samo enkrat.';
      if (!L.includes('padaj')) return 'Predmet visi na vrhu in ne pada. Katera funkcija ga premika navzdol?';
      if (!L.includes('junak')) return Z.includes('junak') ? 'Junak tipke prebere samo enkrat, na začetku. Kje mora biti, da jih bere ves čas?' : 'Junak se ne premakne, ko pritisneš puščico. Katera funkcija bere tipke?';
      if (!L.includes('ulov')) return 'Predmet pade skozi junaka in točk ni. Kdo preverja, ali se dotikata?';
      if ((s.potrebne || []).includes('nevarnost') && !L.includes('nevarnost')) return 'Igra deluje, a nevarnosti ni nikjer. Tvoja igra mora imeti tudi nevarnost.';
      return '';
    }
    function zazeni() {
      if (tek) return;
      novo(); zmag = false;
      const kljuc = JSON.stringify(prog); const nov = kljuc !== zadnji; zadnji = kljuc; sporoceno = !nov;
      prog.zacetek.forEach((f) => FN[f]());
      tek = true; bRun.disabled = true; bStop.disabled = false; t0 = performance.now();
      feedback('▶ Igra teče. Lovi ' + skin.predmet + ' s puščicama ← →' + (vsi().includes('nevarnost') ? ', izogibaj se ' + skin.nevarnost : '') + '.', 'hint');
      clearTimeout(diagT);
      diagT = setTimeout(() => { const d = diag(); if (d && tek && !sporoceno) { sporoceno = true; poskusi++; feedback('🐞 ' + d, 'bad'); } }, 4000);
      clearInterval(tim); tim = setInterval(korak, 33);
      try { cv.focus(); } catch (e) {}
    }
    function ustavi(razlog) {
      tek = false; clearInterval(tim); clearTimeout(diagT); bRun.disabled = false; bStop.disabled = true; keys.L = keys.R = false; hud();
      if (zmag) return;
      const d = diag();
      if (d) { if (!sporoceno) { sporoceno = true; poskusi++; feedback('🐞 ' + d, 'bad'); } else feedback('🐞 ' + d + '<br>Popravi program in zaženi znova.', 'bad'); return; }
      if (st.brez) { feedback('🐞 Točke niso imele začetne vrednosti.', 'bad'); return; }
      feedback(razlog === 'ziv' ? '💔 Zmanjkalo je življenj. Program je v redu, poskusi znova!' : razlog === 'cas' ? `⏱ Čas je potekel. Program je v redu, ujeti moraš ${CIL}. Poskusi znova!` : 'Igra je ustavljena. Klikni ▶ Zaženi.', 'hint');
    }
    function korak() {
      if (!document.body.contains(w)) { clearInterval(tim); clearTimeout(diagT); return; }
      prog.zanka.forEach((f) => FN[f]());
      if (st.bub > 0) st.bub--;
      risi(); hud();
      if (st.tocke !== null && st.tocke >= CIL) {
        const manjka = (s.potrebne || []).filter((f) => !vsi().includes(f));
        zmag = !manjka.length && !diag();
        ustavi('zmaga');
        if (zmag) { pisk('win'); done('✅ ' + (s.win || `Ujel/a si ${CIL}! Igra iz funkcij deluje.`)); }
        else { poskusi++; feedback('🐞 ' + (diag() || 'V programu manjka funkcija, ki jo igra potrebuje.'), 'bad'); }
        return;
      }
      if (st.ziv !== null && st.ziv <= 0) { ustavi('ziv'); return; }
      if ((performance.now() - t0) / 1000 >= CAS) ustavi('cas');
    }
    bRun.onclick = zazeni; bStop.onclick = () => ustavi('stop');
    w.querySelectorAll('.akey').forEach((b) => {
      const k = b.dataset.k;
      b.onpointerdown = (e) => { e.preventDefault(); keys[k] = true; }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => { keys[k] = false; };
    });
    const tipke = (e) => {
      if (!document.body.contains(w)) { document.removeEventListener('keydown', tipke); document.removeEventListener('keyup', tipke); return; }
      const k = e.key === 'ArrowLeft' ? 'L' : e.key === 'ArrowRight' ? 'R' : null;
      if (!k) return;
      if (tek) e.preventDefault();
      keys[k] = e.type === 'keydown';
    };
    document.addEventListener('keydown', tipke); document.addEventListener('keyup', tipke);
    novo(); risiKod(); risi(); hud();
    return {
      solve: () => { if (tek) ustavi('stop'); zmag = true; if (s.resitev) { prog.zacetek = s.resitev.zacetek.slice(); prog.zanka = s.resitev.zanka.slice(); } risiKod(); novo(); risi(); },
      podatki: () => ({ tocke: st.tocke, program: JSON.stringify(prog) }),
    };
  };

  TYPES.risar = (s, c) => {
    const tools = s.tools || ['F100', 'T90'];
    const loops = s.loops || [];
    const ui = $(`<div class="gridtask risar">
      <div class="oder"><svg class="platno" viewBox="-200 -200 400 400" xmlns="http://www.w3.org/2000/svg"><g class="cilj"></g><g class="crte"></g><g class="ozn"></g><g class="pis"><polygon points="-9,-11 9,-11 0,13" /></g></svg>
      <div class="monitor" hidden>dolžina <span class="mv">0</span></div></div>
      <div class="side">
        <div class="legend">${s.prosto ? 'Prosto risanje: nariši, kar želiš.' : '<span class="lc"></span> to mora narisati pisalo &nbsp; <span class="lr"></span> narisalo pisalo'}</div>
        <div class="prog sprog" aria-label="Program"></div>
        <div class="tools"></div>
        <div class="row"><button class="btn run">▶ Zaženi</button><button class="btn ghost del">⌫ Briši zadnjega</button><button class="btn ghost clr">Pobriši vse</button></div>
        <div class="count"></div>
      </div></div>`);
    c.appendChild(ui);
    const svg = ui.querySelector('svg'), gC = ui.querySelector('.cilj'), gL = ui.querySelector('.crte'), gO = ui.querySelector('.ozn'), pis = ui.querySelector('.pis');
    const prog = ui.querySelector('.prog'), cnt = ui.querySelector('.count'), mon = ui.querySelector('.monitor'), mv = ui.querySelector('.mv');
    const NS = 'http://www.w3.org/2000/svg';
    const crta = (g, sg, cls, barva) => { const l = document.createElementNS(NS, 'line'); l.setAttribute('x1', sg[0]); l.setAttribute('y1', sg[1]); l.setAttribute('x2', sg[2]); l.setAttribute('y2', sg[3]); l.setAttribute('class', cls); if (barva) { l.style.stroke = barva; if (cls === 'lc') l.style.strokeOpacity = '.3'; } g.appendChild(l); };
    const RBL = s.resitev_bloki || s.bloki;   // lastni bloki v rešitvi
    const resitev = s.prosto ? null : rTeci(s.solution, RBL);
    const cilj = resitev ? rSet(resitev.segs) : new Map();
    const barvna = resitev ? resitev.segs.some((g) => g[4] !== 'g') : false;
    const vse = [...tools, ...(s.start || []), ...(s.solution || []), ...Object.values(s.bloki || {}).flat(), ...Object.values(s.resitev_bloki || {}).flat()];
    if (vse.some((t) => t[0] === 'S' || t === 'FV')) mon.hidden = false;
    function okvir(segs) {
      let a = 0, b = 0, cc = 0, d = 0;
      segs.forEach((g) => { a = Math.min(a, g[0], g[2]); b = Math.min(b, g[1], g[3]); cc = Math.max(cc, g[0], g[2]); d = Math.max(d, g[1], g[3]); });
      const w = Math.max(cc - a, d - b, 160) + 60, mx = (a + cc) / 2, my = (b + d) / 2;
      svg.setAttribute('viewBox', `${mx - w / 2} ${my - w / 2} ${w} ${w}`);
      svg.style.setProperty('--sw', (w / 400).toFixed(3));
    }
    function pisalo(x, y, h) { pis.setAttribute('transform', `translate(${x},${y}) rotate(${h + 180})`); }
    cilj.forEach((g) => crta(gC, g, 'lc', barvna ? RBARVA[g[4]] : null));
    okvir([...cilj.values()]);
    pisalo(0, 0, 90);
    /* skripte: 'glavni' (ko kliknem ▶) in lastni bloki (definiraj ime); uredi = katere skripte učenec sestavlja */
    const kopija = (o) => JSON.parse(JSON.stringify(o || {}));
    let skripte = Object.assign({ glavni: (s.start || []).slice() }, kopija(s.bloki)), running = false, zadnji = null;
    const fixed = !!s.locked;
    const uredi = fixed ? [] : (s.uredi || ['glavni']);
    let akt = uredi[0] || 'glavni';
    const defsOf = () => { const o = {}; Object.keys(skripte).forEach((k) => { if (k !== 'glavni') o[k] = skripte[k]; }); return o; };
    const stBlokov = () => (fixed ? ['glavni'] : uredi).reduce((a, k) => a + (skripte[k] || []).length, 0);
    function skript(tokens) {
      let h = '', d = 0; const sklad = [];
      tokens.forEach((t) => {
        const zamik = (x) => `style="margin-left:${x * 26}px"`;
        if (t === ')') { d = Math.max(0, d - 1); const o = sklad.pop(); h += `<div class="sb ctl kon" ${zamik(d)}>${rLab(t, o)}</div>`; return; }
        if (t === 'E') { h += `<div class="sb ctl kon" ${zamik(Math.max(0, d - 1))}>${rLab(t)}</div>`; return; }
        h += `<div class="sb ${rKat(t)}" ${zamik(d)}>${rLab(t)}</div>`;
        if (t[0] === 'N' || t[0] === 'I') { d++; sklad.push(t[0]); }
      });
      if (d > 0) h += `<div class="sb miss" style="margin-left:${(d - 1) * 26}px">⚠ manjka »${sklad[sklad.length - 1] === 'I' ? 'konec če' : 'konec ponovi'}«</div>`;
      return h;
    }
    function draw() {
      const imena = Object.keys(skripte);
      if (imena.length === 1) {
        const p = skripte.glavni;
        prog.innerHTML = p.length ? '<div class="sb hat">ko kliknem ▶</div>' + skript(p) : '<span class="ph">Tvoj program je prazen. Klikaj bloke spodaj.</span>';
      } else {
        prog.innerHTML = '';
        [...imena.filter((k) => k !== 'glavni'), 'glavni'].forEach((k) => {
          const ured = uredi.includes(k), p = skripte[k];
          const oz = !ured ? (fixed ? '' : '🔒 že narejeno') : uredi.length === 1 ? '✏️ tu sestavljaš' : k === akt ? '✏️ bloki gredo sem' : '👆 klikni, da dodajaš sem';
          const glava = k === 'glavni' ? '<div class="sb hat">ko kliknem ▶</div>' : `<div class="sb moj hat">definiraj <span class="mime">${esc(k)}</span></div>`;
          const el = $(`<div class="skripta${ured ? ' ured' : ' zakl'}${ured && k === akt ? ' akt' : ''}">${oz ? `<div class="sk-oz">${oz}</div>` : ''}${glava}${p.length ? skript(p) : '<span class="ph">prazno</span>'}</div>`);
          if (ured && uredi.length > 1) el.onclick = () => { if (!running && akt !== k) { akt = k; draw(); } };
          prog.appendChild(el);
        });
      }
      cnt.innerHTML = `Blokov: <b>${stBlokov()}</b>${s.max ? ` &nbsp;(največ ${s.max})` : ''} &nbsp;<span class="small">Šteje vsak blok, tudi »konec«${imena.length > 1 ? ', glava »definiraj« ne' : ''}.</span>`;
    }
    const tb = ui.querySelector('.tools');
    const gumb = (t, html, kat) => { const b = $(`<button class="btn tool sb ${kat}">${html}</button>`); b.onclick = () => { if (!running) { skripte[akt].push(t); draw(); } }; tb.appendChild(b); };
    if (!fixed) {
      tools.forEach((t) => gumb(t, t === ')' ? 'konec' : rLab(t), rKat(t) + (t === ')' || t === 'E' ? ' kon' : '')));
      loops.forEach((m) => gumb('N' + m, rLab('N' + m), 'ctl'));
      if (loops.length && !tools.includes(')')) gumb(')', 'konec ponovi', 'ctl kon');
      tb.appendChild($(`<div class="tiphelp">Bloki se dodajajo na konec programa. Vse med »${tools.some((t) => t[0] === 'I') ? 'ponovi« ali »če' : 'ponovi'}« in »konec« je znotraj.${uredi.length > 1 ? ' Klikni skripto, da izbereš, kam gredo bloki.' : ''}</div>`));
    } else { ui.querySelector('.del').hidden = true; ui.querySelector('.clr').hidden = true; }
    ui.querySelector('.del').onclick = () => { if (!running) { skripte[akt].pop(); draw(); } };
    ui.querySelector('.clr').onclick = () => { if (!running) { skripte[akt] = []; draw(); gL.innerHTML = ''; gO.innerHTML = ''; pisalo(0, 0, 90); mv.textContent = '0'; } };
    ui.querySelector('.run').onclick = () => {
      if (running) return;
      if (!skripte.glavni.length) { feedback(Object.keys(skripte).length > 1 ? 'Glavni program (ko kliknem ▶) je prazen. Pisalo izvede samo, kar je pod »ko kliknem ▶«.' : 'Program je prazen. Klikni nekaj blokov.', 'hint'); return; }
      const kljuc = JSON.stringify(skripte);
      if (zadnji !== null && zadnji === kljuc && !s.prosto && !s.locked) { feedback('✋ Ta program si že preizkusil/a. Spremeni nekaj, preden ga zaženeš znova.', 'hint'); return; }
      zadnji = kljuc;
      let r;
      try { r = rTeci(skripte.glavni, defsOf()); } catch (e) { feedback('❌ ' + e.message, 'bad'); return; }
      poskusi++;
      gL.innerHTML = ''; gO.innerHTML = ''; running = true; mv.textContent = '0';
      okvir([...cilj.values(), ...r.segs]);
      pisalo(0, 0, 90);
      let i = 0; const zam = Math.max(12, Math.min(220, 2600 / Math.max(1, r.ev.length)));
      const step = () => {
        if (i >= r.ev.length) return finish();
        const e = r.ev[i++];
        if (e.sg) crta(gL, e.sg, 'lr', RBARVA[e.sg[4]]);
        if ('h' in e) pisalo(e.x, e.y, e.h);
        if ('d' in e) { mv.textContent = e.d; mon.classList.remove('blisk'); void mon.offsetWidth; mon.classList.add('blisk'); }
        setTimeout(step, 'd' in e || 'b' in e || 'pogoj' in e || 'klic' in e ? 30 : zam);
      };
      const finish = () => {
        running = false;
        const moje = rSet(r.segs);
        if (s.prosto || s.locked) { if (moje.size >= (s.prosto ? 3 : 1)) done(s.win || '✅ Lepo! Program je narisal sliko.'); else feedback('Nariši vsaj 3 črte.', 'hint'); return; }
        let miss = 0, wrong = 0, barva = 0;
        cilj.forEach((g, k) => { if (!moje.has(k)) { miss++; crta(gO, g, 'lm'); } else if (moje.get(k)[4] !== g[4]) { barva++; crta(gO, g, 'lb'); } });
        moje.forEach((g, k) => { if (!cilj.has(k)) { wrong++; crta(gO, g, 'lw'); } });
        if (!miss && !wrong && !barva) {
          if (s.max && stBlokov() > s.max) { napake++; feedback(`Slika je prava! 👍 A program ima ${stBlokov()} blokov, dovoljenih je ${s.max}. Skrajšaj ga.`, 'hint'); return; }
          done(s.win || '✅ Bravo! Pisalo je narisalo točno pravo sliko.');
        } else {
          const f = (n, a, b, cc, d) => n === 1 ? a : n === 2 ? b : n < 5 ? cc : d;
          const parts = [];
          if (miss) parts.push(`<b>${miss}</b> ${f(miss, 'črta manjka', 'črti manjkata', 'črte manjkajo', 'črt manjka')} (oranžno)`);
          if (wrong) parts.push(`<b>${wrong}</b> ${f(wrong, 'črta je odveč ali na napačnem mestu', 'črti sta odveč ali na napačnem mestu', 'črte so odveč ali na napačnem mestu', 'črt je odveč ali na napačnem mestu')} (rdeče črtkano)`);
          if (barva) parts.push(`<b>${barva}</b> ${f(barva, 'črta je na pravem mestu, a napačne barve', 'črti sta na pravem mestu, a napačne barve', 'črte so na pravem mestu, a napačne barve', 'črt je na pravem mestu, a napačne barve')} (obkroženo)`);
          let t = '❌ Še ne. ' + parts.join(', ') + '.';
          if (barva && !miss && !wrong) t += ' Oblika je prava! Preveri pogoj »če« in kje se barva nastavi.';
          else if (!miss && wrong && moje.size > cilj.size) t += ' Morda zanka ponovi preveč krat.';
          else if (miss && !wrong) t += ' Morda zanka ponovi premalo krat.';
          else t += ' Poglej, kje pisalo prvič zavije narobe: tam je hrošč 🐞.';
          feedback(t, 'bad');
        }
      };
      setTimeout(step, 150);
    };
    draw();
    return {
      solve: s.prosto ? null : () => { skripte = Object.assign({ glavni: s.solution.slice() }, kopija(RBL)); draw(); },
      podatki: () => Object.assign({ program: skripte.glavni.join(' ') }, Object.keys(skripte).length > 1 ? { bloki: defsOf() } : {}),
    };
  };

  TYPES.zrcali = (s, c) => {
    const V = (s.os || 'v') === 'v';
    let W, H, dano = [];
    if (s.prosto) { W = s.w || 12; H = s.h || 10; for (let r = 0; r < H; r++) dano.push('.'.repeat(W)); }
    else if (V) { const k = s.pol[0].length; W = 2 * k; H = s.pol.length; dano = s.pol.map((v) => s.obrni ? '.'.repeat(k) + [...v].reverse().join('') : v + '.'.repeat(k)); }
    else { const k = s.pol.length; W = s.pol[0].length; H = 2 * k;
      dano = s.obrni ? s.pol.map(() => '.'.repeat(W)).concat(s.pol.slice().reverse()) : s.pol.concat(s.pol.map(() => '.'.repeat(W))); }
    const zr = (r, q) => V ? [r, W - 1 - q] : [H - 1 - r, q];
    const D = (r, q) => dano[r][q];
    const cilj = (r, q) => { if (D(r, q) !== '.') return '.'; const [a, b] = zr(r, q); return D(a, b); };
    const mojaStran = (r, q) => s.prosto ? true : V ? (s.obrni ? q < W / 2 : q >= W / 2) : (s.obrni ? r < H / 2 : r >= H / 2);
    const rabljene = s.prosto ? (s.barve || 'RYGB').split('') : [...new Set(dano.join('').replace(/\./g, ''))];
    const M = Array.from({ length: H }, () => Array(W).fill('.'));
    let barva = rabljene[0], fin = false;
    const nap = { mesto: 0, barva: 0, manjka: 0, prerisal: 0 };   // kolikokrat je Preveri našel to vrsto napake (za poročilo)

    const cs = Math.max(26, Math.min(48, Math.floor((Math.min(window.innerWidth, 980) - 70) / W), Math.floor((window.innerHeight - 200) / H)));
    const wrap = $(`<div class="zr ${V ? 'zv' : 'zh'}" style="--zc:${cs}px"></div>`);
    const g = $(`<div class="zg" style="grid-template-columns:repeat(${W},var(--zc))"></div>`);
    const celice = [];
    for (let r = 0; r < H; r++) for (let q = 0; q < W; q++) {
      const d = $('<div class="zcell"></div>'); d._r = r; d._q = q;
      if (V && q === W / 2 - 1) d.classList.add('ax-r');
      if (!V && r === H / 2 - 1) d.classList.add('ax-b');
      if (D(r, q) !== '.') { d.style.background = BARVE[D(r, q)][0]; d.classList.add('dano'); }
      else if (!mojaStran(r, q)) d.classList.add('tuja');
      g.appendChild(d); celice.push(d);
    }
    const cel = (r, q) => celice[r * W + q];
    const ozadje = $(`<div class="zaxis ${V ? 'v' : 'h'}"></div>`);
    const gw = $('<div class="zgw"></div>'); gw.appendChild(g); gw.appendChild(ozadje);
    wrap.appendChild(gw);

    const side = $('<div class="zside"></div>');
    let pal = null;
    if (!s.demo && (rabljene.length > 1 || s.prosto)) {
      pal = $('<div class="zpal"><div class="small">Izberi barvo:</div></div>');
      rabljene.concat(['_']).forEach((k) => {
        const b = $(k === '_' ? '<button class="zsw radir" title="Radirka">🧽<span>briši</span></button>'
          : `<button class="zsw" style="--b:${BARVE[k][0]}" title="${BARVE[k][1]}"><i></i><span>${BARVE[k][1]}</span></button>`);
        b._k = k; b.onclick = () => { barva = k; pal.querySelectorAll('.zsw').forEach((x) => x.classList.toggle('on', x === b)); };
        if (k === barva) b.classList.add('on');
        pal.appendChild(b);
      });
      side.appendChild(pal);
    }
    const bPrev = s.demo ? $('<button class="btn go2 zrun">▶ Poglej, kako</button>')
      : $(`<button class="btn go2 zrun">${s.prosto ? '✔ Končal/a sem' : '✔ Preveri'}</button>`);
    const bBrisi = $('<button class="btn ghost">🗑️ Začni znova</button>');
    const vr = $('<div class="row"></div>'); vr.appendChild(bPrev); if (!s.demo) vr.appendChild(bBrisi);
    side.appendChild(vr);
    side.appendChild($(`<div class="small">${s.demo ? '' : s.prosto
      ? 'Riši kjerkoli. Zrcalo na drugi strani črte nariše sliko samo. Lahko vlečeš s prstom ali z miško.'
      : 'Klikni kvadratek, da ga pobarvaš. Še en klik ga pobriše. Lahko tudi vlečeš.'}</div>`));
    wrap.appendChild(side);
    c.appendChild(wrap);

    function narisi(r, q) {
      const d = cel(r, q), k = M[r][q];
      if (D(r, q) !== '.') return;
      d.style.background = k === '.' ? '' : BARVE[k][0];
      d.classList.remove('zx', 'zo', 'zm');
    }
    function postavi(r, q, k) {
      M[r][q] = k; narisi(r, q);
      if (s.prosto) { const [a, b] = zr(r, q); if (a !== r || b !== q) { M[a][b] = k; narisi(a, b); } }
    }
    // risanje: klik ali vlečenje (miška, prst)
    let vlecem = null;
    const naCeli = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el._r !== undefined && el.classList.contains('zcell') ? el : null; };
    function dotik(d, zacetek) {
      if (fin || s.demo) return;
      const r = d._r, q = d._q;
      if (D(r, q) !== '.') { if (zacetek) feedback('Ta del je že narisan. Riši na <b>drugi strani</b> črte. ' + (V ? (s.obrni ? '👈' : '👉') : (s.obrni ? '👆' : '👇')), 'hint'); return; }
      if (!mojaStran(r, q)) { if (zacetek) feedback('Na tej strani je lik. Riši na <b>prazni strani</b> črte.', 'hint'); return; }
      if (zacetek) vlecem = (barva === '_' || M[r][q] === barva) ? '.' : barva;
      if (vlecem !== null && M[r][q] !== vlecem) postavi(r, q, vlecem);
    }
    g.addEventListener('pointerdown', (e) => { const d = naCeli(e); if (!d) return; e.preventDefault(); dotik(d, true); });
    g.addEventListener('pointermove', (e) => { if (vlecem === null) return; const d = naCeli(e); if (d) dotik(d, false); });
    window.addEventListener('pointerup', () => { vlecem = null; });
    g.addEventListener('pointercancel', () => { vlecem = null; });

    bBrisi.onclick = () => { if (fin && !s.prosto) return; for (let r = 0; r < H; r++) for (let q = 0; q < W; q++) if (M[r][q] !== '.') postavi(r, q, '.'); feedback('Mreža je prazna. Začni znova.', ''); };

    function resitevNarisi() { for (let r = 0; r < H; r++) for (let q = 0; q < W; q++) { M[r][q] = cilj(r, q); narisi(r, q); } }

    bPrev.onclick = () => {
      if (s.demo) {
        if (fin) return; fin = true; bPrev.disabled = true;
        const red = []; for (let r = 0; r < H; r++) for (let q = 0; q < W; q++) if (cilj(r, q) !== '.') red.push([r, q]);
        red.sort((a, b) => (V ? Math.abs(a[1] - W / 2) - Math.abs(b[1] - W / 2) : Math.abs(a[0] - H / 2) - Math.abs(b[0] - H / 2)));
        red.forEach(([r, q], i) => setTimeout(() => {
          const [a, b] = zr(r, q); cel(a, b).classList.add('par'); M[r][q] = cilj(r, q); narisi(r, q); cel(r, q).classList.add('par');
          setTimeout(() => { cel(a, b).classList.remove('par'); cel(r, q).classList.remove('par'); }, 380);
          if (i === red.length - 1) setTimeout(() => done('✅ ' + (s.win || 'Vsak kvadratek ima svoj par. Par je <b>enako daleč</b> od črte, le na drugi strani.')), 450);
        }, 120 + i * 420));
        return;
      }
      if (fin && !s.prosto) return;
      if (s.prosto) {
        const n = M.flat().filter((k) => k !== '.').length;
        if (n < 8) { feedback(`Nariši še malo. Pobarvaj vsaj 8 kvadratkov (zdaj ${n}).`, 'hint'); return; }
        done('✅ ' + (s.win || 'Čudovito! Tvoja slika je simetrična. Shranjena je za učitelja.')); return;
      }
      poskusi++;
      let napMesto = 0, napBarva = 0, manjka = 0, prerisal = true, imaKaj = false;
      for (let r = 0; r < H; r++) for (let q = 0; q < W; q++) {
        if (!mojaStran(r, q)) continue;
        const t = cilj(r, q), m = M[r][q], d = cel(r, q);
        d.classList.remove('zx', 'zo', 'zm');
        if (m !== '.') imaKaj = true;
        if (m !== '.' && t === '.') { napMesto++; d.classList.add('zx'); }
        else if (m !== '.' && m !== t) { napBarva++; d.classList.add('zo'); }
        else if (m === '.' && t !== '.') manjka++;
        // je lik samo prerisal (premaknil), ne zrcalil?
        const pr = V ? (s.obrni ? D(r, q + W / 2) : D(r, q - W / 2)) : (s.obrni ? D(r + H / 2, q) : D(r - H / 2, q));
        if (pr !== m) prerisal = false;
      }
      if (!napMesto && !napBarva && !manjka) {
        fin = true; celice.forEach((d) => d.classList.add('zok'));
        done('✅ ' + (s.win || 'Odlično! Slika je simetrična.')); return;
      }
      if (prerisal && napMesto) nap.prerisal++;
      else { if (napMesto) nap.mesto++; if (napBarva) nap.barva++; if (!napMesto && !napBarva && manjka) nap.manjka++; }
      const sim = (V ? 'v isti vrsti' : 'v istem stolpcu');
      let t;
      if (!imaKaj) t = 'Mreža na tvoji strani je še prazna. Začni pri kvadratkih, ki se dotikajo črte.';
      else if (prerisal && napMesto) t = '🪞 Lik si samo <b>prerisal/a</b>. Zrcalo ga obrne: kar je pri črti, ostane pri črti. Kar je daleč od črte, je daleč tudi na drugi strani.';
      else if (napMesto) t = `✖ ${stevilo(napMesto, 'En kvadratek je', 'Dva kvadratka sta', napMesto + ' kvadratkov je')} na napačnem mestu (označeno s ✖). Par mora biti <b>enako daleč od črte</b> in ${sim}. Preštej kvadratke do črte.`;
      else if (napBarva) t = `🎨 Mesto je pravo, <b>barva pa ne</b> (${stevilo(napBarva, 'en obkrožen kvadratek', 'dva obkrožena kvadratka', napBarva + ' obkroženih kvadratkov')}). V zrcalu ima par enako barvo.`;
      else t = `Skoraj! Manjka še ${stevilo(manjka, 'en kvadratek', 'dva kvadratka', manjka + ' kvadratkov')}. Poišči kvadratek na liku, ki še nima para.`;
      if (napMesto && napBarva) t += ` Tudi barva ni prava pri ${napBarva} (obkroženo).`;
      if ((napMesto || napBarva) && manjka) t += ` Manjka še ${manjka}.`;
      feedback('❌ ' + t, 'bad');
    };
    if (!s.hints && !s.demo && !s.prosto) s.hints = [
      `Izberi en kvadratek lika. Preštej, koliko kvadratkov je oddaljen od črte.`,
      `Njegov par je na drugi strani črte, <b>enako daleč</b> od nje, ${V ? 'v isti vrsti' : 'v istem stolpcu'}.`,
      'Začni s kvadratki, ki se dotikajo črte: njihov par se črte tudi dotika.'];
    bHint.hidden = !(s.hints || []).length || cur < best;
    return {
      solve: s.demo || s.prosto ? null : () => { resitevNarisi(); fin = true; celice.forEach((d) => d.classList.remove('zx', 'zo')); },
      podatki: () => ({ os: V ? 'v' : 'h', w: W, h: H, dano: dano, moje: M.map((v) => v.join('')), prosto: !!s.prosto, napake: nap }),
    };
  };

  /* Lupa: klik na sliko v razlagi ali navodilu (ne v odgovoru) jo poveča čez cel zaslon. */
  card.addEventListener('click', (e) => {
    const m = e.target.closest('.mini'); if (!m || m.closest('button, .opt')) return;
    const st = getComputedStyle(m).gridTemplateColumns.split(' ').length;
    const vr = Math.ceil(m.querySelectorAll('span:not(.os)').length / st);
    const v = Math.max(24, Math.floor(Math.min((window.innerWidth * 0.9) / st, (window.innerHeight - 120) / vr)));
    const k = m.cloneNode(true); k.style.setProperty('--m', v + 'px');
    const o = $('<div class="lupa" role="dialog" aria-label="Povečana slika"></div>');
    o.appendChild(k); o.appendChild($('<button class="zapri">✕ Zapri</button>'));
    const zapri = () => { o.remove(); document.removeEventListener('keydown', esc_); };
    const esc_ = (ev) => { if (ev.key === 'Escape') zapri(); };
    o.onclick = zapri; document.addEventListener('keydown', esc_);
    document.body.appendChild(o);
  });

  tell('zacetek');
  function zacni() {
    if (IZD && UID) {
      const ime = PROFIL.display_name || PROFIL.username || '';
      document.querySelector('header').appendChild($(`<div class="kdo" title="Tvoje delo se shranjuje za učitelja.">💾 ${esc(PROFIL.emoji || '👤')} ${esc(ime)}</div>`));
      zabelezi('_zacetek', -1, { naslov: 'Odprl/a stran', vrsta: 'zacetek', stanje: 'odprto' });
    }
    show(cur);
  }
  if (IZD && !UID) {
    document.querySelector('footer').hidden = true;
    card.innerHTML = `<div class="gate"><div class="big-ic">🔐</div><h2>Najprej se prijavi</h2>
      <p class="big">Tvoje risbe se shranijo za učitelja. Zato se moraš prijaviti.</p>
      <p>Na Brihti zgoraj desno klikni <b>Prijava</b> in vpiši svoje ime in geslo.<br>Nato klikni zeleni gumb.</p>
      <button class="btn go" id="gate-ok">Prijavil/a sem se ✔</button>
      <p class="small"><button class="linkbtn" id="gate-go">Nadaljuj brez shranjevanja (samo za učitelja)</button></p></div>`;
    card.querySelector('#gate-ok').onclick = () => location.reload();
    card.querySelector('#gate-go').onclick = () => { document.querySelector('footer').hidden = false; zacni(); };
  } else { zacni(); izprazni(); }
})();
