import { PRAV1 } from './skupno.mjs';
export default {
  id: 'uganka-predmet', ime: 'Kaj je to? Predmet v uganki', razredi: [3], emoji: '🔦', vrsta: 'opis', zvrst: 'Opis predmeta', graditelj: 'mreza', zdruzi: 1, ure: '2 uri', cilj: 45,
  kratko: 'Učenec opiše vsakdanji predmet, ne da bi ga imenoval; sošolci ugibajo.',
  un: 'Opis predmeta je predviden v 3. razredu (učni načrt 2025).',
  navodilo: 'Izberi predmet iz učilnice ali od doma. Opiši ga, a ne povej, kaj je.',
  uvod: { mot: 'V tvoji torbi se skriva skrivnost. Poznaš jo samo ti. Zmoreš jo opisati tako dobro, da jo sošolci uganejo pri zadnji povedi in ne že pri prvi?', kaj: 'Uganko v petih do sedmih povedih.', zakaj: 'Da sošolci ugibajo in se zabavajo.', komu: 'Razredu ugankarjev.' },
  cilji: ['Predmet opišem po vrsti: oblika, barva, deli, uporaba.', 'Podatke razvrstim od težjih k lažjim.'],
  znacilnosti: [['🤫', 'Imena ne povem', 'Predmeta ne imenujem. Pišem »ta predmet«.'], ['🪜', 'Od težjega k lažjemu', 'Najlažji podatek pustim za konec.'], ['✅', 'Vse je res', 'Uganka ne laže.']],
  kviz: { v: 'Opisujem škarje. Kateri podatki pomagajo?', da: ['ima dve rezili', 'z njim režemo papir', 'ima dve luknji za prste'], ne: ['je v moji torbi že dolgo'] },
  zgled: { naslov: 'Kaj je to?', avtor: 'Gal, 3. razred', odst: [
    ['', '[[Ta predmet je dolg kot moja roka do komolca.|i|Primerjava pove, kako velik je. Predmeta še ne izda.]] Narejen je iz blaga in kovine. [[Lahko je pisan, črtast ali čisto črn.|d|Resničen podatek, ki uganke ne pokvari.]] Večino leta počiva v kotu. [[Kadar ga odpremo, zraste v streho.|p|Zanimiva poved. Pomaga nam, da si predmet predstavljamo.]] Ima ročaj, včasih zavit kot vprašaj. [[Potrebujemo ga, ko z neba padajo kaplje.|r|Najlažji podatek je na koncu.]] Kaj je to? [[(dežnik)|v|Rešitev napišemo čisto na koncu ali na drugo stran lista.]]']],
    isci: [['Iz česa je predmet?', 'iz blaga in kovine'], ['Kateri podatek je najlažji?', 'padajo kaplje']] },
  nastaja: [[['Je majhen.', 'Majhnih stvari je na tisoče.'], ['Velik je kot moj prst.', 'Zdaj vemo, kako majhen je.'], ['Velik je kot moj prst in vsak dan je malo krajši.', 'Zdaj začnemo ugibati. Je to svinčnik ali radirka?']]],
  tema: 'Skrivnostni predmet',
  deli: [
    { id: 'skrivnost', ime: 'Moj predmet', e: '🤫', vpr: ['Kateri predmet boš opisal/-a? To veš samo ti.'], brezLocil: 1, vrst: 1, kratko: 'Rešitev (napiši jo šele na konec)', besede: [['Na primer', ['radirka', 'ura', 'zobna ščetka', 'žlica', 'svetilka', 'ključ', 'copat', 'daljinec']]], zac: ['Rešitev: '], primer: '(dežnik)' },
    { id: 'oblika', ime: 'Velikost in oblika', e: '📐', vpr: ['Kako velik je? S čim ga lahko primerjaš?', 'Kakšne oblike je?'], besede: [['Oblika', ['okrogel', 'podolgovat', 'ploščat', 'oglat', 'votel', 'zavit', 'špičast']], ['Velik je kot …', ['moj prst', 'dlan', 'knjiga', 'miza']]], zac: ['Ta predmet je ', 'Velik je kot '], primer: 'Ta predmet je dolg kot moja roka do komolca.' },
    { id: 'snov', ime: 'Iz česa je', e: '🪵', vpr: ['Iz česa je?', 'Kakšen je na otip?', 'Kakšne barve je lahko?'], besede: [['Iz …', ['lesa', 'kovine', 'plastike', 'stekla', 'gume', 'blaga', 'papirja']], ['Na otip', ['gladek', 'hladen', 'mehek', 'trd', 'hrapav']]], zac: ['Narejen je iz ', 'Na otip je '], primer: 'Narejen je iz blaga in kovine.' },
    { id: 'deli', ime: 'Deli', e: '🧩', vpr: ['Katere dele ima?', 'Kaj se na njem premika?'], besede: [['Ima …', ['ročaj', 'pokrov', 'gumb', 'zobe', 'kolesa', 'kazalce', 'baterijo', 'luknjo']]], zac: ['Ima ', 'Na vrhu ima ', 'Znotraj je '], primer: 'Ima ročaj, včasih zavit kot vprašaj.' },
    { id: 'raba', ime: 'Kdaj ga uporabljamo', e: '🔧', vpr: ['Kje ga najdemo?', 'Kaj z njim delamo?', 'Kdaj ga potrebujemo?'], besede: [['Najdemo ga …', ['v kuhinji', 'v peresnici', 'v kopalnici', 'na steni', 'v žepu']]], zac: ['Najdemo ga ', 'Potrebujemo ga, ko ', 'Brez njega ne moremo '], primer: 'Potrebujemo ga, ko z neba padajo kaplje.' }],
  povezave: ['Poleg tega ', 'Včasih ', 'Kadar ', 'Večino dneva '],
  merila: [['Predmeta nisem imenoval/-a.', 'Poišči njegovo ime v besedilu in ga zamenjaj z »ta predmet«.'], ['Opisal/-a sem obliko, snov in uporabo.', 'Preveri kartice. Katera je še prazna?'], ['Najlažji podatek je na koncu.', 'Povej uganko nekomu na glas. Pri kateri povedi jo ugane?'], PRAV1],
  sosed: { glej: ['Pri kateri povedi sem uganil/-a?', 'Ali je vse res?'], z1: ['Uganil/-a sem pri povedi ', 'Najboljši podatek je '], z2: ['Dobra primerjava je ', 'Smešno je, da '], ze: ['Prelahko je, ker ', 'Dodaš lahko še, iz česa je '] },
  ucitelj: { uvod: 'V neprozorno vrečko skrijte predmet. En učenec ga tipa in opisuje, razred ugiba.', potek: ['1. ura: igra z vrečko, Spoznaj, Zgled, Ideje', '2. ura: Piši in ugankarski krog'], nadgradnja: 'Učenec uganko napiše v prvi osebi (»Imam zobe, a ne grizem.«).',
    pohvale: ['Uganka je ravno prav težka.', 'Primerjave so odlične.', 'Podatke si dobro razvrstil/-a.'], koraki: ['Naslednji korak: najlažji podatek premakni na konec.', 'Naslednji korak: dodaj primerjavo za velikost.', 'Naslednji korak: povej, kdaj predmet potrebujemo.'] },
};
