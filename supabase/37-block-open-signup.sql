-- Block open sign-ups at the database level (works even though Supabase's "Allow new users to sign up" is on).
-- An auth user can only be created for an email that has a partner invite, or is listed in signup_allowlist.
-- The apps create accounts only through invites (the invite row is written before the auth user), and
-- existing users sign in normally, so nothing legitimate changes.
--
-- To add a new admin or any other account by hand:
--   insert into public.signup_allowlist (email, note) values ('someone@example.com', 'new admin');
--   then create the user (Supabase dashboard > Authentication > Add user), then set profiles.role.

create table if not exists public.signup_allowlist (
  email text primary key,
  note text,
  created_at timestamptz not null default now()
);
alter table public.signup_allowlist enable row level security;
-- no policies on purpose: only the service role / SQL editor can read or write it

create or replace function public.guard_auth_signup() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.email is null then
    raise exception 'Sign-up is by invitation only' using errcode = '42501';
  end if;
  if exists (select 1 from public.signup_allowlist a where lower(a.email) = lower(new.email))
     or exists (
       select 1 from public.partner_invites i
       where lower(i.email) = lower(new.email) and i.status in ('pending', 'accepted')
     ) then
    return new;
  end if;
  raise exception 'Sign-up is by invitation only' using errcode = '42501';
end;
$$;

revoke execute on function public.guard_auth_signup() from public, anon, authenticated;

drop trigger if exists trg_guard_auth_signup on auth.users;
create trigger trg_guard_auth_signup
  before insert on auth.users
  for each row execute function public.guard_auth_signup();

-- Trigger functions and the allowlist must not be callable/visible through the public API.
revoke execute on function public.apartments_partner_cannot_set_available() from public, anon, authenticated;
revoke execute on function public.profiles_lock_privileged_columns() from public, anon, authenticated;
revoke all on table public.signup_allowlist from anon, authenticated;
