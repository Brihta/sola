#!/usr/bin/env python3
"""Teaching › Spelling za en ponedeljek: svoja enota, ločena od Reading (Nino, 14. 12. 2026).

Spelling je vsak teden (test prejšnjega tedna + nov vzorec), Reading pa pogosto zamuja. Zato ima Teaching
za vsak ponedeljek DVE mapi, ki ju Nino skriva in objavlja posebej:
    <ponedeljek> Spelling Week <T> test and Week <N> <vzorec>/
    <ponedeljek> Reading <Naslov besedila>/      (zgradi.py + JSON, s »1 Lesson plan.md« in vrstico EVIO)

Uporaba:
    python3 orodja/teaching/spelling.py <ponedeljek> <T> <N>
    npr. python3 orodja/teaching/spelling.py 2026-12-21 5 6
T = teden, ki ga pišejo (0 = brez testa), N = nov teden. Besede, vzorec in pravilo prebere iz mape tedna
`gradiva/fleksi-spelling/<pon> Week <N> <vzorec>/1 Spelling sheet.pdf` (stran Tree), narek iz `2 Dictation.html`.
Test z besedami in povedmi (`_Test.html` v mapi tedna T) mora obstajati: iz njega je zadnji korak
ure »Test words« (samo učitelj, na telefonu, NE na tabli; Nino, 21. 12. 2026), korak 2 pa po tipki A pokaže
narek in 12 besed v vrstnem redu testa, da učenci popravljajo po tabli.
"""
import glob
import json
import os
import re
import subprocess
import sys

import pymupdf

KOREN = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SP = os.path.join(KOREN, "gradiva", "fleksi-spelling")


def mapa_tedna(n):
    """Mapa tedna v Spelling: `<ponedeljek> Week <N> <vzorec>/` (Nino, 21. 12. 2026: vse za en teden skupaj)."""
    m = [d for d in glob.glob(os.path.join(SP, f"* Week {n} *")) if os.path.isdir(d)]
    if len(m) != 1:
        sys.exit(f"Ne najdem ene mape za Week {n} v gradiva/fleksi-spelling: {m}")
    return m[0]


def list_tedna(n):
    mapa = mapa_tedna(n)
    pdf = os.path.join(mapa, "1 Spelling sheet.pdf")
    if not os.path.isfile(pdf):
        sys.exit(f"Week {n}: ni lista {pdf}")
    t = pymupdf.open(pdf)[0].get_text()
    vrst = [x.strip() for x in t.splitlines() if x.strip()]
    i = vrst.index("THIS WEEK'S PATTERN")
    vzorec, pravilo = vrst[i + 1], vrst[i + 2]
    j = vrst.index("TEST")
    k = next(x for x in range(j, len(vrst)) if vrst[x].startswith("Star word"))
    besede = vrst[j + 1:k]
    if len(besede) != 12:
        sys.exit(f"Week {n}: pričakujem 12 besed, dobil {len(besede)}: {besede}")
    return os.path.basename(mapa), vzorec, pravilo, besede


def narek(n):
    f = os.path.join(mapa_tedna(n), "2 Dictation.html")
    if not os.path.isfile(f):
        return None
    t = open(f, encoding="utf-8").read()
    t = t[t.find("<body"):]
    besedilo = re.sub(r"<[^>]+>", "", t)
    vrst = [re.sub(r"\s+", " ", x).strip() for x in besedilo.splitlines()]
    vrst = [x for x in vrst if x and not x.startswith(("Stage", "Dictation", "Spelling words"))]
    return vrst[0] if vrst else None


def datoteka_testa(t):
    """`_Test.html` (skrit, dokler test ni napisan) ali `3 Test.html` (po testu, za vajo)."""
    mapa = mapa_tedna(t)
    for ime in ("_Test.html", "3 Test.html"):
        if os.path.isfile(os.path.join(mapa, ime)):
            return os.path.join(mapa, ime)
    sys.exit(f"Week {t}: v mapi {os.path.basename(mapa)} ni `_Test.html`. Najprej ga naredi.")


def test_tedna(t):
    """Besede in povedi testa (vrstni red testa). Brez njih ure ni: učitelj nima besed."""
    t_html = open(datoteka_testa(t), encoding="utf-8").read()
    pari = re.findall(r"<li><b>(.*?)</b>(.*?)</li>", t_html, flags=re.S)
    pari = [(re.sub(r"<[^>]+>", "", b).strip(), re.sub(r"<[^>]+>", "", s).strip()) for b, s in pari]
    if len(pari) != 12:
        sys.exit(f"Week {t} Test: pričakujem 12 besed s povedmi, dobil {len(pari)}.")
    return pari


def objavi_prejsnji_test(t):
    """Test tedna T-1 je bil napisan prejšnji ponedeljek: `_Test.html` postane korak `3 Test.html` (za vajo)."""
    if t < 2:
        return
    mapa = mapa_tedna(t - 1)
    a, b = os.path.join(mapa, "_Test.html"), os.path.join(mapa, "3 Test.html")
    if os.path.isfile(a) and not os.path.exists(b):
        subprocess.run(["git", "mv", a, b], cwd=KOREN, check=True)
        print(f"Week {t - 1}: test je zdaj korak 3 Test (učenci ga vidijo, ko je teden objavljen)")


def oznaci(beseda, vzorec):
    """Obarvaj del besede z vzorcem (kn, gn, wr, le …)."""
    for tok in re.findall(r"[a-z]+", vzorec.lower()):
        if tok in ("soft", "says", "and"):
            continue
        i = beseda.rfind(tok) if tok in ("le", "el", "al", "il", "ies", "ied", "ier", "iest") else beseda.find(tok)
        if i >= 0:
            return beseda[:i] + "{{" + tok + "}}" + beseda[i + len(tok):]
    return beseda


def main():
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    dan, t, n = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
    pdf_n, vz_n, pr_n, bes_n = list_tedna(n)
    koraki = []
    if t:
        _, vz_t, _, _ = list_tedna(t)
        st = narek(t)
        test = test_tedna(t)
        objavi_prejsnji_test(t)
        koraki.append({
            "datoteka": f"1 Test Week {t}", "naslov": f"✏️ Spelling test · Week {t} · {vz_t}", "minute": 5,
            "rosenshine": "Daily review",
            "ucenci": [f"Write the date and **Spelling test Week {t}**.", "Write the numbers **1 to 12** down the page.",
                       "Listen: word, sentence, word. Write only the **word**."],
            "vsebina": [{"tip": "besedilo", "slog": "box", "odstavki": [
                "1 ……… 2 ……… 3 ……… 4 ……… 5 ……… 6 ………", "7 ……… 8 ……… 9 ……… 10 ……… 11 ……… 12 ………"]},
                {"tip": "besedilo", "odstavki": ["👂 Listen carefully. Your teacher says each word **twice**."]}],
            "ucitelj": ["📱 Test words: open the **last step** of this lesson (**Test words**) on your **phone**, not on the board.",
                        "For each word: say the word, the sentence, the word again.",
                        "The words are in a different order from the sheet on purpose."]})
        koraki.append({
            "datoteka": "2 Dictation and marking", "naslov": f"✍️ Dictation · Week {t}", "minute": 4,
            "rosenshine": "Daily review, feedback",
            "ucenci": ["Write the sentence your teacher reads.", "Swap books. Check each word with the **board**: ✓ or ✗.",
                       "Score **__ / 12**. Get your book back: write every wrong word **3 times**."],
            "vsebina": ([{"tip": "odgovor", "besedilo": st}] if st else []) + [
                {"tip": "html", "html": '<section class="odg"><ol class="testbes">'
                 + "".join(f"<li>{b}</li>" for b, _ in test) + "</ol></section>"},
                {"tip": "besedilo", "odstavki": ["Press **A** to show the sentence and the 12 words for marking."]}],
            "ucitelj": ["Read the sentence once, then slowly in chunks, then once more.",
                        "Then press **A**: the sentence and the 12 words (in test order) appear for marking.",
                        "Show of hands: 12/12, 10 or more, fewer than 10. Scores later in **Assessment**.",
                        f"Later the test appears as step **Test** in the **Week {t}** folder in Spelling, for practice."]})
    koraki.append({
        "datoteka": f"{len(koraki) + 1} New words Week {n}", "naslov": f"🆕 Week {n}: {vz_n}", "minute": 5,
        "rosenshine": "Small steps, models",
        "ucenci": ["Listen and say each word after your teacher.", "Find the pattern in every word.",
                   "Spell the ⭐ word to your partner."],
        "vsebina": [{"tip": "besedilo", "slog": "box", "odstavki": [f"**{vz_n}** · {pr_n}"]},
                    {"tip": "ploscice", "besede": [oznaci(b, vz_n) for b in bes_n[:11]] + ["⭐ " + bes_n[11]]}],
        "ucitelj": [f"Hand out the **{pdf_n[11:]}** sheet.", "Read all 12 words together; ask what is the same.",
                    f"Star word **{bes_n[11]}**: learn it by heart.",
                    "Homework: Look, Say, Cover, Write, Check every day; tick the box.",
                    f"Next Monday: Week {n} test and dictation."]})
    if t:
        koraki.append({
            "datoteka": f"{len(koraki) + 1} Test words", "naslov": f"📱 Test words · Week {t}",
            "minute": 0, "rosenshine": "Daily review",
            "ucenci": ["**Teacher only.** Open this on your phone, not on the board."],
            "vsebina": [{"tip": "html", "html": '<ol class="testbes povedi">'
                         + "".join(f"<li><b>{b}</b> {p}</li>" for b, p in test) + "</ol>"}]
                       + ([{"tip": "besedilo", "slog": "box", "odstavki": [f"✍️ Dictation: {st}"]}] if st else []),
            "ucitelj": ["Say the word, the sentence, the word again.", "Then the dictation sentence (step 2)."]})
    vz_ime = re.sub(r"\s+", " ", vz_n.replace("·", " ").replace("-", " ")).strip()
    ime = f"{dan} Spelling Week {t} test and Week {n} {vz_ime}" if t else f"{dan} Spelling Week {n} {vz_ime}"
    spec = {"mapa": f"gradiva/fleksi-teaching/{ime}", "ura": "Spelling", "besede": {}, "koraki": koraki}
    pot = os.path.join(KOREN, "orodja", "teaching", "ure", ime + ".json")
    with open(pot, "w", encoding="utf-8") as f:
        json.dump(spec, f, ensure_ascii=False, indent=2)
    print("JSON:", os.path.relpath(pot, KOREN))
    subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), "zgradi.py"), pot], check=True)


if __name__ == "__main__":
    main()
