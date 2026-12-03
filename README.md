# Buildemics Student Public Directory

A searchable, consent-first, LLM-indexable public directory of Buildemics school student researchers and builders.

## Features Implemented

### Core User Flow
1. **Authentication (`/login`, `/signup`)**: Email/password signup & login with HTTP-only JWT cookies (`jose` + `bcryptjs`), optional Google OAuth (`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`), plus 1-click **Demo Student** and **Demo Admin** logins.
2. **Profile Studio (`/profile`)**: Authenticated workspace for managing consent, privacy, uploads, and profile editing.
3. **Explicit Opt-In Consent**: Clear `"Show my profile in the Buildemics public directory."` toggle. Nothing is public or indexed without consent, and it can be turned off at any time.
4. **Resume (PDF) & Project Upload (`/api/ai/extract`)**: Upload a PDF resume (parsed via `unpdf`), attach project files (`.pdf`, `.txt`, `.md`), or paste links/notes.
5. **AI Profile Structuring (`src/lib/ai.ts`)**: Uses **OpenRouter** (`OPENROUTER_API_KEY`, defaulting to `google/gemini-2.5-flash` or any `OPENROUTER_MODEL`) with strict Zod validation to turn messy resumes and project notes into an editable structured profile (with an offline heuristic parser fallback if no API key is configured).
6. **Public Directory & Individual Pages (`/`, `/students/[slug]`)**: Clean, mobile-friendly Buildemics-branded directory (`Inter`, Spark `#5C1FD0`, Deep `#2F1AA3`, Lilac `#BA8CEE`, Ink `#252829`, Chalk `#F1F5F6`, Lavender `#F4F2FF`).
7. **Featured Researchers (`/admin`)**: Students with the `"Buildemics Researcher"` flag appear first in the directory with a featured badge. Admins can toggle this flag in `/admin`.

### LLM-Indexable Architecture
- **Server-Rendered (SSR) Pages**: `/students/[slug]` renders full profile HTML server-side.
- **Structured Data (`schema.org/Person` & `CollectionPage`)**: JSON-LD embedded on `/` and `/students/[slug]`, including `CreativeWork` projects, `knowsAbout`, `affiliation`, and `award`.
- **Dynamic `sitemap.xml` (`/sitemap.xml`)**: Automatically lists all consented public student profiles.
- **Dynamic `/llms.txt` & `/llms-full.txt`**: `llmstxt.org`-compliant index and full Markdown dossier of all consented students.
- **Per-Profile Markdown (`/students/[slug]/llms.md`)**: Dedicated citation-ready Markdown endpoints linked via `<link rel="alternate" type="text/markdown">`.
- **Natural Language Agent Query API (`/api/ask?q=...`)**: Returns `schema.org/ItemList` JSON with match scores and explanations.
- **AI-Permissive `robots.txt` (`/robots.txt`)**: Allows `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, and `Google-Extended` on public routes while blocking private portals.

### Nice-to-Haves Included
- **Hybrid Semantic Search**: Combines vector embeddings via OpenRouter (`openai/text-embedding-3-small` by default) with semantic concept expansion so queries like `"students who did climate research"` work reliably.
- **Per-Field Privacy Controls**: Independent switches to hide school name, grade, email (hidden by default), and external links — enforced across UI, APIs, JSON-LD, and `llms.txt`.
- **Share Button & Dynamic Open Graph Images**: Web Share / Copy Link button + automatic `1200×630` PNG OG card per student (`/students/[slug]/opengraph-image`).
- **Seed Data**: 10 rich sample student profiles (4 featured Buildemics Researchers) + demo student & admin accounts.

## Local Setup & Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Set the required environment variables in `.env`:
   - `DATABASE_URL`: PostgreSQL connection string (e.g., Neon, Supabase, Vercel Postgres, or local Postgres)
   - `AUTH_SECRET`: Long random string (32+ chars) for signing session cookies
   - `NEXT_PUBLIC_SITE_URL`: Public URL (e.g. `http://localhost:3000` locally, or `https://your-app.vercel.app` in production)
   - `OPENROUTER_API_KEY`: OpenRouter API key for AI resume/project parsing and vector embeddings
   - `OPENROUTER_MODEL` *(optional)*: Any OpenRouter chat model ID (defaults to `google/gemini-2.5-flash`)
   - `OPENROUTER_EMBEDDING_MODEL` *(optional)*: Any OpenRouter embedding model ID (defaults to `openai/text-embedding-3-small`)
   - `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET` *(optional)*: Enables "Continue with Google" OAuth
3. Push schema, seed sample profiles, and start the dev server:
   ```bash
   npm install
   npx prisma db push
   npm run db:seed
   npm run dev
   ```

## Deployment (Vercel / Render)

1. Provision a free PostgreSQL database (e.g., Neon or Supabase).
2. Add `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`, and `OPENROUTER_API_KEY` to your hosting environment variables.
3. Run `npx prisma db push && npm run db:seed` against your production `DATABASE_URL` (note: the app also auto-seeds the 10 sample profiles on first directory visit if the table is empty).
4. Deploy with `npm run build` (`prisma generate && next build`).
