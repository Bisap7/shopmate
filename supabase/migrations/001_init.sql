-- ShopMate initial schema. Run once in Supabase → SQL Editor.
-- BEFORE RUNNING: replace the two example emails at the bottom with the two real accounts.

-- 1. Access list (only these emails can touch data) ---------------------------
create table if not exists public.allowed_users (
  email text primary key
);
alter table public.allowed_users enable row level security;
-- No policies on purpose: the API cannot read or edit this table.

create or replace function public.is_allowed()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.allowed_users
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.is_allowed() from public, anon;
grant execute on function public.is_allowed() to authenticated;

-- 2. Tables -------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) > 0),
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists categories_name_key on public.categories (lower(name));

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) > 0),
  brand text,
  description text,
  image_url text not null,
  selling_price numeric(10, 2) not null check (selling_price >= 0),
  purchase_price numeric(10, 2) check (purchase_price is null or purchase_price >= 0),
  -- RESTRICT: a category with products can never be deleted by accident.
  category_id uuid not null references public.categories (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_category_id_idx on public.products (category_id);
create index if not exists products_name_idx on public.products (lower(name));
create index if not exists products_brand_idx on public.products (lower(brand));
create index if not exists products_updated_at_idx on public.products (updated_at desc);

-- 3. updated_at trigger -------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
  for each row execute function public.set_updated_at();

-- 4. Row Level Security -------------------------------------------------------
alter table public.categories enable row level security;
alter table public.products enable row level security;

drop policy if exists "allowed users manage categories" on public.categories;
create policy "allowed users manage categories" on public.categories
  for all to authenticated
  using (public.is_allowed()) with check (public.is_allowed());

drop policy if exists "allowed users manage products" on public.products;
create policy "allowed users manage products" on public.products
  for all to authenticated
  using (public.is_allowed()) with check (public.is_allowed());

-- 5. Storage bucket for images -----------------------------------------------
-- Public read (images load by URL with unguessable file names); writes limited to allowed users.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('shop-images', 'shop-images', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png'];

drop policy if exists "allowed users upload images" on storage.objects;
create policy "allowed users upload images" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'shop-images' and public.is_allowed());

drop policy if exists "allowed users update images" on storage.objects;
create policy "allowed users update images" on storage.objects
  for update to authenticated
  using (bucket_id = 'shop-images' and public.is_allowed())
  with check (bucket_id = 'shop-images' and public.is_allowed());

drop policy if exists "allowed users delete images" on storage.objects;
create policy "allowed users delete images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'shop-images' and public.is_allowed());

-- 6. The two authorized people (EDIT THESE) -----------------------------------
insert into public.allowed_users (email) values
  ('bisapbajracharya@gmail.com'),
  ('sabitabajracharya@gmail.com')
on conflict do nothing;
