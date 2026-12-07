-- Brihta — Šola: »Kdo vidi« pri modulu na vsaki strani (od 7. 12. 2026)
--
-- ZAKAJ: Nino želi tudi na vgrajenih straneh (Računalništvo, Fleksi, Programi in igre, nove kartice)
-- pri modulu izbrati razrede, ki vidijo gradiva v njem (kot pri predmetih učiteljev).
-- Do zdaj je sola_tp_modul_razredi dovolil samo module v predmetih učiteljev (u-…).
-- Zdaj: predmet učitelja → lastnik/sourednik; vgrajena stran → vsak učitelj (kot pri gradivih, _sola_sme_gradivo).
-- Kdo vidi, odloča stran (učenec dobi samo gradiva svojega razreda); datoteke so po povezavi še vedno javne.
--
-- Zaženi v Supabase → SQL Editor (celo datoteko naenkrat), PO supabase_kvizi_razredi.sql in
-- supabase_gradiva_vsebine.sql. Varno za ponoven zagon.

create or replace function public.sola_tp_modul_razredi(p_seja uuid, p_id uuid, p_razredi text[])
returns boolean
language plpgsql security definer set search_path = public as $$
declare pr text;
begin
  select predmet into pr from sola_naslovi where id = p_id and vrsta = 'modul';
  if pr is null or not public._sola_sme_gradivo(p_seja, pr) then return false; end if;
  if coalesce(array_length(p_razredi, 1), 0) > 20 then return false; end if;
  update sola_naslovi set razredi = coalesce(p_razredi, '{}') where id = p_id;
  return true;
end; $$;

grant execute on function public.sola_tp_modul_razredi(uuid, uuid, text[]) to anon, authenticated;

notify pgrst, 'reload schema';
