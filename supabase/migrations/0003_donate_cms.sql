-- Avadiya CMS: Donate page. Run after 0002_retreats_cms.sql, then supabase/seed/donate.sql.
--
-- Raised amounts and donor counts are never typed in: they are added up from the gifts
-- recorded in `donations` (confirmed gifts only). Gifts hold donor names, so only admins can
-- read them; the public site only gets each campaign's totals through campaign_totals().

-- ---------- Page-wide giving details ----------
create table if not exists public.donate_settings (
  id int primary key default 1 check (id = 1),
  bank_account_name text not null default '',
  bank_name text not null default '',
  bank_branch text not null default '',
  bank_account_number text not null default '',
  bank_note text not null default '',
  gift_presets int[] not null default '{1000,2500,5000,10000}',
  min_gift_lkr int not null default 100 check (min_gift_lkr >= 0),
  share_message text not null default '',
  seo_title text not null default '',
  seo_description text not null default '',
  updated_at timestamptz not null default now()
);

-- ---------- Campaigns ----------
create table if not exists public.donation_campaigns (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title text not null,
  category text not null default '',
  summary text not null default '',
  image_url text not null default '',
  image_alt text not null default '',
  image_position text not null default '',
  goal_lkr int not null check (goal_lkr > 0),
  -- active: takes gifts. upcoming: shown without a Donate button. completed: shows the outcome.
  status text not null default 'active' check (status in ('active', 'upcoming', 'completed')),
  start_date date,
  end_date date,
  location text not null default '',
  -- [{ "amount_lkr": 1000, "label": "one native sapling and a year of care" }, ...]
  impacts jsonb not null default '[]' check (jsonb_typeof(impacts) = 'array'),
  outcome text not null default '',
  published boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);

-- ---------- Gifts ----------
create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  -- restrict: a campaign with recorded gifts can't be deleted by accident (hide it instead).
  campaign_id uuid not null references public.donation_campaigns (id) on delete restrict,
  amount_lkr int not null check (amount_lkr > 0),
  -- Usually 1. More for one entry that covers several people (e.g. a collection box).
  donors int not null default 1 check (donors between 0 and 10000),
  received_on date not null default current_date,
  donor_name text not null default '',
  method text not null default 'bank' check (method in ('bank', 'cash', 'whatsapp', 'online', 'other')),
  reference text not null default '',
  -- Only confirmed gifts count towards the campaign total.
  confirmed boolean not null default true,
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists donations_campaign_idx on public.donations (campaign_id);

-- ---------- Totals for the public page ----------
-- security definer: reads the private gifts table, but returns only sums per published campaign.
create or replace function public.campaign_totals()
returns table (campaign_id uuid, raised_lkr bigint, donors bigint)
language sql stable security definer set search_path = ''
as $$
  select c.id, coalesce(sum(d.amount_lkr), 0)::bigint, coalesce(sum(d.donors), 0)::bigint
  from public.donation_campaigns c
  left join public.donations d on d.campaign_id = c.id and d.confirmed
  where c.published
  group by c.id
$$;
revoke all on function public.campaign_totals() from public;
grant execute on function public.campaign_totals() to anon, authenticated;

-- ---------- updated_at triggers ----------
do $$
declare t text;
begin
  foreach t in array array['donate_settings', 'donation_campaigns', 'donations']
  loop
    execute format('drop trigger if exists touch on public.%I', t);
    execute format('create trigger touch before update on public.%I for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- ---------- Row Level Security ----------
alter table public.donation_campaigns enable row level security;
drop policy if exists "public read" on public.donation_campaigns;
create policy "public read" on public.donation_campaigns for select using (published or public.is_admin());
drop policy if exists "admin write" on public.donation_campaigns;
create policy "admin write" on public.donation_campaigns for all using (public.is_admin()) with check (public.is_admin());

alter table public.donate_settings enable row level security;
drop policy if exists "public read" on public.donate_settings;
create policy "public read" on public.donate_settings for select using (true);
drop policy if exists "admin write" on public.donate_settings;
create policy "admin write" on public.donate_settings for all using (public.is_admin()) with check (public.is_admin());

-- Gifts: admins only, reading included.
alter table public.donations enable row level security;
drop policy if exists "admin only" on public.donations;
create policy "admin only" on public.donations for all using (public.is_admin()) with check (public.is_admin());

grant select on public.donate_settings, public.donation_campaigns to anon, authenticated;
grant insert, update, delete on public.donate_settings, public.donation_campaigns to authenticated;
revoke all on public.donations from anon;
grant select, insert, update, delete on public.donations to authenticated;
