-- Avadiya CMS: shared tables + Ella Classes page.
-- Run once in Supabase → SQL Editor (or `supabase db push`). Then run supabase/seed/ella.sql.

-- ---------- Admins ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- updated_at helper
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------- Shared: page text ----------
-- One row per section of a page: hero, headings, intros, booking band…
create table if not exists public.page_sections (
  page text not null,
  key text not null,
  eyebrow text not null default '',
  title text not null default '',
  intro text not null default '',
  image_url text not null default '',
  image_alt text not null default '',
  image_position text not null default '',
  /** Pre-filled WhatsApp message or button text, depending on the section. */
  message text not null default '',
  visible boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (page, key)
);

-- Small "title + text" lists (quick facts, steps…)
create table if not exists public.list_items (
  id uuid primary key default gen_random_uuid(),
  page text not null,
  list_key text not null,
  title text not null,
  text text not null default '',
  published boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  page text not null,
  question text not null,
  answer text not null,
  published boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

-- Teachers and team (Ella page now, Our Story later)
create table if not exists public.people (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null default '',
  bio text not null default '',
  styles text[] not null default '{}',
  photo_url text not null default '',
  photo_alt text not null default '',
  show_on_ella boolean not null default true,
  show_on_story boolean not null default true,
  published boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

-- Photo sets inside a page section (e.g. the shala photos)
create table if not exists public.page_photos (
  id uuid primary key default gen_random_uuid(),
  page text not null,
  section text not null,
  image_url text not null,
  image_alt text not null,
  /** Tile size in the bento grid: '', 'wide', 'tall', 'large' */
  size text not null default '' check (size in ('', 'wide', 'tall', 'large')),
  published boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

-- ---------- Ella ----------
create table if not exists public.ella_settings (
  id int primary key default 1 check (id = 1),
  open_hours text not null default '9:00 am – 8:00 pm',
  drop_in_price_lkr int not null default 3500 check (drop_in_price_lkr >= 0),
  /** null = not confirmed, page says "message us" */
  walk_ins_welcome boolean,
  address_line text not null default 'Wellawaya Road, Ella',
  plus_code text not null default 'V2FX+P3 Ella',
  map_query text not null default 'V2FX+P3 Ella, Sri Lanka',
  directions_url text not null default '',
  walking_directions text not null default '',
  what_to_bring text[] not null default '{}',
  facilities text[] not null default '{}',
  payment_methods text[] not null default '{}',
  booking_days_ahead int not null default 14 check (booking_days_ahead between 1 and 90),
  guide_text text not null default 'the 1 World Yoga teachers',
  max_guests int not null default 10 check (max_guests between 1 and 50),
  seo_title text not null default '',
  seo_description text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.class_styles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  description text not null default '',
  image_url text not null default '',
  image_alt text not null default '',
  bookable boolean not null default true,
  published boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.class_sessions (
  id uuid primary key default gen_random_uuid(),
  style_id uuid not null references public.class_styles (id) on delete cascade,
  name text not null,
  days text[] not null check (days <@ array['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] and cardinality(days) > 0),
  start_time text not null check (start_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  duration_min int not null default 90 check (duration_min between 10 and 480),
  level text not null default 'All levels' check (level in ('All levels','Beginner','Intermediate','Advanced')),
  teacher_id uuid references public.people (id) on delete set null,
  published boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.class_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_date date not null,
  start_time text not null check (start_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  duration_min int not null default 90 check (duration_min between 10 and 720),
  style_id uuid references public.class_styles (id) on delete set null,
  teacher_id uuid references public.people (id) on delete set null,
  description text not null default '',
  image_url text not null default '',
  image_alt text not null default '',
  /** null = standard drop-in price */
  price_lkr int check (price_lkr >= 0),
  status text not null default 'open' check (status in ('open','few','full','cancelled')),
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.class_closures (
  id uuid primary key default gen_random_uuid(),
  closed_on date not null unique,
  reason text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.price_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price_lkr int not null check (price_lkr >= 0),
  unit text not null default 'per class',
  description text not null default '',
  featured boolean not null default false,
  published boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

-- ---------- updated_at triggers ----------
do $$
declare t text;
begin
  foreach t in array array['page_sections','list_items','faqs','people','page_photos','ella_settings',
                           'class_styles','class_sessions','class_events','class_closures','price_items']
  loop
    execute format('drop trigger if exists touch on public.%I', t);
    execute format('create trigger touch before update on public.%I for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- ---------- Row Level Security ----------
alter table public.admins enable row level security;
drop policy if exists "admins read own" on public.admins;
create policy "admins read own" on public.admins for select using (user_id = auth.uid());

do $$
declare t text;
begin
  -- Tables with a `published` flag: the public sees published rows only.
  foreach t in array array['list_items','faqs','people','page_photos','class_styles','class_sessions','class_events','price_items']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "public read" on public.%I', t);
    execute format('create policy "public read" on public.%I for select using (published or public.is_admin())', t);
    execute format('drop policy if exists "admin write" on public.%I', t);
    execute format('create policy "admin write" on public.%I for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;

  -- Tables without a flag: everything is public.
  foreach t in array array['page_sections','ella_settings','class_closures']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "public read" on public.%I', t);
    execute format('create policy "public read" on public.%I for select using (true)', t);
    execute format('drop policy if exists "admin write" on public.%I', t);
    execute format('create policy "admin write" on public.%I for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- ---------- Storage: photos ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do nothing;

drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');
drop policy if exists "media admin insert" on storage.objects;
create policy "media admin insert" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin update" on storage.objects;
create policy "media admin update" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());

-- ---------- Table access for the Data API ----------
-- Row Level Security above decides which rows; these grants decide which tables the API can reach.
-- (Newer Supabase projects don't always grant this automatically.)
grant usage on schema public to anon, authenticated;
grant select on public.page_sections, public.list_items, public.faqs, public.people, public.page_photos, public.ella_settings,
  public.class_styles, public.class_sessions, public.class_events, public.class_closures, public.price_items to anon, authenticated;
grant insert, update, delete on public.page_sections, public.list_items, public.faqs, public.people, public.page_photos, public.ella_settings,
  public.class_styles, public.class_sessions, public.class_events, public.class_closures, public.price_items to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
