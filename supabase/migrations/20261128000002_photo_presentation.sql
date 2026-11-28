-- Migration: photo presentation & extended metadata
alter table public.photos
  add column if not exists description text default '',
  add column if not exists is_featured boolean default false,
  add column if not exists focal_point jsonb default '{"x": 50, "y": 35}'::jsonb,
  add column if not exists orientation text default 'portrait' check (orientation in ('portrait', 'landscape', 'square')),
  add column if not exists is_cover boolean default false;

create index if not exists photos_featured_idx on public.photos (is_featured) where published = true;
