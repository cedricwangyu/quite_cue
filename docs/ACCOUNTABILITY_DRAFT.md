# Accountability Draft

- Status: Retrospective Draft - Pending Human Confirmation
- Drafting date: 2026-12-04 (host: PST; matches requested 2026-12-04)
- Deciders: Pending confirmation by all three team members; no names or signatures supplied.
- Owner: Pending Team Confirmation

## Scope

This register proposes review gates for the Synthetic local course demonstration. It does not assign people, accept risk, approve real data or establish historical human review. Every owner remains **Pending Team Confirmation**. AI-assisted implementation and automated execution do not transfer human accountability to an agent.

## Risk Tiers and Gates

- High: incorrect provenance, data loss, visibility/security exposure or unsupported evidence claims. Require source walkthrough, focused negative tests, recoverability where relevant and explicit team confirmation before expanding the affected scope.
- Medium: incorrect recommendations/history, asynchronous UI behavior or portability limits. Require explainable source tracing and relevant unit/API/browser checks before claiming correctness.
- Low: presentation/documentation drift without direct storage/security impact. Require source/link checks and human wording review.

These are proposed risk tiers, not formal course rubric mappings. An automated pass is technical evidence only; a human gate remains pending until a real reviewer records it.

## Component Register

| Component | Risk tier | Required gate | Available evidence (not approval) | Residual risk | Owner |
| --- | --- | --- | --- | --- | --- |
| Ranking and search | Medium | Trace weights, Unknown behavior, deterministic ties and Unicode/literal queries; run focused ranking/catalog tests | [Scorer](../src/lib/ranking.ts), [tests](../tests/ranking.test.ts), correction log entry 1 | Fixed preferences and Synthetic inputs do not establish user suitability; full linguistic case folding absent | Pending Team Confirmation |
| Historical estimates and history UI | Medium | Verify exact UTC buckets, count thresholds, notices, async guards and ranking independence | [Estimator](../src/server/noise-estimation.ts), [tests](../tests/noise-estimation.test.ts), [browser tests](../tests/browser/noise.spec.ts), log entry 7 | Count confidence uncalibrated; fixtures age; no local-time/live/accuracy evidence | Pending Team Confirmation |
| Provenance and source isolation | High | Trace imports, markers, published-only access and no mixed public estimate; require human evidence review before any real publication | [Validation](../src/server/feedback-validation.ts), [noise API tests](../tests/noise-api.test.ts), [ADR-0004](adr/ADR-0004-data-isolation.md) | Format is not authenticity; direct SQL/low-level helper can bypass policy; current data Synthetic only | Pending Team Confirmation |
| SQLite, imports and lifecycle | High | Check FK upsert/rollback and rehearse closed-file backup/restore on disposable storage | [Schema](../src/server/schema.ts), [import tests](../tests/import.test.ts), [runbook](RUNBOOK.md), log entry 6 | Synchronous scaling; destructive Synthetic commands; no general migration/production recovery certification | Pending Team Confirmation |
| APIs, visibility and diagnostics | High | Verify 400/404/503, read-only storage and redaction; HTTP tests for framework 405/HEAD behavior | [Diagnostics test](../tests/diagnostics.test.ts), [API tests](../tests/api.test.ts), [review evidence](FINAL_CODE_REVIEW_EVIDENCE.md) | Helper is not global sanitizer; page errors lack same event; no correlation/alerts/rate limiting | Pending Team Confirmation |
| Dependencies, runtime and security headers | High | Check Node floor, resolved dependencies/audit, header tests and actual scan results; retain CSP limitations | [Package](../package.json), [config](../next.config.ts), [header test](../tests/security-headers.test.ts), [CI](../.github/workflows/ci.yml), log entry 5 | Minimum Node execution unverified; inline CSP allowances; CI config is not scan execution or HTTPS proof | Pending Team Confirmation |
| Accessibility, assets and fonts | Medium | Keyboard/label/image checks and offline desktop/mobile rehearsal; confirm illustrative assets | [Browser catalog checks](../tests/browser/catalog.spec.ts), [CSS](../src/app/globals.css), [image sources](../public/images/SOURCES.md), log entries 2/4 | Optional Google Fonts are external; fallback layout and real-device/usability validation pending | Pending Team Confirmation |
| Cross-platform operations and deployment | High | Execute documented Windows workflow and obtain real CI/device artifacts before claiming coverage; keep local loopback demo scope | [Developer guide](DEVELOPER_GUIDE.md), [demo runbook](DEMO_RUNBOOK.md), [CI](../.github/workflows/ci.yml) | No Windows hardware, remote pass, real-device Safari, production SLA or load evidence established here | Pending Team Confirmation |
| AI provenance, ADRs and final evidence | High | All three members reconcile contributions and decisions; independent reviewer records actual observations and scope | [Provenance](AI_PROVENANCE.md), [review evidence](FINAL_CODE_REVIEW_EVIDENCE.md), [historical log](AI_CORRECTION_LOG.md) | Cognitive debt; original authorship/tool versions unverified; no human sign-off or formal SRS mapping | Pending Team Confirmation |

## Human Confirmation Record

Team-member identities, component assignments, reviewer identities, contribution changes, approval dates and signatures are all Pending Team Confirmation. There is no historical meeting date. Do not prefill a pass, signature or name. Independent reviewers should demonstrate the controlling source path and record what they actually ran, observed and could not verify.

Final current-release command evidence belongs in [final verification](FINAL_VERIFICATION.md); confirm that the record contains actual executed results before citing it. Original historical results in [VERIFICATION.md](VERIFICATION.md) and [AI_CORRECTION_LOG.md](AI_CORRECTION_LOG.md) do not satisfy a new human gate. No test totals or approvals are predicted.

Observed Copilot generation/assistance in this task includes diagnostics/helper tests, license-inventory/performance scripts, added regressions, six operational documents and README/current documentation updates. Tool/model version is Unverified; original existing source contribution provenance remains Unverified, and human modifications are Pending. See [AI provenance](AI_PROVENANCE.md), without inferred contributor names.

Current [audit evidence](evidence/NPM_AUDIT.json) records zero vulnerabilities after the new clean audit's 1 high/1 critical findings and dependency corrections; [security-floor tests](../tests/security-headers.test.ts) now exist. The initial Semgrep scan had PartialParsing at JSX ampersands, corrected to `&amp;`. The final local Semgrep `1.186.0` rerun with `--no-git-ignore` and the same seven rule packs scanned 38 actual targets, including new source/scripts, with 254 rules, zero findings and `errors: []` in [raw evidence](evidence/SEMGREP.json); parsing was approximately 100%, with 12 test paths ignored by default. This is bounded local evidence, not proof of risk-free code or remote scanning. [Performance evidence](evidence/PERFORMANCE_BASELINE.json) supplies the latest measurement counts, dataset size, timings and errors for the single-concurrency local production baseline, not a load study. [License inventory](evidence/DEPENDENCY_INVENTORY.json) records 402 lockfile packages, 352 installed packages, 345 notice files and zero unknown license metadata. Human license/IP review and all approvals remain Pending.

