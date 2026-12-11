# Računalništvo 6. r., 7. ura »Vstavljanje slike, izvoz v PDF«. 6. B 27. 11. 2026, predelano 11. 12. 2026 za 6. A.
# Nino: ura je bila suhoparna (izbira, povezovanje, uredi korake). Zdaj: Slikovni detektiv (lovec s slikami),
# igra Dober ali slab vir (postar), mini Word (slikar: postavi, pomanjšaj brez raztega, vir), šele nato pravi Word,
# igra PDF ali Word, odkritje »poskusi popraviti PDF«, zapis z vrzelmi.
# Nadaljuje 6. uro (dokument Savinjska dolina s slogi). Kdor dokumenta nima, ga na koraku 5 hitro naredi znova.
# Fotografija: Magdalena Šajinovićová, CC BY-SA 3.0, Wikimedia Commons (File:Humulus_lupulus_cones.jpg), pomanjšana.

HMELJ = slika('slike/hmelj.jpg')
R = 640 / 548
VIR = 'Vir: Magdalena Šajinovićová, Wikimedia Commons, CC BY-SA 3.0'
VIR_HTML = ('Magdalena Šajinovićová, <a href="https://commons.wikimedia.org/wiki/File:Humulus_lupulus_cones.jpg" '
            'target="_blank" rel="noopener">Wikimedia Commons</a>, licenca CC BY-SA 3.0')

DOK = [['Savinjska dolina', 'naslov'],
       ['Savinjska dolina leži ob reki Savinji, med Celjem in Logarsko dolino.', 'p'],
       ['Narava', 'n1'], ['Reka Savinja', 'n2'],
       ['Savinja izvira nad Logarsko dolino in se pri Zidanem Mostu izlije v Savo.', 'p'],
       ['Kmetijstvo', 'n1'], ['Hmelj', 'n2'],
       ['Hmelju pravijo zeleno zlato. Raste ob visokih žicah.', 'p'],
       ['Zgodovina', 'n1'], ['Rimska nekropola', 'n2'],
       ['V Šempetru so ohranjeni rimski nagrobniki, stari skoraj 2000 let.', 'p']]
BESEDILO = '\n'.join(t for t, _ in DOK)
KOPIRAJ = f'''<textarea id="besedilo" rows="5" readonly style="width:100%;font:15px/1.4 Calibri,Arial,sans-serif;padding:8px;border:2px solid #b9c6d3;border-radius:10px">{BESEDILO}</textarea>
<p><button class="btn go2" onclick="var t=document.getElementById('besedilo');t.focus();t.select();var ok=false;try{{ok=document.execCommand('copy')}}catch(e){{}}this.textContent=ok?'✅ Kopirano':'Besedilo je označeno: pritisni Ctrl + C'">📋 Kopiraj besedilo</button></p>'''

img = lambda w, h, extra='': f'<img src="{HMELJ}" alt="hmelj" style="width:{w}px;height:{h}px;vertical-align:middle;{extra}">'
NAS = lambda t, v=22: f'<b style="font-size:{v}px;color:#2f5496">{t}</b>'

# ---------------- 2 Ogrevanje ----------------
stran('2 Ogrevanje prstov.html', 'Ogrevanje prstov', [
    info('Prsti domov', '''
<p class="big">Vsako uro začnemo s kratko tipkalno vajo.</p>
<div class="box big">👉 kazalca na <b>F</b> in <b>J</b><br>🖐️ levo <b>A S D F</b>, desno <b>J K L Č</b><br>👀 gledaš zaslon, ne tipk</div>'''),
    {'type': 'keys', 'title': 'Osnovna vrsta', 'intro': 'Pritiskaj označeno tipko. Glej <b>zaslon</b>.',
     'keys': 'asdfghjklč', 'n': 20, 'min': 85, 'win': 'Prsti so ogreti.',
     'hints': ['Po vsaki tipki se prst vrne domov.', 'G in H tipkata kazalca.']},
    {'type': 'type', 'title': 'Ena vrstica', 'intro': 'Natipkaj vrstico in pritisni <b>Enter</b>. Natančnost je pomembnejša od hitrosti.',
     'text': 'slika ima vedno svoj vir', 'min': 85,
     'hints': ['Presledek tipka palec.', 'Če se zmotiš, tipkaj naprej. Šteje, koliko je skupaj prav.']},
], 'Prsti so pripravljeni. Gremo na lov za napakami!')

# ---------------- 3 Slikovni detektiv ----------------
stran('3 Slikovni detektiv.html', 'Slikovni detektiv', [
    {'type': 'lovec', 'id': 'detektiv', 'title': '🔍 Lukov dokument',
     'glava': '📄 Lukov dokument: slike so se mu zalomile',
     'intro': '<div>Luka je v svoj dokument dal slike, a je naredil <b>3 napake</b>. Klikni vsako napako, da jo ujameš in popraviš. Pazi: vsak zgrešen klik ti vzame zvezdico.</div>',
     'deli': [
         [NAS('Savinjska dolina', 26), None, 'Naslov je v redu. Napake so pri slikah.'], '\n',
         ['Savinjska dolina leži ob reki Savinji.', None, 'Ta odstavek je v redu.'], '\n',
         [NAS('Kmetijstvo'), None, 'Naslov poglavja je v redu.'], '\n',
         ['Hmelju pravijo zeleno zlato. Raste ob visokih žicah.', None, 'Odstavek je v redu.'], '\n',
         [img(250, 62), img(130, round(130 / R)),
          'Hmelj je bil sploščen kot palačinka. Luka je vlekel krogec na stranici. Pravilno: krogec v <b>kotu</b>.'], '\n',
         ['<i style="font-size:15px">Vir: Google</i>', f'<i style="font-size:15px">{VIR}</i>',
          'Google je iskalnik, ne avtor. Vir pove, KDO je sliko naredil in KJE je.'], '\n',
         [NAS('Zgodovina'), None, 'Naslov poglavja je v redu.'], '\n',
         ['V Šempetru so rimski nagrobniki, stari skoraj 2000 let.', None, 'Odstavek je v redu.'], '\n',
         [img(70, round(70 / R)), '<span style="font-size:16px">🗑️ odvečna slika je umaknjena</span>',
          'Hmelj nima nič z rimskimi nagrobniki. Slika stoji ob besedilu, ki ga pojasni.'],
     ],
     'win': 'Luka se ti zahvaljuje. Zdaj veš, na kaj paziti pri slikah: mesto, oblika, vir.',
     'hints': ['Primerjaj obe sliki hmelja. Sta enake oblike?', 'Preberi, kaj piše pod sliko. Izveš, kdo jo je posnel?',
               'Ali vsaka slika stoji ob besedilu, ki govori o isti stvari?']},
    info('Vsaka slika ima avtorja', f'''
<p class="big">Fotografijo je nekdo posnel. To je njegovo <b>delo</b>. 📸</p>
<div class="box">Če tujo sliko uporabiš, pod njo napišeš <b>vir</b>: kdo jo je naredil, kje je in pod kakšno licenco.<br>
<img src="{HMELJ}" style="width:140px;display:block;margin:8px 0">
<i style="font-size:13px">{VIR}</i></div>
<p class="small"><b>Licenca</b> je dovoljenje. <b>CC BY-SA</b> pomeni: sliko smeš uporabiti, če navedeš avtorja.</p>'''),
    {'type': 'postar', 'id': 'viri', 'title': '🎮 Dober ali slab vir?',
     'intro': '<div>Pod slikami so različni zapisi vira. Vsakega pošlji v pravi predal: <b>dober vir</b> pove, kdo je sliko naredil in od kod je.</div>',
     'navodilo': 'Zapisi virov prihajajo! Vsakega klikni v pravi predal, preden poteče čas.',
     'predali': [
         {'k': 'dob', 't': '✅ Dober vir', 'why': 'Pove, kdo je sliko naredil in od kod je.'},
         {'k': 'slab', 't': '🗑️ Slab vir', 'why': 'Iz tega ne izveš, kdo je avtor.'}],
     'karte': [
         ['Vir: Magdalena Šajinovićová, Wikimedia Commons, CC BY-SA 3.0', 'dob', 'Avtor, stran in licenca: vse je tu.'],
         ['Foto: Janez Novak, Pixabay, licenca Pixabay', 'dob', 'Avtor, stran in licenca: vse je tu.'],
         ['Fotografija: NASA, nasa.gov, javna last', 'dob', 'Avtor je NASA, stran nasa.gov, slika je javna last.'],
         ['Foto: Ana Kos (sama sem posnela)', 'dob', 'Ana je sliko posnela sama, zato napiše svoje ime.'],
         ['Risba: Tim Zupan, z dovoljenjem', 'dob', 'Sošolec je avtor in je dovolil uporabo.'],
         ['Vir: internet', 'slab', 'Internet je ogromen. Iz tega nihče ne najde slike.'],
         ['Vir: Google', 'slab', 'Google je iskalnik, ne avtor.'],
         ['Vir: hmelj.jpg', 'slab', 'To je ime datoteke, ne avtor.'],
         ['Vir: slike', 'slab', 'Kdo? Od kod? Nič od tega ne izveš.'],
         ['Vir: ne vem več', 'slab', 'Vir zapiši takoj, ko sliko najdeš, da ne pozabiš.'],
         ['Foto: Magdalena', 'slab', 'Samo ime ni dovolj: od kod je slika in kakšna je licenca?'],
         ['Vir: Wikimedia', 'slab', 'Manjkata avtor in licenca.']],
     'n': 10, 'zivljenja': 3, 'cas': 14,
     'win': 'Ločiš dober vir od slabega!',
     'hints': ['Dober vir odgovori na vprašanje: KDO je sliko naredil?', 'Iskalnik in ime datoteke nista avtorja.']},
], 'Ujel/a si vse napake in ločiš dober vir od slabega.')

# ---------------- 4 Mini Word ----------------
stran('4 Mini Word.html', 'Mini Word: slika v dokumentu', [
    {'type': 'slikar', 'id': 'miniword', 'title': '🖼️ Postavi, pomanjšaj, podpiši',
     'intro': '<div>To je <b>mini Word</b>. Slika hmelja je že kopirana. Postavi jo na pravo mesto, jo pomanjšaj in ji dodaj vir. Isto boš nato naredil/a v pravem Wordu.</div>',
     'dok': DOK, 'slika': HMELJ, 'razmerje': R, 'mesto': 7,
     'zakaj': {
         -1: 'Na vrhu, še pred naslovom, slika ne pojasni ničesar. Bralec ne ve, kaj kaže.',
         0: 'Pod glavnim naslovom govori besedilo o celi dolini, ne o hmelju.',
         1: 'Tu se začne poglavje Narava. Slika kaže hmelj.',
         2: 'To je poglavje Narava, govori o reki. Slika kaže hmelj.',
         3: 'Ta del govori o reki Savinji. Slika kaže hmelj.',
         4: 'Tu se začne poglavje Kmetijstvo. Blizu si! Poišči odstavek, ki govori prav o hmelju.',
         5: 'Blizu! Hmelj res spada h kmetijstvu. Slika pa naj bo pri odstavku o hmelju.',
         6: 'Skoraj! Najprej bralec prebere odstavek o hmelju, slika pride takoj pod njim.',
         8: 'To je poglavje Zgodovina, govori o rimskih nagrobnikih. Slika kaže hmelj.',
         9: 'Ta del govori o rimskih nagrobnikih. Slika kaže hmelj.',
         10: 'Ta odstavek govori o rimskih nagrobnikih. Slika kaže hmelj.'},
     'sirina': [150, 230], 'zacetna': 480,
     'vir': [['šajinovi', 'sajinovi', 'magdalena'], ['wikimedia', 'commons'], ['cc']],
     'virImena': ['avtor (kdo je sliko posnel)', 'stran (kje je slika)', 'licenca (CC ...)'],
     'virResitev': VIR,
     'podatki': '<b>Ob sliki na spletu piše:</b><br>👤 Avtor: Magdalena Šajinovićová<br>🌐 Stran: Wikimedia Commons<br>📜 Licenca: CC BY-SA 3.0',
     'win': 'Mesto, velikost in vir so pravi. Zdaj enako v pravem Wordu!',
     'hints': ['Slika kaže hmelj. Poišči odstavek, ki govori o hmelju.',
               'Ob sliki so krogci v kotih (rumeni) in na sredini stranic. Kateri spremeni širino in višino hkrati?',
               'Vir ima tri dele: kdo, kje, licenca. Vse piše levo, pod odložiščem.']},
], 'V mini Wordu ti je uspelo. Zdaj pa v pravi Word!')

# ---------------- 5 Slika v Wordu ----------------
stran('5 Slika v Wordu.html', 'Slika v pravem Wordu', [
    info('Odpri svoj dokument', f'''
<p class="big">Odpri dokument <b>Savinjska dolina</b>, ki si ga naredil/a pri 6. uri.</p>
<div class="box">1. Odpri <b>Word</b>.<br>2. Klikni <b>Odpri</b> in v mapi <b>Dokumenti</b> poišči <b>Savinjska dolina</b>.</div>
<p class="small"><b>Dokumenta ne najdeš?</b> Odpri prazen dokument, prilepi besedilo (Ctrl + V) in izberi sloge: prva vrstica Naslov, Narava, Kmetijstvo, Zgodovina Naslov 1, ostali kratki naslovi Naslov 2.</p>
{KOPIRAJ}'''),
    {'type': 'check', 'title': 'Isto kot v mini Wordu', 'label': 'Slika hmelja je v mojem dokumentu, prave oblike, pod njo je vir.', 'html': f'''
<div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start">
<div><img src="{HMELJ}" alt="Hmelj" style="width:200px;border:1px solid #ccc"><br><span class="small">⬆ desni klik na sliko, <b>Kopiraj sliko</b></span></div>
<div class="box" style="flex:1 1 280px">
📍 V Wordu klikni za »visokih žicah.«, pritisni <b>Enter</b> in <b>Ctrl + V</b>.<br>
↘️ Slika je prevelika? Klikni jo in povleci krogec v <b>kotu</b> proti sredini.<br>
✍️ Pod sliko pritisni Enter in natipkaj vir:<br><i>{VIR}</i><br>
🔡 Vrstico z virom naredi <b>manjšo</b> (10) in <b>poševno</b> (Ctrl + I).<br>
💾 Pritisni <b>Ctrl + S</b>.</div></div>
<p class="small">Se je slika raztegnila? <b>Ctrl + Z</b> in znova, za kot. Fotografija: {VIR_HTML}.</p>'''},
], 'Slika je v tvojem dokumentu, z virom.')

# ---------------- 6 Izvoz v PDF ----------------
stran('6 Izvoz v PDF.html', 'Izvoz v PDF', [
    {'type': 'postar', 'id': 'pdfword', 'title': '🎮 PDF ali Word?',
     'intro': '<div><b>PDF</b> je povsod videti enako in ga nihče po nesreči ne spremeni. <b>Word</b> pošlješ, kadar naj kdo v dokumentu še piše. Za vsako situacijo izberi pravo obliko.</div>',
     'navodilo': 'Situacije prihajajo! Za vsako klikni, kaj pošlješ: PDF ali Word.',
     'predali': [
         {'k': 'pdf', 't': '📄 PDF', 'why': 'Dokument naj se samo bere ali natisne, povsod enak.'},
         {'k': 'word', 't': '📝 Word', 'why': 'V dokumentu bo nekdo še pisal ali popravljal.'}],
     'karte': [
         ['Plakat za gasilsko veselico nese mama v tiskarno.', 'pdf', 'Tiskarna naj ga natisne točno takega, kot je.'],
         ['Babica naj vabilo odpre na telefonu.', 'pdf', 'PDF je na telefonu videti enako kot na računalniku.'],
         ['Učitelju oddaš končano nalogo.', 'pdf', 'Končana naloga se samo bere, ne ureja.'],
         ['Šola objavi jedilnik na spletni strani.', 'pdf', 'Vsi naj ga vidijo enako, nihče naj ga ne spreminja.'],
         ['Prijatelju pošlješ recept, da ga natisne.', 'pdf', 'Za tiskanje je najboljši PDF.'],
         ['Sošolec naj v referat dopiše svoje poglavje.', 'word', 'Sošolec bo pisal naprej, zato Word.'],
         ['Nalogo boš jutri še popravljal/a.', 'word', 'Svoj Wordov dokument obdrži, v njem popravljaš.'],
         ['Učiteljica naj ti v besedilo vpiše popravke.', 'word', 'V PDF ne more pisati, v Word lahko.'],
         ['S sošolko skupaj pišeta zgodbo.', 'word', 'Obe bosta pisali, zato Word.']],
     'n': 8, 'zivljenja': 3, 'cas': 13,
     'win': 'Veš, kdaj pošlješ PDF in kdaj Word!',
     'hints': ['Vprašaj se: bo kdo v dokumentu še pisal?', 'Tisk in branje = PDF.']},
    {'type': 'check', 'title': 'Shrani svoj PDF', 'label': 'Moj dokument je shranjen kot PDF in sem ga odprl/a.', 'html': '''
<div class="box">
1️⃣ V Wordu klikni <b>Datoteka</b>, nato <b>Shrani kot</b>, mapa <b>Dokumenti</b>.<br>
2️⃣ Ime: <b>Savinjska dolina</b>, vrsta datoteke: <b>PDF (*.pdf)</b>, klikni <b>Shrani</b>.<br>
3️⃣ Odpri mapo Dokumenti. Imaš <b>dve</b> datoteki z istim imenom: modra ikona je Word, rdeča je PDF.<br>
4️⃣ Odpri PDF. So naslovi, slika in vir na mestu?</div>
<p class="small">Wordov dokument obdrži: v njem lahko še popravljaš. PDF je za pošiljanje in tiskanje.</p>'''},
    {'type': 'choose', 'title': '🧪 Preizkus: popravi PDF',
     'intro': '<div>V odprtem <b>PDF-ju</b> klikni v naslov »Savinjska dolina« in poskusi pobrisati eno črko. Kaj se zgodi?</div>',
     'options': [
         ch('Besedila ne morem spremeniti.', ok=True, why='Prav to je PDF: za branje in tiskanje. Popravke delaš v Wordu in nato znova shraniš kot PDF.'),
         ch('Črka se pobriše.', why='Potem imaš odprt Wordov dokument, ne PDF. Poglej ikono: PDF je rdeča. Odpri PDF in poskusi znova.'),
         ch('Slika izgine.', why='V PDF-ju ostane vse na svojem mestu. Poskusi znova in dobro poglej.'),
     ],
     'hints': ['Res poskusi v PDF-ju, ne v Wordu. Okno PDF-ja nima traku z zavihki Osnovno, Vstavljanje.']},
], 'Dokument je shranjen kot PDF in veš, zakaj.')

# ---------------- 7 Zapis v zvezek ----------------
L = lambda r: f'<span class="luk" data-r="{r}">{r}</span>'
stran('7 Zapis v zvezek.html', 'Zapis v zvezek', [
    {'type': 'check', 'title': 'Prepiši in dopolni', 'label': 'Zapis sem prepisal/a, dopolnil/a in preveril/a.', 'html': f'''
<p>Prepiši v zvezek. <b>Prazna mesta dopolni sam/a</b>, iz glave. Nato klikni Preveri in popravi z rdečo.</p>
<div class="zapis"><h3>SLIKA IN PDF</h3>
<p>Slika stoji ob {L('besedilu')}, ki ga pojasni.</p>
<p>Velikost spreminjam s krogcem v {L('kotu')}, da se slika ne {L('raztegne')}.</p>
<p>Pod tujo sliko napišem {L('vir')}: avtor, stran, {L('licenca')}.</p>
<p>{L('PDF')} je povsod videti enako. Pošljem ga, ko naj dokument kdo samo bere ali natisne.</p>
<p><b>Datoteka, Shrani kot, vrsta: PDF</b></p></div>
<p><button class="btn go2" onclick="document.querySelectorAll('.luk').forEach(function(e){{e.classList.add('vidi')}});this.textContent='✅ Popravi, kar je drugače.'">👀 Preveri svoje besede</button></p>'''},
], 'Zapis je v zvezku.')

# ---------------- 9 Izziv ----------------
stran('9 Izziv besedilo ob sliki.html', '★★ Izziv: besedilo ob sliki', [
    {'type': 'choose', 'stars': '★★', 'title': 'Prelom besedila',
     'intro': '<div>Slika stoji sama v svoji vrstici in desno od nje je prazno. Želiš, da besedilo teče <b>ob sliki</b>. Kaj nastaviš?</div>',
     'options': [
         ch('Ob kliku na sliko ikono Možnosti postavitve in izbiro Kvadrat.', ok=True, why='Kvadrat pomeni, da besedilo obteka sliko okoli in okoli.'),
         ch('Sliko pomanjšam, dokler besedilo ne skoči zraven.', why='V vrstici z besedilom slika ostane kot velika črka. Brez preloma besedilo ne steče ob njej.'),
         ch('Pred besedilo dodam veliko presledkov.', why='Presledki se ob vsaki spremembi premaknejo. Za to ima Word prelom besedila.'),
     ],
     'hints': ['Ko klikneš sliko, se desno zgoraj pokaže majhna ikona.']},
    {'type': 'check', 'stars': '★★', 'title': 'Poskusi v Wordu', 'label': 'Besedilo teče ob sliki in dokument sem znova shranil/a kot PDF.', 'html': '''
<div class="box">1. Klikni sliko hmelja.<br>2. Klikni ikono <b>Možnosti postavitve</b> desno zgoraj ob sliki.<br>3. Izberi <b>Kvadrat</b>.<br>4. Sliko povleci desno ob odstavek o hmelju. Vir naj ostane tik pod njo.<br>5. Znova shrani kot <b>PDF</b> in preveri, ali se je spremenil.</div>'''},
    {'type': 'choose', 'stars': '★★★', 'title': 'Kdo sme kaj?',
     'intro': '<div>Slika ima licenco <b>CC BY-SA</b>. Ana je iz nje naredila plakat. Kaj mora storiti?</div>',
     'options': [
         ch('Navesti avtorja in plakat deliti pod enako licenco.', ok=True, why='BY pomeni »navedi avtorja«, SA pomeni »deli naprej pod enakimi pogoji«.'),
         ch('Plačati avtorju.', why='Licence CC so brezplačne. Pogoj je, da navedeš avtorja.'),
         ch('Nič, slika je zdaj njena.', why='Slika ostane avtorjeva. Ana mora navesti avtorja.'),
     ],
     'hints': ['BY: kdo je avtor. SA: share alike, deli enako.']},
], 'Rešil/a si izziv!')
