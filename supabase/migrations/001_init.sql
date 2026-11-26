-- BRAIN: schema inicial no Supabase (equivalente ao antigo prisma/schema.prisma)
-- Colunas em camelCase (entre aspas) para manter o mesmo formato que o front já usa.
-- Cada linha pertence a um usuário ("userId") e o RLS garante que só ele a vê.

create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new."updatedAt" = now();
  return new;
end $$;

create table public.ideas (
  id                   text primary key default gen_random_uuid()::text,
  "userId"             uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title                text not null check (length(title) > 0),
  summary              text,
  problem              text,
  hypothesis           text,
  objective            text,
  "expectedResult"     text,
  priority             text not null default 'Média',
  status               text not null default 'Rascunho',
  archived             boolean not null default false,
  "convertedProjectId" text,
  "createdAt"          timestamptz not null default now(),
  "updatedAt"          timestamptz not null default now()
);

create table public.projects (
  id                     text primary key default gen_random_uuid()::text,
  "userId"               uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name                   text not null check (length(name) > 0),
  description            text,
  status                 text not null default 'Planejamento',
  priority               text not null default 'Média',
  "startDate"            timestamptz,
  deadline               timestamptz,
  archived               boolean not null default false,
  "ideaId"               text,
  "canvasProblem"        text,
  "canvasAudience"       text,
  "canvasObjective"      text,
  "canvasHypothesis"     text,
  "canvasExpectedResult" text,
  "canvasScope"          text,
  "canvasOutOfScope"     text,
  "canvasRisks"          text,
  "createdAt"            timestamptz not null default now(),
  "updatedAt"            timestamptz not null default now()
);

create table public.phases (
  id            text primary key default gen_random_uuid()::text,
  "userId"      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  "projectId"   text not null references public.projects(id) on delete cascade,
  name          text not null check (length(name) > 0),
  description   text,
  "startDate"   timestamptz,
  "endDate"     timestamptz,
  status        text not null default 'Não iniciada',
  "order"       integer not null default 0,
  "createdAt"   timestamptz not null default now(),
  "updatedAt"   timestamptz not null default now()
);

create table public.milestones (
  id          text primary key default gen_random_uuid()::text,
  "userId"    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  "projectId" text not null references public.projects(id) on delete cascade,
  name        text not null check (length(name) > 0),
  date        timestamptz not null,
  status      text not null default 'Pendente',
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table public.tasks (
  id            text primary key default gen_random_uuid()::text,
  "userId"      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  "projectId"   text not null references public.projects(id) on delete cascade,
  "phaseId"     text references public.phases(id) on delete set null,
  title         text not null check (length(title) > 0),
  description   text,
  status        text not null default 'Backlog',
  priority      text not null default 'Média',
  "dueDate"     timestamptz,
  "createdAt"   timestamptz not null default now(),
  "updatedAt"   timestamptz not null default now()
);

create table public.subtasks (
  id          text primary key default gen_random_uuid()::text,
  "userId"    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  "taskId"    text not null references public.tasks(id) on delete cascade,
  title       text not null check (length(title) > 0),
  completed   boolean not null default false,
  "createdAt" timestamptz not null default now()
);

create table public.decisions (
  id          text primary key default gen_random_uuid()::text,
  "userId"    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  "projectId" text not null references public.projects(id) on delete cascade,
  title       text not null check (length(title) > 0),
  decision    text not null check (length(decision) > 0),
  reason      text,
  date        timestamptz not null default now(),
  "createdAt" timestamptz not null default now()
);

-- Índices
create index on public.ideas ("userId");
create index on public.projects ("userId");
create index on public.phases ("projectId");
create index on public.phases ("userId");
create index on public.milestones ("projectId");
create index on public.milestones ("userId");
create index on public.tasks ("projectId");
create index on public.tasks ("phaseId");
create index on public.tasks ("userId");
create index on public.subtasks ("taskId");
create index on public.subtasks ("userId");
create index on public.decisions ("projectId");
create index on public.decisions ("userId");

-- updatedAt automático
create trigger ideas_updated_at      before update on public.ideas      for each row execute function public.set_updated_at();
create trigger projects_updated_at   before update on public.projects   for each row execute function public.set_updated_at();
create trigger phases_updated_at     before update on public.phases     for each row execute function public.set_updated_at();
create trigger milestones_updated_at before update on public.milestones for each row execute function public.set_updated_at();
create trigger tasks_updated_at      before update on public.tasks      for each row execute function public.set_updated_at();

-- Row Level Security: cada usuário só acessa as próprias linhas
do $$
declare t text;
begin
  foreach t in array array['ideas','projects','phases','milestones','tasks','subtasks','decisions'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy "dono acessa" on public.%I for all to authenticated
         using ((select auth.uid()) = "userId") with check ((select auth.uid()) = "userId")', t);
  end loop;
end $$;

-- Acesso pela API só para usuários logados (o RLS acima restringe às próprias linhas)
grant select, insert, update, delete on public.ideas, public.projects, public.phases, public.milestones, public.tasks, public.subtasks, public.decisions to authenticated;
