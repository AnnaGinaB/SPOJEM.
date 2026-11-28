-- Photo order, photo spots on the website, and crop (focus point + zoom).

alter table public.portfolio_items add column sort_order integer not null default 0;
create index portfolio_items_order_idx on public.portfolio_items (person, sort_order, created_at desc);

create table public.site_images (
  slot text primary key,               -- e.g. steps-pred, team-gina, portfolio-1
  path text not null,
  updated_at timestamptz not null default now()
);
alter table public.site_images enable row level security;
create policy "Site images are public" on public.site_images for select using (true);
create policy "Admins add site images" on public.site_images for insert to authenticated with check (private.is_admin());
create policy "Admins change site images" on public.site_images for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy "Admins remove site images" on public.site_images for delete to authenticated using (private.is_admin());

alter table public.portfolio_items
  add column focus_x real not null default 50 check (focus_x between 0 and 100),
  add column focus_y real not null default 50 check (focus_y between 0 and 100),
  add column zoom real not null default 1 check (zoom between 1 and 4);
alter table public.site_images
  add column focus_x real not null default 50 check (focus_x between 0 and 100),
  add column focus_y real not null default 50 check (focus_y between 0 and 100),
  add column zoom real not null default 1 check (zoom between 1 and 4);

-- Photos marked with a star in a personal portfolio also run in the strip on the home page
alter table public.portfolio_items add column featured boolean not null default false;
create index portfolio_items_featured_idx on public.portfolio_items (featured) where featured;
