/* Napredek v oblaku (Brihta, baza: sola/supabase_detektiv_napredek.sql). Samo za prijavljene učence; brez povezave igra dela naprej. */
window.Oblak = (() => {
  const id = window.BRIHTA_IGRALEC, URL = 'https://ldczgbajbarlgwqzcggh.supabase.co/rest/v1/rpc/', KEY = 'sb_publishable_888IYcEb-nSmGO0d67hEwA_rBFuXnv8';
  if (!id) return null;
  let zadnje = '', caka = null, casovnik;
  const klic = async (fn, telo, zadnji) => {
    try {
      const r = await fetch(URL + fn, { method: 'POST', keepalive: !!zadnji, headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify(telo) });
      return r.ok ? await r.json() : null;
    } catch { return null; }
  };
  const poslji = async zadnji => {
    if (!caka) return; const t = caka; caka = null; clearTimeout(casovnik);
    const r = await klic('sola_detektiv_napredek_shrani', { p_student: id, p_stanje: t }, zadnji);
    if (r && r.ok) zadnje = JSON.stringify(t); else if (!caka) caka = t;   // poskusi znova ob naslednji rešeni uganki
  };
  addEventListener('pagehide', () => poslji(true));
  return {
    nalozi: () => klic('sola_detektiv_napredek', { p_student: id }),
    shrani: t => { if (JSON.stringify(t) === zadnje) return; caka = t; clearTimeout(casovnik); casovnik = setTimeout(poslji, 800); }
  };
})();
