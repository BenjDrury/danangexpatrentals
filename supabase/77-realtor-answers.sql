-- What the realtor said about each home a renter is considering, set by hand in the admin inbox. Empty means the
-- inbox works it out from the messages (asked, replied). 'asked' only says "we asked at realtor_answer_at".
-- Who can read customer_listings stays the same: our server and admins.

alter table public.customer_listings
  add column if not exists realtor_answer text,
  add column if not exists realtor_answer_note text,
  add column if not exists realtor_answer_at timestamptz;

alter table public.customer_listings drop constraint if exists customer_listings_realtor_answer_check;
alter table public.customer_listings add constraint customer_listings_realtor_answer_check
  check (realtor_answer in ('asked', 'free', 'conditions', 'no'));
alter table public.customer_listings drop constraint if exists customer_listings_realtor_answer_note_check;
alter table public.customer_listings add constraint customer_listings_realtor_answer_note_check
  check (char_length(realtor_answer_note) <= 300);

-- Same function as in 55, but two customers who turn out to be one person keep the newest answer for each home.
create or replace function public.customer_for(p_email text, p_whatsapp text, p_zalo text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  vals text[];
  ids uuid[];
  cid uuid;
begin
  vals := array_remove(array[
    case when p_email like '%@%' then 'e:' || lower(trim(p_email)) end,
    public.norm_phone_id(p_whatsapp),
    public.norm_phone_id(p_zalo)
  ], null);

  if coalesce(array_length(vals, 1), 0) > 0 then
    select array_agg(distinct customer_id) into ids from public.customer_identities where value = any(vals);
  end if;

  if ids is null then
    insert into public.customers default values returning id into cid;
  else
    select id into cid from public.customers where id = any(ids) order by created_at limit 1;
    if array_length(ids, 1) > 1 then
      update public.leads set customer_id = cid where customer_id = any(ids) and customer_id <> cid;
      update public.customer_identities set customer_id = cid where customer_id = any(ids) and customer_id <> cid;
      insert into public.customer_listings as mine
          (customer_id, apartment_id, source, created_at, realtor_answer, realtor_answer_note, realtor_answer_at)
        select distinct on (apartment_id)
            cid, apartment_id, source, created_at, realtor_answer, realtor_answer_note, realtor_answer_at
          from public.customer_listings
          where customer_id = any(ids) and customer_id <> cid
          order by apartment_id, realtor_answer_at desc nulls last
        on conflict (customer_id, apartment_id) do update
          set realtor_answer = excluded.realtor_answer,
              realtor_answer_note = excluded.realtor_answer_note,
              realtor_answer_at = excluded.realtor_answer_at
          where excluded.realtor_answer_at > coalesce(mine.realtor_answer_at, '-infinity');
      delete from public.customers where id = any(ids) and id <> cid;
    end if;
  end if;

  if coalesce(array_length(vals, 1), 0) > 0 then
    insert into public.customer_identities (value, customer_id)
      select unnest(vals), cid
      on conflict (value) do nothing;
  end if;
  return cid;
end $$;
