-- Lock down application tables so they are not readable or writable
-- through Supabase's public Data API roles.
--
-- Run this in Supabase SQL Editor.
-- Your backend will keep working because it connects with the database
-- credentials directly, not through the anon/authenticated API roles.

begin;

alter table public.students enable row level security;
alter table public.payments enable row level security;
alter table public.invoices enable row level security;
alter table public.paid_students enable row level security;
alter table public.admin_users enable row level security;

revoke all on table public.students from anon, authenticated;
revoke all on table public.payments from anon, authenticated;
revoke all on table public.invoices from anon, authenticated;
revoke all on table public.paid_students from anon, authenticated;
revoke all on table public.admin_users from anon, authenticated;

commit;
