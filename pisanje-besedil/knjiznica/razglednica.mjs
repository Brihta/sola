import { PRAV1 } from './skupno.mjs';
export default {
  id: 'razglednica', ime: 'Razglednica', razredi: [3], emoji: '🏞️', vrsta: 'pismo', zvrst: 'Razglednica', graditelj: 'pismo', ure: '1 do 2 uri', cilj: 30,
  kratko: 'Učenec napiše kratko sporočilo z izleta ali počitnic in pravilno zapiše naslov.',
  un: 'Kratki dopisi (pozdrav, voščilo, vabilo) so predvideni v 1. vzgojno-izobraževalnem obdobju (učni načrt 2025).',
  navodilo: 'Napiši razglednico s kraja, kjer si bil/-a ali kjer bi rad/-a bil/-a.',
  uvod: { mot: 'Na razglednici je prostora za dlan, povedati pa želiš cele počitnice. Kaj boš izbral/-a?', kaj: 'Razglednico z nagovorom, sporočilom, podpisom in naslovom.', zakaj: 'Da nekdo ve, da misliš nanj.', komu: 'Sorodniku ali prijatelju.' },
  cilji: ['V malo povedih povem najpomembnejše.', 'Razglednica ima pozdrav, sporočilo, podpis in naslov.'],
  znacilnosti: [['📍', 'Od kod', 'Povem, kje sem.'], ['🌟', 'Ena zanimivost', 'Izberem eno stvar. Za vse ni prostora.'], ['🏠', 'Naslov', 'Ime, ulica in številka, pošta in kraj.']],
  kviz: { v: 'Kaj mora biti na razglednici, da pride na cilj?', da: ['ime tistega, ki mu pišem', 'ulica in hišna številka', 'pošta in kraj'], ne: ['moja telefonska številka'] },
  zgled: { naslov: 'Pozdrav z morja', avtor: 'Lina, 3. razred', odst: [
    ['', '[[Draga babica!|v|Pozdrav z imenom.]]'], ['', '[[Pišem ti iz Pirana.|d|Najprej povemo, kje smo.]] Vsak dan plavamo in jemo sladoled. [[Včeraj sem pod vodo videla morskega konjička, čisto rumenega!|p|Ena sama zanimivost, a povedana natančno.]] Kmalu se vidiva.'], ['', '[[Lep pozdrav|v|Vljuden konec.]]'], ['', 'Lina'], ['', 'Marija Novak, [[Lipova ulica 5, 3311 Lipov Gaj|d|Naslov: ulica s številko, nato pošta in kraj. Ta naslov je izmišljen.]]']],
    isci: [['Od kod Lina piše?', 'iz Pirana'], ['Katero zanimivost je izbrala?', 'morskega konjička']] },
  nastaja: [[['Na morju je lepo.', 'To napišejo vsi.'], ['Na morju je lepo, plavam vsak dan.', 'Izvemo, kaj počneš.'], ['Danes sem preplaval pot do rdeče boje in nazaj!', 'To se je zgodilo samo tebi.']]],
  deli: [
    { id: 'nagovor', ime: 'Pozdrav', e: '👋', polje: 'nagovor', brezLocil: 1, vrst: 1, kratko: 'Komu pišeš?', vpr: ['Komu pišeš?'], zac: ['Draga ', 'Dragi ', 'Živjo, '], primer: 'Draga babica!' },
    { id: 'kje', ime: 'Kje sem', e: '📍', polje: 'telo', vpr: ['Od kod pišeš?', 'Kakšno je vreme?'], besede: [['Pišem …', ['z morja', 's hribov', 'iz živalskega vrta', 'iz Ljubljane', 's kmetije', 's tabora']]], zac: ['Pišem ti ', 'Pozdravljam te ', 'Pozdrav '], primer: 'Pišem ti iz Pirana.' },
    { id: 'zanimivost', ime: 'Ena zanimivost', e: '🌟', polje: 'telo', vpr: ['Kaj je bilo najbolj zanimivo?', 'Kaj si videl/-a ali poskusil/-a prvič?'], besede: [['Videl/-a sem …', ['morskega konjička', 'svizca', 'star grad', 'mavrico', 'ladjo']], ['Poskusil/-a sem …', ['veslati', 'plezati', 'nov sladoled', 'jahati']]], zac: ['Včeraj ', 'Danes ', 'Najbolj mi je všeč '], primer: 'Včeraj sem pod vodo videla morskega konjička, čisto rumenega!' },
    { id: 'pozdrav', ime: 'Slovo', e: '🤗', polje: 'pozdrav', brezLocil: 1, vrst: 1, kratko: 'Lep konec', vpr: ['Kako se posloviš?'], zac: ['Lep pozdrav', 'Kmalu se vidiva!', 'Objem'], primer: 'Lep pozdrav' },
    { id: 'podpis', ime: 'Podpis', e: '✍️', polje: 'podpis', brezLocil: 1, vrst: 1, kratko: 'Tvoje ime', vpr: ['Kdo piše?'], zac: ['Tvoj ', 'Tvoja '], primer: 'Lina' },
    { id: 'naslov', ime: 'Naslov', e: '🏠', polje: 'naslov', brezLocil: 1, vrst: 3, kratko: 'Ime, ulica, pošta in kraj', pozor: 'Tukaj napiši izmišljen naslov. Pravega dodaj doma na papirnato razglednico.', vpr: ['Komu mora poštar prinesti razglednico?', 'V kateri ulici in kraju živi?'], zac: ['Marija Novak'], primer: 'Marija Novak, Lipova ulica 5, 3311 Lipov Gaj' }],
  merila: [['Povem, od kod pišem.', 'Dodaj poved: Pišem ti iz … ali Pozdravljam te z …'], ['Izbral/-a sem eno zanimivost.', 'Katero stvar bi povedal/-a najprej, ko prideš domov?'], ['Razglednica ima pozdrav, podpis in naslov.', 'Naslov ima tri dele: ime, ulico s številko, pošto s krajem.'], PRAV1],
  sosed: { glej: ['Ali vem, od kod je razglednica?', 'Kaj je bilo tam zanimivo?'], z1: ['Zanimivo je, da ', 'Tja bi šel/šla, ker '], z2: ['Lep pozdrav je '], ze: ['Povej še, kaj si '] },
  ucitelj: { uvod: 'Prinesite stare razglednice. Učenci poiščejo znamko, žig, naslov in sporočilo.', potek: ['Pogovor ob razglednicah, Spoznaj, Zgled', 'Ideje, Piši, prepis na karton z risbo'], obcutljivo: 'Vsi niso bili na počitnicah. Razglednica je lahko tudi iz domačega kraja ali iz izmišljene dežele.', nadgradnja: 'Učenec napiše razglednico iz pravljične dežele.',
    pohvale: ['V malo besedah si povedal/-a veliko.', 'Naslov je popoln.', 'Zanimivost je lepo izbrana.'], koraki: ['Naslednji korak: izberi eno samo zanimivost in jo povej natančno.', 'Naslednji korak: dopolni naslov s pošto in krajem.', 'Naslednji korak: imena krajev piši z veliko začetnico.'] },
};
