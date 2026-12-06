-- Request form: also collect Zalo and the renter's preferred contact method.
alter table public.leads
  add column if not exists zalo text,
  add column if not exists preferred_contact text
    check (preferred_contact in ('email', 'whatsapp', 'zalo'));

comment on column public.leads.zalo is 'Optional Zalo number from the public request forms.';
comment on column public.leads.preferred_contact is 'How the renter wants to be contacted: email, whatsapp or zalo.';
