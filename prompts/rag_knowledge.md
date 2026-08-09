create table public.knowledge_embeddings (
  id uuid not null default gen_random_uuid(),

  document_id uuid not null,

  chunk_index integer not null,
  chunk_text text not null,

  embedding vector(1024) not null,

  metadata jsonb not null default '{}'::jsonb,

  created_at timestamp with time zone not null default now(),

  constraint knowledge_embeddings_pkey
    primary key (id),

  constraint knowledge_embeddings_document_id_fkey
    foreign key (document_id)
    references public.knowledge_documents (id)
    on delete cascade
);

create index if not exists knowledge_embeddings_document_idx
  on public.knowledge_embeddings using btree (document_id);




  create table public.knowledge_embeddings (
  id uuid not null default gen_random_uuid (),
  document_id uuid not null,
  chunk_index integer not null,
  chunk_text text not null,
  embedding public.vector not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone not null default now(),
  constraint knowledge_embeddings_pkey primary key (id),
  constraint knowledge_embeddings_document_id_fkey foreign KEY (document_id) references knowledge_documents (id) on delete CASCADE
) TABLESPACE pg_default;

create index IF not exists knowledge_embeddings_document_idx on public.knowledge_embeddings using btree (document_id) TABLESPACE pg_default;

the knowledge_documents actually contains the info
the embeddings just point to it



