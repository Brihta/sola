import { PRAV1 } from './skupno.mjs';
export default {
  id: 'vabilo', ime: 'Vabilo', razredi: [2, 3], emoji: '✉️', vrsta: 'pismo', zvrst: 'Vabilo', graditelj: 'pismo', list: 'kartica-l', ure: '2 uri', cilj: 30,
  kratko: 'Učenec napiše vabilo z vsemi pomembnimi podatki: kaj, kdaj, kje in kdo vabi.',
  un: 'Vabilo je v 1. vzgojno-izobraževalnem obdobju ena od predvidenih vrst dopisov (učni načrt 2025).',
  navodilo: 'Napiši vabilo, da bodo gostje vedeli, kaj bo, kdaj in kje.',
  uvod: { mot: 'Vse je pripravljeno: torta, baloni, glasba. Gostov pa ni! V vabilu namreč ni pisalo, kdaj naj pridejo. Tebi se to ne bo zgodilo.', kaj: 'Vabilo na {to}.', zakaj: 'Da gostje pridejo pravi dan na pravo mesto.', komu: 'Prijateljem, staršem ali sosedom.' },
  izbira: { v: 'Kam vabiš?', m: [
    { id: 'rd', e: '🎂', im: 'rojstni dan', to: 'rojstni dan', na: 'na moj rojstni dan', bo: 'jedli torto' }, { id: 'pr', e: '🎭', im: 'predstava', to: 'predstavo', na: 'na našo predstavo', bo: 'gledali predstavo' },
    { id: 'ra', e: '🖼️', im: 'razstava', to: 'razstavo', na: 'na razstavo naših risb', bo: 'ogledali risbe' }, { id: 'ig', e: '⚽', im: 'športno popoldne', to: 'športno popoldne', na: 'na športno popoldne', bo: 'igrali nogomet' }] },
  cilji: ['V vabilo napišem vse podatke: kaj, kdaj, kje, kdo.', 'Goste vljudno povabim.'],
  znacilnosti: [['❓', 'Kaj', 'Na kaj vabimo.'], ['📅', 'Kdaj in kje', 'Dan, ura in kraj. Brez tega nihče ne pride.'], ['✍️', 'Kdo', 'Kdo vabi.']],
  kviz: { v: 'Česa v vabilu ne smemo pozabiti?', da: ['dneva in ure', 'kraja', 'podpisa'], ne: ['kaj si imel za malico'] },
  zgled: { naslov: 'Vabilo na predstavo', avtor: 'učenci 2. b', odst: [
    ['', '[[Dragi starši!|v|Najprej napišemo, koga vabimo.]]'], ['', 'Vabimo vas na predstavo [[Kdo je napravil Vidku srajčico|d|Natančno povemo, kaj bo.]]. Predstava bo [[v petek, 12. marca, ob 17. uri v šolski telovadnici|d|Dan, ura in kraj so v eni povedi.]]. [[Po predstavi vas čaka presenečenje.|p|Ta poved goste pritegne, da pridejo.]]'], ['', 'Veselimo se vašega obiska!'], ['', '[[Učenci 2. b|v|Podpis pove, kdo vabi.]]']],
    isci: [['Kje bo predstava?', 'v šolski telovadnici'], ['Katera poved goste še posebej pritegne?', 'presenečenje']] },
  nastaja: [[['Pridi na zabavo.', 'Kdaj? Kam?'], ['Pridi na zabavo v soboto.', 'Ob kateri uri in kje?'], ['Pridi na zabavo v soboto ob 16. uri na igrišče za šolo.', 'Zdaj gost ve vse.']]],
  deli: [
    { id: 'nagovor', ime: 'Koga vabim', e: '👋', polje: 'nagovor', brezLocil: 1, vrst: 1, kratko: 'Napiši pozdrav', vpr: ['Koga vabiš?'], besede: [['Vabim …', ['prijatelja', 'prijateljico', 'starše', 'babico in dedka', 'sosede']]], zac: ['Dragi ', 'Draga ', 'Dragi starši!'], primer: 'Dragi starši!' },
    { id: 'kaj', ime: 'Na kaj vabim', e: '🎈', polje: 'telo', vpr: ['Kam vabiš?'], zac: ['Vabim te {na} ', 'Vabimo vas {na} '], primer: 'Vabimo vas na predstavo.' },
    { id: 'kdaj', ime: 'Kdaj in kje', e: '📅', polje: 'telo', pozor: 'Natančen naslov svojega doma napiši samo na papirnato vabilo.', vpr: ['Kateri dan?', 'Ob kateri uri?', 'Kje?'], besede: [['Dan', ['v ponedeljek', 'v torek', 'v sredo', 'v četrtek', 'v petek', 'v soboto', 'v nedeljo']], ['Kraj', ['pri nas doma', 'v telovadnici', 'v učilnici', 'na igrišču', 'v parku']]], zac: ['Dobimo se ', 'Začnemo ', 'Čakam te '], primer: 'Predstava bo v petek, 12. marca, ob 17. uri v šolski telovadnici.' },
    { id: 'dodatek', ime: 'Kaj bomo počeli', e: '🎁', polje: 'telo', neobv: 1, vpr: ['Kaj bo zabavnega?', 'Kaj naj gost prinese?'], besede: [['Prinesi …', ['športne copate', 'dobro voljo', 'copate', 'dežnik']], ['Čaka te …', ['presenečenje', 'torta', 'glasba', 'igre']]], zac: ['Skupaj bomo {bo} ', 'S seboj prinesi ', 'Čaka te '], primer: 'Po predstavi vas čaka presenečenje.' },
    { id: 'pozdrav', ime: 'Vljudni konec', e: '😊', polje: 'pozdrav', brezLocil: 1, vrst: 1, kratko: 'Napiši konec', vpr: ['Kako boš povedal/-a, da se veseliš obiska?'], zac: ['Veselim se tvojega obiska!', 'Veselimo se vašega obiska!', 'Lepo te pozdravljam'], primer: 'Veselimo se vašega obiska!' },
    { id: 'podpis', ime: 'Kdo vabi', e: '✍️', polje: 'podpis', brezLocil: 1, vrst: 1, kratko: 'Podpiši se', vpr: ['Kdo vabi?'], zac: ['Tvoj ', 'Tvoja ', 'Učenci '], primer: 'Učenci 2. b' }],
  merila: [['Napisal/-a sem, na kaj vabim.', 'Dodaj poved: Vabim te na …'], ['Napisal/-a sem dan, uro in kraj.', 'Preberi kot gost: veš, kdaj in kam moraš priti?'], ['Vabilo ima pozdrav in podpis.', 'Poglej na vrh in na dno vabila.'], PRAV1],
  sosed: { glej: ['Ali vem, kdaj in kam moram priti?', 'Ali vem, kdo me vabi?'], z1: ['Na to vabilo bi prišel/prišla, ker ', 'Dobro si napisal/-a, kdaj '], z2: ['Všeč mi je, da '], ze: ['Ne vem še, kje ', 'Dodaš lahko še, kaj naj '] },
  ucitelj: { uvod: 'Učencem preberite vabilo, v katerem manjka ura. Kdo prvi opazi, kaj je narobe?', potek: ['1. ura: Spoznaj, Zgled, Ideje', '2. ura: Piši in lep prepis na papir'], nadgradnja: 'Učenec napiše še vabilo za odrasle, v katerem jih vika.',
    pohvale: ['Vabilo ima vse podatke.', 'Povabil/-a si vljudno.', 'Na tako vabilo bi z veseljem prišel/prišla.'], koraki: ['Naslednji korak: dodaj uro.', 'Naslednji korak: natančno napiši kraj.', 'Naslednji korak: preveri, ali se na koncu podpišeš.'] },
};
