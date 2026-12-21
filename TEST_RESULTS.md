# Fresh verification — 21 December 2026

Executed against `cd9d70b` in a clean checkout after `npm ci`.

| Command | Result |
|---|---|
| `npm run test` | 49 passed |
| `npm run test:evaluation` | 30 passed |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed |
| `npm run build` | Passed |
| `npm run test:e2e` | Blocked: Playwright browser download and local web server environment error |

[Production demo](https://breakchain-ai.vercel.app) was manually checked with a synthetic digital-arrest scenario: critical risk, evidence highlights and deterministic rule-based analysis appeared. Gemini-provider execution was not verified. The production deployment predates this test run.
