# BREAKCHAIN AI

[Live demo](https://breakchain-ai.vercel.app) · [Fresh test results](TEST_RESULTS.md)

**Evidence-first scam intervention for digital arrest and authority impersonation.**

Next.js · TypeScript · Gemini · Playwright

[Architecture](#architecture) · [Run locally](#run-locally) · [Evaluation report](EVALUATION_REPORT.md) · [Verification record](VERIFICATION.md) · [Demo walkthrough](DEMO.md)

## Engineering at a glance

| Capability | Evidence |
|---|---|
| Explainable fraud triage | Evidence-linked findings, deterministic risk floor and source resolution |
| Resilience | Primary/backup Gemini models and text-only rules fallback |
| Test coverage | Recorded: 25 evaluation checks, 22 unit tests, 18 integration tests, 30 Playwright tests passed |
| Privacy | Input validation, common identifier redaction, no evidence database |

The counts are from the repository's [verification record](VERIFICATION.md), not a fresh test run. Live Gemini transport, dependency audit and deployment were not verified in that recorded run.

### Design direction

![BREAKCHAIN dashboard design reference](design-references/home.png)

*Design reference, not a verified screenshot of the deployed app. See the [demo walkthrough](DEMO.md) to inspect the implemented experience.*

```mermaid
flowchart LR
  A[Message or screenshot] --> B[Validate and redact]
  B --> C[Retrieve advisory sources]
  C --> D[AI analysis or rules fallback]
  D --> E[Validate findings and risk floor]
  E --> F[Evidence and safe next steps]
```


BREAKCHAIN helps people in India recognize digital arrest scams, impersonation and financial coercion. Its Claim-to-Reality Engine shows what was demanded, the evidence behind each finding, and what relevant official guidance says. It offers independent verification, pre-payment triage, emergency help and a user-controlled message for a trusted person.

The app focuses on digital arrest and coercive authority impersonation. It is designed for people under pressure to act quickly, including older adults, and for relatives helping them verify a suspicious request. A generic risk label gives someone little help while a caller is threatening arrest or demanding secrecy. BREAKCHAIN connects the warning to a specific phrase or labeled image observation and provides an immediate action the user can take.

1. Open **Analyze** and submit a message, call transcript, or screenshot after removing private details.
2. Read the risk assessment and select a finding to see the evidence and the tactic it suggests.
3. Follow the intervention steps, verify independently with an official contact, ask a trusted person for help through Family Rescue, or use Emergency Help to find reporting channels.

The fictional Live Demo walks through the pressure sequence. Safety Check offers a separate seven-question flow before a user pays or shares information.

## Run locally

Use Node.js 24 and PowerShell. Configure Gemini by copying `.env.example` to `.env.local` and entering the key privately in that file. The app works in text-only rules mode without a key.

```powershell
npm.cmd ci
npx.cmd playwright install chromium
npm.cmd run dev
```

Open `http://localhost:3000`. The analysis form includes fictional digital-arrest and routine-message examples.

## Architecture

Next.js App Router serves the React interface and two API routes. `GET /api/health` reports configuration presence. `POST /api/analyze` accepts up to 6,000 characters, one PNG, JPEG or WebP up to 3 MiB, or both. It validates the body and image structure, redacts common text identifiers, and retrieves relevant entries from the local advisory index. Gemini receives the evidence and server-supplied guidance. Server code validates the response, resolves citations internally and applies a deterministic risk floor. Eligible failures can trigger one attempt with the backup model. The app reports rule-based text analysis if Gemini is unavailable and discloses when it cannot analyze an image. The fallback recognizes selected Hindi and Hinglish phrases.

The six manipulation scores describe evidence strength on an ordinal 0–4 scale. Risk categories describe observed warning signs. The safety questionnaire, emergency instructions and educational simulation run without Gemini or an account.

In Scam X-Ray, select a finding and inspect the fraud chain from evidence to intervention. The transcript marks exact matches to submitted text. Potential consequences appear when the selected finding supports a payment, credential, or remote-access request. Image observations are identified separately from text quotes. Family Rescue lets the user edit and explicitly copy or share a message.

## Test and build

```powershell
npm.cmd run test:evaluation
npm.cmd test
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test:e2e
npm.cmd run build
npm.cmd run smoke:gemini
npm.cmd audit
node --env-file-if-exists=.env.local scripts/scan-secrets.mjs
node scripts/browser-production-smoke.mjs
node --env-file-if-exists=.env.local scripts/browser-production-smoke.mjs --live
```

The browser suite starts an isolated development server on port 3100 in rules mode. It can also attach to a rules-mode server already on that port when `BREAKCHAIN_E2E_EXISTING=1`. The production smoke starts a local production server on port 3180 and visits all six public pages. The explicit `--live` flag sends one fictional browser submission through the production backend to Gemini. The separate Gemini smoke tests each configured model directly. [Evaluation report](EVALUATION_REPORT.md)

## Deploy to Vercel

Import the Git project into Vercel, choose Next.js with Node.js 24 and set the following server-side environment variables in Project Settings. Set the key in the appropriate Preview and Production environments through Vercel’s secret configuration.

- `GEMINI_API_KEY`
- `GEMINI_PRIMARY_MODEL` defaults to `gemini-3.5-flash-lite`
- `GEMINI_BACKUP_MODEL` defaults to `gemini-3.1-flash-lite`

Set `GEMINI_API_KEY` as a sensitive Production variable in **Settings → Environment Variables**. Use the Git integration to deploy `main`. For a linked CLI project, use `vercel` for a preview or `vercel --prod` for production. Keep the Next.js preset so that `/api/analyze` and `/api/health` run server-side. The API caps bodies at 4.3 MB and uses a 30-second route limit. Local environment files are excluded by Git and by the CLI upload configuration.

After deploying, open the production domain and `/api/health`, submit the fictional example, and check the analysis-source label. Verify the emergency links and mobile menu.

## Sources

Official guidance entries and links are in [knowledge.ts](src/lib/knowledge.ts). They cover CBI and Ministry of Home Affairs advisories on digital arrest, RBI guidance on OTPs, remote access and KYC, and TRAI’s clarification on telecom impersonation. Emergency Help links to the national reporting portal and provides 1930 for cyber fraud and 112 for immediate physical danger in India.

## Privacy and limits

Evidence exists in page and request memory. The app does not save it to a database or browser storage and does not log raw evidence. Gemini receives submitted evidence when configured, including the uploaded image. Provider handling depends on its terms and service configuration. Redaction covers common labeled text patterns. Remove personal information from all submissions.

The image checks validate the declared format against container signatures and basic structure. The rules engine reads text only. Model observations can be wrong, and keyword relevance and curated references have limited coverage. The response cannot establish identity, authenticate documents, detect deepfakes, block payments or report an incident on behalf of the user. The in-memory rate limiter is per instance and does not enforce a deployment-wide quota. An internet-facing deployment should use a platform-level rate limit for provider cost control.

The project contains an original broken-link mark and interface. Lucide icons are ISC-licensed. The local card follows shadcn’s composable pattern. The interface uses system fonts and original components.

[Two-minute demo and jury Q&A](DEMO.md)
