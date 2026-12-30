/* Moja besedila: pomočnik pri pisanju (brez dostopa do strani in baze, zato se da preizkusiti v Node:
   node pisanje-besedil/pomocnik.test.mjs). Pomočnik nikoli ne popravi besedila namesto učenca: pokaže mesto in vpraša. */
(function (koren) {
'use strict';

/* ─── Vrste besedil: načrt (vprašanja), začetki povedi, merila uspešnosti ─── */
const SPLOSNA_MERILA = ['Besedilo ima naslov.', 'Povedi začnem z veliko začetnico in končam z ločilom.', 'Besedilo sem še enkrat prebral/-a.'];
const POVEZAVE = ['Najprej ', 'Nato ', 'Potem ', 'Medtem ', 'Kmalu zatem ', 'Nenadoma ', 'Na koncu '];
const VRSTE = {
  splosno: { ime: 'Prosto besedilo', emoji: '✍️',
    nacrt: [['o', 'O čem bom pisal/-a?'], ['a', 'Kaj je najpomembnejše?'], ['b', 'Kaj bom še povedal/-a?'], ['c', 'Kako bom končal/-a?']],
    zacetki: [['Povežem povedi', POVEZAVE], ['Razložim', ['To je zato, ker ', 'Na primer ', 'Poleg tega ', 'Zanimivo je, da ']], ['Končam', ['Najbolj si bom zapomnil/-a, da ', 'Na koncu bi rad/-a povedal/-a, da ']]],
    merila: SPLOSNA_MERILA },
  zgodba: { ime: 'Zgodba, pravljica', emoji: '🐉',
    nacrt: [['kdo', 'Kdo nastopa? Kakšen/-na je?'], ['kje', 'Kje in kdaj se dogaja?'], ['zaplet', 'Kaj gre narobe? Kakšen je zaplet?'], ['resitev', 'Kako junak reši težavo?'], ['konec', 'Kako se zgodba konča?']],
    zacetki: [['Začetek', ['Nekoč, pred davnimi časi, ', 'Bilo je temno jutro, ko ', 'V majhni vasi je živel/-a ']], ['Zaplet', ['Nenadoma ', 'Nihče ni pričakoval, da ', 'Takrat pa se je zgodilo nekaj čudnega: ']],
      ['Občutki in govor', ['Srce mu/ji je razbijalo, ker ', '»Kdo je tam?« je zašepetal/-a ', 'Od veselja je ']], ['Konec', ['Na koncu ', 'Od takrat naprej ', 'In tako so spoznali, da ']]],
    merila: ['Zgodba ima začetek, zaplet in konec.', 'Bralec izve, kdo nastopa ter kje in kdaj se dogaja.', 'Junak kaj reče ali občuti.', 'Povedi začnem z veliko začetnico in končam z ločilom.'] },
  dozivljaj: { ime: 'Opis doživetja', emoji: '🎒',
    nacrt: [['kaj', 'Kaj sem doživel/-a?'], ['kje', 'Kje, kdaj in s kom?'], ['potek', 'Kaj se je zgodilo najprej, kaj potem?'], ['obcutki', 'Kaj sem videl/-a, slišal/-a, občutil/-a?'], ['konec', 'Kako se je končalo in kaj si bom zapomnil/-a?']],
    zacetki: [['Začetek', ['Med počitnicami ', 'Nekega dne sem ', 'Nikoli ne bom pozabil/-a dne, ko ']], ['Potek', POVEZAVE], ['Občutki', ['Počutil/-a sem se ', 'Najbolj me je presenetilo, da ', 'Zaslišal/-a sem ']], ['Konec', ['Domov sem prišel/-la ', 'Ta dan si bom zapomnil/-a, ker ']]],
    merila: ['Povem, kje, kdaj in s kom se je zgodilo.', 'Dogodki si sledijo po vrsti.', 'Opišem, kako sem se počutil/-a.', 'Povedi začnem z veliko začetnico in končam z ločilom.'] },
  opis: { ime: 'Opis (oseba, žival, kraj, predmet)', emoji: '🔎',
    nacrt: [['kaj', 'Koga ali kaj opisujem?'], ['videz', 'Kakšen/-na je na pogled? (velikost, barva, oblika)'], ['lastnosti', 'Kaj zna ali dela? Kaj je posebnega?'], ['zakaj', 'Zakaj mi je pomemben/-na ali zanimiv/-a?']],
    zacetki: [['Predstavim', ['To je ', 'Opisal/-a bom ', 'Živi v ']], ['Videz', ['Na prvi pogled je ', 'Ima ', 'Po velikosti je podoben/-na ']], ['Posebnosti', ['Posebno je to, da ', 'Najraje ', 'V primerjavi z ']], ['Konec', ['Všeč mi je, ker ']]],
    merila: ['Najprej povem, koga ali kaj opisujem.', 'Opišem videz z natančnimi pridevniki.', 'Povem vsaj eno posebnost.', 'Podatki so urejeni v odstavke.'] },
  pismo: { ime: 'Pismo, vabilo, e-sporočilo', emoji: '💌',
    nacrt: [['komu', 'Komu pišem?'], ['zakaj', 'Zakaj pišem?'], ['podatki', 'Kaj mora vedeti? (kdaj, kje, kaj prinesti …)'], ['pozdrav', 'Kako se poslovim in podpišem?']],
    zacetki: [['Nagovor', ['Draga ', 'Dragi ', 'Spoštovani, ', 'Spoštovana ']], ['Vsebina', ['Pišem ti, ker ', 'Vabim te na ', 'Rad/-a bi ti povedal/-a, da ']], ['Zaključek', ['Komaj čakam, da ', 'Lep pozdrav, ', 'Lepo te pozdravljam. ']]],
    merila: ['Na začetku je nagovor.', 'Jasno je, zakaj pišem.', 'Navedem vse podatke (kdaj, kje, kaj).', 'Na koncu sta pozdrav in podpis.'] },
  navodilo: { ime: 'Navodilo, recept, postopek', emoji: '🧭',
    nacrt: [['kaj', 'Kaj bo nastalo ali kaj bomo naredili?'], ['potrebujem', 'Kaj potrebujem?'], ['koraki', 'Kateri so koraki po vrsti?'], ['nasvet', 'Na kaj naj bo bralec pozoren?']],
    zacetki: [['Koraki', ['Najprej ', 'Nato ', 'Medtem ko ', 'Ko je to pripravljeno, ', 'Na koncu ']], ['Opozorila', ['Pazi, da ', 'Ne pozabi ', 'Pomembno je, da ']]],
    merila: ['Na začetku povem, kaj potrebujemo.', 'Koraki so v pravem vrstnem redu.', 'Navodilo je tako jasno, da bi ga lahko izvedel sošolec.'] },
  mnenje: { ime: 'Mnenje, utemeljevanje', emoji: '💭',
    nacrt: [['mnenje', 'Kaj mislim?'], ['prvi', 'Prvi razlog'], ['drugi', 'Drugi razlog ali primer'], ['drugace', 'Kaj bi rekel nekdo, ki se ne strinja?'], ['sklep', 'Kaj predlagam?']],
    zacetki: [['Mnenje', ['Mislim, da ', 'Po mojem mnenju ', 'Strinjam se, da ', 'Ne strinjam se, da ']], ['Razlogi', ['Prvi razlog je, da ', 'Poleg tega ', 'Na primer ', 'To je pomembno, ker ']], ['Druga stran', ['Nekateri menijo, da ', 'Kljub temu ']], ['Sklep', ['Zato predlagam, da ', 'Če povzamem, ']]],
    merila: ['Svoje mnenje povem jasno.', 'Navedem vsaj dva razloga.', 'Razlog pojasnim s primerom.', 'Na koncu je sklep.'] },
  porocilo: { ime: 'Poročilo, novica, intervju', emoji: '📰',
    nacrt: [['kaj', 'Kaj se je zgodilo?'], ['kdo', 'Kdo je sodeloval?'], ['kje', 'Kje in kdaj?'], ['kako', 'Kako je potekalo?'], ['zakaj', 'Zakaj je bilo pomembno?']],
    zacetki: [['Začnem', ['V sredo, … , je na naši šoli ', 'Učenci … razreda so ']], ['Povem po vrsti', ['Najprej ', 'Nato ', 'Sledil/-a je ', 'Na koncu ']], ['Dodam izjavo', ['Povedal/-a je: »', 'Po besedah … ']]],
    merila: ['Povem, kdo, kaj, kje in kdaj.', 'Dogodke navedem po vrsti.', 'Pišem o dejstvih, ne o svojem mnenju.', 'Preveril/-a sem velike začetnice in ločila.'] },
  obnova: { ime: 'Obnova', emoji: '🔁',
    nacrt: [['delo', 'Kaj obnavljam in kdo je avtor?'], ['zac', 'Kako se zgodba začne?'], ['zaplet', 'Kaj se zaplete?'], ['konec', 'Kako se konča?']],
    zacetki: [['Začnem', ['Zgodba pripoveduje o ', 'Glavna oseba je ']], ['Nadaljujem', ['Nekega dne ', 'Potem ', 'Zaradi tega ']], ['Končam', ['Na koncu ', 'Zgodba se konča, ko ']]],
    merila: ['Povem samo najpomembnejše dogodke.', 'Dogodki so v pravem vrstnem redu.', 'Pripovedujem s svojimi besedami.', 'Preveril/-a sem velike začetnice in ločila.'] },
  ocena: { ime: 'Ocena, predstavitev knjige ali filma', emoji: '📚',
    nacrt: [['delo', 'Naslov, avtor in vrsta dela'], ['vsebina', 'O čem govori?'], ['mnenje', 'Kaj mi je všeč in kaj ne?'], ['komu', 'Komu jo priporočam?']],
    zacetki: [['Predstavim', ['Knjiga z naslovom ', 'Film pripoveduje o ']], ['Ocenim', ['Najbolj me je pritegnilo, da ', 'Manj mi je bilo všeč, da ', 'To utemeljujem s primerom: ']], ['Priporočim', ['Priporočam jo vsem, ki ']]],
    merila: ['Navedem naslov in avtorja.', 'Vsebino povzamem in konca ne izdam.', 'Mnenje utemeljim s primeri iz dela.', 'Preveril/-a sem velike začetnice in ločila.'] },
  prepis: { ime: 'Prepis (natančno pretipkaj)', emoji: '📋', nacrt: [], zacetki: [],
    merila: ['Besedilo sem primerjal/-a s predlogo, vrstico za vrstico.', 'Pazil/-a sem na velike začetnice, ločila in presledke.'] },
  anglesko: { ime: 'Angleško besedilo', emoji: '🇬🇧', jezik: 'en',
    nacrt: [['who', 'Who or what is it about?'], ['where', 'Where and when?'], ['what', 'What happens? What do you want to say?'], ['end', 'How does it end?']],
    zacetki: [['Start', ['My name is ', 'Last weekend I ', 'I would like to tell you about ', 'Once upon a time ']], ['Linking words', ['First, ', 'Then ', 'After that, ', 'Suddenly, ', 'Finally, ']], ['Opinion', ['I think that ', 'I like it because ', 'My favourite part is ']], ['Ending', ['In the end, ', 'It was a great day because ']]],
    merila: ['My text has a title.', 'I start sentences with a capital letter and end them with a full stop.', 'I write “I” with a capital letter.', 'I use linking words (first, then, because …).'] },
};
const vrsta = k => VRSTE[k] || VRSTE.splosno;

/* ─── Štetje ─── */
const stBesed = t => (t.trim() ? t.trim().split(/\s+/).length : 0);
const KRATICE = /(?:^|[^\p{L}])(?:npr|itd|ipd|itn|oz|ga|gdč|g|dr|mag|prof|st|str|ur|sv|t|i|tel|št|ul|jan|feb|avg|sept|okt|nov|dec|min|max|Mr|Mrs|Ms|vs|etc)$/iu;
// Povedi z golim položajem: {zac, kon, t}. Vrstica vedno konča poved.
function povedi(t) {
  const out = [];
  let z = 0;
  const dodaj = (a, b) => { while (a < b && /\s/.test(t[a])) a++; while (b > a && /\s/.test(t[b - 1])) b--; if (b > a && /\p{L}/u.test(t.slice(a, b))) out.push({ zac: a, kon: b, t: t.slice(a, b) }); };
  for (let i = 0; i < t.length; i++) {
    if (t[i] === '\n') { dodaj(z, i); z = i + 1; continue; }
    if (!/[.!?…]/.test(t[i])) continue;
    let j = i; while (j + 1 < t.length && /[.!?…»«"“”)]/.test(t[j + 1])) j++;
    if (j + 1 < t.length && !/\s/.test(t[j + 1])) { i = j; continue; }
    const prej = t.slice(Math.max(0, i - 8), i);
    if (t[i] === '.' && (KRATICE.test(prej) || /\d$/.test(prej))) { i = j; continue; }
    // premi govor: »Kam greš?« je vprašal
    const nasl = (t.slice(j + 1).match(/^\s+(\S)/) || [])[1] || '';
    if (/[»«"“”]/.test(t[j]) && /\p{Ll}/u.test(nasl)) { i = j; continue; }
    dodaj(z, j + 1); z = j + 1; i = j;
  }
  dodaj(z, t.length);
  return out;
}
const odstavki = t => t.split('\n').filter(v => v.trim()).length;

/* ─── Samopregled ─── vrne { najdbe: [{ nuja: 'popravi'|'razmisli', t, polje, zac, kon }], pohvale: [t], stat } */
const VEJICA_PRED = 'ker|ki|da|če|ko|kjer|kadar|čeprav|saj';
const BREZ_VEJICE = new Set('kaj in pa ali ter zato tako kot že šele samo tudi medtem potem namesto kakor niti razen le ne takoj vedno vsakič toliko celo torej ampak vendar a saj toda prav ravno še češ to tisti tista tisto tam takrat zdaj tedaj vsakokrat'.split(' '));
const POGOVORNO = { ful: 'zelo', kul: 'odlično', tko: 'tako', zdej: 'zdaj', jst: 'jaz', jest: '', skos: 'ves čas', skoz: '', mal: 'malo', tud: 'tudi', kr: 'kar', sm: 'sem', blo: 'bilo', bla: 'bila', bli: 'bili', mel: 'imel', mela: 'imela', mel_: '', kej: 'kaj', tm: 'tam', nč: 'nič', dons: 'danes', učer: 'včeraj', sam: '', lohk: 'lahko', rabm: 'potrebujem' };
const DNEVI_EN = 'monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|april|june|july|august|september|october|november|december|english|slovenian|slovenia';
/* Dodatni pregled za zapis o doživetju (vklopi ga učni projekt s poljem `pregled`): seznam dejavnosti, obrabljen začetek in konec, »bilo je lepo«. */
function pregledDozivetja(pv, dodaj) {
  const dej = s => stBesed(s.t) <= 8 && !/[,:»?]/.test(s.t) && /(?<!\p{L})(smo|sem|sva)(?!\p{L})/iu.test(s.t);
  for (let i = 0, a = 0; i <= pv.length; i++) if (i === pv.length || !dej(pv[i])) { if (i - a >= 4) dodaj('razmisli', pv[a].zac, pv[a].zac + pv[a].t.length, `${i - a < 5 ? 'Štiri kratke povedi zapored povedo' : `${i - a} kratkih povedi zapored pove`} samo, kaj ste delali. Katera od teh stvari si zasluži več prostora? Ostale lahko izpustiš.`); a = i + 1; }
  const s = pv.map(x => x.t);
  if (s[0] && /^(med|na|v|za)\s(\p{L}+\s)?(počitnic|morj|dopust)\p{L}*\s.*(?<!\p{L})(šel|šla|šli|bil|bila|bili|odšli)(?!\p{L})/iu.test(s[0])) dodaj('razmisli', pv[0].zac, pv[0].kon, 'Tako se začne veliko spisov. Bi bralca prej pritegnil zvok, prizor ali misel?');
  for (const x of pv) if (/(?<!\p{L})(bil[oai]?)\s(mi\s|nam\s)?(je|so|smo|sem)\s(zelo\s|res\s|tako\s|čisto\s)?(lepo|super|zabavno|zanimivo|dobro|odlično|fajn|kul)(?!\p{L})|(?<!\p{L})(je|smo|sem)\s(nam\s|mi\s)?bil[oai]?\s(zelo\s|res\s|tako\s|čisto\s)?(lepo|super|zabavno|zanimivo|fajn|kul)(?!\p{L})/iu.test(x.t)) dodaj('razmisli', x.zac, x.kon, 'Ta poved bralcu pove sodbo, ne pa prizora. Kaj naj vidi ali sliši, da si bo to mislil sam?');
  const z = pv.at(-1); if (pv.length > 3 && /komaj čaka|se že veseli|že veselim|najlepše počitnice|najboljše počitnice/iu.test(z.t)) dodaj('razmisli', z.zac, z.kon, 'Tako se konča veliko spisov. Poskusi s podrobnostjo, mislijo ali prizorom, ki je samo tvoj.');
}
function pregled(naslov, besedilo, kljuc, vrstice, moznosti) {
  const V = vrsta(kljuc), en = V.jezik === 'en', t = besedilo || '', naj = [], n = stBesed(t);
  const dodaj = (nuja, zac, kon, opis, polje) => naj.push({ nuja, zac, kon, t: opis, polje: polje || 'besedilo' });
  const pv = povedi(t), stat = { besed: n, povedi: pv.length, odstavkov: odstavki(t) };
  if (n < 1) return { najdbe: [], pohvale: [], stat };
  const navadna = i => !(vrstice && vrstice[i] && (vrstice[i].h || vrstice[i].l));
  if (!(naslov || '').trim() && n >= 10) dodaj('popravi', 0, 0, 'Tvoje besedilo še nima naslova. Kaj bi bralca pritegnilo?', 'naslov');
  // vrstice (odstavki)
  // v pismu datum, zadeva, naslov, pozdrav in podpis nimajo pike
  const polneVr = t.split('\n').map((v, i) => v.trim() ? i : -1).filter(i => i >= 0), brezPike = (g, i) => /^zadeva/i.test(g) || /pozdrav/i.test(g) || /\d{4}(\s+\p{Lu}[\p{L} ]*)?$/u.test(g) || (polneVr.length > 3 && i >= polneVr[polneVr.length - 2] && stBesed(g) <= 8);
  let p = 0, prejsnja = '';
  t.split('\n').forEach((v, i) => {
    const g = v.trim(), za = p + (v.length - v.trimStart().length), ko = za + g.length;
    if (g && navadna(i)) {
      if (/^[»«"„“(]*\p{Ll}/u.test(g) && !/,$/.test(prejsnja)) dodaj('popravi', za, za + g.match(/^\S+/)[0].length, 'Odstavek se začne z malo začetnico. Je tako prav?');
      if (stBesed(g) >= 4 && !(kljuc === 'pismo' && brezPike(g, i)) && !/[.!?…:;,»«"“”)]$/.test(g) && !/[\p{Extended_Pictographic}\uFE0F]$/u.test(g)) dodaj('popravi', ko - (g.match(/\S+$/)[0].length), ko, 'Na koncu manjka ločilo (pika, vprašaj ali klicaj).');
    }
    if (g) prejsnja = g;
    p += v.length + 1;
  });
  const isci = (re, f) => { for (const m of t.matchAll(re)) f(m, m.index); };
  isci(/([.!?])(\s+)(\p{Ll}[\p{L}]*)/gu, (m, i) => {
    if (m[2].includes('\n') || t[i - 1] === '.' || (m[1] === '.' && (/\d$/.test(t.slice(Math.max(0, i - 3), i)) || KRATICE.test(t.slice(Math.max(0, i - 8), i))))) return;
    const a = i + 1 + m[2].length; dodaj('popravi', a, a + m[3].length, `Nova poved se začne z veliko začetnico. Poglej besedo »${m[3]}«.`);
  });
  isci(/[^\S\n]{2,}/g, (m, i) => { if (i && t[i - 1] !== '\n') dodaj('popravi', i, i + m[0].length, 'Tukaj je več presledkov. Dovolj je eden.'); });
  isci(/\S([^\S\n]+)([,.!?;:])(?![.)(DP])/g, (m, i) => dodaj('popravi', i + 1, i + m[0].length, `Pred ločilom »${m[2]}« ni presledka.`));
  isci(/\p{L}([,;!?])(?=\p{L})/gu, (m, i) => dodaj('popravi', i, i + 3, `Za ločilom »${m[1]}« manjka presledek.`));
  isci(/\p{Ll}\.(?=\p{Lu})/gu, (m, i) => dodaj('popravi', i, i + 3, 'Za piko manjka presledek.'));
  isci(/(?<![\p{L}])(\p{L}+)[^\S\n]+\1(?![\p{L}])/giu, (m, i) => dodaj('razmisli', i, i + m[0].length, `Besedo »${m[1]}« si napisal/-a dvakrat zapored. Je to namenoma?`));
  if (en) {
    isci(/(?<![\p{L}'’.])i(?![\p{L}.])/gu, (m, i) => dodaj('popravi', i, i + 1, 'In English, “I” is always a capital letter.'));
    isci(new RegExp(`(?<!\\p{L})(${DNEVI_EN})(?!\\p{L})`, 'gu'), (m, i) => dodaj('popravi', i, i + m[0].length, `Days, months, countries and languages start with a capital letter: “${m[0]}”.`));
    isci(/(?<!\p{L})(dont|cant|didnt|isnt|doesnt|wasnt|im)(?!\p{L})/giu, (m, i) => dodaj('popravi', i, i + m[0].length, `Is the apostrophe (') missing in “${m[0]}”?`));
  } else {
    isci(new RegExp(`(\\p{L}+)([^\\S\\n]+)(${VEJICA_PRED})(?!\\p{L})`, 'gu'), (m, i) => {
      if (i && /\p{L}/u.test(t[i - 1])) return;
      if (BREZ_VEJICE.has(m[1].toLowerCase()) || new RegExp(`^(${VEJICA_PRED})$`).test(m[1].toLowerCase())) return;
      dodaj('razmisli', i, i + m[0].length, `Pred besedo »${m[3]}« pogosto stoji vejica. Preberi poved naglas in presodi.`);
    });
    isci(/(?<!\p{L})(\p{L}+)(?!\p{L})/gu, (m, i) => {
      const k = m[1].toLowerCase(), za = Object.prototype.hasOwnProperty.call(POGOVORNO, k) ? POGOVORNO[k] : '';
      if (za) dodaj('razmisli', i, i + m[1].length, `»${m[1]}« je pogovorna beseda. Kako bi jo napisal/-a knjižno?`);
      else if (k === 'pol' && /^\s+(smo|sem|je|so|se|pa|ko|sva|ste|si|mi|mu|ji|sta)(?!\p{L})/u.test(t.slice(i + 3))) dodaj('razmisli', i, i + 3, 'Tukaj »pol« pomeni »potem«. Napiši knjižno besedo.');
    });
  }
  for (const s of pv) if (stBesed(s.t) > 30) dodaj('razmisli', s.zac, s.kon, `Ta poved ima ${stBesed(s.t)} besed. Bi bila jasnejša, če jo razdeliš na dve?`);
  const prva = s => (s.t.match(/\p{L}+/u) || [''])[0].toLowerCase();
  for (let i = 2; i < pv.length; i++) if (prva(pv[i]) && prva(pv[i]) === prva(pv[i - 1]) && prva(pv[i]) === prva(pv[i - 2]) && !(i > 2 && prva(pv[i - 3]) === prva(pv[i])))
    dodaj('razmisli', pv[i].zac, pv[i].zac + prva(pv[i]).length, `Tri povedi zapored začneš z besedo »${pv[i].t.match(/\p{L}+/u)[0]}«. Poskusi eno začeti drugače.`);
  if (moznosti && moznosti.dozivetje && !en) pregledDozivetja(pv, dodaj);
  // Na istem mestu pokaži samo eno opozorilo; najprej nujna, nato po vrsti v besedilu.
  naj.sort((a, b) => (a.polje === 'naslov' ? -1 : b.polje === 'naslov' ? 1 : 0) || a.zac - b.zac || (a.nuja === 'popravi' ? -1 : 1));
  const najdbe = []; for (const x of naj) { const z = najdbe[najdbe.length - 1]; if (!(z && z.polje === x.polje && x.zac < z.kon && z.kon - z.zac < 60)) najdbe.push(x); }

  const poh = [];
  if (pv.length >= 5 && new Set(pv.map(prva)).size >= pv.length * 0.8) poh.push('Povedi začenjaš na različne načine.');
  const vez = en ? /(?<!\p{L})(first|then|after that|suddenly|finally|because|but|so|when)(?!\p{L})/giu : /(?<!\p{L})(najprej|nato|potem|medtem|nenadoma|zato|ker|vendar|ampak|na koncu|zatem|čeprav|poleg tega)(?!\p{L})/giu;
  if (new Set([...t.matchAll(vez)].map(m => m[1].toLowerCase())).size >= 3) poh.push('Povedi lepo povezuješ (npr. najprej, potem, ker).');
  if (/[»„"“][^»«"“”\n]{2,}[«“"”]/.test(t)) poh.push('Uporabil/-a si premi govor. Besedilo je zato bolj živo.');
  if (stat.odstavkov >= 3) poh.push(`Besedilo si uredil/-a v ${stat.odstavkov === 3 ? 'tri odstavke' : stat.odstavkov === 4 ? 'štiri odstavke' : 'več odstavkov'}.`);
  if (pv.length >= 3 && !najdbe.some(x => x.nuja === 'popravi')) poh.push('Velike začetnice in končna ločila so na svojem mestu.');
  return { najdbe, pohvale: poh.slice(0, 3), stat };
}

/* ─── Vrste učiteljevih popravkov (za učenca: »na kaj naj pazim«, za učitelja: pogoste težave razreda) ─── */
const PODROCJA = {
  vejice: ['Vejice', 'Vejica loči naštevanje in dele povedi. Pogosto stoji pred besedami ker, ki, da, če, ko.'],
  koncna: ['Ločila na koncu povedi', 'Vsako poved končaj s piko, vprašajem ali klicajem.'],
  zacetnica: ['Velika in mala začetnica', 'Z veliko pišemo začetek povedi in lastna imena (Šempeter, Ana).'],
  crkovanje: ['Črkovanje', 'Besedo počasi izgovori in preveri vsako črko.'],
  presledki: ['Presledki', 'Med besedama je en presledek; pred ločilom ga ni, za ločilom je.'],
  odstavki: ['Odstavki', 'Nov odstavek začni, ko začneš novo misel.'],
  besede: ['Besede in povedi', 'Preberi poved naglas: ali kakšna beseda manjka ali je odveč?'],
  locila: ['Druga ločila', 'Preveri narekovaje, dvopičja in vezaje.'],
};
function razdalja(a, b) {
  const d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { let pr = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const x = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, pr + (a[i - 1] === b[j - 1] ? 0 : 1)); pr = x; } }
  return d[b.length];
}
function podrocje(star, nov) {
  const a = star.trim(), b = nov.trim(), crke = x => x.replace(/[^\p{L}\p{N}]/gu, '');
  if (!a && !b) return /\n/.test(star + nov) ? 'odstavki' : 'presledki';
  if (crke(a) === crke(b)) {
    const zn = x => x.replace(/[\p{L}\p{N}\s]/gu, ''), za = zn(a), zb = zn(b), st = (x, re) => (x.match(re) || []).length;
    if (za === zb) return /\n/.test(star + nov) ? 'odstavki' : 'presledki';
    if (st(za, /,/g) !== st(zb, /,/g)) return 'vejice';
    if (st(za, /[.!?…]/g) !== st(zb, /[.!?…]/g) || (/^[.!?…]+$/.test(za) && /^[.!?…]+$/.test(zb))) return 'koncna';
    return 'locila';
  }
  if (crke(a).toLowerCase() === crke(b).toLowerCase()) return 'zacetnica';
  if (a && b && !/\s/.test(a) && !/\s/.test(b) && razdalja(crke(a).toLowerCase(), crke(b).toLowerCase()) <= Math.max(1, Math.floor(crke(b).length / 3))) return 'crkovanje';
  return 'besede';
}
// spr = seznam sprememb {zac, kon, nov} na besedilu a → { področje: število }
function podrocja(a, spr) { const o = {}; for (const h of spr) { const k = podrocje(a.slice(h.zac, h.kon), h.nov); o[k] = (o[k] || 0) + 1; } return o; }

/* ─── Prepis: razlike med učenčevim besedilom in predlogo ───
   spremembe(a, b) vrne [{zac, kon, nov}] na a. Prazne vrstice, presledki na koncu vrstice ter vrsta narekovajev in pomišljajev ne štejejo. */
const enako = t => (t || '').replace(/\u00a0/g, ' ').replace(/[„“”«»]/g, '"').replace(/[’‘]/g, "'").replace(/[–—]/g, '-');
function prepisRazlike(zdaj, predloga, spremembe) {
  const a = enako(zdaj), b = enako(predloga);
  return spremembe(a, b).filter(h => {
    const star = a.slice(h.zac, h.kon);
    if (star.trim() || h.nov.trim()) return true;
    const obNovi = a[h.zac - 1] === '\n' || a[h.kon] === '\n' || h.zac === 0 || h.kon === a.length;
    return !(obNovi || (star.includes('\n') && h.nov.includes('\n')));
  });
}
// Popravljeno besedilo: učenčevo, v katerem so odpravljene samo prave razlike.
function prepisPopravek(zdaj, razlike) { let r = '', p = 0; for (const h of razlike) { r += zdaj.slice(p, h.zac) + h.nov; p = h.kon; } return r + zdaj.slice(p); }
function prepisTocnost(razlike, predloga) { // odstotek besed predloge, ki so prepisane brez napake (približno)
  const n = Math.max(1, stBesed(predloga)), slabih = razlike.reduce((s, h) => s + Math.max(1, stBesed(h.nov)), 0);
  return Math.max(0, Math.min(razlike.length ? 99 : 100, Math.round(100 * (1 - slabih / n))));
}

/* ─── Kako koristna je pohvala ali želja ─── vrne { st: 0–3, nasvet } */
const NEPRIJAZNO = /(?<!\p{L})(grdo|bedno|neumno|butast\p{L}*|trapast\p{L}*|obupno|zanič|dolgočasno|ogabno)(?!\p{L})/iu;
function koristnost(t, jeZelja) {
  const g = (t || '').trim(), n = stBesed(g);
  if (!g) return { st: 0, nasvet: '' };
  if (NEPRIJAZNO.test(g)) return { st: 0, nasvet: 'Kako bi se počutil/-a, če bi to nekdo napisal tebi? Povej prijazneje.' };
  const konkretno = /[»„"“][^»«"“”]{3,}[«“"”]/.test(g) || n >= 7, zakaj = /(?<!\p{L})(ker|saj|zato|tako da|da bi|na primer|npr|lahko bi|če bi|because|so that|could)(?!\p{L})/iu.test(g);
  if (n < 4) return { st: 1, nasvet: jeZelja ? 'Povej natančneje: kaj naj doda ali spremeni?' : 'Povej natančneje: kateri del ti je všeč?' };
  if (konkretno && zakaj) return { st: 3, nasvet: 'Zelo koristno! Avtor bo točno vedel, kaj misliš.' };
  return { st: 2, nasvet: konkretno ? (jeZelja ? 'Dodaj še, kako naj to naredi (npr. »Lahko bi …«).' : 'Dodaj še, zakaj (npr. »…, ker …«).') : 'Dotakni se povedi v besedilu, da jo dodaš kot primer.' };
}

const API = { VRSTE, vrsta, PODROCJA, stBesed, povedi, odstavki, pregled, podrocje, podrocja, prepisRazlike, prepisPopravek, prepisTocnost, koristnost };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else koren.POMOC = API;
})(typeof window !== 'undefined' ? window : globalThis);
