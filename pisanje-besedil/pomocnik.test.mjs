// Preizkus pomočnika: node pisanje-besedil/pomocnik.test.mjs
import { createRequire } from 'module'; import fs from 'fs';
const P = createRequire(import.meta.url)('./pomocnik.js');
const html = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const vzemi = (a, b) => html.slice(html.indexOf(a), html.indexOf(b, html.indexOf(a)));
const { spremembe } = new Function(vzemi('const deli = t', '// Oblika popravljenega') + vzemi('function spremembe(', 'const dotika') + 'return { spremembe };')();
let ok = 0, ne = 0; const T = (n, c, x) => { c ? ok++ : (ne++, console.log('✗', n, x === undefined ? '' : JSON.stringify(x))); };
const naj = (t, v = 'splosno', n = 'Naslov') => P.pregled(n, t, v).najdbe;
const ima = (t, re, v) => naj(t, v).some(x => re.test(x.t));
// brez lažnih opozoril
for (const t of ['Danes je lep dan. Šli smo v gozd, ker je bilo toplo.', 'Hodim v 5. razred. Rad imam npr. jabolka in hruške.', '»Kam greš?« je vprašala mama. »V šolo,« sem rekel.',
  'Draga babica,\nkako si? Mi smo dobro.\nTvoja Ana', 'Vem, da pride. Zato ker dežuje, ostanem doma.', 'Vse je v redu ... potem smo šli domov.', 'Čakal je pol ure na avtobus.', 'Star sem 10 let. To je vse 😊', 'Doma sem ob 7.30. Potem jem.'])
  T('brez opozoril: ' + t, naj(t).length === 0, naj(t));
T('mala začetnica po piki', ima('Danes je lep dan. šli smo v gozd.', /veliko začetnico/));
T('mala na začetku', ima('danes je lep dan.', /malo začetnico/));
T('brez pike', ima('Danes je res zelo lep dan', /manjka ločilo/));
T('dvojni presledek', ima('Danes  je lep dan.', /več presledkov/));
T('presledek pred vejico', ima('Jabolka , hruške.', /ni presledka/));
T('brez presledka', ima('Jabolka,hruške in slive.', /manjka presledek/));
T('vejica pred ker', ima('Ostal sem doma ker je deževalo.', /vejica/));
T('pogovorno', ima('Bilo je ful lepo.', /pogovorna/)); T('pol', ima('Pol smo šli domov.', /potem/));
T('ponovljen začetek', ima('Potem smo jedli. Potem smo pili. Potem smo spali.', /Tri povedi/));
T('dolga poved', ima('Šli smo ' + 'in smo hodili '.repeat(12) + 'domov.', /razdeliš/));
T('brez naslova', P.pregled('', 'Danes je bil zelo lep dan in smo šli na dolg izlet.', 'splosno').najdbe[0].polje === 'naslov');
T('en: i', ima('My friend and i like dogs.', /capital/, 'anglesko')); T('en: monday', ima('On monday I play football.', /capital/, 'anglesko')); T('en: brez vejic', !ima('Pes ker mačka.', /vejica/, 'anglesko'));
T('naslovna vrstica brez pike', P.pregled('N', 'Moj zelo lep dan danes\nBilo je lepo.', 'splosno', [{ h: 2 }, {}]).najdbe.length === 0);
{ const pis = 'Zadeva: Odsotnost na treningu v četrtek\nSpoštovana trenerka,\nv četrtek me na treningu ne bo\nHvala in lep pozdrav\nTian Zupan, ekipa mlajših dečkov', x = P.pregled('N', pis, 'pismo').najdbe.filter(n => /manjka ločilo/.test(n.t)); T('pismo: pika samo v povedi', x.length === 1 && pis.slice(x[0].zac, x[0].kon) === 'bo', x); }
T('pismo: datum', !P.pregled('N', 'Žalec, 14. marca 2027\nDraga Neža!', 'pismo').najdbe.some(n => /manjka ločilo/.test(n.t)));
{ const t = 'Danes je lep dan. šli smo.', x = naj(t)[0]; T('položaj', t.slice(x.zac, x.kon) === 'šli', x); }
{ const d = (t) => P.pregled('N', t, 'dozivljaj', null, { dozivetje: 1 }).najdbe.map(x => x.t).join('|');
  T('doživetje: seznam', /Katera od teh stvari/.test(d('Šli smo na morje. Plavali smo cel dan. Jedli smo sladoled. Potem smo šli domov.')));
  T('doživetje: začetek', /začne veliko spisov/.test(d('Med počitnicami sem šel na morje. Tam je pihalo.')));
  T('doživetje: bilo je lepo', /pove sodbo/.test(d('Babica je mesila testo. Bilo je zelo lepo.')) && /pove sodbo/.test(d('Danes je bilo res super.')));
  T('doživetje: konec', /konča veliko spisov/.test(d('Dež je tolkel po strehi. Babica je spala. Muca tudi. Jaz ne. Komaj čakam naslednje počitnice.')));
  T('doživetje: brez opozoril', d('Zbudil me je dež. Trkal je po okencu nad posteljo, kot bi želel noter. »Danes ne bo nič z morjem,« je rekel ata.') === '');
  T('doživetje samo na zahtevo', !/pove sodbo/.test(naj('Bilo je zelo lepo na morju.', 'dozivljaj').map(x => x.t).join())); }
T('povedi', P.povedi('Ena. Dve! Tri? »Kaj?« je rekel. Konec').length === 5, P.povedi('Ena. Dve! Tri? »Kaj?« je rekel. Konec').map(x => x.t));
const po = (a, b) => P.podrocja(a, spremembe(a, b, false));
T('vejice', po('Vem da pride.', 'Vem, da pride.').vejice === 1); T('začetnica', po('šola je.', 'Šola je.').zacetnica === 1); T('črkovanje', po('Gledam filem doma.', 'Gledam film doma.').crkovanje === 1);
T('končna', po('Lep dan', 'Lep dan.').koncna === 1); T('presledki', po('Lep  dan.', 'Lep dan.').presledki === 1); T('odstavki', po('Ena. Dve.', 'Ena.\nDve.').odstavki >= 1, po('Ena. Dve.', 'Ena.\nDve.')); T('besede', po('Grem šolo.', 'Grem v šolo.').besede === 1);
const pr = (z, p) => P.prepisRazlike(z, p, (a, b) => spremembe(a, b, false));
T('prepis enak', pr('Ena.\n\nDve „a“.', 'Ena.\nDve »a«.').length === 0, pr('Ena.\n\nDve „a“.', 'Ena.\nDve »a«.'));
T('prepis napaka', pr('Sedim vzravnano stopala so na tleh.', 'Sedim vzravnano, stopala so na tleh.').length === 1);
T('združeni vrstici', pr('Ena. Dve.', 'Ena.\nDve.').length >= 1);
{ const z = 'Sedim zravnano ,stopala so na tleh.\n\nKonec', p = 'Sedim vzravnano, stopala so na tleh.\nKonec.'; const r = pr(z, p); const q = P.prepisPopravek(z, r); T('popravek odpravi vse', pr(q, p).length === 0, [r, q]); }
T('točnost 100', P.prepisTocnost([], 'a b c') === 100); T('točnost < 100', P.prepisTocnost([{ zac: 0, kon: 1, nov: 'x' }], 'a '.repeat(500)) === 99);
T('koristnost', P.koristnost('Lepo.').st === 1 && P.koristnost('Všeč mi je poved »Luna je zaspala«, ker si jo predstavljam.').st === 3 && P.koristnost('To je bedno napisano in grdo.').st === 0);
console.log(`${ok} v redu, ${ne} napak`); process.exit(ne ? 1 : 0);
