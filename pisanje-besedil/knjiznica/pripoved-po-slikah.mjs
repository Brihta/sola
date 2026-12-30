import { PRAV1 } from './skupno.mjs';
export default {
  id: 'pripoved-po-slikah', ime: 'Muca na drevesu', razredi: [1, 2], emoji: '🐈', vrsta: 'zgodba', zvrst: 'Pripoved po slikah', graditelj: 'slike', zdruzi: 1, ure: '2 uri', cilj: 25,
  kratko: 'Učenec štiri slike postavi v pravi vrstni red in ob njih napiše zgodbo.',
  un: 'Pripoved ob nizu slik je v 1. vzgojno-izobraževalnem obdobju ena od dejavnosti tvorjenja besedil (učni načrt 2025).',
  navodilo: 'Uredi slike in napiši zgodbo o muci.',
  uvod: { mot: 'Slike so padle na tla in se pomešale. Samo ti lahko zgodbo spet sestaviš. Kaj se je zgodilo muci?', kaj: 'Kratko zgodbo. K vsaki sliki eno ali dve povedi.', zakaj: 'Da zgodbo izve tudi nekdo, ki slik ne vidi.', komu: 'Sošolcem in domačim.' },
  cilji: ['Slike uredim po vrsti.', 'Povem, kaj se zgodi najprej, potem in na koncu.'],
  znacilnosti: [['1️⃣', 'Najprej', 'Povem, kdo je v zgodbi.'], ['2️⃣', 'Potem', 'Nekaj se zgodi.'], ['3️⃣', 'Na koncu', 'Povem, kako se konča.']],
  kviz: { v: 'Katere besede povedo, kdaj se kaj zgodi?', da: ['najprej', 'potem', 'na koncu'], ne: ['rdeča', 'mehka'] },
  slike: [
    { o: 'linear-gradient(#bfe6ff 62%, #9bd487 62%)', alt: 'muca pod drevesom gleda ptico', el: [['🌳', 70, 48, 62], ['🐦', 62, 18, 12], ['🐈', 24, 78, 24], ['☀️', 12, 14, 14]] },
    { o: 'linear-gradient(#bfe6ff 62%, #9bd487 62%)', alt: 'muca je visoko na drevesu, deklica jo gleda', el: [['🌳', 64, 46, 74], ['🐈', 66, 22, 19], ['💦', 80, 14, 9], ['👧', 18, 76, 24]] },
    { o: 'linear-gradient(#ffe7c2 62%, #9bd487 62%)', alt: 'pride gasilec z lestvijo', el: [['🌳', 74, 46, 70], ['🐈', 76, 20, 18], ['🪜', 50, 58, 42], ['🧑‍🚒', 30, 72, 27], ['🚒', 9, 84, 16]] },
    { o: 'linear-gradient(#ffd9ec 66%, #e9c9a3 66%)', alt: 'muca je doma in pije mleko, deklica je vesela', el: [['👧', 30, 56, 34], ['🐈', 62, 74, 25], ['🥛', 84, 80, 16], ['❤️', 50, 26, 14]] }],
  zgled: { naslov: 'Žoga v ribniku', avtor: 'Lan, 2. razred', odst: [
    ['', '[[Najprej|r|Ta beseda pove, da se zgodba začne.]] se je Miha igral z žogo ob ribniku. [[Potem|r|Zgodi se nekaj novega.]] je žoga padla v vodo. Miha [[je bil žalosten|i|Povemo tudi, kako se kdo počuti.]]. [[Priplavala je raca in žogo porinila nazaj.|p|Tukaj se zgodi rešitev.]] [[Na koncu|r|Ta beseda pove, da je zgodbe konec.]] je Miha raci dal malo koruze.']],
    isci: [['Kaj se je zgodilo z žogo?', 'padla v vodo'], ['Kdo je Mihi pomagal?', 'raca in žogo']] },
  nastaja: [[['Muca je na drevesu.', 'Kako je prišla tja?'], ['Muca je splezala na drevo.', 'Zdaj vemo, kaj je naredila.'], ['Muca je zagledala ptico in splezala na drevo.', 'Zdaj vemo tudi, zakaj.']]],
  deli: [
    { id: 'slika', ime: 'Slika', e: '🖼️', slika: 1, vec: 4, vpr: ['Kdo je na sliki?', 'Kaj dela?', 'Kako se počuti?'], besede: [['Kdo', ['muca', 'ptica', 'deklica', 'gasilec']], ['Kaj', ['zagleda', 'spleza', 'se boji', 'mijavka', 'pokliče', 'pride', 'prisloni lestev', 'reši', 'pije mleko', 'se smeje']], ['Kje', ['pod drevesom', 'na veji', 'na lestvi', 'doma']]], zac: ['Najprej ', 'Potem ', 'Nato ', 'Na koncu '], primer: 'Potem je žoga padla v vodo.' },
    { id: 'naslov', ime: 'Naslov', e: '⭐', brezLocil: 1, vrst: 1, kratko: 'Naslov zgodbe', vpr: ['Kako je ime tvoji zgodbi?'], besede: [['Besede za naslov', ['muca', 'drevo', 'rešitev', 'pogumni gasilec']]], zac: ['Muca '], primer: 'Žoga v ribniku' }],
  povezave: ['Najprej ', 'Potem ', 'Nato ', 'Na koncu '],
  merila: [['Dogodki so po vrsti.', 'Poglej slike od prve do zadnje. Ali si pri kateri kaj izpustil/-a?'], ['Zgodba ima konec.', 'Napiši, kaj se zgodi na zadnji sliki.'], ['Zgodba ima naslov.', 'Kako bi zgodbo poklical/-a? Napiši to na vrh.'], PRAV1],
  sosed: { glej: ['Ali vem, kaj se je zgodilo najprej?', 'Ali ima zgodba konec?'], z1: ['Dobro si povedal/-a, da ', 'Lep naslov je, ker '], z2: ['Všeč mi je konec, ker '], ze: ['Povej še, kako se je počutila ', 'Dodaj besedo potem ali nato pred '] },
  ucitelj: { uvod: 'Štirje učenci zaigrajo štiri prizore, drugi jih postavijo v vrsto. Nato zgodbo povejo ustno, šele potem pišejo.', potek: ['1. ura: igra vlog, Spoznaj, Zgled, urejanje slik', '2. ura: povedi ob slikah in Piši'], nadgradnja: 'Učenec doda, kaj je rekla deklica ali gasilec, ali napiše, kaj se zgodi naslednji dan.',
    pohvale: ['Zgodba teče lepo po vrsti.', 'Povedal/-a si, kako se je muca počutila.', 'Naslov je dobro izbran.'], koraki: ['Naslednji korak: uporabi besede najprej, potem, na koncu.', 'Naslednji korak: povej še, kako se kdo počuti.', 'Naslednji korak: ne pozabi pike na koncu povedi.'] },
};
