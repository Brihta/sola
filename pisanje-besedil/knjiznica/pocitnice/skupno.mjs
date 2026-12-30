// Moje počitnice: kar je enako v vseh razredih. Vsebina za posamezno obdobje je v r1-2, r3-4, r5-6 in r7-9.
export const NAPREDEK = [
  ['1', 'Pove in napiše eno do tri povedi o enem spominu. Izbira med slikami.'],
  ['2', 'Dogodek uredi: najprej, potem, na koncu. Doda, kakšno je bilo in kako se je počutil/-a.'],
  ['3', 'Izbere eno doživetje namesto vseh in ga opiše z vsaj dvema čutoma.'],
  ['4', 'Uporabi močne glagole, občutek pokaže, napiše pravi začetek in konec.'],
  ['5', 'Doživetje zoži na en trenutek in ga opiše počasi. Občutke pokaže z dejanji in govorom.'],
  ['6', 'Ustvari ozračje, menja dolge in kratke povedi ter doda svoj razmislek.'],
  ['7', 'Namenoma izbira gradivo, piše natančno in nadzoruje hitrost pripovedi.'],
  ['8', 'Razvije svoj pripovedni glas in pusti bralcu, da del pomena odkrije sam.'],
  ['9', 'Prepleta dogajanje in razmislek, uporabi ponavljajočo se podobo ali premik v času.'],
];
export const OBCUTLJIVO = 'Počitnice niso za vse enake. Ne sprašujte, kam je kdo šel, in ne primerjajte krajev. Zgledi namenoma kažejo, da je popoldne z mačko enako dobra tema kot potovanje. Učenec, ki o počitnicah ne želi pisati, lahko izbere kateri koli prost dan. Če zapiše nekaj, kar vas skrbi, se z njim pogovorite na samem.';
// Pogoji po razredih: { od: 6 } = vaja, zgled ali del samo od 6. razreda naprej; jedro: [7, 8] = priporočeno samo v teh razredih.
export const zaRazred = (v, r) => v.filter(x => (!x.od || x.od <= r) && (!x.do || x.do >= r)).map(x => Array.isArray(x.jedro) ? { ...x, jedro: x.jedro.includes(r) ? 1 : 0 } : x);
