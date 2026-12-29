/* Brihtina pisarna: deset vrst posebnih primerov (izjave, opis, alibi, vrstni red, tajna pisava, sledi, sef, kdo ima kaj, dve sliki, tehtnica).
   Tu so samo pravila in reševalniki, brez risanja, da se da vse preveriti z node (preveri-pisarna.js).
   Rešitve NISO zapisane v primerih: vedno jih izračuna reševalnik. Primeri so v pisarna-primeri.js. */
const Pisarna = (() => {
  const L = typeof module !== 'undefined' ? require('./logika.js') : Logika;
  const { ZIVALI } = L, ime = k => ZIVALI[k].ime, sp = (k, m, z) => ZIVALI[k].z ? z : m;
  const nastej = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' in ' + a[a.length - 1];
  const permutacije = a => a.length < 2 ? [a] : a.flatMap((x, i) => permutacije([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
  const ABECEDA = [...'ABCČDEFGHIJKLMNOPRSŠTUVZŽ'];

  /* 1. IZJAVE: kdo govori resnico? g.izjave = { zival: izjava }, g.lazejo = koliko jih laže. */
  const izjave = {
    kdo: g => Object.keys(g.izjave),
    drzi: (s, kriv, laze, jaz) => s.kriv ? s.kriv === kriv : s.nikriv ? s.nikriv !== kriv : s.ali ? s.ali.includes(kriv) : s.laze ? laze.includes(s.laze) : s.resnica ? !laze.includes(s.resnica) : s.jaz ? jaz !== kriv : false,
    /* Vsi možni razporedi: kdo je kriv in kdo laže, da se vse izide. */
    svetovi(g) {
      const K = izjave.kdo(g), izid = [];
      for (const kriv of K) for (let m = 0; m < 1 << K.length; m++) {
        const laze = K.filter((_, i) => m >> i & 1); if (laze.length !== g.lazejo) continue;
        if (K.every(k => izjave.drzi(g.izjave[k], kriv, laze, k) === !laze.includes(k))) izid.push({ kriv, laze });
      }
      return izid;
    },
    resitve: g => [...new Set(izjave.svetovi(g).map(s => s.kriv))],
    besedilo: s => s.kriv ? `${sp(s.kriv, 'Kriv je', 'Kriva je')} ${ime(s.kriv)}.` : s.nikriv ? `${ime(s.nikriv)} ni ${sp(s.nikriv, 'kriv', 'kriva')}.` : s.ali ? `${sp(s.ali[0], 'Kriv je', 'Kriva je')} ${ime(s.ali[0])} ali ${ime(s.ali[1])}.` : s.laze ? `${ime(s.laze)} laže.` : s.resnica ? `${ime(s.resnica)} govori resnico.` : null,
    zapis: (s, jaz) => s.jaz ? `Jaz nisem ${sp(jaz, 'kriv', 'kriva')}.` : izjave.besedilo(s),
    pravilo: g => { const n = izjave.kdo(g).length; return g.lazejo === 1 ? 'Natanko ena žival laže, vse druge govorijo resnico.' : n - g.lazejo === 1 ? 'Samo ena žival govori resnico, vse druge lažejo.' : `Natanko ${g.lazejo === 2 ? 'dve živali lažeta' : g.lazejo + ' živali lažejo'}, druge govorijo resnico.`; },
    /* Zakaj ta žival ne more biti kriva. */
    zakaj(g, k) {
      const K = izjave.kdo(g), odnosne = K.some(q => g.izjave[q].laze || g.izjave[q].resnica), zac = `Recimo, da je ${sp(k, 'kriv', 'kriva')} ${ime(k)}.`;
      if (!odnosne) { const l = K.filter(q => !izjave.drzi(g.izjave[q], k, [], q)); return `${zac} ${l.length ? `Potem ne drži, kar pravi${l.length > 1 ? 'jo' : ''} ${nastej(l.map(ime))}.` : 'Potem vsi govorijo resnico.'} Lažnivcev je torej ${l.length}, biti pa jih mora ${g.lazejo}. To se ne izide.`; }
      /* Poišči gotova dejstva (izjave o krivdi), nato povej, kje se zatakne. */
      const l = K.filter(q => !g.izjave[q].laze && !g.izjave[q].resnica && !izjave.drzi(g.izjave[q], k, [], q)), r = K.filter(q => !g.izjave[q].laze && !g.izjave[q].resnica && !l.includes(q)); let sp1 = true;
      while (sp1) { sp1 = false; for (const q of K) if (!l.includes(q) && !r.includes(q)) { const d = g.izjave[q].laze || g.izjave[q].resnica; if (l.includes(d) || r.includes(d)) { ((g.izjave[q].laze ? l : r).includes(d) ? r : l).push(q); sp1 = true; } } }
      return `${zac} Potem laže${l.length > 1 ? 'jo' : ''}: ${nastej(l.map(ime)) || 'nihče'}. Lažnivcev je torej ${l.length}, biti pa jih mora ${g.lazejo}. To se ne izide.`;
    },
  };

  /* 2. OPIS: priče opišejo storilca. g.osumljeni = { zival: { klobuk: 'rdeč'|null, sal: …, ocala: true } }, g.price = [...], g.motijo = koliko prič se moti. */
  const BARVE = { rdec: ['rdeč', '#e0433a'], moder: ['moder', '#3b7dd8'], zelen: ['zelen', '#3c9a4a'] };
  const opis = {
    kdo: g => Object.keys(g.osumljeni),
    stvari: o => (o.klobuk ? 1 : 0) + (o.sal ? 1 : 0) + (o.ocala ? 1 : 0),
    drzi: (c, o) => c.ima ? !!o[c.ima] : c.nima ? !o[c.nima] : c.barva ? o[c.barva[0]] === c.barva[1] : c.nibarva ? o[c.nibarva[0]] !== c.nibarva[1] : c.stevilo != null ? opis.stvari(o) === c.stevilo : c.enako ? !!o.klobuk && o.klobuk === o.sal : c.razlicno ? !!o.klobuk && !!o.sal && o.klobuk !== o.sal : c.nekaj ? o.klobuk === c.nekaj || o.sal === c.nekaj : c.nic ? o.klobuk !== c.nic && o.sal !== c.nic : c.ce ? !o[c.ce[0]] || !!o[c.ce[1]] : c.ali ? !!o[c.ali[0]] || !!o[c.ali[1]] : false,
    resitve: g => opis.kdo(g).filter(k => g.price.filter(c => !opis.drzi(c, g.osumljeni[k])).length === (g.motijo || 0)),
    besedilo(c) {
      const T = { klobuk: 'klobuk', sal: 'šal', ocala: 'očala' }, N = { klobuk: 'klobuka', sal: 'šala', ocala: 'očal' }, b = x => BARVE[x][0], rod = { rdec: 'rdečega', moder: 'modrega', zelen: 'zelenega' };
      return c.ima ? `Storilec je imel ${T[c.ima]}.` : c.nima ? `Storilec ni imel ${N[c.nima]}.` : c.barva ? `Storilec je imel ${b(c.barva[1])} ${T[c.barva[0]]}.` : c.nibarva ? `Storilec ni imel ${rod[c.nibarva[1]]} ${N[c.nibarva[0]]}.`
        : c.stevilo != null ? ['Storilec ni imel ne klobuka ne šala ne očal.', 'Od klobuka, šala in očal je imel storilec samo eno stvar.', 'Od klobuka, šala in očal je imel storilec natanko dve stvari.', 'Storilec je imel klobuk, šal in očala.'][c.stevilo]
        : c.enako ? 'Storilec je imel klobuk in šal iste barve.' : c.razlicno ? 'Storilec je imel klobuk in šal, a različnih barv.' : c.nekaj ? `Storilec je imel na sebi nekaj ${rod[c.nekaj]}.` : c.nic ? `Storilec na sebi ni imel nič ${rod[c.nic]}.`
        : c.ce ? `Če je storilec imel ${T[c.ce[0]]}, je imel tudi ${T[c.ce[1]]}.` : `Storilec je imel ${T[c.ali[0]]} ali ${T[c.ali[1]]} (lahko tudi oboje).`;
    },
    pravilo: g => !g.motijo ? 'Vse priče govorijo resnico.' : g.motijo === 1 ? 'Natanko ena priča se moti. Katera, ne vemo.' : `Natanko ${g.motijo === 2 ? 'dve priči se motita' : g.motijo + ' priče se motijo'}. Kateri, ne vemo.`,
    opisi: o => nastej([o.klobuk && BARVE[o.klobuk][0] + ' klobuk', o.sal && BARVE[o.sal][0] + ' šal', o.ocala && 'očala'].filter(Boolean)) || 'brez dodatkov',
    zakaj(g, k) {
      const n = g.price.map((c, i) => [c, i + 1]).filter(([c]) => !opis.drzi(c, g.osumljeni[k])).map(x => x[1]);
      const kaj = `${ime(k)}: ${opis.opisi(g.osumljeni[k])}.`;
      if (!g.motijo) return `${kaj} To se ne ujema s ${n[0]}. pričo.`;
      return `${kaj} ${n.length ? `Ne ujema se ${n.length === 1 ? 'priča' : 'priče'} ${nastej(n.map(x => x + '.'))}.` : 'Ujemajo se vse priče.'} Moti pa se ${g.motijo === 1 ? 'natanko ena priča' : `natanko toliko prič: ${g.motijo}`}.`;
    },
  };

  /* 3. ALIBI: g.od, g.do = kdaj je stvar izginila (minute), g.treba = koliko minut je potreboval storilec.
     g.urniki = { zival: [{ od, tr, kaj, pot }] }; pot = koliko minut je od tam do kraja dejanja. Zapis pokaže konec ali trajanje (kako: 'tr'). */
  const cas = t => `${Math.floor(t / 60)}.${String(t % 60).padStart(2, '0')}`;
  const alibi = {
    kdo: g => Object.keys(g.urniki),
    prosto(g, k) {
      let t = g.od, naj = { od: g.od, do: g.od }; const kosi = [];
      for (const a of [...g.urniki[k]].sort((x, y) => x.od - y.od)) { kosi.push([t, a.od - (a.pot || 0)]); t = Math.max(t, a.od + a.tr + (a.pot || 0)); }
      kosi.push([t, g.do]);
      for (const [a, b] of kosi) { const x = Math.max(a, g.od), y = Math.min(b, g.do); if (y - x > naj.do - naj.od) naj = { od: x, do: y }; }
      return naj;
    },
    resitve: g => alibi.kdo(g).filter(k => { const p = alibi.prosto(g, k); return p.do - p.od >= g.treba; }),
    minut: n => `${n} ${n % 100 === 1 ? 'minuto' : n % 100 === 2 ? 'minuti' : n % 100 === 3 || n % 100 === 4 ? 'minute' : 'minut'}`,
    zapis: a => (a.kako === 'tr' ? `ob ${cas(a.od)} začetek, trajalo je ${alibi.minut(a.tr)}` : `od ${cas(a.od)} do ${cas(a.od + a.tr)}`) + `: ${a.kaj}` + (a.pot ? ` (${alibi.minut(a.pot)} stran)` : ''),
    pravilo: g => `Stvar je izginila med ${cas(g.od)} in ${cas(g.do)}. Storilec je za to potreboval vsaj ${alibi.minut(g.treba)} skupaj, brez prekinitve.`,
    zakaj(g, k) { const p = alibi.prosto(g, k), n = p.do - p.od; return `${ime(k)} ${n > 0 ? `ima največ ${alibi.minut(n)} časa: od ${cas(p.od)} do ${cas(p.do)}` : 'nima niti minute časa'}. To je premalo.`; },
  };

  /* 4. VRSTNI RED: g.kdo = živali, g.pogoji = [...], g.vprasanje = katero mesto je krivec. */
  const vrsta = {
    kdo: g => g.kdo,
    drzi(c, v) { const m = k => v.indexOf(k); return c.pred ? m(c.pred[0]) < m(c.pred[1]) : c.tik ? m(c.tik[0]) + 1 === m(c.tik[1]) : c.mesto ? m(c.mesto[0]) === c.mesto[1] - 1 : c.nimesto ? m(c.nimesto[0]) !== c.nimesto[1] - 1 : c.med ? (m(c.med[0]) - m(c.med[1])) * (m(c.med[0]) - m(c.med[2])) < 0 : c.vmes ? Math.abs(m(c.vmes[0]) - m(c.vmes[1])) - 1 === c.vmes[2] : c.kraj ? m(c.kraj) === 0 || m(c.kraj) === v.length - 1 : false; },
    vse: g => permutacije(g.kdo).filter(v => g.pogoji.every(c => vrsta.drzi(c, v))),
    resitve: g => vrsta.vse(g),
    besedilo(c, g) {
      const p = k => sp(k, 'prišel', 'prišla'), i = ime, n = g ? g.kdo.length : 0, M = x => x === n ? 'zadnji' : ['', 'prvi', 'drugi', 'tretji', 'četrti', 'peti', 'šesti'][x], Mz = x => x === n ? 'zadnja' : ['', 'prva', 'druga', 'tretja', 'četrta', 'peta', 'šesta'][x];
      if (c.pred) return `${i(c.pred[0])} je ${p(c.pred[0])} pred ${ORODNIK[c.pred[1]]}.`;
      if (c.tik) return `${i(c.tik[0])} je ${p(c.tik[0])} tik pred ${ORODNIK[c.tik[1]]}.`;
      if (c.mesto) return `${i(c.mesto[0])} je ${p(c.mesto[0])} ${sp(c.mesto[0], M(c.mesto[1]), Mz(c.mesto[1]))}.`;
      if (c.nimesto) return `${i(c.nimesto[0])} ni ${p(c.nimesto[0])} ${sp(c.nimesto[0], M(c.nimesto[1]), Mz(c.nimesto[1]))}.`;
      if (c.med) return `${i(c.med[0])} je ${p(c.med[0])} nekje med ${ORODNIK[c.med[1]]} in ${ORODNIK[c.med[2]]}. Kdo od njiju je bil prej, ne vemo.`;
      if (c.vmes) return `Med ${ORODNIK[c.vmes[0]]} in ${ORODNIK[c.vmes[1]]} ${c.vmes[2] === 0 ? 'ni prišel nihče' : c.vmes[2] === 1 ? 'je prišla natanko ena žival' : 'sta prišli natanko dve živali'}.`;
      return `${i(c.kraj)} je ${p(c.kraj)} ${sp(c.kraj, 'prvi ali zadnji', 'prva ali zadnja')}.`;
    },
    pravilo: g => `Razvrsti živali od prve do zadnje. ${g.pove}`,
    krivec: (g, v) => v[g.mesto - 1],
    zakaj(g, v) { const c = g.pogoji.findIndex(c => !vrsta.drzi(c, v)); return c < 0 ? null : `Ne ujema se ${c + 1}. podatek: ${vrsta.besedilo(g.pogoji[c], g)}`; },
  };
  const ORODNIK = { lisica: 'Lisico', medved: 'Medvedom', zajec: 'Zajcem', zaba: 'Žabo', jez: 'Ježem', raca: 'Raco', pujs: 'Pujsom' };

  /* 5. TAJNA PISAVA: g.beseda se zapiše s ključem g.nacin. */
  const sifra = {
    zapisi(g) {
      const i = [...g.beseda].map(c => ABECEDA.indexOf(c));
      return g.nacin === 'stevilke' ? i.map(x => String(x + 1)) : g.nacin === 'zamik' ? i.map(x => ABECEDA[(x + g.za + 25) % 25]) : g.nacin === 'mreza' ? i.map(x => `${Math.floor(x / 5) + 1}${x % 5 + 1}`) : i.map((x, n) => ABECEDA[(x + n + 1) % 25]);
    },
    preberi(g, t) {
      return t.map((s, n) => ABECEDA[g.nacin === 'stevilke' ? s - 1 : g.nacin === 'mreza' ? (s[0] - 1) * 5 + +s[1] - 1 : (ABECEDA.indexOf(s) - (g.nacin === 'zamik' ? g.za : n + 1) + 50) % 25]).join('');
    },
    resitve: g => [sifra.preberi(g, sifra.zapisi(g))],
    pravilo: g => ({ stevilke: 'Vsaka številka je ena črka: številka pove, katera po vrsti je črka v abecedi.', zamik: `Vsaka črka je zamenjana s tisto, ki je v abecedi ${g.za === 1 ? 'takoj za njo' : g.za + ' mesta za njo'}. Pojdi torej nazaj. Pred A je Ž.`, mreza: 'Vsaki dve številki sta ena črka. Prva pove vrstico, druga stolpec v tabeli.', rastoci: 'Prva črka je premaknjena za 1 mesto naprej, druga za 2, tretja za 3 in tako naprej. Pojdi nazaj. Pred A je Ž.' })[g.nacin],
  };

  /* 6. SLEDI: g.n = velikost, g.zacetek [vrstica, stolpec], g.koraki; g.nazaj = podan je konec, iščemo začetek. */
  const SM = { S: [-1, 0, 'severno'], J: [1, 0, 'južno'], V: [0, 1, 'vzhodno'], Z: [0, -1, 'zahodno'], SV: [-1, 1, 'severovzhodno'], SZ: [-1, -1, 'severozahodno'], JV: [1, 1, 'jugovzhodno'], JZ: [1, -1, 'jugozahodno'] };
  const polj = n => `${n} ${n === 1 ? 'polje' : n === 2 ? 'polji' : n < 5 ? 'polja' : 'polj'}`;
  const sledi = {
    /* Pot od znanega polja (naprej ali nazaj): seznam polj po vsakem navodilu. */
    pot(g) {
      let [r, c] = g.zacetek, sm = 'SVJZ'.indexOf(g.gleda || 'S'); const t = [[r, c]];
      for (const k of g.nazaj ? [...g.koraki].reverse() : g.koraki) {
        if (k.obrat) { sm = (sm + (k.obrat === 'desno' ? 1 : k.obrat === 'levo' ? 3 : 2)) % 4; t.push([r, c]); continue; }
        const [dr, dc] = SM[k.s || 'SVJZ'[sm]], p = g.nazaj ? -1 : 1; r += dr * k.n * p; c += dc * k.n * p; t.push([r, c]);
      }
      return t;
    },
    vMreznem: g => sledi.pot(g).every(([r, c]) => r >= 0 && c >= 0 && r < g.n && c < g.n),
    resitve: g => [sledi.pot(g).pop().join()],
    besedilo: k => k.obrat ? (k.obrat === 'nazaj' ? 'Obrne se nazaj.' : `Obrne se ${k.obrat}.`) : k.s ? `${polj(k.n)} ${SM[k.s][2]}.` : `${polj(k.n)} naprej.`,
    pravilo: g => g.nazaj ? 'Poznamo samo konec poti. Poišči polje, na katerem se je pot začela.' : 'Pojdi po sledeh od začetka in poišči polje, na katerem se pot konča.',
  };

  /* 7. SEF: g.mest, g.do (največja številka; najmanjša je g.od), vse številke so različne. */
  const sef = {
    vse(g) { const izid = []; (function d(a) { if (a.length === g.mest) return izid.push(a); for (let x = g.od; x <= g.do; x++) if (!a.includes(x)) d([...a, x]); })([]); return izid; },
    oceni: (p, k) => ({ na: p.filter((x, i) => k[i] === x).length, drugje: p.filter((x, i) => k[i] !== x && k.includes(x)).length }),
    drzi: (c, k) => c.poskus ? (o => o.na === c.na && o.drugje === c.drugje)(sef.oceni(c.poskus, k)) : c.vsota ? k.reduce((a, b) => a + b, 0) === c.vsota : c.vecja ? k[c.vecja[0] - 1] - k[c.vecja[1] - 1] === c.vecja[2] : c.soda ? k[c.soda - 1] % 2 === 0 : c.liha ? k[c.liha - 1] % 2 === 1 : c.krat ? k[c.krat[0] - 1] === c.krat[2] * k[c.krat[1] - 1] : c.najvecja ? Math.max(...k) === k[c.najvecja - 1] : c.brez ? !c.brez.some(x => k.includes(x)) : false,
    resitve: g => sef.vse(g).filter(k => g.namigi.every(c => sef.drzi(c, k))),
    besedilo(c) {
      const T = ['', 'Prva', 'Druga', 'Tretja', 'Četrta'], od = ['', 'prve', 'druge', 'tretje', 'četrte'], koliko = n => n === 1 ? '1 številka je prava' : n === 2 ? '2 številki sta pravi' : `${n} številke so prave`;
      if (c.poskus) return c.na + c.drugje === 0 ? 'Nobena številka ni prava.' : [c.na && `${koliko(c.na)} in na pravem mestu`, c.drugje && `${koliko(c.drugje)}, a na napačnem mestu`].filter(Boolean).join('; ') + '.';
      return c.vsota ? `Vsota vseh številk je ${c.vsota}.` : c.vecja ? `${T[c.vecja[0]]} številka je za ${c.vecja[2]} večja od ${od[c.vecja[1]]}.` : c.soda ? `${T[c.soda]} številka je soda.` : c.liha ? `${T[c.liha]} številka je liha.` : c.krat ? `${T[c.krat[0]]} številka je ${c.krat[2]}-krat tolikšna kot ${T[c.krat[1]].toLowerCase()}.` : c.najvecja ? `${T[c.najvecja]} številka je največja.` : `V kodi ni ${c.brez.length > 1 ? 'številk' : 'številke'} ${nastej(c.brez)}.`;
    },
    pravilo: g => `Koda ima ${g.mest} ${g.mest === 2 ? 'številki' : g.mest < 5 ? 'številke' : 'številk'} od ${g.od} do ${g.do}. Vse so različne.`,
    zakaj(g, k) {
      const i = g.namigi.findIndex(c => !sef.drzi(c, k)); if (i < 0) return null; const c = g.namigi[i];
      if (!c.poskus) return `Ne ujema se ${i + 1}. namig: ${sef.besedilo(c)}`;
      const o = sef.oceni(c.poskus, k); return `Ne ujema se ${i + 1}. namig. Če bi bila koda ${k.join(' ')}, bi pri poskusu ${c.poskus.join(' ')} pisalo: »${sef.besedilo({ poskus: 1, ...o })}«`;
    },
  };

  /* 8. KDO IMA KAJ: g.kdo = živali, g.stvari = predmeti (PLENI), g.kraji = kraji (KRAJ, lahko manjkajo). Vsaka žival ima natanko eno stvar in en kraj.
     Rešitev: { stvari: [stvar 1. živali, …], kraji: […] }. Krivec je tisti, ki ima g.plen. */
  const ROD = { krof: 'krofa', balon: 'balona', zoga: 'žoge', kitara: 'kitare', klobuk: 'klobuka', kapa: 'kape', ura: 'ure', kompas: 'kompasa', deznik: 'dežnika', banana: 'banane', budilka: 'budilke', trobenta: 'trobente', skoljka: 'školjke', svetilka: 'svetilke', krona: 'krone', knjiga: 'knjige' };
  const KRAJ = { kmetija: ['na kmetiji', 'Kmetija', 'seno'], muzej: ['v muzeju', 'Muzej', 'vaza'], morje: ['na morju', 'Morje', 'sencnik'], vlak: ['na vlaku', 'Vlak', 'kovcek'], cirkus: ['v cirkusu', 'Cirkus', 'baloni'], grad: ['na gradu', 'Grad', 'oklep'] };
  const imetje = {
    kdo: g => g.kdo,
    drzi(g, c, s, p) {
      const S = k => s[g.kdo.indexOf(k)], K = k => p[g.kdo.indexOf(k)], PS = x => p[s.indexOf(x)];
      return c.ima ? S(c.ima[0]) === c.ima[1] : c.nima ? S(c.nima[0]) !== c.nima[1] : c.ali ? S(c.ali[0]) === c.ali[1] || S(c.ali[0]) === c.ali[2] : c.bil ? K(c.bil[0]) === c.bil[1] : c.nibil ? K(c.nibil[0]) !== c.nibil[1] : c.s ? PS(c.s[0]) === c.s[1] : c.nis ? PS(c.nis[0]) !== c.nis[1] : false;
    },
    resitve(g) { const izid = [], KR = g.kraji ? permutacije(g.kraji) : [[]]; for (const s of permutacije(g.stvari)) for (const p of KR) if (g.podatki.every(c => imetje.drzi(g, c, s, p))) izid.push({ stvari: s, kraji: p }); return izid; },
    besedilo(c) {
      const P = L.PLENI, or = x => `Žival ${P[x].or}`;
      if (c.ima) return `${ime(c.ima[0])} ima ${P[c.ima[1]].toz}.`;
      if (c.nima) return `${ime(c.nima[0])} nima ${ROD[c.nima[1]]}.`;
      if (c.ali) return `${ime(c.ali[0])} ima ${P[c.ali[1]].toz} ali ${P[c.ali[2]].toz}.`;
      if (c.bil) return `${ime(c.bil[0])} je ${sp(c.bil[0], 'bil', 'bila')} ${KRAJ[c.bil[1]][0]}.`;
      if (c.nibil) return `${ime(c.nibil[0])} ni ${sp(c.nibil[0], 'bil', 'bila')} ${KRAJ[c.nibil[1]][0]}.`;
      return c.s ? `${or(c.s[0])} je bila ${KRAJ[c.s[1]][0]}.` : `${or(c.nis[0])} ni bila ${KRAJ[c.nis[1]][0]}.`;
    },
    pravilo: g => `Vsaka žival ima natanko eno stvar${g.kraji ? ' in je bila na natanko enem kraju' : ''}. Vsaka stvar ${g.kraji ? 'in vsak kraj pripadata samo eni živali' : 'pripada samo eni živali'}. Krivec je žival, ki ima ${L.PLENI[g.plen].toz}.`,
    krivec: (g, r) => g.kdo[r.stvari.indexOf(g.plen)],
    zakaj(g, s, p) { const i = g.podatki.findIndex(c => !imetje.drzi(g, c, s, p)); return i < 0 ? null : `Ne ujema se ${i + 1}. podatek: ${imetje.besedilo(g.podatki[i])}`; },
  };

  /* 9. DVE SLIKI: g.prej in g.zdaj = { predmet: [vrstica, stolpec] } v istih koordinatah, g.pogled = 'zrcalo' ali 'nasproti' (kako je obrnjena druga slika).
     Rešitev: polja, na katerih se sliki razlikujeta. */
  const slike = {
    na: (o, p) => Object.keys(o).find(t => o[t].join() === p) || null,
    resitve: g => { const v = []; for (let r = 0; r < g.n; r++) for (let c = 0; c < g.n; c++) { const p = r + ',' + c; if (slike.na(g.prej, p) !== slike.na(g.zdaj, p)) v.push(p); } return [v]; },
    /* Polje na drugi sliki (vidna mreža) → polje v sobi. Preslikava je sama sebi obratna. */
    obrni: (g, r, c) => g.pogled === 'zrcalo' ? [r, g.n - 1 - c] : g.pogled === 'nasproti' ? [g.n - 1 - r, g.n - 1 - c] : [r, c],
    pravilo(g) { const n = slike.resitve(g)[0].length; return `Na drugi sliki poišči ${n} ${n < 5 ? 'spremenjena polja' : 'spremenjenih polj'}. Polje je spremenjeno, če je na njem zdaj kaj drugega, kaj novega ali pa ni več ničesar.` + (g.pogled === 'zrcalo' ? ' Pozor: druga slika je odsev v ogledalu. Kar je bilo levo, je zdaj desno.' : g.pogled === 'nasproti' ? ' Pozor: druga slika je posneta z nasprotne strani. Levo in desno sta zamenjana, zgoraj in spodaj tudi.' : ''); },
    razlaga(g, p) { const I = t => t ? L.PREDMETI[t].ime : null, a = I(slike.na(g.prej, p)), b = I(slike.na(g.zdaj, p)); return a && b ? `Prej je bilo tu: ${a}. Zdaj je tu: ${b}.` : a ? `Prej je bilo tu: ${a}. Zdaj ni ničesar.` : `Prej ni bilo tu ničesar. Zdaj je tu: ${b}.`; },
  };

  /* 10. TEHTNICA: g.skatle = barve, g.tehtnice = [{ l: [...], d: [...] }], kjer je člen barva ali število kilogramov. Vse tehtnice so v ravnovesju.
     Teže so cela števila od 1 do g.do. Izgubljena stvar je v najtežji škatli. */
  const SKATLE = { rdeca: ['Rdeča', 'R', '#d9412f'], modra: ['Modra', 'M', '#2f6fc4'], zelena: ['Zelena', 'Z', '#2f8a46'], oranzna: ['Oranžna', 'O', '#c96a00'] };
  const tehtnica = {
    stran: (g, a, k) => a.reduce((v, x) => v + (typeof x === 'number' ? x : k[g.skatle.indexOf(x)]), 0),
    drzi: (g, t, k) => tehtnica.stran(g, t.l, k) === tehtnica.stran(g, t.d, k),
    resitve(g) { const izid = []; (function d(a) { if (a.length === g.skatle.length) { if (g.tehtnice.every(t => tehtnica.drzi(g, t, a))) izid.push(a); return; } for (let x = 1; x <= g.do; x++) d([...a, x]); })([]); return izid; },
    najtezja: (g, k) => g.skatle[k.indexOf(Math.max(...k))],
    clen: a => nastej(a.map(x => typeof x === 'number' ? `${x} kg` : SKATLE[x][0].toLowerCase())),
    besedilo: t => `Levo: ${tehtnica.clen(t.l)}. Desno: ${tehtnica.clen(t.d)}.`,
    pravilo: g => `Vse tehtnice so v ravnovesju: levo je enako težko kot desno. Škatle iste barve so enako težke. Ugotovi, koliko kilogramov tehta katera. ${L.PLENI[g.plen].ime} je v najtežji škatli.`,
    zakaj(g, k) { const i = g.tehtnice.findIndex(t => !tehtnica.drzi(g, t, k)); return i < 0 ? null : `${i + 1}. tehtnica še ni v ravnovesju. S tvojimi številkami bi bilo levo ${tehtnica.stran(g, g.tehtnice[i].l, k)} kg, desno pa ${tehtnica.stran(g, g.tehtnice[i].d, k)} kg.`; },
  };
  const VRSTE = { izjave, opis, alibi, vrsta, sifra, sledi, sef, imetje, slike, tehtnica };
  return { VRSTE, KRAJ, SKATLE, ABECEDA, BARVE, SM, cas, nastej, ime, sp, ORODNIK, resitve: g => VRSTE[g.vrsta].resitve(g) };
})();
if (typeof module !== 'undefined') module.exports = Pisarna;
