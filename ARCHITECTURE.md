# Architecture

```mermaid
flowchart LR
  U[Visitor browser] --> C[React form + localStorage]
  C -->|optional description| I[Express intake route]
  I --> Q[(Atomic quotas: Postgres)]
  I -->|bounded JSON| L[OpenAI API]
  L --> V[Zod validation]
  V --> C
  C -->|reviewed workload lines| A[Report API]
  A --> E[Deterministic engine + catalog]
  E --> D[(Report snapshot)]
  D --> R[Public report URL]
  R --> O[Server-generated OG PNG]
  R -->|optional contact details| P[Lead API]
  P --> Q
  P --> S[(Private leads)]
  P --> M[Resend transactional email]
```

## Data flow and persistence

A visitor starts manually or sends a short description for extraction. The server validates size, checks the persistent per-IP quota and a global reservation, calls a fixed model, parses its JSON response and verifies every line against Zod. The UI shows inferred fields and allows edits; no report is created until Calculate savings. Manual mode works without any LLM. The form stores structured draft lines locally, not raw descriptions. The server validates again, runs the same pure engine, creates a UUID and stores a dated result snapshot. The report includes structured model/task/volume/quality fields, comparisons and assumptions only; email, roles and company names go to a separate table. OG and Twitter metadata are rendered server-side, and a PNG image of savings is generated from the stored snapshot.

React, TypeScript and Vite provide a responsive, component-based UI without a heavy charting library. Express serves JSON APIs, static assets and HTML metadata; Postgres provides durable storage and concurrent atomic writes. SQLite is local-only, so reviewers can start without credentials. The server token catalog is shared with the frontend, but reports always compute server-side. Amounts are floating-point USD; rounding is presentation-only (a billing system would use integer microdollars).

## Cost and latency bounds

The intake endpoint accepts at most 4,000 characters / 6KB UTF-8, a fixed short system prompt, a fixed GPT-5.2 model ($1.75 input / $14 output per million), max_completion_tokens=2048 including hidden reasoning, and no tools. The most pessimistic byte-per-token estimate for the input + prompt overhead is comfortably below a $0.15 reservation, including output. Before a call, atomically reserve 15 cents from a 500-cent global UTC-day budget (maximum 33 calls, $4.95 reserved). Never refund on timeouts because billing may have occurred. No retry or user-selected model. This bounds spend from the endpoint assuming the published fixed-model rates, token limits and dedicated key; verify provider pricing on deployment and configure upstream spending protections. If the daily cap is hit, 429 with manual fallback.

Per-IP limits persist in the same database: hourly 8 intake, 40 reports, 5 leads, using hashed IP. The trusted proxy setting must match the deployment topology; don't trust arbitrary forwarded IP headers. Body max 24KB, contact field bounds and honeypot. No user-provided raw HTML, secrets or request dumps in logs. Email requests time out after 10 seconds, intake after 12 seconds. Transactional failure leaves lead saved and displays truthful delivery status.

## Scaling to 10,000 reports/day

Scale stateless web replicas behind a trusted load balancer; keep quota upsert shared. Add Postgres indexes and TTL jobs for report expiry, old quota counters and deletion requests. Cache OG PNG in object storage/CDN keyed by report ID; keep immutable snapshot semantics. Queue email sends with idempotency, retry policies and an explicit delivery state. Put rate-limit, daily reservation, cost alerting and abuse event counters on a metrics dashboard. At 10k reports/day, manual calculation is cheap; the intake budget intentionally rejects heavy traffic rather than silently raising spend. Introduce BYOK only after testing data security, or increase budget with explicit operator approval and measured acquisition value. Add provider contract/region settings and job-based usage-specific evaluations before claiming quality equivalence. Improve recommendation evidence with real task benchmark data and calibration. Measure Lighthouse and real-user web vitals after deploying.
