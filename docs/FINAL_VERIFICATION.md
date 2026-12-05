# V0.3.0 Final Verification Evidence

## Release Status

**Ready with Known Limitations** for a local course demonstration. No known failing executable release gate remains after the final code changes. Human sign-off, new remote platform execution and legal/IP clearance are pending. This is not production certification or real-user acceptance. All default records and feedback are Synthetic; no real collection or investigation was performed.

## Environment and Time

- Started December 4, 2026 PST and continued on December 5 PST. UTC executions are December 5; raw evidence uses UTC. Drafting dates do not imply all commands ran on the same local day.
- macOS 26.5.1 build 25F80, Darwin 25.5.0, arm64, Apple M5; Node 22.23.4, npm 10.9.9.
- Project 0.3.0; Next.js/eslint-config-next 16.4.5, React/react-dom 19.3.1, TypeScript 5.9.3, Playwright 1.65.0, ESLint 9.39.5, lucide-react 0.468.0. Node types 22.20.5, React types 19.3.0.
- Final dependency corrections: cross-spawn 7.1.2; scoped minimatch 11.0.10. Exact dependency data: [inventory](evidence/DEPENDENCY_INVENTORY.json) and committed lockfile.
- Browser tests: Chromium desktop 1440x1000 and iPhone 13-sized Chromium emulation, two workers. Not real-device Safari.
- Semgrep OSS 1.186.0 installed using existing Python 3.11.14. Initial system Python 3.9.6 installation failed due to unavailable compatible distribution; it was not counted as a scan pass. Python is not an application prerequisite.

## Current State Assessment

The starting package was already 0.3.0, with working catalog/search/AND filters, three deterministic tasks, public details, historical estimates, strict imports and CI security configuration. Current documentation still used V0.2 and obsolete no-SAST claims. No formal original ADR was found. Initial clean installation uncovered new development dependency advisories, and source inspection found raw API exception logging and a misleading collected-observations footnote for Synthetic data. These were corrected without changing weights or statistical rules. The tracked root `.DS_Store` was removed; course-report files were not edited.

## Commands and Actual Outcomes

The full sequence below was executed again after the final source/test changes. Earlier partial runs are not substituted for these outcomes.

| Command/check | Actual final result |
| --- | --- |
| npm ci | Passed: 352 installed packages; final audit zero known vulnerabilities. Earlier clean install found 1 high/1 critical and was corrected |
| npm run db:demo | Passed: 11 public Synthetic workspaces, hidden fixture ID 12, 366 Synthetic feedback rows; default current time |
| npm run db:audit | Passed: zero public real records/categories/coverage, expected for Synthetic demo; not authenticity evidence |
| npm run lint -- --max-warnings 0 | Passed, exit 0 |
| npm test | **53 passed, 0 failed, 0 skipped/cancelled/todo**; unit, SQLite, import, direct API and CLI regressions |
| npm run build | Passed: optimized Next production build, all catalog/detail/noise routes compiled |
| npm run typecheck | Passed after final build regenerated route types |
| npx playwright install chromium | Passed in this preparation; browser installation should occur before offline demonstration |
| npm run test:e2e | **28 passed, 0 failed** (14 cases per desktop/mobile-sized Chromium), final full run approximately 16.1 seconds |
| npm audit --json | Passed: zero vulnerabilities across all dependencies; [raw JSON](evidence/NPM_AUDIT.json) |
| npm audit --omit=dev | Passed: zero known production dependency vulnerabilities |
| npm run licenses:inventory | Passed: 402 lock entries, 352 installed packages, 345 notice files, zero unknown metadata. Not legal clearance |
| Semgrep command below | Passed: zero findings, 254 rules actually run on 38 targets; final JSON errors empty |
| npm run start -- --hostname 127.0.0.1 --port 3000 | Started successfully using existing VS Code production task; localhost only |
| npm run perf:baseline | Passed: 90 formal + 15 warmup + 1 catalog-inspection requests; all successful; [raw baseline](evidence/PERFORMANCE_BASELINE.json) |
| Focused API/diagnostics set | Initial post-fix 3/3 passed; superseded by full 53-test gate |
| Focused catalog/ranking set | 20/20 passed after Unicode/empty-data tests; superseded by full gate |
| Focused Synthetic details/404 browser set | 2/2 passed after explicit disclaimer assertion; superseded by full browser gate |
| git diff --check / documentation consistency | Checked during preparation; final structural/link result recorded in closeout below |

Semgrep executed with the same version/packs configured in CI, adding `--no-git-ignore` so new source/scripts were included:

```sh
semgrep scan --metrics off --error --no-git-ignore \
  --config p/default --config p/typescript --config p/react --config p/nextjs \
  --config p/secrets --config p/github-actions --config p/owasp-top-ten \
  --json-output docs/evidence/SEMGREP.json \
  src scripts tests next.config.ts .github/workflows
```

Default Semgrep patterns skipped 12 test paths. No authenticated Pro rules, supply-chain code rules, full dependency-source scan or similarity scan ran. [Raw JSON](evidence/SEMGREP.json) lists actual targets, including diagnostics and new inventory/performance scripts. Initial PartialParsing warnings from two JSX ampersands were eliminated by standard entities; final scan reported approximately 100% parsed lines and no errors. Zero findings is not absence of risk.

## Spec-Conformance Trap Coverage

| Requirement edge | Evidence and limits |
| --- | --- |
| Unicode search | Accented lowercase, non-Latin area/name, composed vs decomposed non-normalization, 100/101 UTF-16-unit surrogate boundary, raw length before trim |
| Injection-like queries | Literal escaped SQL/XSS/LIKE patterns, unknown/duplicate keys and invalid safe IDs; browser inert text |
| Unknown and empty data | Unknown contributes no points/True filters; empty SQLite catalog and missing detail; empty estimates and zero explanations |
| Task scoring/ties | Three task weights/maxima, contributing explanations, descending scores/lowercase name/numeric ID; no mutation |
| Historical boundaries | Inclusive 90 elapsed-day endpoints; UTC day/period boundaries; exact 1.5/2.5 means; all confidence cutoffs; no neighboring fallback |
| Approval/timestamps/sources | Pending/rejected exclusion, invalid/stale/future timestamps, strict import calendars/order, matching Synthetic markers, approved real reference requirement |
| Visibility/storage errors | Hidden/missing records, generic 400/404/503, read-only connection, HTTP write-method rejection, safe error logs |
| Async browser behavior | Repeated option guard, rapid changes with delayed older responses, loading/error/retry, overview matching API |
| Imports/lifecycle | Duplicate IDs/natural keys, full rollback after invalid later row/FK/conflict, future real-data preservation and protected dependencies |
| Demo initialization | Complete fixed-seed/reference/order database-row repeatability, fresh current-time buckets, 66 public day/period checks and Cloudberry two-sample state |

Real-marker negative-test fixtures are schema/testing records, not real investigated venues or actual user feedback. Existing tests were retained; none were skipped or weakened to obtain passes.

## Performance Baseline

Local production HTTP, concurrency one, 11 public/12 total Synthetic workspaces and 366 feedback rows. Each search/detail/noise path used five warmups plus 30 measured requests; timings include response JSON consumption. See [raw baseline](evidence/PERFORMANCE_BASELINE.json) for exact timestamp, CPU, min/p50/p95/max and errors. This small warm loopback sample is not a cold-start, network, concurrency, capacity or SLA claim. No public service was contacted by the benchmark.

## Diagnostics, Warnings and Unverified Areas

- Expected controlled 503 tests emit safe `catalog_read_failed` events. SQLite ExperimentalWarning is informational.
- npm reports ESLint 9 unsupported; Next development browser tests emit LCP eager-loading notices. Neither was suppressed or represented as a test failure. Coordinated tooling/image optimization remains future work.
- New Linux/Windows runs, minimum Node 22.18 execution, real-device Safari, production HTTPS/HSTS, external deployment/persistence, formal load/abuse testing, real-data accuracy and usability studies are Not Verified in this preparation.
- Team-supplied historical Ubuntu/Windows/security passes and 46/28 counts remain labeled historical; no new CI run was triggered or authenticated. No commit or branch was created.
- Images retain source URLs, but official Unsplash license retrieval returned 401; asset-specific rights, fonts, native LGPL distribution obligations and complete bundle attribution require human review.
- Human ADR approval, component accountability, code-review sign-off, AI contribution attribution and IP clearance are Pending Team Confirmation for all three members.

## Remaining Blockers and Closeout

No known failing automated gate blocks a loopback classroom demo. Missing human confirmation or any course-specific approval gate must be resolved by the team; automated evidence cannot satisfy it. This release is **Ready with Known Limitations**, not legally cleared public distribution or production-ready software. Use [DEMO_RUNBOOK.md](DEMO_RUNBOOK.md), [RUNBOOK.md](RUNBOOK.md), [SECURITY_REVIEW.md](SECURITY_REVIEW.md) and [TECHNICAL_DEBT.md](TECHNICAL_DEBT.md).

### Final Closeout Observations

- Checks during closeout: 23 Markdown files, 293 local references, zero broken references and every document starts with its title; 103 npm script references, zero unknown commands. `git diff --check` passed.
- After E2E, stopped production, rebuilt and reran typecheck, both passed, then restarted the local production task. Next-generated types point to `.next/types`. dev/E2E/build share `.next`; do not run them under a presentation server.
- Final production desktop 1440x1000/mobile 390x844 smoke blocked all non-loopback browser requests. Both rendered 11 catalog cards/images and Quiet Study scores; Willow history and Weekend/Evening selection had five samples; Cloudberry had two samples/Insufficient Data; invalid input was 400 and hidden details 404. Core pages had zero pageerrors and no horizontal overflow; production CSP excluded unsafe-eval.
- **Observed limitation:** hidden 404 pages emitted a generic browser Event under blocked external resources on both viewports, although HTTP 404 and the not-found page rendered correctly. Cause is not established; rebuilding did not eliminate it. Prefer the API 400 edge during offline presentation. No completely error-free offline claim is made.
- The initial all-page zero-error smoke assertion failed and is not counted as a pass. A separate screenshot wait used nonexistent `.score-badge` and failed; corrected to actual `.score-row`, then both screenshots showed 11 cards/scores without overflow. No product tests were weakened.
- Final result screenshots wait for scores and every image, not Loading skeletons: [catalog desktop](evidence/DEMO_CATALOG_desktop.png), [catalog mobile](evidence/DEMO_CATALOG_mobile.png), [history desktop](evidence/DEMO_HISTORY_desktop.png), [history mobile](evidence/DEMO_HISTORY_mobile.png). AI visual inspection is not human acceptance.
- Latest production baseline at 2026-12-05T08:09:46.202Z: search p50/p95 0.771/1.289 ms, details 0.573/0.860 ms, noise 0.634/1.108 ms; all 90 measured + 15 warmup + 1 dataset-inspection requests succeeded. Raw JSON is authoritative, not an SLA.
- A disposable database was seeded via the actual CLI, closed, copied to backup, removed, restored by file copy and reopened read-only: 12 workspaces and 366 feedback rows remained. Temporary files were cleaned, and the presentation database was not modified. This verifies closed-file recovery only, not online/WAL backup or arbitrary-corruption repair.
- After this recovery check, lint with zero warnings, all 53 Node tests and typecheck passed again; editor diagnostics reported no errors in src, tests or scripts. No source changes followed the final build/browser/SAST gates.