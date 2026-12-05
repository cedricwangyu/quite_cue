# Quiet Cue Developer Guide

## Scope

V0.3.0 is the final course demonstration, not a production release. The default dataset and noise feedback are entirely Synthetic. Future real-record import support is an implemented format/validation path, not evidence of real collection, authenticity, or human approval. Earlier README and verification material may retain V0.2 labels; do not treat historical results as new V0.3.0 execution evidence.

## Local Setup and Checks

Use Node.js 22.18.0 or later and npm; Node 22 LTS is recommended. Node's built-in `node:sqlite` may emit an ExperimentalWarning. No external database server, SQLite CLI, Python, WSL, or real source API is required for the application.

From the repository root:

```sh
npm ci
npm run db:demo
npm run lint
npm run build
npm run typecheck
npm test
npm run start -- --hostname 127.0.0.1 --port 3000
```

Build before typecheck in fresh setup so Next-generated types exist. `db:demo` is safe for a new disposable database, but replaces existing Synthetic workspaces and their Synthetic feedback. For an existing database, first follow the stop-server and backup requirements in [RUNBOOK.md](RUNBOOK.md). Use `npm run dev` instead of build/start for development, not simultaneously on the same port. Run dependency installation before offline use; Google Fonts is optional at runtime and category images are local.

In Windows PowerShell use `npm.cmd` for every npm command and `npx.cmd` for npx commands. This avoids `npm.ps1` execution-policy restrictions without changing system policy. Do not transfer `node_modules` or `.next` between operating systems.

Optional browser verification:

```sh
npx playwright install chromium
npm run test:e2e
```

Playwright starts its own development server at `127.0.0.1:3100`, with `reuseExistingServer: false`, two workers, desktop Chromium at 1440x1000, and iPhone 13 emulation using Chromium. Reserve port 3100 and seed the chosen database first. This is not real-device Safari coverage. The Node test launcher enumerates `tests/*.test.ts` in Node and invokes the current executable, avoiding shell wildcard differences. See [package.json](../package.json), [scripts/run-tests.mjs](../scripts/run-tests.mjs), and [playwright.config.ts](../playwright.config.ts).

## Architecture and Ownership

| Surface | Actual Responsibility |
| --- | --- |
| [src/app/page.tsx](../src/app/page.tsx), [src/components/catalog.tsx](../src/components/catalog.tsx) | Initial URL query, client catalog fetch, 180 ms debounce, cancellation, filters, loading/empty/retry states |
| [src/app/workspaces/[id]/page.tsx](../src/app/workspaces/%5Bid%5D/page.tsx) | Server-rendered public details, validated back-link query, provenance, freshness warning |
| [src/components/noise-history.tsx](../src/components/noise-history.tsx) | Separate read-only historical-noise request and period controls |
| [src/lib/input.ts](../src/lib/input.ts), [src/lib/model.ts](../src/lib/model.ts) | Query validation, canonical IDs, enums, nullable attributes |
| [src/lib/ranking.ts](../src/lib/ranking.ts), [src/server/catalog.ts](../src/server/catalog.ts) | Filtered SQL reads and deterministic ranking |
| [src/server/noise-estimation.ts](../src/server/noise-estimation.ts), [src/lib/noise.ts](../src/lib/noise.ts) | UTC eligibility, ordinal mean, count confidence, source isolation |
| [src/server/database.ts](../src/server/database.ts), [src/server/schema.ts](../src/server/schema.ts) | Database path, read-only connections, tables and constraints |
| [scripts/seed-demo.ts](../scripts/seed-demo.ts), [scripts/manage-synthetic.ts](../scripts/manage-synthetic.ts) | Transactional Synthetic lifecycle |
| [scripts/import-records.ts](../scripts/import-records.ts), [scripts/import-feedback.ts](../scripts/import-feedback.ts) | Team-only JSON validation and transactional writes |

The app uses Next.js App Router, React, TypeScript, Node Route Handlers, and synchronous SQLite. Runtime reads open a read-only connection and close it in `finally`. The noise service uses a read transaction for a consistent workspace/feedback snapshot and ends it with `ROLLBACK`; this does not delete feedback. No public write endpoint exists.

Before changing Next behavior, read the installed version's local guides under `node_modules/next/dist/docs/`, especially `01-app/03-api-reference/03-file-conventions/route.md` and `01-app/02-guides/self-hosting.md`. For this documentation pass, the dependency directory was temporarily unavailable; the exact Next 16.4.5 bundled guides were read from the local npm package cache instead. Route params are promises. GET handlers are force-dynamic and use the Node runtime. A build is not a static HTML export: `next start` and a persistent readable database are still required.

## Search, Filters, and Ranking

The catalog returns only `published = 1` records. Search matches **name or area**, not description or address. JavaScript `toLowerCase()` is registered as SQLite `casefold`; this avoids relying on SQLite's ASCII-only NOCASE for these comparisons. Search escapes backslash, `%`, and `_` before a parameterized LIKE query, so user wildcards are literal. It does not perform accent removal or fuzzy matching.

All filters are AND-combined before ranking. Category, noise, and cost require exact enum matches. `wifi`, `outlets`, and `group` require a stored value of `1`. Null is Unknown, not False; it neither matches an availability requirement nor earns a point.

The scoring source is [src/lib/ranking.ts](../src/lib/ranking.ts). Each matching condition adds points independently; no penalty, normalization, learned model, historical estimate, or freshness adjustment is applied.

| Task | Condition | Points | Maximum |
| --- | --- | --- | --- |
| Quiet Study | `noise_level === "Quiet"` | 2 | 4 |
| Quiet Study | `outlets === 1` | 1 | 4 |
| Quiet Study | `wifi === 1` | 1 | 4 |
| Group Discussion | `group_friendly === 1` | 2 | 4 |
| Group Discussion | noise is Moderate or Lively | 1 | 4 |
| Group Discussion | `wifi === 1` | 1 | 4 |
| Remote Work | `wifi === 1` | 2 | 5 |
| Remote Work | `outlets === 1` | 2 | 5 |
| Remote Work | noise is Quiet or Moderate | 1 | 5 |

With a task, sort by descending score, then lexicographic JavaScript lowercase name, then ascending numeric ID. Without a task, score, maximum, and explanation are null, and sorting uses lowercase name then ID. Explanations include only contributing conditions in scoring order; zero points produces `No verified task match.` The word "verified" in that literal is not proof of field verification for Synthetic data. Ranking returns new objects rather than mutating the input list.

The catalog persists its query with `history.replaceState`. Card links carry that query in `from`; details validate it before constructing the local back link. Historical day/period selections are component state, not catalog filters.

## Historical Noise Algorithm

The public service defaults to 90 elapsed days and a single current-time snapshot for the selected estimate and its overview. The pure calculation supports an injected clock/history duration for tests; these are not public API parameters.

Eligible samples must match the workspace ID, be approved, have valid observed/submitted timestamps, satisfy `observed_at >= now - 90 * 86400000`, `observed_at <= now`, and `submitted_at <= now`, and fall in the exact selected UTC day and period. Both history endpoints are inclusive. Real samples additionally need a nonblank source reference. CLI imports enforce `observed_at <= submitted_at <= now` and canonical UTC calendar timestamps.

Saturday and Sunday UTC are Weekend; other days are Weekday. Periods are Morning [06:00,12:00), Afternoon [12:00,18:00), and Evening [18:00,24:00). Overnight is excluded; there is no neighboring-period fallback. The service selects only feedback whose `is_synthetic` agrees with the workspace's legacy `is_demo` marker. The pure helper can describe mixed inputs, but the public service isolates sources.

Map Quiet to 1, Moderate to 2, and Lively to 3. With at least three samples, compute the unweighted arithmetic mean. A mean below 1.5 is Quiet; 1.5 to below 2.5 is Moderate; 2.5 or above is Lively. With fewer than three samples, both mean and estimated level are null. Confidence labels are `<3: Insufficient Data`, `3-4: Low Confidence`, `5-9: Medium Confidence`, and `>=10: Higher Sample Confidence`. They measure counts, not calibrated accuracy.

`lastUpdated` is the latest eligible **submission**, or null with no samples; `calculatedAt` is the calculation snapshot. The result contains `estimate`, a Morning/Afternoon/Evening `overview` for the chosen day, and historical/Synthetic notices. It is not real-time monitoring and never changes stored workspace noise or task rankings.

## Schema and Data Lifecycle

[src/server/schema.ts](../src/server/schema.ts) defines `workspaces` with ID, name, category, area, address, description, noise, three nullable amenities, cost, opening hours, provenance fields, `published`, and `is_demo`. Amenities are `0`, `1`, or null. Categories cover libraries, cafes, coworking spaces, campus study areas, and Other; exact case-sensitive enum spellings, including the accented cafe category, are defined in [src/lib/model.ts](../src/lib/model.ts). Noise is Quiet/Moderate/Lively; cost is Free/Low/Medium/High.

`noise_feedback` has positive IDs, a workspace foreign key with `ON DELETE RESTRICT`, noise, observed/submitted times, `source_type`, `is_synthetic`, review status, and source reference. Source types are `synthetic`, `field_observation`, and `user_feedback`; review states are pending, approved, and rejected. `(workspace_id, observed_at, source_type)` is unique. Marker/source consistency and references for approved real feedback are enforced in the schema; full JSON and timestamp checks live in the CLI validators. Do not bypass them with ad hoc SQL.

`npm run db:demo` defaults to seed 2101 and **current time**, inserts the fixed 12-workspace list (11 public and hidden ID 12), and generates 366 Synthetic feedback rows: 342 approved plus 12 pending and 12 rejected. Eleven workspaces have five approved samples in each of six buckets; Cloudberry Lounge, ID 10, has two per bucket. Hidden ID 12 also has fixtures but remains unavailable publicly. Workspace verification dates and real provenance references remain null.

The generator uses a 32-bit LCG (`state = (1664525 * state + 1013904223) mod 2^32`). Reproduction requires seed, reference timestamp, and ordered Synthetic workspace list, not seed alone. Approved dates are placed roughly within the preceding month. Fixed historical `--now` values eventually age out; current-time refresh is a data replacement, not verification of a real venue.

Workspace imports require every schema field and reject unknown fields, unsafe IDs, duplicate batch IDs, opposite-marker conflicts, and invalid values. They upsert same-marker IDs without deleting referenced workspaces. Feedback imports are insert-only; repeated IDs or natural keys fail. All writes use `BEGIN IMMEDIATE` with whole-transaction rollback on error. A seed conflicting with a future retained real workspace ID, or a restricted feedback dependency, rolls back rather than replacing real records.

Future real records use `db:import` without `--synthetic` and `is_demo: 0`. Published real records require description, collection method, source note, and a valid non-future verification date. Field Observation requires an observation reference; Online Source requires an HTTP(S) URL without credentials; Both requires both. Real feedback must match a real workspace and approved real feedback needs a reference. Validation does not establish authenticity: separately authorized human evidence review must precede real publication. No such collection or review is claimed here.

## Public API Contract

| Endpoint | Query and Response |
| --- | --- |
| `/api/workspaces` | Optional `search`, `category`, `noise`, `cost`, `wifi`, `outlets`, `group`, `task`; returns `{ workspaces, task }` |
| `/api/workspaces/1` | Canonical positive safe-integer path ID; returns `{ workspace }` |
| `/api/workspaces/1/noise-estimate` | Only `dayType` and `timePeriod`, default Weekday/Morning; returns `{ estimate, overview, notices }` |

Only the catalog and noise routes parse query keys. Do not claim the detail route rejects arbitrary query strings: it validates its path ID. Catalog/noise reject duplicate and unknown keys. Catalog validates the raw search length before trimming (100 UTF-16 units) and rejects C0/DEL control characters. Enum values are case-sensitive; amenity query values accept only `true`, otherwise omit the key. IDs reject zero, leading zeros, signs, decimals, and unsafe integers.

Invalid parsed input returns 400; absent/unpublished records return 404; read failures return generic 503. Successful reads use `Cache-Control: no-store`, and the noise route also sets it on its errors. Only GET is exported. Next automatically supplies HEAD from GET and OPTIONS with Allow; unsupported mutating methods POST/PUT/PATCH/DELETE receive 405. Direct unit calls test exported GET handlers, not the framework's automatic method dispatch.

Non-input API read failures emit the redacted diagnostic described in [OBSERVABILITY.md](OBSERVABILITY.md). Page error handling is separate. No authentication, public moderation UI, metrics, tracing, or deployment platform is implemented.

## Evidence Discipline

Run only the checks needed for your change, then the release checks when assembling the course demonstration. Preserve commands, dates, runtime, actual exit codes and artifact locations in [final verification](FINAL_VERIFICATION.md); confirm that record is available before citing its outcomes. Do not predict test counts. [docs/VERIFICATION.md](VERIFICATION.md) is historical material, not final approval. CI configuration and upload settings are not proof of remote execution.

Current security-floor regressions exist in [tests/security-headers.test.ts](../tests/security-headers.test.ts). cross-spawn is locked to `7.1.2` under override `^7.1.1`; minimatch is locked to `11.0.10` under scoped override `^11.0.10`. The new clean audit initially found 1 high and 1 critical issue; the [current audit](evidence/NPM_AUDIT.json) records zero vulnerabilities. The initial Semgrep scan had PartialParsing at JSX ampersands, corrected to `&amp;`. The final local Semgrep `1.186.0` rerun with `--no-git-ignore` and the same seven rule packs scanned 38 actual targets, including new source/scripts, with 254 rules, zero findings and `errors: []` in [raw evidence](evidence/SEMGREP.json); parsing was approximately 100%, with 12 test paths ignored by default. This does not establish risk-free code or remote scanning. [License inventory](evidence/DEPENDENCY_INVENTORY.json) covers 402 lockfile packages, 352 installed packages, 345 notice files and zero unknown license metadata; human license/IP review is Pending. [Performance evidence](evidence/PERFORMANCE_BASELINE.json) supplies the latest raw values for a local production baseline, not load certification. See [TECHNICAL_DEBT.md](TECHNICAL_DEBT.md) and [AI provenance](AI_PROVENANCE.md).
