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
```

The backend Supabase key must be allowed to read and write this table. Existing
usernames are preserved; the worker only calls the Instagram Graph API when a
matching row has no username.