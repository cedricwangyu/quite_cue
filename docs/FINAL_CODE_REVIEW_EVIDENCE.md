# Final Code Review Evidence Draft

- Status: Retrospective Draft - Pending Human Confirmation
- Drafting date: 2026-12-04 (host: PST; matches requested 2026-12-04)
- Deciders/reviewers: Pending confirmation by all three team members; no names or signatures supplied.
- Owner: Pending Team Confirmation

## Evidence Boundary

This is source-backed AI review documentation, not an independent historical reproduction, human PR review or release approval. Historical defects/results below are **recorded/reported** in [AI_CORRECTION_LOG.md](AI_CORRECTION_LOG.md), not all retested here. Original histories remain unchanged. No course report was edited. All default demonstration data is Synthetic; real-marker negative-test fixtures are not field evidence.

## Recorded Corrections and Current Controls

| Original issue | Detection | Affected component | Root cause | Correction/current control | Regression | Verification and limits | Human approval |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Unicode search mismatch | Historical log entry 1 | [Catalog](../src/server/catalog.ts) | SQLite NOCASE is ASCII-only | JavaScript lowercase comparison; escaped/bound LIKE values | [Catalog tests](../tests/catalog.test.ts) | Historical reported result; not full linguistic case folding | Pending |
| Accessible-name failure | Historical log entry 2 | [Catalog UI](../src/components/catalog.tsx) | Labels lacked explicit control association | htmlFor/id association | [Browser tests](../tests/browser/catalog.spec.ts) | Historical browser result; no human accessibility study | Pending |
| Missing details streamed HTTP 200 | Historical log entry 3 | [Detail page](../src/app/workspaces/%5Bid%5D/page.tsx) | Global loading boundary streamed before not-found status | Removed that boundary | [Browser tests](../tests/browser/catalog.spec.ts) | Historical recorded result; direct GET tests alone do not verify streamed-page status | Pending |
| FK update conflict | Historical log entry 6 | [Import](../scripts/import-records.ts), [schema](../src/server/schema.ts) | Delete/reinsert conflicted with RESTRICT references | Same-marker upsert and atomic rollback | [Import tests](../tests/import.test.ts) | Historical import-suite outcome, not a new full run in this wording revision | Pending |
| Repeated selection left Loading active | Historical log entry 7 | [Noise UI](../src/components/noise-history.tsx) | Same-value selection set loading without a dependency change | Guard unchanged selections | [Noise browser tests](../tests/browser/noise.spec.ts) | Historical 7 passes/1 mobile failure, then 8/8 focused checks; not real-device evidence | Pending |
| Premature image assertion | Historical log entry 4 | Browser image checks | Lazy image not yet loaded | Scroll and poll naturalWidth without weakening assertion | [Browser tests](../tests/browser/catalog.spec.ts) | Historical result, not new screenshots in this revision | Pending |
| Offline font/deployment risk; no recorded original font defect | Current CSS/config inspection | [CSS](../src/app/globals.css), [config](../next.config.ts) | Optional external font requests | Installed-font fallback and allowed font hosts | Offline visual rehearsal Pending | Configuration evidence only; no historical correction fabricated | Pending |
| Historical minimatch vulnerabilities | Historical log entry 5 | Dependency tree | Vulnerable transitive minimatch | Historical scoped override `^11.0.5` | Historical audit recorded in [log](AI_CORRECTION_LOG.md) | Eight moderate findings then reported zero; retained as historical, not current dependency resolution | Pending |
| Header/security configuration regression risk | Current config/test inspection | [Config](../next.config.ts) | Configuration can drift without assertions | Catch-all CSP/nosniff/frame/permissions and disabled poweredByHeader | [Security tests](../tests/security-headers.test.ts) | Config regression is not HTTPS/deployment certification; executed current results belong in final evidence | Pending |
| Runtime/dependency floor drift | Current package/lockfile test inspection | [Package](../package.json), [database](../src/server/database.ts) | Declaration alone does not guard resolved dependency versions | Node `>=22.18.0`; current dependency security-floor assertions | [Security tests](../tests/security-headers.test.ts) now include source/lockfile floor regression | Regression exists; execution on the minimum Node version remains unverified | Pending |
| Generated cache/type failure | Historical log entry 8 and fresh-setup dependency | Next generated types/local cache | Duplicate types/cache or missing generated `.next` types | Historical clean install/type generation; fresh setup builds before typecheck | Build then typecheck in [demo setup](DEMO_RUNBOOK.md) | Historical environmental repair, not Windows/remote CI proof | Pending |
| Insufficient safe API failure diagnostics | Source review in this task | Three public APIs and [new helper](../src/server/diagnostics.ts) | Failure reporting needed a bounded redaction contract | GitHub Copilot generated helper/test and assisted API integration in this task; fixed templates and safe codes | [Diagnostics test](../tests/diagnostics.test.ts), [API tests](../tests/api.test.ts) | Focused historical drafting execution below; no global page/arbitrary-caller redaction guarantee | Pending |

## Current Task Corrections

These entries supplement, rather than replace, the original historical correction results. Current full-suite totals and final gate outcomes must come from [final verification](FINAL_VERIFICATION.md), not predictions.

| Original issue | Detection | Affected component | Root cause | Correction | Regression | Verification and limits | Human approval |
| --- | --- | --- | --- | --- | --- | --- | --- |
| New clean-install audit found 1 high and 1 critical vulnerability | Clean dependency audit in this task | cross-spawn/minimatch dependency tree | Previously allowed vulnerable transitive versions | cross-spawn override `^7.1.1`, locked `7.1.2`; scoped minimatch override `^11.0.10`, locked `11.0.10` | [Security-floor tests](../tests/security-headers.test.ts) | Current [audit report](evidence/NPM_AUDIT.json) records zero vulnerabilities; this is not legal clearance or proof of all security properties | Pending |
| Generic Collected statement could imply real collection for Synthetic details | Current detail-page source review | [Detail provenance](../src/app/workspaces/%5Bid%5D/page.tsx) | Generic wording did not distinguish the Synthetic marker | Synthetic-specific fictional/no-real-collection disclaimer | [Browser regression](../tests/browser/catalog.spec.ts), `Unknown detail attributes and unpublished not found` | Focused browser command completed with exit 0 in this task; final totals belong in final verification | Pending |
| Initial Semgrep partial parsing at JSX ampersands | Initial executed scan; final [Semgrep raw report](evidence/SEMGREP.json) | Detail-page headings | Parser rejected literal ampersand text | Changed JSX text to `&amp;` | Post-correction Semgrep rerun executed; browser regression checks rendered details | Final local Semgrep `1.186.0` with `--no-git-ignore` and the same seven rule packs scanned 38 actual targets, including new source/scripts, with 254 rules, zero findings and `errors: []`; approximately 100% parsing, 12 test paths ignored by default. Initial PartialParsing is historical, not a current raw error; no risk-free or remote-pass claim | Pending |
| Unmeasured performance and incomplete license/IP inventory evidence | Evidence review in this task | Operational scripts and release documentation | No bounded measurements/inventory record | Copilot-generated [performance](../scripts/performance-baseline.mjs) and [inventory](../scripts/license-inventory.mjs) scripts | Retain report metadata and repeat after relevant changes | [Baseline](evidence/PERFORMANCE_BASELINE.json): latest raw measurement counts, dataset size, timings and errors for single-concurrency local production loopback. [Inventory](evidence/DEPENDENCY_INVENTORY.json): 402 lockfile packages, 352 installed, 345 notice files, unknown licenses 0; metadata only, not load study or legal/IP review | Pending |

## Current Focused Checks

The drafting environment date command returned `2026-12-04 PST`, matching the requested date. An initial local command ran diagnostics and general API tests: 2 passed, 0 failed. The post-document focused command includes diagnostics, general API and noise API tests:

```sh
node --experimental-strip-types --test tests/diagnostics.test.ts tests/api.test.ts tests/noise-api.test.ts
```

Executed locally on 2026-12-04 after adding these documents: **3 passed, 0 failed**. The diagnostics file contains one test with three error inputs, not three separate passing tests. The three-file set is the relevant 3-test focused scope. It exercises helper redaction, API generic failure/visibility validation, source isolation and read-only storage; it does not establish HTTP-level 405 behavior, all UI states or an independent human review. SQLite printed its informational ExperimentalWarning.

Earlier drafting validation on 2026-12-04 passed for **8 Markdown files and 123 local links**, checking file existence, headings, code-fence balance, table cell counts, draft status and final newlines. Per-file `git diff --no-index --check` checks included the new untracked files; tracked `git diff --check` also passed. The initial check found missing final newlines, repaired with `apply_patch` before the successful rerun. These are historical drafting results, not validation totals for the current revision. Current task audit, browser, SAST, inventory and baseline evidence is separately bounded above; this documentation-only revision does not claim a new full application run or remote CI pass.

## Residual Risks and Human Gates

- Source isolation is enforced by the public service/import policy, not every direct SQL/low-level helper call; `estimateNoise` can return `mixed` without its option.
- Count-only confidence and Synthetic inputs do not establish prediction accuracy or venue truth.
- CSP retains inline allowances; optional external fonts, minimum Node execution and deployment hardening require separate checks.
- Diagnostics lacks global page coverage, timestamps/correlation and monitoring; safe fixed callers are part of its contract.
- Final local Semgrep `1.186.0` [raw evidence](evidence/SEMGREP.json) has zero findings and `errors: []` after the JSX `&amp;` correction. Approximately 100% parsing applies to the 38 scanned targets, not all repository files; 12 test paths were ignored by default. Rule coverage remains bounded, and CI configuration is not evidence of remote scanning, a remote pass or risk-free code.
- License/IP review remains Pending: 402 lockfile packages, 352 installed packages, 345 notice files and zero unknown license metadata are inventory facts, not legal approval or a code-similarity assessment.
- Human review, all three deciders, actual contribution history, risk acceptance, Windows/device evidence and formal SRS mapping remain pending.

See [accountability gates](ACCOUNTABILITY_DRAFT.md), [provenance](AI_PROVENANCE.md) and [final verification](FINAL_VERIFICATION.md). The final record must contain actual current-release checks before being cited as completed evidence. Historical [VERIFICATION.md](VERIFICATION.md) values must not be copied into a fabricated final pass.
