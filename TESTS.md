# Tests

Run `npm test` for the 16 automated Node tests. `npm run check` also runs ESLint, TypeScript and the production build. CI runs those checks on main pushes and pull requests.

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
- No production keys or deployed URL available; real third-party integrations and remote Lighthouse/CI are not verified.
