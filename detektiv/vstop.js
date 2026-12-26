/* Kdo sme v Brihta detektiva (Nino, 27. 12. 2026: »zaenkrat le za pik5«). Drugi gredo na domačo stran Brihte Šola.
   Ko bo igra za vse: ZA_VSE = true tu, ploščico pa v ../index.html prestavi iz IGRE_TESTNE med igre (razdelek »Igraj in vadi«).
   To je samo zavesa na strani, ne varnost: datoteke igre so v javnem repozitoriju. V njih zato ni nič zaupnega. */
(function () {
  const ZA_VSE = false, VIDI = ['pik5'];
  let p = null;
  try { p = JSON.parse(localStorage.getItem('brihta_profile_v1') || 'null'); } catch (e) { /* brez shrambe */ }
  if (p && p.id) window.BRIHTA_IGRALEC = p.id;
  if (ZA_VSE || (p && VIDI.includes(String(p.username).toLowerCase()))) return;
  document.documentElement.style.visibility = 'hidden';
  location.replace('../');
})();
