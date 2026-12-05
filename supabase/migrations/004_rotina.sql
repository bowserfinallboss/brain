-- Ferramenta Rotina: categorias → checklists → itens
create table public.routine_categories (
  id          text primary key default gen_random_uuid()::text,
  "userId"    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name        text not null check (length(name) > 0),
  color       text not null default 'slate',
  "order"     integer not null default 0,
  "createdAt" timestamptz not null default now()
);

create table public.checklists (
  id           text primary key default gen_random_uuid()::text,
  "userId"     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  "categoryId" text not null references public.routine_categories(id) on delete cascade,
  title        text not null check (length(title) > 0),
  "order"      integer not null default 0,
  "createdAt"  timestamptz not null default now()
);

create table public.checklist_items (
  id            text primary key default gen_random_uuid()::text,
  "userId"      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  "checklistId" text not null references public.checklists(id) on delete cascade,
  title         text not null check (length(title) > 0),
  completed     boolean not null default false,
  "order"       integer not null default 0,
  "createdAt"   timestamptz not null default now()
);

create index on public.routine_categories ("userId");
create index on public.checklists ("categoryId");
create index on public.checklists ("userId");
create index on public.checklist_items ("checklistId");
create index on public.checklist_items ("userId");

do $$
declare t text;
begin
  foreach t in array array['routine_categories','checklists','checklist_items'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy "dono acessa" on public.%I for all to authenticated
         using ((select auth.uid()) = "userId") with check ((select auth.uid()) = "userId")', t);
  end loop;
end $$;

grant select, insert, update, delete on public.routine_categories, public.checklists, public.checklist_items to authenticated;
