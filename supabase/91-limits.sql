-- Limits on what people can trigger. They sit in the database, so skipping the website or clicking many times at once
-- does not get past them.
--
-- 1. Requests and partner applications from visitors: per person, and for everyone together. Long texts are cut.
-- 2. The automatic answer to a request: at most 5 a day to one address, because anyone can type someone else's.
-- 3. Paid AI calls: the money is set aside before the call, so failed and simultaneous calls count too.
-- 4. Uploads: size, file type, and files per company.
--
-- Run: node scripts/run/run-sql.mjs supabase/91-limits.sql

begin;

/* ---------- 1. forms ---------- */

-- Only for visitors (the website and anyone using the public key). Our server and admins are not limited.
create or replace function public.limit_leads() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_day timestamptz := now() - interval '1 day'; v_phone text;
begin
  if coalesce(auth.role(), '') <> 'anon' then return new; end if;
  new.budget_range := left(new.budget_range, 200);
  new.move_date := left(new.move_date, 200);
  new.length_of_stay := left(new.length_of_stay, 400);
  new.preferred_area := left(new.preferred_area, 400);
  new.notes := left(new.notes, 2500);
  new.source := left(new.source, 80);
  new.whatsapp := left(new.whatsapp, 60);
  new.zalo := left(new.zalo, 60);
  if char_length(new.email) > 200 then raise exception 'too_long'; end if;

  -- One at a time, so many at once cannot pass together.
  perform pg_advisory_xact_lock(hashtext('limit_leads'));
  v_phone := nullif(regexp_replace(coalesce(new.whatsapp, ''), '\D', '', 'g'), '');
  if (select count(*) from leads where created_at > now() - interval '1 hour') >= 40
     or (select count(*) from leads where created_at > v_day) >= 150
     or (select count(*) from leads l where l.created_at > v_day and lower(trim(l.email)) = lower(trim(new.email))) >= 25
     or (select count(*) from leads l where l.created_at > v_day and regexp_replace(l.whatsapp, '\D', '', 'g') = v_phone) >= 25 then
    raise exception 'too_many_requests';
  end if;
  return new;
end $$;
-- The name puts it before the trigger that finds the customer.
drop trigger if exists trg_leads_0_limit on public.leads;
create trigger trg_leads_0_limit before insert on public.leads for each row execute function public.limit_leads();

create or replace function public.limit_partner_applications() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_day timestamptz := now() - interval '1 day';
begin
  if coalesce(auth.role(), '') <> 'anon' then return new; end if;
  new.name := left(new.name, 150);
  new.whatsapp := left(new.whatsapp, 60);
  new.company_name := left(new.company_name, 200);
  new.facebook_page := left(new.facebook_page, 300);
  new.role := left(new.role, 60);
  new.areas := left(new.areas, 500);
  new.inventory_note := left(new.inventory_note, 3000);
  new.source := left(new.source, 40);
  if char_length(new.email) > 200 then raise exception 'too_long'; end if;

  perform pg_advisory_xact_lock(hashtext('limit_partner_applications'));
  if (select count(*) from partner_applications where created_at > now() - interval '1 hour') >= 15
     or (select count(*) from partner_applications where created_at > v_day) >= 40
     or (select count(*) from partner_applications p where p.created_at > v_day and lower(trim(p.email)) = lower(trim(new.email))) >= 3 then
    raise exception 'too_many_requests';
  end if;
  return new;
end $$;
drop trigger if exists trg_partner_applications_0_limit on public.partner_applications;
create trigger trg_partner_applications_0_limit before insert on public.partner_applications
  for each row execute function public.limit_partner_applications();
revoke all on function public.limit_leads(), public.limit_partner_applications() from public, anon, authenticated;

/* ---------- 2. automatic answers ---------- */

-- Asked by the website right after it saved a request; it only knows that request's random id.
create or replace function public.lead_auto_reply_allowed(p_lead uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from leads l where l.id = p_lead and l.created_at > now() - interval '15 minutes'
      and (select count(*) from leads x where x.created_at > now() - interval '1 day' and lower(trim(x.email)) = lower(trim(l.email))) <= 5)
$$;
revoke all on function public.lead_auto_reply_allowed(uuid) from public, authenticated;
grant execute on function public.lead_auto_reply_allowed(uuid) to anon, authenticated, service_role;

/* ---------- 3. AI ---------- */

-- The admin's own AI emails have their own budget, so they never use up what realtors and renters need.
create or replace function public.ai_spent_this_month(p_feature text default null) returns numeric
language sql stable security definer set search_path = public as $$
  select coalesce(sum(cost_usd), 0) from ai_usage
  where created_at >= date_trunc('month', now() at time zone 'utc') at time zone 'utc'
    and case when p_feature is null then feature <> 'admin_outreach' else feature = p_feature end
$$;

-- Sets aside the most a call can cost. Outcome: ok (with the entry to settle), budget, daily_limit.
-- An entry that is never settled keeps the full amount: we do not know what was paid.
create or replace function public.ai_reserve(
  p_feature text, p_company uuid, p_user uuid, p_model text, p_max_cost numeric,
  p_budget numeric, p_feature_budget numeric default null, p_daily integer default null
) returns table (outcome text, usage_id bigint)
language plpgsql security definer set search_path = public as $$
declare v_id bigint;
begin
  perform pg_advisory_xact_lock(hashtext('ai_reserve'));
  if (p_feature <> 'admin_outreach' and ai_spent_this_month() + p_max_cost > p_budget)
     or ai_spent_this_month(p_feature) + p_max_cost > coalesce(p_feature_budget, p_budget) then
    return query select 'budget'::text, null::bigint; return;
  end if;
  if p_daily is not null and (select count(*) from ai_usage u where u.feature = p_feature and u.estate_company_id = p_company
      and u.created_at > now() - interval '1 day') >= p_daily then
    return query select 'daily_limit'::text, null::bigint; return;
  end if;
  insert into ai_usage (feature, estate_company_id, user_id, model, cost_usd)
    values (p_feature, p_company, p_user, p_model, p_max_cost) returning id into v_id;
  return query select 'ok'::text, v_id;
end $$;

create or replace function public.ai_settle(p_id bigint, p_cost numeric) returns void
language sql security definer set search_path = public as $$
  update ai_usage set cost_usd = greatest(p_cost, 0) where id = p_id
$$;
revoke all on function public.ai_reserve(text, uuid, uuid, text, numeric, numeric, numeric, integer), public.ai_settle(bigint, numeric)
  from public, anon, authenticated;
grant execute on function public.ai_reserve(text, uuid, uuid, text, numeric, numeric, numeric, integer), public.ai_settle(bigint, numeric)
  to service_role;

/* ---------- 4. uploads ---------- */

-- Pictures only. No SVG: it can carry scripts.
update storage.buckets set file_size_limit = 15 * 1024 * 1024,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'image/heic', 'image/heif']
  where id in ('apartments', 'areas');
update storage.buckets set file_size_limit = 5 * 1024 * 1024, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
  where id = 'avatars';

-- 3,000 files per company.
create or replace function public.my_company_has_room() returns boolean
language sql stable security definer set search_path = public as $$
  select count(*) < 3000 from (
    select 1 from storage.objects o where o.bucket_id = 'apartments' and o.name like public.my_company_id()::text || '/%' limit 3000) x
$$;
revoke all on function public.my_company_has_room() from public, anon;
grant execute on function public.my_company_has_room() to authenticated, service_role;

drop policy if exists "Own company media" on storage.objects;
create policy "Own company media" on storage.objects for all to authenticated
  using (bucket_id = 'apartments' and ((storage.foldername(name))[1] = (select public.my_company_id())::text or (select public.is_admin())))
  with check (bucket_id = 'apartments' and (
    ((storage.foldername(name))[1] = (select public.my_company_id())::text and (select public.my_company_has_room())) or (select public.is_admin())));

commit;
