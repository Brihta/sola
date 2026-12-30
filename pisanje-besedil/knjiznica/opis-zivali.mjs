import { PRAV1 } from './skupno.mjs';
export default {
  id: 'opis-zivali', ime: 'Moja najljubša žival', razredi: [2, 3], emoji: '🐾', vrsta: 'opis', zvrst: 'Opis živali', graditelj: 'mreza', zdruzi: 1, ure: '2 do 3 ure', cilj: 40,
  kratko: 'Učenec opiše žival: kakšna je, kaj je, kje živi in kaj zna.',
  un: 'Opis živali je v 1. vzgojno-izobraževalnem obdobju ena od predvidenih vrst opisov (učni načrt 2025).',
  navodilo: 'Opiši žival, ki jo dobro poznaš.',
  uvod: { mot: 'V živalskem vrtu je nekdo snel vse table. Obiskovalci ne vedo, koga gledajo! Napiši besedilo za novo tablo.', kaj: 'Opis {ro} v šestih do osmih povedih.', zakaj: 'Da obiskovalci žival spoznajo.', komu: 'Otrokom, ki pridejo v živalski vrt.' },
  izbira: { v: 'Katero žival boš opisal/-a?', m: [
    { id: 'pes', e: '🐕', im: 'pes', ro: 'psa' }, { id: 'macka', e: '🐈', im: 'mačka', ro: 'mačke' }, { id: 'zajec', e: '🐇', im: 'zajec', ro: 'zajca' }, { id: 'konj', e: '🐎', im: 'konj', ro: 'konja' },
    { id: 'zelva', e: '🐢', im: 'želva', ro: 'želve' }, { id: 'jez', e: '🦔', im: 'jež', ro: 'ježa' }, { id: 'veverica', e: '🐿️', im: 'veverica', ro: 'veverice' }, { id: 'druga', e: '🐾', im: 'žival', ro: 'živali', n: 'druga žival' }] },
  cilji: ['Žival opišem po vrsti: telo, hrana, dom, posebnost.', 'Uporabim natančne besede za barvo, dlako in velikost.'],
  znacilnosti: [['📏', 'Telo', 'Velikost, barva, dlaka, rep, ušesa.'], ['🥕', 'Hrana in dom', 'Kaj je in kje živi.'], ['✨', 'Posebnost', 'Kaj zna samo ta žival.']],
  kviz: { v: 'Kaj sodi na tablo v živalskem vrtu?', da: ['kaj žival je', 'kje živi', 'kakšno dlako ima'], ne: ['moja nova torba'] },
  zgled: { naslov: 'Lisica', avtor: 'Tim, 3. razred', odst: [
    ['', 'Lisica je divja žival. Po velikosti je [[kot srednje velik pes|i|Primerjava nam pomaga, da si velikost predstavljamo.]]. Ima [[rdečkasto dlako in bel trebuh|d|Natančni barvi.]]. Njen rep je dolg in košat. Živi v gozdu, kjer si izkoplje [[lisičino|v|Prava beseda za njen dom.]]. Je miši, ptice in jagode. [[Zelo dobro sliši, zato miško najde tudi pod snegom.|p|Posebnost, ki nas preseneti.]] Najraje se potepa ponoči.']],
    isci: [['Kje lisica živi?', 'Živi v gozdu'], ['Poišči poved, ki te je presenetila.', 'pod snegom']] },
  nastaja: [[['Lisica ima rep.', 'Kakšen rep?'], ['Lisica ima dolg rep.', 'Bolje. Kaj pa še?'], ['Lisica ima dolg in košat rep z belo konico.', 'Zdaj ga lahko narišemo.']]],
  deli: [
    { id: 'telo', ime: 'Velikost in telo', e: '📏', vpr: ['Kako velika je žival?', 'S čim jo lahko primerjaš?'], besede: [['Po velikosti je kot …', ['miš', 'copat', 'šolska torba', 'velik pes', 'odrasel človek', 'avto']], ['Ima …', ['dolg rep', 'kratek rep', 'dolga ušesa', 'štiri tace', 'kopita', 'oklep', 'bodice', 'krila', 'ostre zobe']]], zac: ['Po velikosti je kot ', 'Ima '], primer: 'Po velikosti je kot srednje velik pes.' },
    { id: 'dlaka', ime: 'Barva in dlaka', e: '🎨', vpr: ['Kakšne barve je?', 'Kakšna je na otip?'], besede: [['Barva', ['rjava', 'črna', 'bela', 'siva', 'rdečkasta', 'lisasta', 'progasta', 'zelena']], ['Dlaka, perje, koža', ['mehka dlaka', 'kratka dlaka', 'košata dlaka', 'gladka koža', 'luske', 'pisano perje']]], zac: ['Njena dlaka je ', 'Njegova dlaka je ', 'Po barvi je '], primer: 'Ima rdečkasto dlako in bel trebuh.' },
    { id: 'hrana', ime: 'Hrana', e: '🥕', vpr: ['Kaj je?', 'Kako pride do hrane?'], besede: [['Je …', ['travo', 'seno', 'korenje', 'orehe', 'meso', 'žuželke', 'ribe', 'brikete']]], zac: ['Najraje je ', 'Hrano si '], primer: 'Je miši, ptice in jagode.' },
    { id: 'dom', ime: 'Dom', e: '🏡', vpr: ['Kje živi?', 'Kje spi?'], besede: [['Živi …', ['v gozdu', 'v hlevu', 'na travniku', 'v vodi', 'v kletki', 'pri nas doma']], ['Dom', ['gnezdo', 'brlog', 'duplo', 'hlev', 'pasja uta', 'terarij']]], zac: ['Živi ', 'Spi ', 'Njen dom je ', 'Njegov dom je '], primer: 'Živi v gozdu, kjer si izkoplje lisičino.' },
    { id: 'posebnost', ime: 'Posebnost', e: '✨', vpr: ['Kaj zna samo ta žival?', 'Kaj te pri njej preseneti?'], besede: [['Zna …', ['hitro teči', 'visoko skočiti', 'plezati', 'dobro slišati', 'videti ponoči', 'se zviti v klobčič', 'dolgo spati']]], zac: ['Zanimivo je, da ', 'Zelo dobro ', 'Pozimi '], primer: 'Zelo dobro sliši, zato miško najde tudi pod snegom.' },
    { id: 'jaz', ime: 'Zakaj mi je všeč', e: '❤️', vpr: ['Zakaj si izbral/-a to žival?'], zac: ['Všeč mi je, ker ', 'Rad/-a jo imam, ker ', 'Rad/-a ga imam, ker '], besede: [['Ker …', ['je mehka', 'je pogumna', 'me nasmeji', 'je pametna']]], primer: 'Všeč mi je, ker je pametna in previdna.' }],
  povezave: ['Poleg tega ', 'Tudi ', 'Zato ', 'Pozimi ', 'Zanimivo je, da '],
  merila: [['Povem, kakšno telo in barvo ima žival.', 'Primerjaj jo z nečim, kar poznamo: velika je kot …'], ['Povem, kaj je in kje živi.', 'Poišči kartici Hrana in Dom.'], ['Dodam zanimivost.', 'Napiši poved: Zanimivo je, da …'], PRAV1],
  sosed: { glej: ['Ali si žival lahko narišem?', 'Kaj novega sem izvedel/-a?'], z1: ['Žival si predstavljam, ker ', 'Dobra beseda je '], z2: ['Nisem vedel/-a, da ', 'Najbolj zanimivo je, da '], ze: ['Povej še, kako velika je ', 'Napiši še, kje '] },
  ucitelj: { uvod: 'Pokažite fotografijo živali za pet sekund in jo skrijte. Kaj so si učenci zapomnili? Zapišite besede na tablo.', potek: ['1. ura: Spoznaj, Zgled, zbiranje podatkov v knjigah', '2. ura: Ideje in povedi', '3. ura: Piši, risba k besedilu'], nadgradnja: 'Učenec primerja dve živali (»Zajec ima daljša ušesa kot …«).',
    pohvale: ['Žival si lahko takoj predstavljam.', 'Izbral/-a si natančne besede za barvo in dlako.', 'Zanimivost me je presenetila.'], koraki: ['Naslednji korak: velikost živali primerjaj z nečim znanim.', 'Naslednji korak: podatke uredi po vrsti.', 'Naslednji korak: dodaj, kaj žival je in kje spi.'] },
};
