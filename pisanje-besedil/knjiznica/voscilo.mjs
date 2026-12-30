import { PRAV1 } from './skupno.mjs';
export default {
  id: 'voscilo', ime: 'Voščilo', razredi: [1, 2], emoji: '🎉', vrsta: 'pismo', zvrst: 'Voščilo', graditelj: 'pismo', list: 'kartica-l', ure: '1 do 2 uri', cilj: 15,
  kratko: 'Učenec napiše voščilnico z nagovorom, lepo željo in podpisom.',
  un: 'Voščilo je v 1. vzgojno-izobraževalnem obdobju ena od predvidenih vrst dopisov (učni načrt 2025).',
  navodilo: 'Napiši voščilo nekomu, ki ga imaš rad/-a.',
  uvod: { mot: 'Pomisli, kako vesel si, ko v nabiralniku najdeš pošto samo zate. Danes boš takšno veselje naredil/-a ti.', kaj: 'Voščilo {ro}.', zakaj: 'Da nekoga razveseliš.', komu: 'Nekomu, ki ga imaš rad/-a.' },
  izbira: { v: 'Kaj boš voščil/-a?', m: [
    { id: 'rd', e: '🎂', im: 'rojstni dan', ro: 'za rojstni dan', zel: 'Vse najboljše za rojstni dan!' }, { id: 'nl', e: '🎆', im: 'novo leto', ro: 'za novo leto', zel: 'Srečno novo leto!' },
    { id: 'md', e: '🌷', im: 'dan žena ali materinski dan', ro: 'za praznik', zel: 'Vse lepo za tvoj praznik!' }, { id: 'oz', e: '🍀', im: 'hitro okrevanje', ro: 'za hitro okrevanje', zel: 'Hitro ozdravi!' }] },
  cilji: ['Napišem, komu voščim, kaj mu želim in kdo piše.', 'Izberem prijazne besede.'],
  znacilnosti: [['👋', 'Pozdrav', 'Na vrhu napišem, komu pišem: Draga babica!'], ['🎁', 'Želja', 'Povem, kaj želim.'], ['✍️', 'Podpis', 'Spodaj napišem svoje ime.']],
  kviz: { v: 'Kaj sodi na voščilnico?', da: ['Draga babica!', 'Želim ti veliko zdravja.', 'Tvoj Luka'], ne: ['Pospravi sobo!'] },
  zgled: { naslov: 'Voščilo za babico', avtor: 'Nejc, 2. razred', odst: [
    ['', '[[Draga babica!|v|Najprej napišemo, komu voščimo.]]'], ['', 'Vse najboljše za rojstni dan! Želim ti veliko zdravja in smeha. [[Želim ti tudi, da bi še dolgo pekla potico z orehi.|p|Ta želja je samo za to babico. Zato je posebna.]]'], ['', '[[Objem|i|Topla beseda pred podpisom.]]'], ['', '[[Nejc|v|Na koncu je podpis.]]']],
    isci: [['Komu je Nejc voščil?', 'Draga babica'], ['Poišči željo, ki je samo za to babico.', 'potico']] },
  nastaja: [[['Vse najboljše.', 'To napiše skoraj vsak.'], ['Vse najboljše in veliko smeha.', 'Zdaj je želja lepša.'], ['Vse najboljše in veliko smeha, ko bova spet igrala karte.', 'Ta želja je samo zanj ali zanjo.']]],
  deli: [
    { id: 'nagovor', ime: 'Komu', e: '👋', polje: 'nagovor', brezLocil: 1, vrst: 1, kratko: 'Napiši pozdrav', vpr: ['Komu voščiš?'], besede: [['Pišem …', ['babici', 'dedku', 'mami', 'očetu', 'prijatelju', 'prijateljici', 'učiteljici']]], zac: ['Draga ', 'Dragi ', 'Ljuba '], primer: 'Draga babica!' },
    { id: 'voscim', ime: 'Voščim', e: '🎉', polje: 'telo', brezLocil: 1, vrst: 2, kratko: 'Napiši voščilo', vpr: ['Kaj mu ali ji voščiš?'], zac: ['{zel} ', 'Iskrene čestitke '], primer: 'Vse najboljše za rojstni dan!' },
    { id: 'zelja', ime: 'Moja želja', e: '🎁', polje: 'telo', vpr: ['Kaj mu ali ji želiš?', 'Kaj ima rad ali rada?'], besede: [['Želim ti …', ['veliko zdravja', 'veliko smeha', 'lepih dni', 'veliko igre', 'sonca', 'dobrih prijateljev', 'sladko torto']]], zac: ['Želim ti ', 'Naj ti ', 'Upam, da '], primer: 'Želim ti veliko zdravja in smeha.' },
    { id: 'pozdrav', ime: 'Lep pozdrav', e: '🤗', polje: 'pozdrav', brezLocil: 1, vrst: 1, kratko: 'Napiši pozdrav za konec', vpr: ['Kako se boš poslovil/-a?'], zac: ['Objem', 'Lep pozdrav', 'Lupčka'], primer: 'Objem' },
    { id: 'podpis', ime: 'Podpis', e: '✍️', polje: 'podpis', brezLocil: 1, vrst: 1, kratko: 'Napiši svoje ime', vpr: ['Kdo voščilo pošilja?'], zac: ['Tvoj ', 'Tvoja '], primer: 'Nejc' }],
  merila: [['Napisal/-a sem, komu voščim.', 'Na vrhu dodaj: Draga … ali Dragi …'], ['Napisal/-a sem lepo željo.', 'Pomisli, kaj ima ta oseba najraje.'], ['Spodaj je moj podpis.', 'Dodaj svoje ime v zadnjo vrstico.'], PRAV1],
  sosed: { glej: ['Ali vem, komu je voščilo?', 'Ali je želja prijazna?', 'Ali je spodaj podpis?'], z1: ['Lepa želja je ', 'Všeč mi je, da '], z2: ['Voščila bi bil/-a vesel/-a, ker '], ze: ['Dodaš lahko še željo, da ', 'Preveri, ali je na vrhu '] },
  ucitelj: { uvod: 'Prinesite nekaj pravih voščilnic. Učenci poiščejo, kje piše, komu je namenjena, in kje je podpis.', potek: ['Pogovor ob voščilnicah, Spoznaj in Zgled', 'Ideje, Piši, prepis na pravo voščilnico'], obcutljivo: 'Vsi učenci ne praznujejo istih praznikov. Izbirajo lahko med štirimi priložnostmi.', nadgradnja: 'Učenec doda poved o skupnem spominu (»Še vedno se smejim, ko …«).',
    pohvale: ['Želja je prijazna in posebna.', 'Lepo si napisal/-a, komu voščiš.', 'Voščilo ima vse dele.'], koraki: ['Naslednji korak: dodaj podpis.', 'Naslednji korak: dodaj željo, ki je samo za to osebo.', 'Naslednji korak: preveri veliko začetnico pri imenu.'] },
};
