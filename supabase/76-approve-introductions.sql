-- The admin approves an introduction a realtor asked for (renter_intro_requests, file 65). From then on that
-- realtor, and no other, sees that renter's contact details in Partner Studio. Undoing empties both columns.
-- Who can read the table stays the same: our server and admins.

alter table public.renter_intro_requests
  add column if not exists approved_at timestamptz,
  add column if not exists approved_by uuid references auth.users(id) on delete set null;

comment on column public.renter_intro_requests.approved_at is
  'Set when the admin approves: this company may see this renter''s contact details. Null: it may not.';
