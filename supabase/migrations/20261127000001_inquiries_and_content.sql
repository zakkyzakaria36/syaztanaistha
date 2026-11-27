-- Migration: inquiries, collaborators, and testimonials for Syazta portfolio
create extension if not exists pgcrypto;

-- 1. Inquiries Table (Booking Submissions)
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text not null,
  brand text,
  project_type text default 'Fashion Photoshoot',
  estimated_date text,
  message text not null,
  status text not null default 'new' check (status in ('new', 'contacted', 'completed')),
  created_at timestamptz not null default now()
);

alter table public.inquiries enable row level security;
grant usage on schema public to anon, authenticated;
grant insert on public.inquiries to anon, authenticated;
grant select, update, delete on public.inquiries to authenticated;

drop policy if exists "Public can insert inquiries" on public.inquiries;
create policy "Public can insert inquiries"
  on public.inquiries for insert to anon, authenticated
  with check (true);

drop policy if exists "Admins can view inquiries" on public.inquiries;
create policy "Admins can view inquiries"
  on public.inquiries for select to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));

drop policy if exists "Admins can update inquiries" on public.inquiries;
create policy "Admins can update inquiries"
  on public.inquiries for update to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));

drop policy if exists "Admins can delete inquiries" on public.inquiries;
create policy "Admins can delete inquiries"
  on public.inquiries for delete to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));

-- 2. Collaborators Table (Prepared for future real data)
create table if not exists public.collaborators (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  instagram_url text,
  image_path text,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.collaborators enable row level security;
grant select on public.collaborators to anon, authenticated;
grant insert, update, delete on public.collaborators to authenticated;

drop policy if exists "Public can read published collaborators" on public.collaborators;
create policy "Public can read published collaborators"
  on public.collaborators for select to anon, authenticated
  using (published = true);

drop policy if exists "Admins can manage collaborators" on public.collaborators;
create policy "Admins can manage collaborators"
  on public.collaborators for all to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));

-- 3. Testimonials Table (Prepared for future real data)
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  quote text not null,
  position text,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.testimonials enable row level security;
grant select on public.testimonials to anon, authenticated;
grant insert, update, delete on public.testimonials to authenticated;

drop policy if exists "Public can read published testimonials" on public.testimonials;
create policy "Public can read published testimonials"
  on public.testimonials for select to anon, authenticated
  using (published = true);

drop policy if exists "Admins can manage testimonials" on public.testimonials;
create policy "Admins can manage testimonials"
  on public.testimonials for all to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));
