# BREAKCHAIN AI evaluation

Challenge: **Fraud Shield — Fighting AI-Powered Scams**. Focus: digital arrest and coercive authority impersonation before payment or disclosure. This review uses the six disclosed parameters.

## 1. Code Quality

- Next.js route handlers delegate validation to [http.ts](src/lib/http.ts). Provider routing and grounds for findings are in [provider.ts](src/lib/provider.ts), [schema.ts](src/lib/schema.ts), and [rules.ts](src/lib/rules.ts). The approved UI remains in [src/components](src/components).
- The provider previously accessed the JSON response envelope before checking its shape. It now parses a typed envelope before validating the analysis. The server and browser share [redact.ts](src/lib/redact.ts), fixing the inability to select a finding if a sensitive value changed during server-side redaction.
- Verify with `npm.cmd test`, `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build`. See the results table below.
- Remaining limitation. Provider-backed analysis depends on the availability and quality of the provider and the curated advisory sources.

## 2. Security

- [http.ts](src/lib/http.ts) enforces JSON, strict UTF-8, origin checks, streamed size limits, schema validation, a per-instance request cap, and safe error responses. Rate-limit responses now include `Retry-After`. [next.config.ts](next.config.ts) adds a CSP for framing, base URLs, objects, and form targets alongside the existing headers.
- The production browser suite found that Next.js can expose the bind address as the request URL when listening on `0.0.0.0`. The origin check now uses the actual request Host and protocol by default. It rejects cross-site requests and does not authorize a request from its forwarded host. An exact configured public origin is available for deployments with TLS termination.
- [image.ts](src/lib/image.ts) strengthens format and dimension checks. Previously, a file with only JPEG signature bytes could pass the initial check. PNG chunk boundaries, JPEG frame and scan structure, and WebP chunk boundaries and dimensions are now checked where available. Full decoding and malware scanning remain outside these checks.
- Gemini uses a fixed server-side destination with redirects disabled. Findings must match text evidence or be labeled as image observations. Recommended actions and advisory URLs are server-owned. Text reaches React as text. Provider tests cover ungrounded findings, prompt-like instructions, unsupported links, credentials, response schema, and failures.
- `git check-ignore .env.local` passed. [scan-secrets.mjs](scripts/scan-secrets.mjs) checks working-tree files, reachable historical blobs, and public build assets without printing secret values. This checkout has zero commits and zero remotes, so there were no historical blobs or remote history to inspect. The scanner detects the configured key and common token formats.
- [Dockerfile](Dockerfile) uses a non-root runtime. [.dockerignore](.dockerignore) limits the build context to source and build inputs. Attach credentials from Secret Manager at runtime.
- Remaining limitations. The rate cap is per instance, and non-Vercel traffic shares a bucket on that instance. Redaction is heuristic and uploaded images are sent as selected. The CSP covers embedding and document behavior. Script execution relies on React escaping and the application’s lack of unsafe HTML sinks.

## 3. Efficiency

- [analyze.tsx](src/components/analyze.tsx) prevents duplicate submits while the request is pending and defers loading the result-validation schema until submission. [provider.ts](src/lib/provider.ts) serializes the request once and allows at most one request per eligible model under the attempt timeouts and overall deadline. Rules, emergency guidance and Safety Check can run without a provider call.
- UI illustrations use CSS and SVG. Reference PNGs are excluded from the Docker build. This review added no runtime dependency or caching of submitted evidence.
- Measure using `node scripts/browser-production-smoke.mjs` and its `--live` mode. Measurements come from local production runs with synthetic inputs and a small sample. No load test or field-performance score was obtained.
- The homepage HTML referenced 589,769 bytes of JavaScript and Scam X-Ray referenced 619,771 bytes. Gzipping the referenced files individually totaled 183,895 and 194,641 bytes respectively. Both referenced 35,518 CSS bytes (9,264 bytes gzip). These counts cover assets referenced in initial HTML and exclude interaction chunks and navigation prefetch.
- A cold-cache, unthrottled Chrome DevTools trace of Scam X-Ray on local production measured 251 ms LCP, 22 ms TTFB, and 0.00 CLS. This is one lab navigation sample.

## 4. Testing

| Feature or failure path | Verification |
|---|---|
| Homepage, Analyze, Safety Check, Demo, Emergency, Resources | [Browser journeys](tests/e2e/journeys.spec.ts) and [production smoke](scripts/browser-production-smoke.mjs) |
| Digital arrest, police and CBI authority, intimidation, urgency, isolation, secrecy, demands, credential and remote-access requests | [Synthetic evaluation](tests/evaluation.mjs), [unit tests](tests/unit.mjs), e2e B |
| Routine and ambiguous communication, Hindi and Hinglish | Synthetic evaluation, e2e C, unit uncertainty checks |
| Evidence grounding, advisory links, highlighting after redaction | Integration tests, e2e B and redaction regression, live production smoke |
| Screenshots, upload removal, unsupported and malformed files, oversized image/body, UTF-8, empty inputs | Integration tests, e2e D–F and browser-generated formats |
| Duplicate submit, loading, failure with retained input, successful retry | E2e G–H and browser disconnection regression |
| Provider network failure, timeout, HTTP 429/503/404, malformed JSON/envelopes/schema, primary and backup failure, fallback | [Integration tests](tests/integration.mjs) using deterministic transports |
| Prompt-like input, unsafe HTML as text, fixed provider destination, request quota | Unit and integration tests, e2e P |
| Safety Check progression, resets, unsafe, unsure and negative paths | Unit and evaluation checks plus e2e I, N and the unsure/back-navigation regression |
| Family message preview, edit and copy, fictional call and handoff, emergency reporting | E2e J–L |
| Themes, keyboard, mobile menu, responsive bounds, semantics and headers | E2e M–O, width sweep, axe across six routes in both themes, Resources and header regression |
| Production server, live browser-to-Gemini and both configured models | Production smoke in rules and live mode, `npm.cmd run smoke:gemini` |

Live and deterministic results are listed separately below. The HTML and prompt-injection checks use synthetic evidence.

## 5. Accessibility

- [layout.tsx](src/components/layout.tsx), [analyze.tsx](src/components/analyze.tsx), and [safety.tsx](src/components/safety.tsx) provide semantic controls, visible focus, named form fields, status or alert announcements, direct Emergency Help, and focus management after menu navigation, results, and question progression. Risk labels include text. Existing responsive styles support reduced motion.
- The previous axe suite omitted Resources and tested only the route’s default theme. It now scans all six routes in both themes using WCAG A/AA tags through 2.2. The Playwright suite also exercises widths from 320px to 1920px.
- Chrome DevTools Lighthouse mobile navigation audit on the Scam X-Ray fictional-input screen passed 50 checks with 0 failures. Accessibility, best practices, SEO, and agentic browsing each scored 100 in that run. This DevTools audit excludes the Lighthouse performance category.
- Remaining limitation. This is automated and keyboard coverage. It does not establish full WCAG 2.2 AA conformity or certify screen-reader usability.

## 6. Problem Statement Alignment

- [README.md](README.md) documents the audience, digital arrest focus, user journey, Gemini behavior, fallback, reproduction, and deployment limits.
- The core workflow connects suspicious communication to evidence, risk, an immediate safety step, trusted verification, and official reporting. [knowledge.ts](src/lib/knowledge.ts) stores the official advisory references. Emergency Help and Family Rescue remain available with the provider unavailable.
- Rule-based Hindi and Hinglish coverage now includes selected authority, threats, isolation, secrecy, payment, urgency, and credential phrases. The evaluation tests exercise coercive and benign examples. This is a limited phrase set. The UI remains English, and language coverage has not been independently validated.
- The simulation is fictional. The app presents decision support and does not authenticate a caller or report an incident on the user’s behalf.

## Submission and verification

The repository includes Cloud Run container inputs and local reproduction steps in the [README](README.md). Publishing requires a GitHub repository and a verified service URL. No remote was configured, and no cloud resources were created. Docker and the Google Cloud CLI were unavailable in this environment. The Linux container and Cloud Run ingress remain unverified.

To check the image from PowerShell with Docker Desktop in Linux container mode:

```powershell
docker build --platform linux/amd64 -t breakchain-ai:local .
docker run --rm -p 127.0.0.1:8080:8080 breakchain-ai:local
```

In a second PowerShell window run `Invoke-RestMethod http://127.0.0.1:8080/api/health`.

### Results

| Verification | Mode | Result |
|---|---|---|
| `npm.cmd run test:evaluation` | Deterministic rules | 30 passed |
| `npm.cmd test` | Unit and deterministic/mocked integration | 23 unit and 26 integration passed |
| `npm.cmd run typecheck` and `npm.cmd run lint` | Static | Passed |
| `npm.cmd run build` | Local production | Passed with Next.js 16.5.0, preserving all six pages and both API routes |
| `$env:BREAKCHAIN_E2E_EXISTING='1'; npm.cmd run test:e2e` | Playwright against the locally bound production server in rules mode | 36 passed, 0 failed, 0 skipped. Includes 12 axe scans across all routes and both themes. |
| `node scripts/browser-production-smoke.mjs` | Production rules | Six routes and five browser submissions passed. Submit-to-response-body samples were 255, 127, 109, 122, and 114 ms. Five direct API samples were 18, 10, 11, 17, and 15 ms. |
| `npm.cmd run smoke:gemini` | Live direct model connectivity | `gemini-3.5-flash-lite` and `gemini-3.1-flash-lite` each returned HTTP 200 and a validated result |
| `node --env-file-if-exists=.env.local scripts/browser-production-smoke.mjs --live` | Live browser, production API and Gemini | An earlier run rendered a primary-model result in 5,214 ms. The final build rendered a backup-model result in 12,362 ms with the correct label and interactive evidence. The live test does not diagnose why the primary was bypassed on that request. |
| `npm.cmd audit` | Registry audit | 0 vulnerabilities reported |
| `node --env-file-if-exists=.env.local scripts/scan-secrets.mjs` | Workspace and artifacts | 58 working-tree paths and 31 public assets scanned. No configured key or matching token found. Zero history blobs were available. |

**Failed during verification and corrected.** The first full production browser run rejected legitimate same-origin form requests because the Next.js bind address differed from the Host. The final production smoke and origin regression tests passed after the fix.

**Skipped.** No tests were skipped in the final evaluation, unit/integration or Playwright runs.

**Blocked.** There was no Docker runtime or Cloud Run service available to validate the image and deployed ingress. A public GitHub and Cloud Run submission URL have not been created.

**Unverified.** Live Gemini image inference, deployment-wide rate limiting, independent screen-reader testing, and field performance. Screenshot analysis with deterministic provider output and honest image-only fallback both have regression coverage.
