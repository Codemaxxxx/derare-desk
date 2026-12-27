-- Derare Desk database (Supabase project "derare-desk", organisation "Derare Studio").
-- One row per app item (project, product, book, note, focus list …). Each person only ever sees their own rows.

create table if not exists public.items (
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (owner, id)
);

alter table public.items enable row level security;

drop policy if exists "Own items only" on public.items;
create policy "Own items only" on public.items
  for all to authenticated
  using (owner = (select auth.uid()))
  with check (owner = (select auth.uid()));

revoke all on public.items from anon;
grant select, insert, update, delete on public.items to authenticated;

-- Live updates between phone and computer
do $$ begin
  alter publication supabase_realtime add table public.items;
exception when duplicate_object then null; end $$;

-- Files (PDFs, covers, photos): private bucket, one folder per person (<user id>/<file id>)
insert into storage.buckets (id, name, public, file_size_limit)
values ('assets', 'assets', false, 52428800)
on conflict (id) do nothing;

drop policy if exists "Own files: read" on storage.objects;
drop policy if exists "Own files: add" on storage.objects;
drop policy if exists "Own files: change" on storage.objects;
drop policy if exists "Own files: delete" on storage.objects;
create policy "Own files: read" on storage.objects for select to authenticated
  using (bucket_id = 'assets' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Own files: add" on storage.objects for insert to authenticated
  with check (bucket_id = 'assets' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Own files: change" on storage.objects for update to authenticated
  using (bucket_id = 'assets' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Own files: delete" on storage.objects for delete to authenticated
  using (bucket_id = 'assets' and (storage.foldername(name))[1] = (select auth.uid())::text);
