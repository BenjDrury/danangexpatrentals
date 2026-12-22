-- A realtor asks to be introduced to a renter who is looking in one of their areas ("Looking in your
-- areas" in Partner Studio). Written by the server only (service role); admins read it in the inbox.
-- One row per realtor and renter: asking twice changes nothing.

create table if not exists public.renter_intro_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  estate_company_id uuid not null references public.estate_companies(id) on delete cascade,
  person_id uuid not null,   -- customers.id, or the lead's own id when it has no customer
  lead_id uuid not null references public.leads(id) on delete cascade,
  apartment_id uuid references public.apartments(id) on delete set null,  -- their listing that fits best
  user_id uuid references auth.users(id) on delete set null,
  unique (estate_company_id, person_id)
);

create index if not exists idx_renter_intro_requests_lead on public.renter_intro_requests (lead_id);

alter table public.renter_intro_requests enable row level security;

drop policy if exists "Admin all renter_intro_requests" on public.renter_intro_requests;
create policy "Admin all renter_intro_requests"
  on public.renter_intro_requests
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());
