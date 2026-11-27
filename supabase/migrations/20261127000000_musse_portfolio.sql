-- Musse model portfolio: public gallery + allowlisted admin users.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Untitled photo',
  category text not null default 'Fashion' check (category in ('Portrait','Fashion','Beauty','Editorial','Casual')),
  alt_text text not null default 'Foto portfolio model Musse',
  storage_path text not null unique,
  aspect_ratio numeric(5,3) not null default 0.800,
  credit jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists photos_public_order_idx
  on public.photos (sort_order asc, created_at desc)
  where published = true;

alter table public.admin_users enable row level security;
alter table public.photos enable row level security;

-- Explicit Data API privileges; RLS below still controls which rows/actions are allowed.
grant usage on schema public to anon, authenticated;
grant select on public.photos to anon, authenticated;
grant insert, update, delete on public.photos to authenticated;
grant select on public.admin_users to authenticated;

-- Admin may read only their own allowlist row. Insert/delete is reserved for SQL Editor (postgres).
drop policy if exists "Admin can read own allowlist row" on public.admin_users;
create policy "Admin can read own allowlist row"
  on public.admin_users for select to authenticated
  using (user_id = (select auth.uid()));

-- Published items are visible to visitors. Admins may also read unpublished items.
drop policy if exists "Public can read published photos" on public.photos;
create policy "Public can read published photos"
  on public.photos for select to anon, authenticated
  using (published = true);

drop policy if exists "Allowlisted admins can read all photos" on public.photos;
create policy "Allowlisted admins can read all photos"
  on public.photos for select to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));

drop policy if exists "Allowlisted admins can insert photos" on public.photos;
create policy "Allowlisted admins can insert photos"
  on public.photos for insert to authenticated
  with check (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));

drop policy if exists "Allowlisted admins can update photos" on public.photos;
create policy "Allowlisted admins can update photos"
  on public.photos for update to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));

drop policy if exists "Allowlisted admins can delete photos" on public.photos;
create policy "Allowlisted admins can delete photos"
  on public.photos for delete to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));

-- Public image delivery; writes are restricted to user IDs explicitly allowlisted above.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 15728640, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view portfolio images" on storage.objects;
create policy "Public can view portfolio images"
  on storage.objects for select to public
  using (bucket_id = 'portfolio');

drop policy if exists "Allowlisted admins can upload portfolio images" on storage.objects;
create policy "Allowlisted admins can upload portfolio images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'portfolio'
    and exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()))
  );

drop policy if exists "Allowlisted admins can update portfolio images" on storage.objects;
create policy "Allowlisted admins can update portfolio images"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'portfolio'
    and exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()))
  )
  with check (
    bucket_id = 'portfolio'
    and exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()))
  );

drop policy if exists "Allowlisted admins can delete portfolio images" on storage.objects;
create policy "Allowlisted admins can delete portfolio images"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'portfolio'
    and exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()))
  );

-- After creating the admin user in Supabase Auth, copy the user's UUID into this table:
-- insert into public.admin_users (user_id) values ('YOUR_AUTH_USER_UUID');
