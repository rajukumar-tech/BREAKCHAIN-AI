# Verification record

## Final results

| Check | Result |
| --- | --- |
| Synthetic evaluation | 25 passed, including 23 synthetic communications and two focused checks |
| Unit tests | 22 passed |
| Integration tests | 18 passed, including mocked primary success, eligible backup, timeout and deterministic fallback |
| Playwright | 30 passed, zero failures and zero skips |
| Responsive sweep | Six routes at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920px. No horizontal overflow. |
| Accessibility | Automated axe checks on six routes in both themes returned zero violations under the configured WCAG A/AA tags. Keyboard result focus was tested. A focused reduced-motion browser session confirmed Escape closes the mobile menu and returns focus. This is a partial accessibility review. |
| TypeScript and ESLint | Passed |
| Next.js production build | Passed. Local production smoke reached all six user routes and returned a critical rule-based analysis on the synthetic incident. |
| Credential handling | `.env.local` is Git-ignored. Exact configured key was absent from the 31 scanned public production assets. |
| Gemini primary and backup live | Blocked. The configured runtime attempted both synthetic smoke requests and received no HTTP response. A credential-free transport probe returned `EACCES`. |
| Dependency audit | Blocked. The npm audit endpoint could not be reached from the managed runtime. |
| Vercel | Deployment instructions are in the README. Public deployment was not requested. |

## Original failures

| Test | Baseline and correction |
| --- | --- |
| B · Grounded advice | Passed on first reproduction. Added checks for selecting a finding, highlighting its exact text, inspecting the consequence and navigating to intervention. |
| E · Upload validation | The alert locator matched both form feedback and the Next.js route announcer. Scoped the test to the form. Client and server now use the same image signature validator. |
| F · Empty form | Same ambiguous alert locator. Scoped the feedback check and verified both empty and whitespace submissions produce zero analysis requests. |
| H · Retry | Same ambiguous alert locator. Kept the exact error assertion and retry flow, and validated responses before rendering. |
| N · Mobile Safety Check | Navigation succeeded, but no assessment result appeared. The failure snapshot showed unanswered radio groups. The new wizard commits one native form selection at a time, preserves answers when going back, and the browser test verifies each step before continuing. |
| 320px layout | Browser inspection isolated the overflow to the header action group. The narrowest viewport now uses a two-row header and retains direct emergency access. |

Desktop and mobile screenshots are under `test-results/final`. Supplemental light-theme, loading, result, and open-menu captures are under `test-results/review`. These directories are generated test artifacts and ignored by Git.

Image validation checks basic signatures and container structure. It is not deep image decoding. Rate limiting remains per server instance. Live Gemini structured output, live image inference and Vercel deployment remain unverified.
