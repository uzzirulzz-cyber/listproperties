-- Property Atlas — Supabase schema
-- Run this once in the Supabase SQL editor (Project > SQL Editor > New query).

-- Profiles: one row per signed-up user, created automatically on signup.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles for select
  using (true);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create a profile row whenever a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Listings: user-submitted properties (rent or sale). The storefront's seed
-- listings stay in src/data/estate.ts; this table is only for listings
-- created through "List Your Property" after a user signs up.
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  address text not null,
  city text not null,
  state text not null,
  listing_type text not null check (listing_type in ('sale', 'rent')),
  property_type text not null check (property_type in ('house','apartment','condo','townhouse','cabin','land')),
  price numeric not null check (price >= 0),
  beds int not null default 0,
  baths int not null default 0,
  area int not null default 0,
  year_built int,
  images text[] not null default '{}',
  amenities text[] not null default '{}',
  status text not null default 'available' check (status in ('available','under-offer','sold','new')),
  created_at timestamptz not null default now()
);

alter table public.listings enable row level security;

create policy "Listings are viewable by everyone"
  on public.listings for select
  using (true);

create policy "Users can insert their own listings"
  on public.listings for insert
  with check (auth.uid() = owner_id);

create policy "Users can update their own listings"
  on public.listings for update
  using (auth.uid() = owner_id);

create policy "Users can delete their own listings"
  on public.listings for delete
  using (auth.uid() = owner_id);

create index if not exists listings_owner_id_idx on public.listings (owner_id);
create index if not exists listings_created_at_idx on public.listings (created_at desc);
