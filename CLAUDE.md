# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install dependencies
npm install

# Build the project (outputs to ./dist)
npm run build

# Local development with D1 database
npm run dev:d1          # wrangler pages dev with local D1

# Database setup
npm run db:migrate:local   # apply migrations to local D1
npm run db:seed            # load seed data
npm run db:reset           # wipe + re-migrate + re-seed

# Deploy to Cloudflare Pages
npm run deploy             # build + wrangler pages deploy

# Generate Cloudflare bindings types
npm run cf-typegen
```

There is no test suite in this project.

## Architecture

This is a **Cloudflare Pages** app using **Hono** as the web framework. The entry point is `src/index.tsx`, which mounts all API routes and serves the single-page HTML frontend inline (not from a separate file — the entire HTML is a template literal in `index.tsx`).

### Request flow

```
Browser → Hono router (src/index.tsx)
  ├── /api/* → route handlers in src/routes/
  │     each handler instantiates DatabaseService + AIService per request
  └── / → inline HTML + /static/app.js (frontend JS)
```

Frontend JS lives in `public/static/app.js` and communicates with the API via axios.

### Key design: per-request service instantiation

`DatabaseService` (`src/services/database.ts`) and `AIService` (`src/services/ai.ts`) are **instantiated fresh in every route handler** using `c.env.DB` (the D1 binding injected by Cloudflare Workers). There is no global singleton or dependency injection.

### AI integration

`AIService` calls the OpenAI-compatible `/chat/completions` endpoint. The API key defaults to the placeholder `'your-openai-api-key'` — it must be configured via:
- Local dev: set `OPENAI_API_KEY` environment variable or edit `src/services/ai.ts`
- Production: `npx wrangler pages secret put OPENAI_API_KEY`

All three AI methods (`analyzeConversation`, `extractGoldScript`, `recommendScript`) request `response_format: { type: 'json_object' }` and return silent fallback values on error rather than throwing.

### Database

Cloudflare D1 (SQLite). The binding name is `DB` (defined in `wrangler.jsonc`). Migrations are in `migrations/`, seed data in `seed.sql`. Local state lives in `.wrangler/state/v3/d1/`.

The core data model is a **三维映射 (3D mapping)**: `customer_tags × customer_intents → scripts`, stored in `script_mappings`. The `analyze` route uses this for deterministic script lookup first, falling back to AI-based recommendation only when no mapping exists.

### Route → function mapping

| Route file | Responsibility |
|---|---|
| `routes/analyze.ts` | Main flow: AI analysis → tag/intent lookup/create → script match → save conversation |
| `routes/extract.ts` | AI extraction of gold scripts → auto-save to scripts table |
| `routes/scripts.ts` | CRUD for the scripts table |
| `routes/tags.ts` / `intents.ts` | CRUD for lookup tables |
| `routes/mappings.ts` | Create mappings + `GET /match` for script lookup |
| `routes/conversations.ts` | Read conversation history |
