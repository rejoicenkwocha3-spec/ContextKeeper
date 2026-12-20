-- ContextKeeper schema. Run once in Supabase → SQL Editor. Safe to re-run.
create extension if not exists pg_trgm;
create extension if not exists pgcrypto;

-- Profiles ---------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  company text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name',''))
  on conflict (id) do nothing;
  insert into public.subscriptions (user_id, plan, status) values (new.id, 'free', 'active')
  on conflict (user_id) do nothing;
  insert into public.project_settings (owner_id) values (new.id) on conflict do nothing;
  return new;
end $$;

-- Subscriptions (written only by the Stripe webhook / service role) -------
create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free','starter','pro','scale')),
  status text not null default 'active',
  stripe_customer_id text,
  stripe_subscription_id text,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

-- Per-account memory rules ------------------------------------------------
create table if not exists public.project_settings (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  include_rules text[] not null default '{}',
  exclude_rules text[] not null default '{}',
  labels text[] not null default '{}',
  updated_at timestamptz not null default now()
);

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- API keys (only the SHA-256 hash is stored) -------------------------------
create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  prefix text not null,
  key_hash text not null unique,
  last_used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists api_keys_owner_idx on public.api_keys(owner_id);

-- array_to_string is only STABLE; generated columns need IMMUTABLE. Safe for text[] input.
create or replace function public.ck_join_labels(text[]) returns text
language sql immutable parallel safe as $$ select array_to_string($1, ' ') $$;

-- Memories ------------------------------------------------------------------
create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  user_id text,            -- scope: end user
  agent_id text,           -- scope: agent
  app_id text,             -- scope: app
  run_id text,             -- scope: session / run
  content text not null,
  labels text[] not null default '{}',
  metadata jsonb not null default '{}',
  status text not null default 'active' check (status in ('active','superseded')),
  superseded_by uuid references public.memories(id) on delete set null,
  source text not null default 'api',
  fts tsvector generated always as (to_tsvector('english', content || ' ' || public.ck_join_labels(labels))) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists memories_owner_idx on public.memories(owner_id, status, created_at desc);
create index if not exists memories_scope_idx on public.memories(owner_id, user_id, agent_id, app_id, run_id);
create index if not exists memories_fts_idx on public.memories using gin(fts);
create index if not exists memories_trgm_idx on public.memories using gin(content gin_trgm_ops);

create table if not exists public.memory_history (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  memory_id uuid not null,
  event text not null check (event in ('ADD','UPDATE','SUPERSEDE','DELETE')),
  old_content text,
  new_content text,
  actor text not null default 'api',
  created_at timestamptz not null default now()
);
create index if not exists memory_history_owner_idx on public.memory_history(owner_id, created_at desc);
create index if not exists memory_history_mem_idx on public.memory_history(memory_id);

-- Usage ---------------------------------------------------------------------
create table if not exists public.usage_events (
  id bigint generated always as identity primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('add','search')),
  units int not null default 1,
  api_key_id uuid references public.api_keys(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists usage_owner_idx on public.usage_events(owner_id, kind, created_at desc);

-- Contact / sales requests (insert via service role from /api/contact) -------
create table if not exists public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null, email text not null, company text, message text not null,
  created_at timestamptz not null default now()
);

-- Row Level Security -----------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.project_settings enable row level security;
alter table public.api_keys enable row level security;
alter table public.memories enable row level security;
alter table public.memory_history enable row level security;
alter table public.usage_events enable row level security;
alter table public.contact_requests enable row level security;

do $$ begin
  drop policy if exists "own profile" on public.profiles;
  create policy "own profile" on public.profiles for select using (id = auth.uid());
  drop policy if exists "own profile update" on public.profiles;
  create policy "own profile update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
  drop policy if exists "own subscription" on public.subscriptions;
  create policy "own subscription" on public.subscriptions for select using (user_id = auth.uid());
  drop policy if exists "own settings" on public.project_settings;
  create policy "own settings" on public.project_settings for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
  drop policy if exists "own keys read" on public.api_keys;
  create policy "own keys read" on public.api_keys for select using (owner_id = auth.uid());
  drop policy if exists "own memories read" on public.memories;
  create policy "own memories read" on public.memories for select using (owner_id = auth.uid());
  drop policy if exists "own history read" on public.memory_history;
  create policy "own history read" on public.memory_history for select using (owner_id = auth.uid());
  drop policy if exists "own usage read" on public.usage_events;
  create policy "own usage read" on public.usage_events for select using (owner_id = auth.uid());
end $$;
-- Writes to subscriptions, api_keys, memories, history and usage go through the
-- server with the service role key; contact_requests has no client policies.

-- Table privileges. RLS (above) still restricts every row to its owner. Clients can only
-- read; all writes to these tables go through the server with the service role.
revoke all on all tables in schema public from anon;
grant select on public.subscriptions, public.memories, public.memory_history, public.usage_events to authenticated;
grant select, update (full_name, company) on public.profiles to authenticated;
grant select, insert, update, delete on public.project_settings to authenticated;
grant select (id, owner_id, name, prefix, last_used_at, revoked_at, created_at) on public.api_keys to authenticated;  -- never key_hash
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Hybrid search: keyword (full text, OR semantics so natural-language queries work)
-- + fuzzy (trigram) + label/entity match -------------------------------------------------
create or replace function public.search_memories(
  p_owner uuid, p_query text, p_user text default null, p_agent text default null,
  p_app text default null, p_run text default null, p_limit int default 10, p_threshold real default 0.0
) returns table (id uuid, content text, labels text[], metadata jsonb, user_id text, agent_id text,
                 app_id text, run_id text, created_at timestamptz, score real)
language sql stable set search_path = public as $$
  with q as (
    select nullif(replace(plainto_tsquery('english', p_query)::text, '&', '|'), '')::tsquery as tsq,
           coalesce((select array_agg(lower(w)) from regexp_split_to_table(p_query, '\W+') w where length(w) > 2), '{}') as words
  )
  select m.id, m.content, m.labels, m.metadata, m.user_id, m.agent_id, m.app_id, m.run_id, m.created_at,
    least(1.0, (
      0.50 * least(1.0, coalesce(ts_rank_cd(m.fts, q.tsq, 32), 0) * 3.0)
    + 0.30 * word_similarity(p_query, m.content)
    + 0.20 * (case when m.labels && q.words then 1.0 else 0.0 end)
    ))::real as score
  from public.memories m, q
  where m.owner_id = p_owner and m.status = 'active'
    and (p_user  is null or m.user_id  = p_user)
    and (p_agent is null or m.agent_id = p_agent)
    and (p_app   is null or m.app_id   = p_app)
    and (p_run   is null or m.run_id   = p_run)
  order by score desc, m.created_at desc
  limit greatest(1, least(p_limit, 50));
$$;
revoke all on function public.search_memories(uuid,text,text,text,text,text,int,real) from public, anon, authenticated;
grant execute on function public.search_memories(uuid,text,text,text,text,text,int,real) to service_role;
