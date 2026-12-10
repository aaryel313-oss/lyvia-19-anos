-- Execute este script no Editor SQL do Supabase
create extension if not exists "pgcrypto";

create table if not exists public.event_settings (
  id int primary key default 1 check (id = 1),
  is_open boolean not null default true,
  manual_override boolean not null default false,
  auto_close_at timestamptz not null default '2026-12-22 23:59:59-03:00',
  updated_at timestamptz not null default now(),
  updated_by text default 'sistema',
  spotify_access_token text,
  spotify_refresh_token text,
  spotify_token_expires_at timestamptz
);

insert into public.event_settings (id, is_open, manual_override, auto_close_at)
values (1, true, false, '2026-12-22 23:59:59-03:00')
on conflict (id) do nothing;

create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  normalized_name text not null,
  private_code text unique not null,
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  confirmed_at timestamptz not null default now(),
  cancelled_at timestamptz,
  cancel_reason text
);

create index if not exists idx_guests_private_code on public.guests(private_code);
create index if not exists idx_guests_status on public.guests(status);

create table if not exists public.song_suggestions (
  id uuid primary key default gen_random_uuid(),
  guest_name text not null,
  track_id text not null,
  track_name text not null,
  artist_name text not null,
  album_cover text,
  preview_url text,
  spotify_url text not null,
  status text not null default 'pending' check (
    status in ('pending', 'approved', 'added', 'manual_pending', 'rejected', 'removed')
  ),
  error_message text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by text
);

create index if not exists idx_songs_track_id on public.song_suggestions(track_id);
create index if not exists idx_songs_status on public.song_suggestions(status);

create table if not exists public.admin_logs (
  id uuid primary key default gen_random_uuid(),
  admin_email text not null,
  action text not null,
  details jsonb,
  created_at timestamptz not null default now()
);

alter table public.event_settings enable row level security;
alter table public.guests enable row level security;
alter table public.song_suggestions enable row level security;
alter table public.admin_logs enable row level security;
