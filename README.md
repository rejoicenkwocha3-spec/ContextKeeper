# ContextKeeper

The memory layer for AI agents: scoped per user/agent/app/session, kept current as facts change, and retrieved in small ranked sets.

**Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · Supabase (Auth, Postgres, RLS) · Stripe Payment Links · optional Gemini extraction.

## What is in here
- **Public site** — home, pricing, about, integrations, docs/API reference, how it works, guide (6 articles), 5 use-case pages, contact, privacy, terms.
- **Auth** — sign up, sign in, sign out, forgot/reset password, protected `/dashboard/*`.
- **Dashboard** — overview, memories (add/search/edit/delete + history), playground, memory rules (include/exclude/labels), API keys, usage chart, billing, settings (profile, password, delete account).
- **REST API** (`/api/v1`) — add, search, list, get, update, delete memories with API-key auth, scopes, monthly plan limits.
- **Memory engine** — extraction (Gemini if configured, deterministic rules otherwise), truth maintenance (supersede/duplicate), hybrid retrieval (full-text + trigram + label), sensitive-data guard.
- **Payments** — Stripe Payment Links + signature-verified webhook.

## Run locally
```bash
cp .env.example .env.local   # fill in values
npm install
# apply supabase/schema.sql in the Supabase SQL editor
npm run dev                  # http://localhost:3000
npm test                     # unit tests (memory rules, Stripe signature)
npm run build && npm start
```
Deployment: see [DEPLOY.md](DEPLOY.md) (Hostinger).

## Honest notes / limits
- Retrieval is lexical (full-text, fuzzy, label), not embedding-based. See `/how-it-works`.
- No Gemini key → rule-based extraction (less nuanced than an LLM).
- Plan limits (Free 500/1,000 · Starter 10k/25k · Pro 50k/100k · Scale 250k/500k adds/retrievals per month) are defined in `lib/plans.ts`; edit freely.
- The Stripe links are test-mode. Cancel/downgrade is handled by contacting support (no self-serve portal link was provided).
- Privacy policy and terms are drafts and need legal review.
