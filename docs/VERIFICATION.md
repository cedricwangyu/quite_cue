# Quiet Cue Verification Record

## Current Evidence Index

This file preserves historical execution records without changing past unfinished checks into passes. Current final V0.3.0 preparation results are in [FINAL_VERIFICATION.md](FINAL_VERIFICATION.md). Statements such as "no SAST configured" below describe their recorded historical environment, not the current CI configuration.

## V0.3 Supplied Historical Reference

The final-preparation request supplied a reference of 11 public Synthetic workspaces plus one hidden fixture, 366 Synthetic feedback rows, 46 Node tests, 28 browser tests, prior Ubuntu/Windows/security CI passes, prior Semgrep zero findings and prior audit zero known vulnerabilities. This is a **team-supplied historical reference**, not an independently rerun or authenticated remote artifact in this preparation. No run IDs or human sign-offs were supplied. Current scans/tests must be read separately; new dependency advisories can invalidate old audit outcomes.

## V0.2 Final Verification - 2026-11-16

Executed locally on macOS arm64 with Node 22.23.4. All current application workspaces and feedback are Synthetic; no real collection or human evidence review is claimed.

| Check | Actual result |
| --- | --- |
| npm ci | Passed; duplicate local dependency directories removed by clean installation |
| npm run db:demo | Passed; 12 fictional workspaces (11 public) and 366 Synthetic feedback rows |
| npm run typecheck | Passed, including a clean regenerated Next route-type cache |
| npm run lint | Passed |
| npm test | 45 passed, 0 failed |
| npm run test:e2e | 28 passed, 0 failed: 14 cases each on desktop/mobile-sized Chromium |
| npm run build | Production build passed, including the noise-estimate route |
| npm audit | 0 known vulnerabilities, including development dependencies |
| npm run db:audit | 0 public real records; expected for this Synthetic-only release |
| git diff --check | Passed |
| Dedicated SAST | Not executed: no configured SAST workflow and no local Semgrep/CodeQL executable |

The final full typecheck, lint, Node tests, browser tests, build and dependency audit were rerun after the last test additions. ESLint and TypeScript are static code checks, not a claim of dedicated security scanning. The Node SQLite ExperimentalWarning is informational.

New automated evidence includes ordinal mapping and exact mean thresholds; UTC day/period boundaries; all confidence count boundaries; empty/insufficient data; approved-only filtering; history-window endpoints; expired/future data exclusion; Synthetic/real source isolation; deterministic seeded generation; foreign keys; duplicate IDs/natural keys; strict imports; invalid/future timestamps; atomic rollback; protected real-data lifecycle; in-place V0.1 schema upgrade; and unchanged ranking tests.

API tests exercise invalid IDs, unknown/duplicate/unsafe parameters, SQL injection-like input, unpublished/missing workspaces, generic database failures, read-only storage, and rejected public write methods. Browser tests compare displayed estimates and overview values with API calculations, cover insufficient samples, loading/error/retry, Synthetic labels, preserved search/task navigation, and delayed older responses after rapid period changes. Existing catalog SQL/XSS and search/filter/ranking flows remain covered. A separate read-only AI review reported no reproducible defect; this is not human approval or dedicated SAST evidence.

Desktop and mobile full-page screenshots were captured and visually inspected. They show rendered illustrative images, readable environment attributes, period controls, calculated overview values, and historical/Synthetic notices; automated viewport checks found no horizontal overflow. Browser artifacts are under ignored test-results/. Mobile tests use Chromium emulation, not real iOS Safari.

Initial focused E2E execution found a repeated-current-option Loading defect (7 passed, 1 failed). The control handlers were corrected and the same focused set passed 8/8. Final coverage later increased to 28 total browser tests with the rapid-response regression. Earlier typecheck failures came from local duplicated @types directories and generated .next files; clean dependency installation and regenerated route types resolved them without suppressing checks.

Remote CI, Windows hardware, real-device Safari, load testing, usability studies, human PR review, and persistent production deployment remain unverified. Synthetic sample confidence is not validated prediction accuracy. No real data was collected, published, or represented as a user submission.

## V0.1 Historical Verification

## Actual Execution Results

Local environment: macOS arm64, Node 22.23.4, and npm 10.9.9. Installed application versions: Next.js 16.4.5, React 19.3.1, and TypeScript 5.9.3. Exact dependencies are locked in package-lock.json.

| Command | Result |
| --- | --- |
| npm install | Installation succeeded |
| npm ci | Reproducible installation from the final lockfile succeeded; zero vulnerabilities |
| npm run db:demo | 11 public fictional records and one unpublished fixture |
| npm test | 18 passed, 0 failed |
| npm run typecheck | Passed with no TypeScript errors |
| npm run lint | Passed with no lint errors |
| npm run build | Production build succeeded |
| npx playwright install chromium | Chromium installation succeeded |
| npm run test:e2e | 18 passed: nine cases each on desktop and mobile-sized browsers |
| npm run db:audit | Zero public real records, zero real categories, and zero environment-field coverage |
| npm audit --omit=dev | 0 vulnerabilities |
| npm audit | Zero vulnerabilities after the dependency fix |
| npm run start -- --hostname 127.0.0.1 --port 3000 | Production server started successfully and was left running for local demonstration |

The production application was exercised in the integrated browser. Selecting Remote Work returned 11 results, with Atlas Shared Studio ranked first at 5/5. Its detail page displayed amenities, the Demo label, and Unknown provenance values. Returning to results preserved Remote Work. The production detail screenshot was inspected. VS Code get_errors reported no errors in src, tests, or scripts.

The desktop viewport was 1440 by 1000. Mobile dimensions came from Playwright's iPhone 13 configuration, using Chromium rather than Safari. Full-page screenshots were inspected. Tests also checked image loading, the absence of horizontal overflow, and the absence of JavaScript pageerrors in the core catalog rendering test. The temporary browser-test server used port 3100.

The SQLite ExperimentalWarning is a Node 22 notice, not a test failure. Next.js emitted LCP notices in development mode; no performance target is claimed.

## Requirements Mapping

The numbers below correspond to the 18 test requirements in the development request, not the unavailable SRS Appendix B test IDs.

| Request test | Automated evidence |
| --- | --- |
| 1 Name search | catalog.test.ts / search name |
| 2 Area search | catalog.test.ts / East Quarter |
| 3 Case-insensitive search | catalog.test.ts / WILLOW, CAFÉ |
| 4 Leading and trailing whitespace | ranking.test.ts, catalog.test.ts, browser/catalog.spec.ts |
| 5 AND filters | catalog.test.ts, browser/catalog.spec.ts |
| 6 Unknown is not True | catalog.test.ts / Copper Wi-Fi, ranking.test.ts |
| 7 Quiet Study | ranking.test.ts / 4 points |
| 8 Group Discussion | ranking.test.ts / 4 points |
| 9 Remote Work | ranking.test.ts / 5 points |
| 10 Stable ordering | ranking.test.ts / score, case-insensitive name, numeric ID |
| 11 Explanations match attributes | ranking.test.ts / verified matches, Unknown |
| 12 Empty results | catalog.test.ts, browser/catalog.spec.ts |
| 13 Missing or unpublished records | catalog.test.ts, api.test.ts, browser/catalog.spec.ts |
| 14 Invalid filters or tasks | ranking.test.ts, api.test.ts, browser/catalog.spec.ts |
| 15 Provenance validation | catalog.test.ts, import.test.ts |
| 16 90/91-day boundary | ranking.test.ts; browser rendering uses a dynamic 91-day-old fixture |
| 17 SQL Injection | catalog.test.ts, browser/catalog.spec.ts |
| 18 XSS | catalog.test.ts; a browser mock verifies that malicious names remain inert text |

Additional coverage includes 405 responses for POST, PUT, PATCH, and DELETE on both endpoints; a read-only SQLite connection rejecting DELETE; generic 503 responses on database read failures; network failures and retry; repeatable Demo seeding; import-conflict rollback with existing data preserved; duplicate-ID rejection; keyboard operation; and image loading.

## Cross-Platform Workflow Adjustments

The requested delivery mode retains the Next.js and SQLite application for installation on Windows and macOS, rather than exporting static HTML. The VS Code task uses npm by default and npm.cmd on Windows. The macOS user-directory runtime is only a platform-specific PATH fallback. The test command is now `node scripts/run-tests.mjs`, which enumerates test files and launches the current Node executable without shell wildcard expansion. The README includes PowerShell installation, execution, testing, and database environment-variable instructions.

The new launcher passed all 18 local tests. Lint, type checking, and assertions for the general and Windows task configuration also passed. The production build and all 18 browser tests passed again, and the local production service still returned HTTP 200. An Ubuntu/Windows matrix was added to CI, but it has not yet run on a Windows runner or a teammate's Windows machine.

## November 7 Assignment Increment

Added two input-regression cases in tests/ranking.test.ts: canonical positive safe-integer IDs and the 100/101-character raw search boundary before trimming. Both passed without changing the existing validator. The focused file passed 11 tests; the complete suite now passes 20 tests, compared with 18 in the earlier baseline.

Reran npm test (20 passed), npm run lint -- --max-warnings 0 (exit 0), npm run typecheck (exit 0), npm run build (success), npm run test:e2e (18 passed), npm audit (zero known vulnerabilities), and git diff --check (exit 0). These are technical gate results, not a claim of peer approval. Human second-member sign-off and exact mapping to the unavailable course checklist/SRS/ADR documents remain pending.

The English assignment report source is submissions/QuietCue_Implementation_Increment_Review.html. Generate its PDF with node scripts/generate-review-report.mjs after installing Chromium with npx playwright install chromium. The report separates historical caught defects from controls verified in the current run and cites repository evidence.

## Unverified Items

Remote GitHub CI, real-data authenticity, second-member human review, SRS test-ID mapping, formal load testing, a five-person usability study, real iOS/Safari testing, production HTTPS, and persistent-storage deployment remain unverified. CI is configured, but no push or successful remote execution is claimed. No commit or branch was created.