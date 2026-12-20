# Deploying ContextKeeper on Hostinger

ContextKeeper is a Next.js 15 app with server-side routes (API, auth callback, Stripe webhook, dashboard), so it needs
**Hostinger Node.js hosting** (Business / Cloud plans, "Node.js Web App"), not static/PHP shared hosting.

## 1. Supabase (once)
1. Supabase → **SQL Editor** → paste `supabase/schema.sql` → Run. (Safe to re-run.)
2. Supabase → **Authentication → URL Configuration**:
   - Site URL: `https://YOUR-DOMAIN`
   - Redirect URLs: `https://YOUR-DOMAIN/auth/callback`
3. Supabase → **Project Settings → API** → copy the **service_role** key (server only; never commit it).
4. Optional: Authentication → Providers → Email → decide whether "Confirm email" is on. The app handles both.

## 2. Hostinger
1. hPanel → **Websites → Add website → Node.js Apps** → import the GitHub repo `rejoicenkwocha3-spec/ContextKeeper`
   (branch you want live). Framework: **Next.js**; Node **22.x** (20+ works).
2. Build settings (usually auto-detected):
   - Install: `npm install`
   - Build: `npm run build`
   - Start: `npm start` (or startup file `server.js`)
3. **Environment variables** (set them *before* the first build, because `NEXT_PUBLIC_*` values are baked in at build time):

| Variable | Required | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | Public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | yes | Server only. Needed by the REST API, usage metering, API keys, Stripe webhook |
| `NEXT_PUBLIC_SITE_URL` | yes | `https://YOUR-DOMAIN` (no trailing slash) |
| `NEXT_PUBLIC_STRIPE_LINK_STARTER` / `_PRO` / `_SCALE` | yes | Stripe Payment Links ($47 / $57 / $97) |
| `STRIPE_WEBHOOK_SECRET` | yes for paid plans | `whsec_…` from the Stripe webhook endpoint |
| `GEMINI_API_KEY` | no | Enables LLM extraction. Without it a rule-based extractor is used |
| `GEMINI_MODEL` | no | default `gemini-2.0-flash` |

4. Point your domain at the app and enable SSL (Hostinger does this from hPanel → Domains / SSL).
5. Check `https://YOUR-DOMAIN/api/health` — every flag should be `true` (gemini optional).

## 3. Stripe (payments)
1. Stripe → Developers → **Webhooks → Add endpoint** `https://YOUR-DOMAIN/api/stripe/webhook`.
   Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`.
2. Copy the signing secret into `STRIPE_WEBHOOK_SECRET` and redeploy.
3. The dashboard appends `client_reference_id=<user id>` to each Payment Link, and the webhook (signature-verified)
   activates the plan from the amount paid ($47 → Starter, $57 → Pro, $97 → Scale). A redirect alone never grants access.
4. The links currently configured are **test-mode** links. Swap in live links + a live-mode webhook secret to go live.
5. Each Payment Link should have **"Don't show confirmation page → redirect"** set to `https://YOUR-DOMAIN/dashboard/billing?success=1` (optional, cosmetic).

## 4. Updating
Push to the connected branch and redeploy from hPanel. Never commit `.env.local`.
