-- Avadiya CMS: Retreats page. Run after 0001_ella_cms.sql, then supabase/seed/retreats.sql.

-- ---------- Shared lists get an optional label and photo ----------
-- (Retreats uses them for "a day at the retreat" times, rituals photos and journeys.)
alter table public.list_items add column if not exists label text not null default '';
alter table public.list_items add column if not exists image_url text not null default '';
alter table public.list_items add column if not exists image_alt text not null default '';

-- ---------- Page-wide retreat details ----------
create table if not exists public.retreat_settings (
  id int primary key default 1 check (id = 1),
  included text[] not null default '{}',
  not_included text[] not null default '{}',
  room_facts text[] not null default '{}',
  what_to_bring text[] not null default '{}',
  dietary_note text not null default '',
  meeting_point text not null default 'Maligawila temple',
  directions_url text not null default '',
  map_query text not null default 'Maligawila Buddha Statue, Sri Lanka',
  deposit text not null default '',
  payment text not null default '',
  cancellation text not null default '',
  seo_title text not null default '',
  seo_description text not null default '',
  updated_at timestamptz not null default now()
);

-- ---------- Retreat types ----------
create table if not exists public.retreat_programs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  summary text not null default '',
  days int not null default 4 check (days between 1 and 60),
  nights int check (nights between 0 and 60),
  group_size_max int check (group_size_max between 1 and 200),
  price_usd int not null default 250 check (price_usd >= 0),
  price_note text not null default 'all inclusive',
  location text not null default 'Avadiya, Maligawila',
  guide text not null default '',
  offer text not null default '',
  max_guests int not null default 8 check (max_guests between 1 and 50),
  published boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

-- ---------- Dates ----------
-- Empty values fall back to the retreat type's.
create table if not exists public.retreat_dates (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.retreat_programs (id) on delete cascade,
  start_date date not null,
  end_date date not null,
  price_usd int check (price_usd >= 0),
  price_note text not null default '',
  status text not null default 'open' check (status in ('open', 'few', 'full')),
  spots_left int check (spots_left between 0 and 200),
  offer text not null default '',
  guide text not null default '',
  summary text not null default '',
  location text not null default '',
  max_guests int check (max_guests between 1 and 50),
  published boolean not null default true,
  updated_at timestamptz not null default now(),
  check (end_date >= start_date)
);

-- ---------- Day by day ----------
create table if not exists public.retreat_itinerary (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.retreat_programs (id) on delete cascade,
  day_label text not null,
  title text not null,
  text text not null default '',
  published boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

-- ---------- updated_at triggers ----------
do $$
declare t text;
begin
  foreach t in array array['retreat_settings', 'retreat_programs', 'retreat_dates', 'retreat_itinerary']
  loop
    execute format('drop trigger if exists touch on public.%I', t);
    execute format('create trigger touch before update on public.%I for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- ---------- Row Level Security ----------
do $$
declare t text;
begin
  foreach t in array array['retreat_programs', 'retreat_dates', 'retreat_itinerary']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "public read" on public.%I', t);
    execute format('create policy "public read" on public.%I for select using (published or public.is_admin())', t);
    execute format('drop policy if exists "admin write" on public.%I', t);
    execute format('create policy "admin write" on public.%I for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;

  alter table public.retreat_settings enable row level security;
  drop policy if exists "public read" on public.retreat_settings;
  create policy "public read" on public.retreat_settings for select using (true);
  drop policy if exists "admin write" on public.retreat_settings;
  create policy "admin write" on public.retreat_settings for all using (public.is_admin()) with check (public.is_admin());
end $$;

grant select on public.retreat_settings, public.retreat_programs, public.retreat_dates, public.retreat_itinerary to anon, authenticated;
grant insert, update, delete on public.retreat_settings, public.retreat_programs, public.retreat_dates, public.retreat_itinerary to authenticated;
