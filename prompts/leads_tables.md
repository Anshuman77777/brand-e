create table public.leads (
  id uuid not null default gen_random_uuid(),
  user_id uuid not null,
  platform_user_id text not null,
  platform_username text,
  source text not null default 'dm',
  message_text text not null,
  sentiment text not null default 'neutral',
  interest_level text not null default 'none',
  interest_score numeric not null default 0,
  extracted_interests jsonb not null default '[]'::jsonb,
  status text not null default 'new',
  raw jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  constraint leads_pkey primary key (id),
  constraint leads_user_id_platform_user_id_key unique (user_id, platform_user_id)
);

create table public.lead_interactions (
  id uuid not null default gen_random_uuid(),
  lead_id uuid not null,
  platform_user_id text not null,
  content text not null,
  source text not null default 'dm',
  sentiment text not null default 'neutral',
  interest_score numeric not null default 0,
  raw jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone not null default now(),
  constraint lead_interactions_pkey primary key (id),
  constraint lead_interactions_lead_id_fkey foreign key (lead_id) references public.leads (id) on delete cascade
);

create index if not exists lead_interactions_lead_id_idx on public.lead_interactions using btree (lead_id);

create table public.brand_health_snapshots (
  id uuid not null default gen_random_uuid(),
  user_id uuid not null,
  brand_health_score numeric not null default 0,
  total_interactions integer not null default 0,
  positive_count integer not null default 0,
  neutral_count integer not null default 0,
  negative_count integer not null default 0,
  window_start timestamp with time zone not null default now(),
  window_end timestamp with time zone not null default now(),
  created_at timestamp with time zone not null default now(),
  constraint brand_health_snapshots_pkey primary key (id)
);
