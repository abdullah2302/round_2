-- Run in the Supabase SQL Editor AFTER "npx prisma db push"
alter table "Profile" enable row level security;
alter table "Application" enable row level security;
insert into storage.buckets (id, name, public) values ('photos','photos',false) on conflict do nothing;

-- To create a university account: sign up in the app, then run:
-- update "Profile" set role='UNIVERSITY', name='Your University' where email='uni@example.com';
