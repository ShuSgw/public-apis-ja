create table public.apis (
  id             bigint generated always as identity primary key,
  name           text not null,
  url            text not null,
  cat            text not null,
  description    text not null,
  description_ja text,
  auth           text not null,
  https          text not null,
  cors           text not null,
  removed_at     timestamptz,
  unique (url, name, cat)
);

create table public.favorites (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  api_id     bigint not null references public.apis (id),
  created_at timestamptz not null default now(),
  primary key (user_id, api_id)
);

create index favorites_api_id_idx on public.favorites (api_id);

alter table public.apis enable row level security;
alter table public.favorites enable row level security;

revoke all on public.apis, public.favorites from anon, authenticated;
grant select on public.apis to anon, authenticated;
grant select, insert, delete on public.favorites to authenticated;
grant select, insert, update on public.apis to service_role;

create policy "apis are readable by everyone"
  on public.apis for select to anon, authenticated
  using (true);

create policy "users read own favorites"
  on public.favorites for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "users add own favorites"
  on public.favorites for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "users delete own favorites"
  on public.favorites for delete to authenticated
  using ((select auth.uid()) = user_id);
