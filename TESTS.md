# Tests

Run `npm test` for the 17 automated Node tests. `npm run check` also runs ESLint, TypeScript and the production build. CI runs those checks on main pushes and pull requests.

| File | Test |
|---|---|
| tests/engine.test.ts | Baseline calculates list-price input and output totals. |
| tests/engine.test.ts | Model switch and routing cannot both receive credit. |
| tests/engine.test.ts | Every marginal lever exactly telescopes to total savings. |
| tests/engine.test.ts | Frontier alternatives preserve the task quality floor. |
| tests/engine.test.ts | Short prefixes cannot claim cache savings. |
| tests/engine.test.ts | Batch applies on the eligible share at stated rate. |
| tests/engine.test.ts | Already-cheap stack yields zero fabricated savings. |
| tests/engine.test.ts | Multi-line totals, annualization and separate 20% discount. |
| tests/engine.test.ts | Alternatives meet context constraints. |
| tests/schema.test.ts | Valid AI output retains inference markers. |
| tests/schema.test.ts | Invented models and negative token counts rejected. |
| tests/schema.test.ts | Invalid types, extra fields and oversized workload rejected. |
| tests/schema.test.ts | Invalid email and bot honeypot rejected. |
| tests/engine.test.ts | Routing beats replacement in an eligible mixed-complexity scenario. |
| tests/engine.test.ts | Cache and batch do not stack on the same traffic. |
| tests/schema.test.ts | Lightweight draft validator agrees with full schema on representative persisted drafts. |
| tests/quota.test.ts | Atomic daily cap rejects attempt 34 and all later attempts. |

## Browser smoke

Run the built app on port 3000 without paid-service keys, then `node tests/browser-smoke.mjs`. Set CHROMIUM_PATH (system Chromium), or use bundled Chromium if installed. It exercises manual/AI fallback, persistence, calculation, public reload, OG image, lead capture and public privacy, plus mobile overflow. Screenshots are synthetic and local.

## Production acceptance

Set environment secrets in the hosting UI, test a real intake with an inferred field, malformed/oversized input, concurrent quota requests, valid email sending and report URL from a separate device. Run Lighthouse mobile (target performance 85+, accessibility 90+, best practices 90+) on the **actual deployed** link. No fabricated remote audit scores.

## Local verification record (2026-12-18)
- ESLint: passed.
- TypeScript type-check: passed.
- Node automated suite: 16 passed, 0 failed.
- Vite production build: passed.
- Browser smoke with Chromium: passed, including 390px mobile viewport and no reported JS errors.
- At original local verification, no production keys or deployed URL were available.

## Live verification (2026-12-18)
- [Production URL](https://tokentrim-o6it.onrender.com); health endpoint returned HTTP 200 with AI/email disabled.
- Free Render PostgreSQL: synthetic report inserted, fetched again, and public OG metadata plus 1200 × 630 PNG verified. Empty workload HTTP 400; unconfigured AI HTTP 503 with fallback message.
- [GitHub CI](https://github.com/AkshayD011/TokenTrim/actions/runs/50286359119) passed for deployment.
- [First real Lighthouse mobile audit](https://github.com/AkshayD011/TokenTrim/actions/runs/50330879404): performance 83, accessibility 96, best practices 100, SEO 100. Performance fell short of target 85; the JSON artifact is attached to that run.
- Performance improvements: deferred Zod to form submission/AI response, baseline-only preview, immutable cache for versioned assets, higher footer text contrast. Initial browser JS fell from ~342 KB to ~255 KB (uncompressed); local typecheck, 17 tests, production build and browser regression passed. The updated service deployed successfully; a real 390px mobile calculation, report reload, previous report persistence, and immutable asset cache header were verified. [Updated code CI](https://github.com/AkshayD011/TokenTrim/actions/runs/50331940547) passed.
- OpenAI and Resend real calls remain unverified until legitimate credentials are configured.

### Final deployed Lighthouse measurements

Lighthouse 13.9.0, default mobile configuration, live HTTPS root. All audits were run in GitHub Actions; scores are rounded from the JSON report. The first post-optimization run was 68/100 performance, 100/100 accessibility, best practices and SEO ([audit](https://github.com/AkshayD011/TokenTrim/actions/runs/50332284744)); its runner benchmark index was 324 versus 3004.5 for the initial 83/100 run. To account for variability, three additional independent samples were collected without excluding low results.

| Sample | Performance | Accessibility | Best practices | SEO | TBT | Runner benchmark |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 87 | 100 | 100 | 100 | 500 ms | 3101.5 |
| 2 | 73 | 100 | 100 | 100 | 1650 ms | 2073.5 |
| 3 | 91 | 100 | 100 | 100 | 380 ms | 2955.5 |
| **Median** | **87** | **100** | **100** | **100** | **500 ms** | — |

[All three audit jobs and JSON artifacts](https://github.com/AkshayD011/TokenTrim/actions/runs/50332633980). The median meets the specified thresholds (85 performance, 90 accessibility, 90 best practices). Individual performance varies by runner; one final sample and the previous two single runs fell below 85. These are warm-service lab metrics, not guaranteed cold-start or field metrics.
