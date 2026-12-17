# Računalništvo 5. B, 8. ura »Priponka z razumljivim imenom datoteke« (sreda 17. 12. 2026).
# LDN/PRIPRAVE: sklop 3 E-pošta v praksi (ure 7 do 8), ura 8: pošiljanje sporočila s priponko, odgovarjanje.
# Nadaljuje 7. uro (Zgradba sporočila, 3. 12.). Ura je v celoti v brskalniku: nova vrsta 'preimenuj' in
# priponka v vrsti 'eposta' (📎 Pripni datoteko). Igre: postar (končnice, razumljivo ime), lovec (izziv).

UCI = 'uciteljica@os-primer.si'

# ---------------- 2 Priponka in koncnica ----------------
stran('2 Priponka in koncnica.html', 'Priponka in končnica', [
    info('Priponka 📎', f'''
<p class="big">Priponka je <b>datoteka</b>, ki jo pripneš k sporočilu. Kot list, ki ga s sponko pripneš k pismu.</p>
<div class="box" style="font-size:18px;line-height:1.7">
<b>Za:</b> {UCI}<br><b>Zadeva:</b> Risba gradu za likovno<br>
<b>Priponka:</b> <span style="background:#eef6ff;border:1px solid #9cc3ea;border-radius:16px;padding:2px 10px">🖼️ Grad-risba-Ana.jpg</span><br><br>
Pozdravljeni,<br>v priponki vam pošiljam svojo risbo gradu.<br>Lep pozdrav,<br>Ana</div>
<p class="small">Imena in naslov so izmišljeni.</p>'''),
    info('Končnica pove, kaj je v datoteki', '''
<p class="big">Na koncu imena je pika in <b>končnica</b>. Po njej računalnik ve, kaj je v datoteki.</p>
<div class="box" style="font-size:20px;line-height:1.8">
🖼️ grad<b>.jpg</b> &nbsp; .png = <b>slika</b><br>
📝 spis<b>.docx</b> = <b>besedilo</b> (Word)<br>
📊 plakat<b>.pptx</b> = <b>predstavitev</b> (PowerPoint)<br>
🎵 pesmica<b>.mp3</b> = <b>zvok</b></div>'''),
    {'type': 'postar', 'id': 'postar-koncnice', 'title': '📮 Kaj je v datoteki?',
     'intro': '<div>Poglej <b>končnico</b> (za piko). Datoteko klikni v pravi predal. Imaš 4 srčke.</div>',
     'navodilo': 'Datoteke prihajajo! Poglej končnico za piko in datoteko klikni v pravi predal.',
     'n': 12, 'zivljenja': 4, 'cas': 14,
     'predali': [
        {'k': 'sl', 't': '🖼️ Slika', 'why': '.jpg in .png sta sliki.'},
        {'k': 'be', 't': '📝 Besedilo', 'why': '.docx je besedilo v Wordu.'},
        {'k': 'pr', 't': '📊 Predstavitev', 'why': '.pptx je predstavitev (PowerPoint).'},
        {'k': 'zv', 't': '🎵 Zvok', 'why': '.mp3 je zvok.'}],
     'karte': [
        ['grad.jpg', 'sl'], ['muca.png', 'sl'], ['zemljevid.png', 'sl'], ['izlet.jpg', 'sl'],
        ['spis.docx', 'be'], ['zgodba-zima.docx', 'be'], ['slika.docx', 'be', 'Ime pravi »slika«, končnica .docx pa pove: to je besedilo v Wordu.'],
        ['plakat.pptx', 'pr'], ['Slovenija.pptx', 'pr'], ['pesem.pptx', 'pr', 'Ime pravi »pesem«, a končnica .pptx pove: to je predstavitev.'],
        ['pesmica.mp3', 'zv'], ['ptice.mp3', 'zv'], ['bobni.mp3', 'zv'], ['risba.mp3', 'zv', 'Ime pravi »risba«, a končnica .mp3 pove: to je zvok. Vedno glej končnico!']],
     'win': 'Bravo! Po končnici veš, kaj je v datoteki.',
     'hints': ['Ne glej imena, ampak samo končnico za piko.', '.jpg in .png = slika, .docx = besedilo, .pptx = predstavitev, .mp3 = zvok.', 'Napaka stane srček, počasnost samo nekaj točk.']},
], 'Veš, kaj je priponka, in po končnici prepoznaš datoteko.')

# ---------------- 3 Razumljivo ime ----------------
stran('3 Razumljivo ime.html', 'Razumljivo ime datoteke', [
    info('Dobro ime: KAJ + ČIGAVO 🏷️', '''
<p class="big">Iz imena mora prejemnik takoj vedeti, <b>KAJ</b> je v datoteki in <b>ČIGAVA</b> je.</p>
<div class="box" style="font-size:20px;line-height:1.8">
❌ IMG_4821.jpg &nbsp; ❌ dokument1.docx &nbsp; ❌ asdf.pptx<br>
✅ <b>Grad-risba-Ana.jpg</b><br>✅ <b>Spis-zima-Luka.docx</b></div>
<div class="box">Končnica ostane. Namesto presledka uporabi vezaj <b>-</b></div>'''),
    {'type': 'postar', 'id': 'postar-imena', 'title': '🏷️ Razumljivo ali zmeda?',
     'intro': '<div>Učiteljica dobi 30 priponk. Katera imena ji pomagajo? Imaš 4 srčke.</div>',
     'navodilo': 'Ali iz imena veš, KAJ je v datoteki in ČIGAVA je? Klikni Razumljivo ali Zmeda.',
     'n': 12, 'zivljenja': 4, 'cas': 14,
     'predali': [{'k': 'ok', 't': '✅ Razumljivo'}, {'k': 'ne', 't': '❌ Zmeda'}],
     'karte': [
        ['Grad-risba-Ana.jpg', 'ok', 'Pove, kaj je (risba gradu) in čigava je (Ana).'],
        ['Spis-zima-Luka.docx', 'ok', 'Pove, kaj je (spis o zimi) in čigav je (Luka).'],
        ['Plakat-Slovenija-Eva.pptx', 'ok', 'Pove, kaj je (plakat o Sloveniji) in čigav je (Eva).'],
        ['Pesem-sneg-Tim.docx', 'ok', 'Pove, kaj je (pesem o snegu) in čigava je (Tim).'],
        ['Muca-posnetek-Zala.mp3', 'ok', 'Pove, kaj je (posnetek muce) in čigav je (Zala).'],
        ['Naloga-ulomki-Maj.docx', 'ok', 'Pove, kaj je (naloga o ulomkih) in čigava je (Maj).'],
        ['IMG_4821.jpg', 'ne', 'Številke iz fotoaparata ne povedo nič.'],
        ['dokument1.docx', 'ne', 'Dokument 1? Kaj je v njem in čigav je?'],
        ['asdf.pptx', 'ne', 'Naključne črke ne povedo ničesar.'],
        ['Nova slika (3).png', 'ne', 'Ne veš, kaj je na sliki in čigava je.'],
        ['risba.jpg', 'ne', 'Katera risba? In čigava? Učiteljica jih ima 30.'],
        ['Ana.docx', 'ne', 'Vemo, čigava je, ne vemo pa, KAJ je v njej.'],
        ['spis.docx', 'ne', 'Kateri spis in čigav? Manjka ime.'],
        ['Posnetek zaslona 2026-12-17.png', 'ne', 'Datum ne pove, kaj je na sliki in čigava je.']],
     'win': 'Odlično! Prepoznaš razumljivo ime datoteke.',
     'hints': ['Vprašaj se: ali vem, KAJ je v datoteki? Ali vem, ČIGAVA je?', 'Razumljivo je samo, če veš oboje.']},
    {'type': 'preimenuj', 'id': 'preimenuj-grad', 'title': '✏️ Preimenuj risbo',
     'intro': '<div>To je <b>tvoja risba gradu</b> za likovno. Daj ji ime, iz katerega se vidi, <b>KAJ</b> je to in <b>ČIGAVA</b> je.</div>',
     'ime': 'IMG_4821.jpg', 'slika': '🏰',
     'opis': [['grad', 'Napiši, KAJ je na sliki: <b>grad</b>.']], 'vsebina': ['grad', 'risb', 'slik', 'likov'],
     'zgled': 'Grad-risba-Ana.jpg',
     'win': 'Bravo! Zdaj učiteljica takoj ve, kaj je to in čigavo je.',
     'hints': ['Primer: Grad-risba-Ana.jpg, a s SVOJIM imenom.', 'Končnica .jpg mora ostati na koncu.', 'Besede loči z vezajem -.']},
    {'type': 'preimenuj', 'id': 'preimenuj-pesem', 'title': '✏️ Preimenuj pesem',
     'intro': '<div>To je <b>tvoja pesem o zimi</b> za slovenščino. Preimenuj jo sam/a.</div>',
     'ime': 'dokument1.docx', 'slika': '📝<span style="font-size:24px;display:block;text-align:center">⛄ Zima</span>',
     'opis': [['zim', 'Napiši, o čem je pesem: <b>zima</b>.']], 'vsebina': ['zim', 'pesem', 'pesm', 'sloven'],
     'zgled': 'Pesem-zima-Ana.docx',
     'win': 'Odlično! Ime je kratko in jasno.',
     'hints': ['Kaj je to? Pesem. O čem? O zimi. Čigava? Tvoja.', 'Končnica .docx mora ostati.']},
], 'Znaš datoteki dati razumljivo ime.')

# ---------------- 4 Poslji s priponko ----------------
stran('4 Poslji s priponko.html', 'Pošlji sporočilo s priponko', [
    info('Kako pripnem datoteko 📎', '''
<div class="box" style="font-size:20px;line-height:1.9">
1. Klikni <b>📎 Pripni datoteko</b>.<br>
2. Izberi <b>pravo</b> datoteko.<br>
3. V sporočilu napiši, <b>kaj je v priponki</b>.</div>
<div class="warn">Pred pošiljanjem preveri, ali je priponka res pripeta. To je najpogostejša napaka!</div>'''),
    {'type': 'eposta', 'id': 'priponka-risba', 'title': '✉️ Pošlji risbo',
     'intro': f'''<div>Učiteljici pošlji <b>risbo gradu</b>. Napiši sporočilo in pripni pravo datoteko.</div>
<div class="box">Za: <b>{UCI}</b> &nbsp; (naslov je izmišljen)<br>
🎯 <b>Namen</b> (sredina sporočila): napiši, <b>kaj pošiljaš</b>, npr. »V priponki vam pošiljam svojo risbo gradu za likovno.«</div>''',
     'za': UCI, 'besed': 4,
     'kljucne': [['risb|slik|grad', 'Napiši, kaj pošiljaš: <b>risbo gradu</b>.']],
     'priponka': {'datoteke': [
        ['Grad-risba-Ana.jpg', True],
        ['Zmaj-risba-Ana.jpg', False, 'Na tej risbi je zmaj, ne grad.'],
        ['Pesem-zima-Ana.docx', False, 'To je pesem (.docx = besedilo), ne risba.'],
        ['Grad-plakat-Ana.pptx', False, 'To je predstavitev (.pptx), ne risba. Risba je slika (.jpg).']]},
     'zgled': {'za': UCI, 'zadeva': 'Risba gradu za likovno', 'besedilo': 'Pozdravljeni,\nv priponki vam pošiljam svojo risbo gradu. Prosim, sporočite, ali ste jo dobili.\nLep pozdrav,\nAna'},
     'win': 'Bravo! Sporočilo ima pravo priponko in pove, kaj je v njej.',
     'hints': ['Začni z naslovom in zadevo, nato klikni 📎 Pripni datoteko.', 'Iščeš risbo GRADU, ki je slika (.jpg).', 'V sporočilu napiši npr. »V priponki vam pošiljam risbo …«.']},
    {'type': 'eposta', 'id': 'priponka-odgovor', 'title': '↩️ Odgovori: pozabljena priponka',
     'intro': '<div>Učiteljica ti je odpisala. Preberi in ji <b>odgovori</b>. Tokrat ne pozabi priponke!</div><div class="box">🎯 <b>Namen</b>: napiši, <b>kaj zdaj pošiljaš</b> (plakat o Sloveniji). Lahko se opravičiš, ker si priponko pozabil/a.</div>',
     'prejeto': f'<b>Od:</b> {UCI}<br><b>Zadeva:</b> Plakat o Sloveniji<br><br>Pozdravljen/a,<br>hvala za sporočilo. Priponke pa ni bilo. 🙂 Mi lahko plakat o Sloveniji pošlješ še enkrat?<br>Lep pozdrav,<br>učiteljica',
     'za': UCI, 'zakleni_za': True, 'start': {'za': UCI, 'zadeva': 'Re: Plakat o Sloveniji'}, 'besed': 4,
     'kljucne': [['plakat', 'Napiši, da pošiljaš <b>plakat</b>.']],
     'priponka': {'datoteke': [
        ['Plakat-Slovenija-Ana.pptx', True],
        ['Plakat-Avstrija-Ana.pptx', False, 'To je plakat o Avstriji, ne o Sloveniji.'],
        ['Slovenija-zemljevid-Ana.jpg', False, 'To je zemljevid (slika .jpg), ne plakat.'],
        ['dokument1.docx', False, 'Iz imena ne vidiš, kaj je v njej. Ne pošiljaj ugank!']]},
     'zgled': {'zadeva': 'Re: Plakat o Sloveniji', 'besedilo': 'Pozdravljeni,\noprostite, pozabila sem priponko. Zdaj vam pošiljam plakat o Sloveniji.\nLep pozdrav,\nAna'},
     'win': 'Odlično! Vljudno si odgovoril/a in tokrat je priponka zraven.',
     'hints': ['»Re:« v zadevi pomeni, da je to odgovor. Pusti ga.', 'Pripni plakat o SLOVENIJI (.pptx).', 'Lahko se opravičiš: »Oprostite, pozabil/a sem priponko.«']},
], 'Znaš poslati sporočilo s priponko in odgovoriti.')

# ---------------- 5 Zapis v zvezek ----------------
# Nino (17. 12. 2026): zapis ne prepisujejo na papir, ampak ga kopirajo v svoj Word »Moj zvezek« (v mapi z njihovim imenom).
KOPIRAJ_ZAPIS = """<button class="btn go2" type="button" onclick="var z=document.getElementById('zapis'),r=document.createRange(),s=window.getSelection();r.selectNodeContents(z);s.removeAllRanges();s.addRange(r);var ok=false;try{ok=document.execCommand('copy')}catch(e){}if(ok)s.removeAllRanges();this.textContent=ok?'✅ Kopirano! Zdaj ga prilepi v Moj zvezek.':'Zapis je označen: pritisni Ctrl + C'">📋 Kopiraj zapis</button>"""
stran('5 Zapis v zvezek.html', 'Zapis v zvezek', [
    {'type': 'check', 'title': 'Zapis v Moj zvezek 📒', 'label': 'Zapis sem prilepil/a v Moj zvezek in shranil/a.', 'html': '''
<div class="box" style="font-size:18px;line-height:1.8">
1. Klikni <b>📋 Kopiraj zapis</b> (spodaj).<br>
2. Odpri <b>svojo mapo</b> (s tvojim imenom) in v njej Word datoteko <b>Moj zvezek</b>.<br>
3. Pojdi na konec, napiši <b>današnji datum</b> in prilepi s <b>Ctrl + V</b>.<br>
4. Shrani s <b>Ctrl + S</b>.</div>
<div class="zapis" id="zapis"><h3>PRIPONKA</h3>
<p><b>Priponka</b> 📎 je datoteka, ki jo pripnem k sporočilu.</p>
<p><b>Razumljivo ime</b> pove, KAJ je v datoteki in ČIGAVA je.<br>Primer: Grad-risba-Ana.jpg</p>
<p><b>Končnica</b> (za piko) pove, kaj je datoteka:<br>.jpg slika, .docx besedilo, .pptx predstavitev, .mp3 zvok</p>
<p>V sporočilu napišem, kaj je v priponki. Pred pošiljanjem preverim, ali je pripeta.</p></div>
<p>''' + KOPIRAJ_ZAPIS + '''</p>'''},
], 'Zapis je v tvojem zvezku.')

# ---------------- 7 Izziv: Detektiv priponk ----------------
stran('7 Izziv Detektiv priponk.html', '★★ Izziv: Detektiv priponk', [
    {'type': 'lovec', 'id': 'detektiv-priponk', 'stars': '★★', 'optional': True, 'title': '🕵️ Detektiv priponk',
     'intro': '<div>V tem sporočilu se skriva <b>5 napak</b>. Klikni vsako in popravila se bo sama!</div>',
     'deli': [
        ['Za:', None, None, 'oznaka'], [UCI, None, 'Naslov je pravi: ima afno @ in nima presledkov.'], '\n',
        ['Zadeva:', None, None, 'oznaka'], ['hej', 'Spis o zimi', 'Zadeva mora povedati, o čem pišeš.'], '\n',
        ['Priponka:', None, None, 'oznaka'], ['📝 IMG_4821.docx', '📝 Spis-zima-Ana.docx', 'Ime priponke mora povedati, KAJ je v njej in ČIGAVA je.'], '\n', '\n',
        ['Živjo,', 'Pozdravljeni,', 'Odrasli osebi napišemo vljuden nagovor.'], '\n',
        ['v priponki vam pošiljam spis o zimi.', None, 'Tako je prav: pove, kaj je v priponki.'], '\n',
        ['PROSIM ODGOVORITE!!!', 'Prosim, sporočite, ali ste ga dobili.', 'Velike črke in klicaji pomenijo kričanje.'], '\n', '\n',
        ['Lep pozdrav,', None, 'Lep pozdrav je vljuden.'], '\n',
        ['ana', 'Ana', 'Ime napišemo z veliko začetnico.']],
     'win': 'Super detektiv! Zdaj je sporočilo vljudno in priponka ima razumljivo ime.',
     'hints': ['Poglej ime priponke: ali pove, kaj je v njej?', 'Išči VELIKE ČRKE in klicaje.', 'Poglej prvo in zadnjo vrstico.']},
], 'Najdeš napake v sporočilu s priponko. 🎉')

# ---------------- 8 Zabava: Lovilec (za hitre, odpre se po kvizu) ----------------
stran('8 Zabava Lovilec.html', '🎮 Zabava: Lovilec priponk', [
    {'type': 'zabava', 'id': 'lovilec-priponk', 'igra': 'lovilec', 'title': '🎮 Lovilec priponk', 'junak': '🧺', 'zivljenja': 3,
     'intro': '<div>Bravo, končal/a si! Zdaj pa igra. Ujemi samo besede, ki ustrezajo pravilu. Podri svoj rekord!</div>',
     'krogi': [
        {'pravilo': 'Ujemi <b>SLIKE</b> 🖼️', 'prave': ['grad.jpg', 'muca.png', 'izlet.jpg', 'zemljevid.png', 'risba.jpg', 'pes.png'],
         'napacne': [['spis.docx', '.docx je besedilo.'], ['pesem.mp3', '.mp3 je zvok.'], ['plakat.pptx', '.pptx je predstavitev.'], ['slika.docx', 'Ime pravi slika, končnica .docx pa besedilo.']]},
        {'pravilo': 'Ujemi <b>RAZUMLJIVA</b> imena 🏷️', 'prave': ['Grad-risba-Ana.jpg', 'Spis-zima-Luka.docx', 'Plakat-Slovenija-Eva.pptx', 'Pesem-sneg-Tim.docx', 'Naloga-ulomki-Maj.docx'],
         'napacne': [['IMG_4821.jpg', 'Številke ne povedo nič.'], ['dokument1.docx', 'Kaj je v njem in čigav je?'], ['asdf.pptx', 'Naključne črke.'], ['risba.jpg', 'Katera risba in čigava?'], ['Nova slika (3).png', 'Ne pove, kaj je na sliki.']]},
        {'pravilo': 'Ujemi <b>VLJUDNE</b> dele sporočila 🎩', 'prave': ['Pozdravljeni,', 'Lep pozdrav,', 'Hvala za odgovor.', 'Prosim, sporočite …', 'V priponki vam pošiljam …', 'Spoštovana učiteljica,'],
         'napacne': [['HEJ!!!', 'Velike črke in !!! so kričanje.'], ['ODPIŠI TAKOJ', 'To je ukazovanje in kričanje.'], ['živjo stara', 'To je za prijatelje.'], ['adijo', 'Odrasli osebi napišemo Lep pozdrav.'], ['Zadeva: hej', 'Hej ni zadeva.']]},
        {'pravilo': 'Ujemi <b>ZVOK in PREDSTAVITEV</b> 🎵📊', 'prave': ['ptice.mp3', 'bobni.mp3', 'Slovenija.pptx', 'plakat.pptx', 'pesmica.mp3'],
         'napacne': [['grad.jpg', '.jpg je slika.'], ['spis.docx', '.docx je besedilo.'], ['muca.png', '.png je slika.']]}],
     'win': 'Super! Igraš lahko še naprej in podreš svoj rekord.',
     'hints': ['Preberi pravilo zgoraj. Vsakih 8 pravih se pravilo zamenja!']},
], 'Igra je končana. Lahko jo igraš znova.')
