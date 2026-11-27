-- SPOJEM. portfolio: photos in Storage bucket "portfolio", one row per photo in portfolio_items.
-- Anyone can view; only signed-in admins (accounts you create in Supabase → Authentication) can add or remove.

create table if not exists public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  person text not null check (person in ('gina', 'tadeas')),
  category text not null,
  path text not null unique,          -- file path inside the "portfolio" bucket
  alt text,
  created_at timestamptz not null default now()
);

create index if not exists portfolio_items_person_idx on public.portfolio_items (person, created_at desc);

alter table public.portfolio_items enable row level security;

drop policy if exists "Portfolio is public" on public.portfolio_items;
create policy "Portfolio is public" on public.portfolio_items
  for select using (true);

drop policy if exists "Admins add photos" on public.portfolio_items;
create policy "Admins add photos" on public.portfolio_items
  for insert to authenticated with check (true);

drop policy if exists "Admins edit photos" on public.portfolio_items;
create policy "Admins edit photos" on public.portfolio_items
  for update to authenticated using (true) with check (true);

drop policy if exists "Admins remove photos" on public.portfolio_items;
create policy "Admins remove photos" on public.portfolio_items
  for delete to authenticated using (true);

-- Public bucket for the photo files
insert into storage.buckets (id, name, public)
values ('portfolio', 'portfolio', true)
on conflict (id) do update set public = true;

drop policy if exists "Portfolio files are public" on storage.objects;
create policy "Portfolio files are public" on storage.objects
  for select using (bucket_id = 'portfolio');

drop policy if exists "Admins upload files" on storage.objects;
create policy "Admins upload files" on storage.objects
  for insert to authenticated with check (bucket_id = 'portfolio');

drop policy if exists "Admins delete files" on storage.objects;
create policy "Admins delete files" on storage.objects
  for delete to authenticated using (bucket_id = 'portfolio');
