import { PRAV1 } from './skupno.mjs';
export default {
  id: 'opis-prijatelja', ime: 'Moj prijatelj, moja prijateljica', razredi: [2], emoji: '🧒', vrsta: 'opis', zvrst: 'Opis osebe', graditelj: 'lik', zdruzi: 1, ure: '2 do 3 ure', cilj: 35,
  kratko: 'Učenec opiše prijatelja ali prijateljico: kakšen je in kaj rad počne.',
  un: 'Opis druge osebe je predviden v 2. razredu (učni načrt 2025).',
  navodilo: 'Opiši prijatelja ali prijateljico tako, da ga bodo sošolci prepoznali.',
  uvod: { mot: 'Igramo se detektive! Prebral/-a boš opis, sošolci pa bodo ugibali, kdo je to. Bodo uganili?', kaj: 'Opis {ro} v petih ali šestih povedih.', zakaj: 'Da sošolci uganejo, koga opisuješ.', komu: 'Sošolcem detektivom.' },
  izbira: { v: 'Koga boš opisal/-a?', m: [
    { id: 'm', e: '👦', im: 'prijatelj', ro: 'prijatelja', spol: 'm', moj: 'moj', on: 'on', rad: 'rad', visok: 'visok', srednje: 'srednje visok', vesel: 'vesel', prijazen: 'prijazen', miren: 'miren', hiter: 'hiter', smesen: 'smešen', pogumen: 'pogumen', njegov: 'Njegovi' },
    { id: 'z', e: '👧', im: 'prijateljica', ro: 'prijateljice', spol: 'z', moj: 'moja', on: 'ona', rad: 'rada', visok: 'visoka', srednje: 'srednje visoka', vesel: 'vesela', prijazen: 'prijazna', miren: 'mirna', hiter: 'hitra', smesen: 'smešna', pogumen: 'pogumna', njegov: 'Njeni' }] },
  cilji: ['Povem, kakšni so lasje, oči in oblačila.', 'Povem, kaj prijatelj rad počne.', 'Pišem samo prijazne in resnične stvari.'],
  znacilnosti: [['👀', 'Kaj vidim', 'Lasje, oči, oblačila.'], ['⚽', 'Kaj rad dela', 'Igra, šport, hrana.'], ['💛', 'Prijazno', 'Pišem tako, da bo prijatelj vesel.']],
  kviz: { v: 'Kaj pomaga detektivu?', da: ['ima rjave kodraste lase', 'nosi modra očala', 'vedno teka'], ne: ['danes je torek'] },
  zgled: { naslov: 'Moja prijateljica Neja', avtor: 'Iza, 2. razred', odst: [
    ['', 'Moja prijateljica je Neja. [[Ima dolge rjave lase in zelene oči.|d|Dve stvari, ki ju lahko vidimo.]] Pogosto nosi [[rumeno jopico z žepi|i|Natančne besede: barva in kaj je na njej.]]. Neja je vesela in zelo hitra. [[Na igrišču me vedno ujame.|p|Primer, ki pokaže, kako hitra je.]] Rada rešuje uganke. Všeč mi je, [[ker mi vedno pomaga|v|Povemo, zakaj jo imamo radi.]].']],
    isci: [['Kakšne lase ima Neja?', 'dolge rjave lase'], ['Poišči poved, ki pokaže, da je hitra.', 'me vedno ujame']] },
  nastaja: [[['Ima lase.', 'Vsi imamo lase. Kakšne?'], ['Ima rjave lase.', 'Zdaj vemo barvo.'], ['Ima dolge rjave lase, spete v čop.', 'Zdaj bi jo prepoznali.']]],
  deli: [
    { id: 'kdo', ime: 'Kdo je', e: '🙂', pozor: 'Napiši samo ime, brez priimka.', vpr: ['Kako mu ali ji je ime?', 'Od kod se poznata?'], besede: [['Poznava se …', ['iz šole', 'iz vrtca', 's treninga', 'ker sva soseda']]], zac: ['{Moj} {im} je ', 'Poznava se '], primer: 'Moja prijateljica je Neja.' },
    { id: 'lasje', ime: 'Lasje', e: '💈', vpr: ['Kakšne barve so?', 'So dolgi ali kratki?'], besede: [['Ima … lase', ['kratke', 'dolge', 'ravne', 'kodraste', 'svetle', 'rjave', 'črne', 'rdeče', 'v čop']]], zac: ['Ima ', '{Njegov} lasje so '], primer: 'Ima dolge rjave lase.' },
    { id: 'obraz', ime: 'Oči in obraz', e: '👀', vpr: ['Kakšne so oči?', 'Kaj še vidiš na obrazu?'], besede: [['Ima …', ['modre oči', 'rjave oči', 'zelene oči', 'pegice', 'očala', 'velik nasmeh']]], zac: ['Ima ', 'Na obrazu ima '], primer: 'Ima zelene oči.' },
    { id: 'oblacila', ime: 'Oblačila', e: '👕', vpr: ['Kaj pogosto nosi?', 'Kakšne barve je?'], besede: [['Nosi …', ['majico', 'jopico', 'hlače', 'krilo', 'kapo', 'športne copate', 'trenirko']], ['Kakšno', ['rdečo', 'modro', 'rumeno', 'zeleno', 'pisano', 'črtasto']]], zac: ['Pogosto nosi ', 'Najraje ima '], primer: 'Pogosto nosi rumeno jopico z žepi.' },
    { id: 'znacaj', ime: 'Kakšen je', e: '💛', vpr: ['Kakšen je do drugih?', 'Kdaj se to vidi?'], besede: [['Je …', ['{vesel}', '{prijazen}', '{miren}', '{hiter}', '{smesen}', '{pogumen}']]], zac: ['Je ', 'Vedno ', 'Ko se igrava, '], primer: 'Neja je vesela in zelo hitra. Na igrišču me vedno ujame.' },
    { id: 'rad', ime: 'Kaj rad dela', e: '⚽', vpr: ['Kaj {rad} dela?', 'Kaj delata skupaj?'], besede: [['{Rad} …', ['riše', 'poje', 'teka', 'bere', 'pleše', 'igra nogomet', 'rešuje uganke', 'sestavlja kocke']]], zac: ['{Rad} ', 'Skupaj '], primer: 'Rada rešuje uganke.' },
    { id: 'zakaj', ime: 'Zakaj sva prijatelja', e: '🤝', vpr: ['Zakaj ti je všeč?'], besede: [['Ker …', ['mi pomaga', 'se skupaj smejiva', 'deli igrače', 'me posluša', 'me počaka']]], zac: ['Všeč mi je, ker ', 'Rad se igram z ', 'Rada se igram z '], primer: 'Všeč mi je, ker mi vedno pomaga.' }],
  povezave: ['Tudi ', 'Pogosto ', 'Vedno ', 'Zato '],
  merila: [['Povem, kakšni so lasje, oči ali oblačila.', 'Dodaj barvo ali besedo dolg, kratek, kodrast.'], ['Povem, kaj rad ali rada dela.', 'Napiši poved, ki se začne: Rad … ali Rada …'], ['Pišem prijazno.', 'Preberi in pomisli: bo prijatelj vesel?'], PRAV1],
  sosed: { glej: ['Ali uganem, kdo je to?', 'Kaj mi je najbolj pomagalo?'], z1: ['Uganil/-a sem, ker ', 'Dobro si opisal/-a '], z2: ['Prijazna poved je ', 'Všeč mi je, da '], ze: ['Povej še, kakšne ima ', 'Dodaj, kaj rad dela, ko '] },
  ucitelj: { uvod: 'Igra »Mislim na nekoga«: opišete učenca v razredu s tremi prijaznimi podatki, razred ugiba.', potek: ['1. ura: igra, Spoznaj in Zgled', '2. ura: Ideje in povedi', '3. ura: Piši in ugibanje'],
    obcutljivo: 'Dogovorite se, da pišemo samo prijazne in resnične stvari. Učenec, ki v razredu nima prijatelja, naj opiše bratranca, soseda ali člana družine. Preverite, da nihče ne ostane neopisan, če opise berete na glas.', nadgradnja: 'Učenec doda primerjavo (»hitra kot veverica«).',
    pohvale: ['Prijatelja si opisal/-a tako dobro, da ga prepoznam.', 'Pišeš prijazno.', 'Primer lepo pokaže, kakšen je.'], koraki: ['Naslednji korak: dodaj barvo las ali oči.', 'Naslednji korak: povej, kdaj se vidi, da je takšen.', 'Naslednji korak: povedi začni različno, ne vedno z »Ima«.'] },
};
