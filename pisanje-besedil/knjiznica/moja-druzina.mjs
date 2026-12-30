import { PRAV1 } from './skupno.mjs';
export default {
  id: 'moja-druzina', ime: 'Moja družina', razredi: [1], emoji: '🏡', vrsta: 'opis', zvrst: 'Predstavitev', graditelj: 'mreza', zdruzi: 1, ure: '2 uri', cilj: 20,
  kratko: 'Učenec z nekaj kratkimi povedmi predstavi, s kom živi in kaj radi počnejo skupaj.',
  un: 'V 1. vzgojno-izobraževalnem obdobju učenci pišejo kratka vezana besedila o sebi in svojem okolju (učni načrt 2025).',
  navodilo: 'Predstavi svojo družino.',
  uvod: { mot: 'V razred pride nov sošolec. Rad bi vedel, s kom živiš. Kaj mu boš povedal/-a?', kaj: 'Tri ali štiri kratke povedi.', zakaj: 'Da te sošolci bolje spoznajo.', komu: 'Sošolcem in učiteljici.' },
  cilji: ['Napišem kratke povedi o svoji družini.', 'Povem, kdo je kdo in kaj rad počne.'],
  znacilnosti: [['👨‍👩‍👧', 'Kdo', 'Povem, s kom živim.'], ['⚽', 'Kaj', 'Povem, kaj radi počnemo.'], ['🔵', 'Pika', 'Na koncu povedi je pika.']],
  kviz: { v: 'Kaj lahko poveš o družini?', da: ['kako je ime bratu', 'kaj radi igrate', 'kdo kuha kosilo'], ne: ['kako leti letalo'] },
  zgled: { naslov: 'Moja družina', avtor: 'Zala, 1. razred', odst: [
    ['', '[[Živim z mamo, očetom in bratom Tinetom.|d|Izvemo, kdo je v družini.]] Mama rada bere. Tine [[ima štiri leta|d|Lepo je izvedeti kaj o vsakem.]] in se rad skriva. Oče peče palačinke. Ob nedeljah [[gremo skupaj na sprehod|v|Kaj počnejo vsi skupaj.]]. [[Takrat sem vesela.|p|Na koncu pove, kako se počuti.]]']],
    isci: [['Poišči poved, ki pove, kaj dela mama.', 'Mama rada bere'], ['Kaj počnejo vsi skupaj?', 'na sprehod']] },
  nastaja: [[['Imam brata.', 'Kako mu je ime?'], ['Imam brata Tineta.', 'Zdaj vemo ime.'], ['Imam brata Tineta, ki se rad skriva.', 'Zdaj ga že malo poznamo.']]],
  tema: 'Moja družina',
  deli: [
    { id: 'kdo', ime: 'S kom živim', e: '🏠', vpr: ['S kom živiš?'], besede: [['Živim …', ['z mamo', 'z očetom', 'z bratom', 's sestro', 'z babico', 'z dedkom', 's psom', 'z muco']]], zac: ['Živim ', 'V moji družini so '], primer: 'Živim z mamo, očetom in bratom Tinetom.' },
    { id: 'clan', ime: 'Nekdo v družini', e: '🙂', vec: 2, dodaj: 'Dodaj še koga', vpr: ['Kako mu ali ji je ime?', 'Kaj rad ali rada počne?'], besede: [['Kdo', ['mama', 'oče', 'brat', 'sestra', 'babica', 'dedek']], ['Kaj dela', ['bere', 'kuha', 'poje', 'riše', 'pleše', 'igra nogomet', 'dela na vrtu', 'se smeje']]], zac: ['Mama ', 'Oče ', 'Brat ', 'Sestra ', 'Babica ', 'Dedek '], primer: 'Mama rada bere.' },
    { id: 'skupaj', ime: 'Kaj delamo skupaj', e: '🎲', vpr: ['Kaj radi delate vsi skupaj?', 'Kdaj?'], besede: [['Skupaj …', ['gremo na sprehod', 'pečemo', 'beremo', 'kolesarimo', 'igramo karte', 'gledamo film', 'gremo k babici']], ['Kdaj', ['v nedeljo', 'zvečer', 'poleti', 'pozimi']]], zac: ['Skupaj ', 'V nedeljo ', 'Zvečer '], primer: 'Ob nedeljah gremo skupaj na sprehod.' },
    { id: 'konec', ime: 'Kako se počutim', e: '❤️', vpr: ['Kako ti je, ko ste skupaj?'], besede: [['Počutim se …', ['veselo', 'toplo', 'varno', 'lepo']]], zac: ['Rad jih imam, ker ', 'Rada jih imam, ker ', 'Z njimi mi je '], primer: 'Takrat sem vesela.' }],
  merila: [['Povem, s kom živim.', 'Napiši poved, ki se začne: Živim …'], ['Povem, kaj kdo rad počne.', 'Izberi eno osebo. Kaj rada dela?'], PRAV1],
  sosed: { glej: ['Ali izvem, s kom živi?', 'Kaj radi delajo skupaj?'], z1: ['Všeč mi je, da ', 'Lepa poved je '], z2: ['Smešno je, ko ', 'Tudi mi radi '], ze: ['Povej še, kako je ime ', 'Napiši še, kaj rad dela '] },
  ucitelj: { uvod: 'Krog: vsak učenec pove, kaj njegova družina rada počne ob koncu tedna. Učenci lahko najprej narišejo družino in ob risbi pripovedujejo.', potek: ['1. ura: pogovor, risba, Spoznaj in Zgled', '2. ura: Ideje in Piši'],
    obcutljivo: 'Družine so različne. Učenec sam izbere, koga bo predstavil; dovolj je tudi ena oseba. Pri učencih v rejništvu, po ločitvi ali izgubi nalogo prej preverite v pogovoru.',
    nadgradnja: 'Učenec doda poved z besedo ker (»Rad imam babico, ker …«).', pohvale: ['Lepo si predstavil/-a svojo družino.', 'Vsako poved si končal/-a s piko.', 'Zdaj vem, kaj radi počnete skupaj.'], koraki: ['Naslednji korak: na konec povedi postavi piko.', 'Naslednji korak: poved začni z veliko začetnico.', 'Naslednji korak: povej še, kaj kdo rad počne.'] },
};
