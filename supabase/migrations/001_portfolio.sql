-- SPOJEM. portfolio: photo files in Storage bucket "portfolio", one row per photo in portfolio_items.
-- Anyone can view. Only admins (e-mails listed in public.admins, signed in) can add, edit or remove.

create table public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  person text not null check (person in ('gina', 'tadeas')),
  category text not null,
  path text not null unique,          -- file path inside the "portfolio" bucket
  alt text,
  created_at timestamptz not null default now()
);

create index portfolio_items_person_idx on public.portfolio_items (person, created_at desc);

alter table public.portfolio_items enable row level security;

-- Admin allowlist. Intentionally has no RLS policies: only private.is_admin() reads it.
create table public.admins (
  email text primary key
);
alter table public.admins enable row level security;

create schema if not exists private;
grant usage on schema private to authenticated;

create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a
    where lower(a.email) = lower(auth.jwt() ->> 'email')
  );
$$;
revoke execute on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

create policy "Portfolio is public" on public.portfolio_items
  for select using (true);
create policy "Admins add photos" on public.portfolio_items
  for insert to authenticated with check (private.is_admin());
create policy "Admins edit photos" on public.portfolio_items
  for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy "Admins remove photos" on public.portfolio_items
  for delete to authenticated using (private.is_admin());

-- Public bucket for the photo files
insert into storage.buckets (id, name, public) values ('portfolio', 'portfolio', true);

create policy "Portfolio files are public" on storage.objects
  for select using (bucket_id = 'portfolio');
create policy "Admins upload files" on storage.objects
  for insert to authenticated with check (bucket_id = 'portfolio' and private.is_admin());
create policy "Admins delete files" on storage.objects
  for delete to authenticated using (bucket_id = 'portfolio' and private.is_admin());

-- Add admins (after creating their accounts in Authentication → Users):
-- insert into public.admins (email) values ('gina@example.com'), ('tadeas@example.com');
