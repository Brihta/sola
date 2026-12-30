import { PRAV1 } from './skupno.mjs';
export default {
  id: 'kratka-zgodba', ime: 'Junak in njegova težava', razredi: [2, 3], emoji: '🐉', vrsta: 'zgodba', zvrst: 'Kratka zgodba', graditelj: 'pot', zdruzi: 1, ure: '3 ure', cilj: 60,
  kratko: 'Učenec izbere junaka, mu nastavi težavo in si izmisli, kako jo reši.',
  un: 'Kratko pravljično ali izmišljeno zgodbo učenci pišejo pri (po)ustvarjanju ob književnih besedilih (učni načrt 2025).',
  navodilo: 'Izmisli si zgodbo o junaku, ki ima težavo.',
  uvod: { mot: 'V vsaki dobri zgodbi gre nekaj narobe. Brez volka bi bila Rdeča kapica samo deklica, ki nese kosilo. Kaj bo šlo narobe v tvoji?', kaj: 'Zgodbo z začetkom, težavo in rešitvijo.', zakaj: 'Da poslušalce popelješ v svoj svet.', komu: 'Sošolcem ob pravljičnem krogu.' },
  izbira: { v: 'Kdo bo tvoj junak?', m: [
    { id: 'zmaj', e: '🐉', im: 'zmaj', ro: 'zmaja', bil: 'Živel', mali: 'majhen', len: 'len', radoveden: 'radoveden', lacen: 'lačen', poskusil: 'poskusil' }, { id: 'miska', e: '🐭', im: 'miška', ro: 'miške', bil: 'Živela', mali: 'majhna', len: 'lena', radoveden: 'radovedna', lacen: 'lačna', poskusil: 'poskusila' }, { id: 'robot', e: '🤖', im: 'robot', ro: 'robota', bil: 'Živel', mali: 'majhen', len: 'len', radoveden: 'radoveden', lacen: 'lačen', poskusil: 'poskusil' },
    { id: 'vila', e: '🧚', im: 'vila', ro: 'vile', bil: 'Živela', mali: 'majhna', len: 'lena', radoveden: 'radovedna', lacen: 'lačna', poskusil: 'poskusila' }, { id: 'medved', e: '🐻', im: 'medved', ro: 'medveda', bil: 'Živel', mali: 'majhen', len: 'len', radoveden: 'radoveden', lacen: 'lačen', poskusil: 'poskusil' }, { id: 'sova', e: '🦉', im: 'sova', ro: 'sove', bil: 'Živela', mali: 'majhna', len: 'lena', radoveden: 'radovedna', lacen: 'lačna', poskusil: 'poskusila' }] },
  cilji: ['Moja zgodba ima začetek, težavo in rešitev.', 'Povem, kako se junak počuti.'],
  znacilnosti: [['🏁', 'Začetek', 'Kdo je junak in kje živi.'], ['⚡', 'Težava', 'Nekaj gre narobe.'], ['🌈', 'Rešitev', 'Junak najde pot iz težave.']],
  kviz: { v: 'Kaj bi bila dobra težava za zgodbo?', da: ['zmaju ugasne ogenj', 'miška izgubi pot domov'], ne: ['lepo sonce', 'dober zajtrk'] },
  zgled: { naslov: 'Zmaj, ki je kihal mehurčke', avtor: 'Oskar, 3. razred', odst: [
    ['uvod', '[[V votlini za slapom|d|Izvemo, kje se zgodba dogaja.]] je živel zmaj Pihec. Vsak večer je prižgal ogenj in pekel kostanj.'],
    ['jedro', '[[Nekega jutra|r|S temi besedami se začne težava.]] je kihnil. Namesto ognja je iz gobca priletel milni mehurček! Pihec [[se je prestrašil|i|Povemo, kako se junak počuti.]]. »Kdo bo zdaj pekel kostanj?« je zavzdihnil. Poskusil je s poprom, a je kihnil še več mehurčkov.'],
    ['zakljucek', 'Slišali so ga otroci iz vasi. [[Prinesli so vžigalice in skupaj so zakurili ogenj.|p|Rešitev: pomagajo mu drugi.]] V zahvalo jim je Pihec napihnil največji mehurček na svetu. [[Od takrat pečejo kostanj vsak petek.|v|Lep konec, ki pove, kako je zdaj.]]']],
    isci: [['Kje živi Pihec?', 'V votlini'], ['Kaj je šlo narobe?', 'milni mehurček'], ['Kdo je Pihcu pomagal?', 'vžigalice']] },
  nastaja: [[['Zmaj je bil žalosten.', 'Zakaj? Kako se to vidi?'], ['Zmaj je bil žalosten, ker je izgubil ogenj.', 'Zdaj vemo, zakaj.'], ['Zmaj je sedel v kot, spustil rep in zavzdihnil: »Kje je moj ogenj?«', 'Žalost vidimo in slišimo.']]],
  zone: { uvod: 'Kdo in kje?', jedro: 'Kaj gre narobe?', zakljucek: 'Kako se konča?' },
  deli: [
    { id: 'junak', ime: 'Junak in kraj', e: '🏁', z: 'uvod', v: 0, vpr: ['Kako je junaku ime?', 'Kje živi?', 'Kaj rad ali rada počne?'], besede: [['Živi …', ['v votlini', 'v gozdu', 'na podstrešju', 'v starem gradu', 'na oblaku', 'v šoli']], ['Je …', ['{mali}', 'zelo {len}', 'zelo {radoveden}', 'vedno {lacen}']]], zac: ['Nekoč je ', '{Bil} je {im} z imenom ', 'Vsak dan je '], primer: 'V votlini za slapom je živel zmaj Pihec.' },
    { id: 'tezava', ime: 'Težava', e: '⚡', z: 'jedro', v: 2, vpr: ['Kaj gre narobe?', 'Kako se junak počuti?'], besede: [['Junak …', ['se izgubi', 'nekaj izgubi', 'zboli', 'zaspi', 'se skrega s prijateljem', 'nekaj razbije']], ['Počuti se …', ['prestrašeno', 'žalostno', 'osamljeno', 'jezno']]], zac: ['Nekega dne ', 'Nenadoma ', 'Takrat je '], primer: 'Nekega jutra je kihnil. Namesto ognja je priletel milni mehurček!' },
    { id: 'poskus', ime: 'Prvi poskus', e: '💪', z: 'jedro', v: 3, vpr: ['Kaj junak najprej poskusi?', 'Zakaj mu ne uspe?'], besede: [['Poskusi …', ['sam rešiti težavo', 'vprašati koga', 'splezati više', 'uporabiti čarovnijo', 'pobegniti']]], zac: ['Najprej je {poskusil} ', 'A ni '], primer: 'Poskusil je s poprom, a je kihnil še več mehurčkov.' },
    { id: 'resitev', ime: 'Rešitev', e: '💡', z: 'zakljucek', v: 1, vpr: ['Kdo ali kaj pomaga?', 'Kako se težava reši?'], besede: [['Pomaga …', ['prijatelj', 'stara sova', 'otroci', 'dobra ideja', 'čarobna beseda']]], zac: ['Potem je prišel ', 'Potem je prišla ', 'Nazadnje '], primer: 'Prinesli so vžigalice in skupaj so zakurili ogenj.' },
    { id: 'konec', ime: 'Konec', e: '🌈', z: 'zakljucek', v: 0, vpr: ['Kako je zdaj?', 'Kaj se je junak naučil?'], besede: [['Konec', ['srečno', 'smešno', 'presenetljivo']]], zac: ['Od takrat ', 'Na koncu ', 'In če niso '], primer: 'Od takrat pečejo kostanj vsak petek.' }],
  povezave: ['Nekega dne ', 'Nenadoma ', 'Potem ', 'Medtem ', 'Na koncu '],
  naslovi: ['{Im}, ki …', 'Kako je {im} …'],
  merila: [['Zgodba ima začetek, težavo in rešitev.', 'Na kartici Težava preveri: ali gre res nekaj narobe?'], ['Povem, kako se junak počuti.', 'Dodaj, kaj junak reče ali naredi, ko je žalosten ali vesel.'], ['Zgodba ima naslov.', 'Naslov naj bralca pritegne, konca pa ne izda.'], PRAV1],
  sosed: { glej: ['Ali vem, kakšno težavo ima junak?', 'Kako se zgodba reši?'], z1: ['Napeto je bilo, ko ', 'Junak mi je všeč, ker '], z2: ['Smešno je, da ', 'Dober konec je, ker '], ze: ['Povej še, kako se je počutil ', 'Zanima me, kaj je rekla '] },
  ucitelj: { uvod: 'Zgodba v krogu: vsak doda eno poved. Pri petem učencu mora iti nekaj narobe, pri desetem se mora rešiti.', potek: ['1. ura: zgodba v krogu, Spoznaj, Zgled', '2. ura: pot zgodbe', '3. ura: Piši in pravljični krog'], nadgradnja: 'Junak poskusi dvakrat in šele tretjič uspe.',
    pohvale: ['Zgodba ima pravo težavo in dobro rešitev.', 'Junaka si lahko predstavljam.', 'Konec me je presenetil.'], koraki: ['Naslednji korak: dodaj, kaj junak reče.', 'Naslednji korak: povej, kako je junak težavo rešil.', 'Naslednji korak: povedi ne začenjaj vedno s »potem«.'] },
};
