app/
Main application package. Everything lives under this.

routers/
HTTP endpoints only. One router folder per feature area, like webhook handling, prompts, knowledge upload, admin, or health checks. This is the FastAPI “multiple files” pattern.

services/
Business logic. This is where you decide what to do after a DM arrives, how to build replies, when to notify the owner, and how to combine prompts with knowledge.

repositories/
Database access only. Put Supabase queries, inserts, updates, and selects here so your business logic stays clean.

schemas/
Request and response shapes. Use this for the data your API accepts and returns.

core/
Shared app-level settings like config, secrets, logging, and common helpers.

ai/
LLM-related logic: prompt assembly, response generation, memory building, and later embeddings or retrieval.

db/
Database connection setup and anything tied to Supabase/Postgres access.

utils/
Small shared helpers that do not belong anywhere else.