to activate venv : .\.venv\Scripts\Activate.ps1  ,  for mac: source .venv/bin/activate

run app while in venv : uvicorn app.main:app --reload

if no venv exists -> python -m venv .venv

download packages : pip install -r requirements.txt
freeze packages : pip freeze > requirements.txt

## Instagram user analytics

The webhook analytics worker stores Instagram participants in `instagram_users`.
Run this SQL in Supabase before enabling the worker:

```sql
create table public.instagram_users (
	id uuid not null default gen_random_uuid(),
	instagram_account_id uuid not null,
	instagram_user_id text not null,
	username text null,
	created_at timestamp with time zone not null default now(),
	constraint instagram_users_pkey primary key (id),
	constraint instagram_users_account_user_unique unique (instagram_account_id, instagram_user_id),
	constraint instagram_users_instagram_account_id_fkey foreign key (instagram_account_id)
		references instagram_accounts (id) on delete cascade
);

create index if not exists instagram_users_account_idx
	on public.instagram_users using btree (instagram_account_id);

create table public.instagram_analytics (
  id uuid not null default gen_random_uuid (),
  instagram_account_id uuid not null,
  instagram_user_id uuid null,
  event_type text not null,
  direction text null,
  content text null,
  sentiment text null,
  sentiment_confidence numeric null,
  raw_data jsonb not null,
  created_at timestamp with time zone not null default now(),
  intent text null,
  spam_score numeric not null default 0 check (spam_score >= 0 and spam_score <= 1),
  constraint instagram_analytics_pkey primary key (id),
  constraint instagram_analytics_instagram_account_id_fkey foreign KEY (instagram_account_id) references instagram_accounts (id) on delete CASCADE,
  constraint instagram_analytics_instagram_user_id_fkey foreign KEY (instagram_user_id) references instagram_users (id) on delete set null
) TABLESPACE pg_default;
```

If `instagram_analytics` already exists, add the spam score column with:

```sql
alter table public.instagram_analytics
  add column if not exists spam_score numeric not null default 0;

alter table public.instagram_analytics
  add constraint instagram_analytics_spam_score_range
  check (spam_score >= 0 and spam_score <= 1);
```

The backend Supabase key must be allowed to read and write this table. Existing
usernames are preserved; the worker only calls the Instagram Graph API when a
matching row has no username.

Use `instagram_analytics` as an immutable event timeline: each incoming or outgoing DM/comment gets its raw webhook payload, normalized type/direction/content, and (when text is present) an LLM-derived sentiment, confidence, and intent. Query by `instagram_account_id` and `created_at` for dashboards and trends, use high-confidence complaint/support/purchase-intent rows to trigger follow-up workflows, and retain `raw_data` so events can be audited or reclassified later. Sentiment values are `positive`, `neutral`, or `negative`; intent is one of `inquiry`, `purchase_intent`, `pricing`, `product_question`, `availability`, `support`, `complaint`, `feedback`, `greeting`, or `other`; confidence is always from 0.0 through 1.0.

Incoming complaint and support events always receive a `spam_score` of `0`.
Other incoming events receive a 0.0–1.0 score computed from repeated identical
messages by one user and near-identical messages from different users within a
five-minute window.
