-- Limits the "email me a login link" forms of Partner Studio and the admin app, so nobody can flood a realtor's or
-- admin's inbox with them: one link a minute and 8 a day per address. Renters have the same limit (file 68).
-- An address without such an account is not saved, so made-up addresses cannot fill the table.
--
-- Run: node scripts/run/run-sql.mjs supabase/96-staff-login-limit.sql

create or replace function public.staff_login_gate(p_email text) returns boolean
language plpgsql security definer set search_path = public as $$
declare
  v_email text := lower(trim(p_email));
  -- Counted apart from the links a renter login asks for, which share this table.
  v_hash text := encode(sha256(convert_to('staff:' || lower(trim(p_email)), 'UTF8')), 'hex');
begin
  if v_email is null or not exists (
    select 1 from auth.users u join profiles p on p.id = u.id where lower(u.email) = v_email
  ) then
    return false;
  end if;
  perform pg_advisory_xact_lock(hashtext(v_hash));
  if exists (select 1 from renter_login_requests where email_hash = v_hash and created_at > now() - interval '1 minute')
     or (select count(*) from renter_login_requests where email_hash = v_hash and created_at > now() - interval '1 day') >= 8 then
    return false;
  end if;
  insert into renter_login_requests (email_hash) values (v_hash);
  return true;
end $$;
revoke all on function public.staff_login_gate(text) from public, anon, authenticated;
grant execute on function public.staff_login_gate(text) to service_role;
notify pgrst, 'reload schema';
