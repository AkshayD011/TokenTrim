# TokenTrim — LLM Cost Optimizer

TokenTrim helps engineers and early-stage founders understand their text LLM bills, compare task-appropriate alternatives, and quantify pricing levers before committing to a migration. It is a fictional Meterline lead-generation product: free, ungated reporting, with optional emailed reports and high-savings consultation requests.

## Screenshots

Local demonstration (synthetic workload, not customer data):

- [Calculator](screenshots/01-calculator.png)
- [Plain-English intake](screenshots/02-ai-intake.png)
- [Savings report](screenshots/03-report.png)
- [Public share-card preview](screenshots/04-share-preview.png)
- [Mobile report](screenshots/05-mobile-report.png)

**Live deployed URL:** [https://tokentrim-o6it.onrender.com](https://tokentrim-o6it.onrender.com) · [Health check](https://tokentrim-o6it.onrender.com/api/health)  
**Local demo video:** [local-walkthrough.mp4](demo/local-walkthrough.mp4) (silent local walkthrough, AI fallback shown).
**Public demo video (local walkthrough):** [Download MP4 from GitHub](https://github.com/AkshayD011/TokenTrim/blob/main/demo/local-walkthrough.mp4).   
**Live demo video:** [Watch/download live-walkthrough.mp4](https://github.com/AkshayD011/TokenTrim/blob/main/demo/live-walkthrough.mp4) (25.5-second silent walkthrough of the deployed site with synthetic workload and AI fallback).  
**GitHub repository:** [AkshayD011/TokenTrim](https://github.com/AkshayD011/TokenTrim).

## Quick start

Requires Node.js 24+ and npm. From this directory:

```bash
npm ci
npm run dev
```

On Windows, use PowerShell in the extracted folder; the commands above work unchanged. Open http://localhost:3000. Use **Try an example** for a multi-line report. Without credentials, the manual form and local SQLite-backed report/lead flow work; AI returns a clear fallback and email delivery is explicitly reported as unavailable.

For real integrations, copy `.env.example` to `.env`, then configure:

| Variable | Purpose |
|---|---|
| DATABASE_URL | PostgreSQL connection string; required in production. Local development defaults to SQLite. |
| PUBLIC_URL | Actual HTTPS root URL, without a trailing slash; Render supplies RENDER_EXTERNAL_URL automatically unless overridden. Required in production outside Render. |
| OPENAI_API_KEY | Dedicated key for the fixed intake model; server only. |
| RESEND_API_KEY | Transactional email API key; server only. |
| EMAIL_FROM | Verified Resend sending address. |
| RATE_SALT | Random secret for hashing IP rate-limit keys. |
| TRUST_PROXY | 1 only behind a trusted single reverse proxy that replaces forwarding headers. |
| PORT | Defaults to 3000, or hosting platform sets it. |

```bash
npm run check
npm run build
npm start
```

## Deploy (Render + PostgreSQL)

1. Create a public GitHub repository, copy the source into it, and commit/push your work to main. Do not commit .env, node_modules, or data.
2. In Render, create a Blueprint from the repository using render.yaml. The Blueprint provisions the web service and Postgres; review current hosting quotas, database expiry/retention and costs before accepting.
3. Render supplies the public URL automatically. In the web service's Environment settings, add OPENAI_API_KEY, RESEND_API_KEY and EMAIL_FROM when available. Configure the dedicated API key and Resend sender/key using secret variables. Set provider-level spend limits where available and keep the key dedicated to this app. Never paste credentials into the browser frontend or repo.
4. Redeploy and open /api/health. Generate a real report, open its public URL in a signed-out session, verify OG preview, email your own address, verify the mail arrived, and run Lighthouse mobile against the live URL.
5. Update the live URL and demo link if hosting changes. Confirm GitHub Actions shows green checks. Share the repo and live URL via the assignment's Google Form yourself.

## Decisions

1. **React + Vite + Express:** small client bundle and explicit backend routes, with TypeScript shared between them; trade-off: public reports are client-rendered while metadata is server-rendered.
2. **One deterministic engine:** all arithmetic uses provider rates, typed task thresholds and sequential marginal savings. Trade-off: no real workload evaluation or provider latency measurement.
3. **Alternative plans, not additive claims:** compare full replacement against split routing; batch and cache are treated conservatively as non-stacking. Trade-off: some verified stackable discounts may be underestimated.
4. **Ungated results, public snapshots:** a random UUID stores structured usage and results without names or email; optional private lead table. Trade-off: anyone holding a link can view its contents, so users must avoid sensitive workload metadata.
5. **Real LLM only for intake:** JSON parsing plus strict validation, fixed model, timeout, bounded output, persistent conservative spend reservation and manual fallback. Trade-off: inferred workload fields require review rather than automatic execution.

## What's still needed before submission

The code is an AI-assisted starting implementation. GitHub CI, Render deployment, production PostgreSQL report persistence, public report metadata and PNG generation have been verified on 2026-12-18. OpenAI intake and Resend delivery are not configured; the median of three final Lighthouse mobile runs was Performance 87, Accessibility 100, Best Practices 100, SEO 100 (all specified median targets passed; individual performance scores 87, 73, 91). [Audit evidence](https://github.com/AkshayD011/TokenTrim/actions/runs/50332633980) and full verification are tracked in [TESTS.md](TESTS.md). The free database is scheduled to expire January 17, 2027; this is a demonstration deployment, not long-term hosting. Complete three genuine customer conversations, six honest daily logs, and five separate calendar days of meaningful commits. Do not invent dates, interviews, or a video URL. See the remaining root documents for research, limitations, and the launch plan.
