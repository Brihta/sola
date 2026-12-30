import { PRAV1 } from './skupno.mjs';
export default {
  id: 'navodila-kako-naredim', ime: 'Kako naredim …', razredi: [3], emoji: '✂️', vrsta: 'navodilo', zvrst: 'Preprosta navodila', graditelj: 'koraki', ure: '2 do 3 ure', cilj: 50,
  kratko: 'Učenec napiše kratko navodilo za izdelek, jed ali opravilo v pravem vrstnem redu.',
  un: 'Opisovanje postopka in zapis po korakih razvijata urejeno sporočanje; učni načrt 2025 v 3. razredu predvideva opis delovnika in seznam.',
  navodilo: 'Napiši navodilo za nekaj, kar znaš narediti sam/-a.',
  uvod: { mot: 'Robot Bip naredi točno to, kar mu napišeš. Če napišeš »daj maslo na kruh«, bo na kruh postavil cel zavitek! Ga znaš naučiti prav?', kaj: 'Navodilo: kaj potrebuješ in kaj narediš po vrsti.', zakaj: 'Da lahko drugi naredi isto brez tebe.', komu: 'Robotu Bipu in sošolcem.' },
  cilji: ['Naštejem, kaj potrebujem.', 'Korake napišem v pravem vrstnem redu.', 'V vsakem koraku povem samo eno stvar.'],
  znacilnosti: [['🧺', 'Kaj potrebujem', 'Najprej naštejem vse stvari.'], ['🔢', 'Po vrsti', 'Koraki so oštevilčeni ali se začnejo z najprej, nato.'], ['👉', 'Ukaz', 'Vzemi, odreži, zlepi, zmešaj.']],
  kviz: { v: 'Kateri koraki so dovolj natančni za robota Bipa?', da: ['Zloži list na pol.', 'Namaži žlico marmelade na kruh.'], ne: ['Naredi, kot se mora.', 'Potem pa še tisto.'] },
  zgled: { naslov: 'Kako narediš sadno nabodalo', avtor: 'Tara, 3. razred', odst: [
    ['', '[[Potrebuješ: jabolko, banano, deset grozdnih jagod, leseno palčko in otroški nož.|d|Najprej naštejemo vse. Povemo tudi, koliko.]]'],
    ['', '1. Sadje umij pod vodo.'], ['', '2. Banano olupi in [[nareži na kolesca|i|Natančno pove, kako.]].'], ['', '3. Jabolko nareži na kocke. [[Pri rezanju naj ti pomaga odrasel.|v|Opozorilo je pomemben del navodila.]]'], ['', '4. [[Nato|r|Beseda, ki pove, kaj sledi.]] sadje izmenično nabodi na palčko.'], ['', '5. Nabodalo postavi na krožnik. [[Najboljše je, če ga poješ takoj.|p|Koristen nasvet za konec.]]']],
    isci: [['Kaj potrebuješ?', 'Potrebuješ'], ['Poišči opozorilo.', 'odrasel'], ['Kaj narediš s sadjem najprej?', 'Sadje umij']] },
  nastaja: [[['Nareži jabolko.', 'Na kako velike kose?'], ['Nareži jabolko na kocke.', 'Zdaj vemo, kako.'], ['Nareži jabolko na kocke, velike kot igralna kocka.', 'Zdaj bi zmogel tudi robot Bip.']]],
  deli: [
    { id: 'kaj', ime: 'Kaj bomo naredili', e: '⭐', brezLocil: 1, vrst: 1, vpr: ['Kaj znaš narediti sam/-a?'], besede: [['Zamisli', ['sadno nabodalo', 'papirnato letalo', 'sendvič', 'zapestnico', 'snežaka', 'limonado', 'urejeno peresnico']]], zac: ['Kako narediš '], primer: 'Kako narediš sadno nabodalo' },
    { id: 'potrebujem', ime: 'Kaj potrebujem', e: '🧺', vpr: ['Katere stvari potrebuješ?', 'Koliko?'], besede: [['Pripomočki', ['škarje', 'lepilo', 'papir', 'skleda', 'žlica', 'nož', 'vrvica', 'barvice']], ['Koliko', ['en list', 'dve žlici', 'pol kozarca', 'tri kose']]], zac: ['Potrebuješ: ', 'Pripravi '], primer: 'Potrebuješ: jabolko, banano, leseno palčko in otroški nož.' },
    { id: 'korak', ime: 'Korak', naslov: 'Koraki po vrsti', e: '👉', vec: 3, dodaj: 'Dodaj korak', vpr: ['Kaj narediš?', 'Kako to narediš, da ti uspe?'], besede: [['Ukazi', ['vzemi', 'odreži', 'zloži', 'zlepi', 'zmešaj', 'nalij', 'postavi', 'obrni', 'zaveži', 'počakaj']], ['Kako', ['počasi', 'na pol', 'natančno po črti', 'dvakrat', 'na majhne koščke']]], zac: ['Najprej ', 'Nato ', 'Potem ', 'Pazi, da '], primer: 'Banano olupi in nareži na kolesca.' },
    { id: 'konec', ime: 'Nasvet za konec', e: '🎉', neobv: 1, vpr: ['Kako veš, da je uspelo?', 'Na kaj je treba paziti?'], besede: [['Nasvet', ['počisti za sabo', 'pokaži ga prijatelju', 'prosi odraslega za pomoč', 'pusti, da se posuši']]], zac: ['Na koncu ', 'Najboljše je, če '], primer: 'Najboljše je, če ga poješ takoj.' }],
  povezave: ['Najprej ', 'Nato ', 'Potem ', 'Medtem ', 'Na koncu '],
  merila: [['Naštel/-a sem vse, kar potrebujem.', 'Preberi korake. Ali v njih uporabiš kaj, česar ni na seznamu?'], ['Koraki so v pravem vrstnem redu.', 'V mislih naredi vsak korak. Kje se ti zatakne?'], ['Vsak korak pove, kaj in kako.', 'Dodaj koliko, kam ali kako.'], PRAV1],
  sosed: { glej: ['Ali bi po tem navodilu zmogel/zmogla sam/-a?', 'Kje bi se robotu Bipu zataknilo?'], z1: ['To bi zmogel/zmogla, ker ', 'Zelo natančen je korak '], z2: ['Dober nasvet je ', 'Všeč mi je, da '], ze: ['Pri koraku … ne vem, kako ', 'Med koraka … in … dodaj '] },
  ucitelj: { uvod: 'Zaigrajte robota: učenci vam narekujejo, kako namažete kruh, vi pa naredite dobesedno tako, kot rečejo.', potek: ['1. ura: igra Robot Bip, Spoznaj, Zgled', '2. ura: Ideje in Povedi', '3. ura: Piši; sosed poskusi po navodilu'], nadgradnja: 'Učenec doda, kaj gre lahko narobe in kako to popravimo.',
    pohvale: ['Po tem navodilu bi zmogel vsak.', 'Koraki so jasni in po vrsti.', 'Dodal/-a si koristen nasvet.'], koraki: ['Naslednji korak: preveri, ali so na seznamu vse stvari.', 'Naslednji korak: dolg korak razdeli na dva.', 'Naslednji korak: povej natančno, koliko in kako.'] },
};
