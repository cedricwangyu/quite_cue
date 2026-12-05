# Quiet Cue Final Course Demo Runbook

Run E2E before final build/start. Stop presentation servers first: dev/E2E/build share `.next` even on different ports. Rebuild and restart production after E2E.

Final blocked-external-request rehearsal rendered hidden 404 correctly but emitted a generic browser Event on that page; cause is unverified. Prefer the non-destructive API invalid-query 400 edge for timed offline presentation. Catalog/details/history rendered without core pageerrors.

## Purpose and Claims

Present Quiet Cue **V0.3.0**, the final course demonstration for Group 6, in approximately five minutes. This is a working local application, not production deployment. All default venue records and feedback are Synthetic. No real collection, source verification, predictive-accuracy validation, live monitoring, or human approval is implied by the demonstration.

## Preparation, Before the Presentation

Use Node.js 22.18.0 or later and npm from the repository root. Install dependencies and optional Chromium ahead of an offline presentation. On an existing database, first stop every server/writer and back up the closed selected database using [RUNBOOK.md](RUNBOOK.md). Do not reseed or clear live on stage.

```sh
npm ci
npm run db:demo
npm run lint
npm run build
npm run typecheck
npm test
npm run start -- --hostname 127.0.0.1 --port 3000
```

Windows PowerShell equivalents use `npm.cmd`:

```powershell
npm.cmd ci
npm.cmd run db:demo
npm.cmd run lint
npm.cmd run build
npm.cmd run typecheck
npm.cmd test
npm.cmd run start -- --hostname 127.0.0.1 --port 3000
```

Optional browser evidence, performed during rehearsal with port 3100 free:

```sh
npx playwright install chromium
npm run test:e2e
```

Use `npx.cmd` and `npm.cmd` on Windows. Playwright launches its own development server on 3100; do not point that suite at the presentation server on 3000. Check results and actual artifacts rather than assuming a pass. The test configuration uses Chromium for both desktop and mobile emulation, not real iOS Safari.

Default `db:demo` uses seed 2101 and **current time**. A clean run recreates 11 public workspaces, hidden ID 12, and 366 Synthetic feedback rows. Cloudberry Lounge (ID 10) has two approved samples in each bucket. Do not use an old frozen `--now` date for a live demonstration: feedback can age out of the rolling 90-day window. A seed alone is not date reproducibility. If a rehearsal dataset is stale, stop/back up/reseed without `--now`, then restart; that is destructive Synthetic replacement, not real verification.

All CLI/server processes must use the same `QUIET_CUE_DB_PATH`, if set. After changing that environment, restart the server. Verify the catalog, Willow ID 1, and Cloudberry ID 10 before presenting. No real source APIs are needed. Local images should render; optional Google Fonts may use fallback fonts offline. Do not assert offline package/browser installation.

## Five-Minute Sequence

| Time | Action | What to Explain or Observe |
| --- | --- | --- |
| 0:00-0:35 | Open http://localhost:3000 with no filters. | Identify V0.3.0 as the final course demo. Point out Demo Data and illustrative photos. A fresh default database exposes 11 spaces, not hidden ID 12. |
| 0:35-1:20 | Select Quiet Study. Select Library; optionally require Wi-Fi and power outlets. | Filters are AND-combined before scoring. Quiet Study gives Quiet +2, outlets +1, Wi-Fi +1, maximum 4. Willow Reading Library qualifies for 4/4. Explain points without calling Synthetic attributes real verification. |
| 1:20-2:05 | Open Willow Reading Library, ID 1. | Show address, amenities, Data & sources, unknown verification/provenance, and illustrative image. Explain Unknown is not False. Use Back to results to show query restoration, then reopen Willow. |
| 2:05-3:05 | On Willow details, choose Weekday/Weekend and Morning/Afternoon/Evening in Historical Noise Estimation. | Observe loading then the actual result, count, confidence, timestamps, and three-period overview. Explain exact UTC buckets, past 90 elapsed days, approved feedback, and historical rather than live measurement. Do not promise a specific noise level or that every control change changes it. Rankings are independent. |
| 3:05-3:40 | Open http://localhost:3000/workspaces/10. | Cloudberry Lounge's unknown attributes and two-sample buckets intentionally show Insufficient Data. Fewer than three samples is not interpreted as Quiet. |
| 3:40-4:25 | Open the two read-only edge URLs below. | Demonstrate invalid enum rejection (400) and hidden workspace ID 12 (404). These do not mutate data or require exposing internal failures. Browser JSON alone shows the body; use the network panel or rehearsal checks for the actual status. |
| 4:25-5:00 | Return to the catalog and close with evidence boundaries. | Summarize deterministic recommendations and historical estimates. State the actual checks/results recorded for this run, then limits: Synthetic data, no real-time sensing, no production or human approval claim. |

Read-only edge URLs:

```text
http://localhost:3000/api/workspaces?noise=Silent
http://localhost:3000/api/workspaces/12
```

If rehearsing with another port, update every URL. Use these non-destructive edges instead of deleting a database, clearing Synthetic data, publishing ID 12, or changing server environment live. Public routes export GET, Next supplies HEAD and OPTIONS, and mutating methods return 405; no public submission API is being demonstrated.

## Contingencies

- Empty filtered catalog: clear all filters, confirm the base catalog, then select the intended task/category again.
- Cloudberry is insufficient: expected. Do not "fix" it by reseeding repeatedly or inventing samples.
- Every ordinary venue is insufficient: check whether rehearsal used a stale fixed date. Explain the valid state; only refresh after stopping and backing up, not during the timed sequence.
- Catalog/noise unavailable: use Retry after supported recovery in [RUNBOOK.md](RUNBOOK.md). Do not show raw paths, queries, SQL, or stacks. An API redacted event is not global monitoring.
- Port conflict: select an available presentation port before the session and update links. Reserve 3100 for browser tests.
- Optional font fails offline: use fallback fonts. If the app server/database itself is unavailable, describe the issue honestly; do not present screenshots as proof of a live pass.

## Evidence Handoff

Build before typecheck on a fresh checkout: typecheck can otherwise fail because Next-generated types do not yet exist. Consult [final verification](FINAL_VERIFICATION.md) for actual V0.3.0 commands, execution dates, runtime, outcomes, artifact paths and unresolved gaps; confirm the record is available before citing it. This runbook predicts no test totals or passes and supplies no human approval. Existing [VERIFICATION.md](VERIFICATION.md) is historical evidence, not a new final result.

CI's Ubuntu/Windows jobs and artifact upload settings remain configuration only until a real remote run is inspected. The initial Semgrep scan had PartialParsing at JSX ampersands, corrected to `&amp;`. The final local Semgrep `1.186.0` rerun with `--no-git-ignore` and the same seven rule packs scanned 38 actual targets, including new source/scripts, with 254 rules, zero findings and `errors: []` in [its raw report](evidence/SEMGREP.json); parsing was approximately 100%, with 12 test paths ignored by default. This does not establish risk-free code or remote scanning. The measured [performance baseline](evidence/PERFORMANCE_BASELINE.json) supplies the latest raw values for single-concurrency local production loopback, not a load study. License/IP review remains Pending despite the [metadata inventory](evidence/DEPENDENCY_INVENTORY.json). Refer implementation questions to [DEVELOPER_GUIDE.md](DEVELOPER_GUIDE.md), limitations to [TECHNICAL_DEBT.md](TECHNICAL_DEBT.md), and diagnostics to [OBSERVABILITY.md](OBSERVABILITY.md).
