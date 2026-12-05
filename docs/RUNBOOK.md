# Quiet Cue Runbook

Development, E2E and production build share `.next`; ports do not isolate output. Stop the presentation server before dev/E2E/build, then rebuild and restart production. Do not replace output under a running production process.

Offline smoke rendered catalog/details/history normally with no core pageerrors. Hidden 404 rendered correctly but emitted a generic browser Event; rebuilding did not resolve it and cause is unverified. Prefer the API 400 edge for an offline presentation.

## Operating Boundary

This runbook covers a local V0.3.0 final course demonstration, not production incident response. All default records and feedback are Synthetic. The application requires Node.js 22.18.0 or later, npm, and its local SQLite database; no real source APIs or external database service are required. Install dependencies before offline use. Optional Google Fonts falls back to installed fonts; images are served locally.

## Start a New Demonstration Database

From the repository root on macOS/Linux:

```sh
npm ci
npm run db:demo
npm run dev -- --hostname 127.0.0.1 --port 3000
```

For a build/start demonstration, stop dev with Ctrl+C, then:

```sh
npm run build
npm run start -- --hostname 127.0.0.1 --port 3000
```

On Windows PowerShell use `npm.cmd` in place of `npm` and `npx.cmd` in place of `npx`. No execution-policy change or WSL is required. Do not copy another OS's dependency/build directories. Build/start is a Next server mode, not a claim that the system is production-ready or a static export.

Open http://localhost:3000 and check the catalog and `/api/workspaces/1/noise-estimate`. Default seeding uses current time and seed 2101: 11 public workspaces, hidden ID 12, and 366 Synthetic feedback records. Cloudberry ID 10 intentionally has two approved samples per bucket. Counts describe a clean default dataset, not arbitrary databases with future real imports.

## Database Selection and Restart

The default is `data/quiet-cue.sqlite`, resolved from the process working directory. Run all CLI and server commands from the repository root. The server opens read-only connections; seed/import commands create the parent directory and schema when needed. An uninitialized database is not automatically seeded by a public request.

Use the **server-side** `QUIET_CUE_DB_PATH` consistently for initialization, imports, checks, and server startup:

```sh
export QUIET_CUE_DB_PATH="$PWD/data/team.sqlite"
npm run db:demo
npm run dev -- --hostname 127.0.0.1 --port 3000
```

```powershell
$env:QUIET_CUE_DB_PATH = Join-Path $PWD "data\team.sqlite"
npm.cmd run db:demo
npm.cmd run dev -- --hostname 127.0.0.1 --port 3000
```

Do not add `NEXT_PUBLIC_`: the path is not browser configuration. Changing an environment variable in another terminal does not change an already-running server. Stop the server, set the intended path in its launch terminal, and restart it. If changing paths, initialize or restore the selected file first. Explicit absolute paths avoid working-directory ambiguity.

## Stop and Back Up Before Writes or Restore

Before reseeding, Synthetic regeneration, clear, import, or restore on an existing database:

1. Confirm the exact database path and whether any imported data must be retained.
2. Stop dev/start with Ctrl+C and stop any other process using that file. Do not run multiple writers or copy an actively written SQLite file.
3. Copy the closed database to a separate, dated backup outside the active path. If journal/WAL sidecars remain or a process may still be writing, do not assume copying the main file alone is a consistent backup; finish closing the owner first. Do not delete sidecars to force recovery.
4. Keep the backup and record the command, seed, reference time, and path privately. Check the backup exists before proceeding.
5. Run the chosen CLI operation, inspect its exit result, then restart the server with the same environment and repeat the catalog/noise smoke check.

For a closed default database, example backup commands are:

```sh
cp data/quiet-cue.sqlite data/quiet-cue-backup-2026-12-04.sqlite
```

```powershell
Copy-Item data\quiet-cue.sqlite data\quiet-cue-backup-2026-12-04.sqlite
```

Use a new backup name rather than overwriting an earlier backup. Substitute the selected path if `QUIET_CUE_DB_PATH` is set. These are filesystem copies, not an implemented online-backup service.

## Implemented Data Operations

| Command | Effect and Risk |
| --- | --- |
| `npm run db:demo` | Deletes Synthetic feedback attached to Synthetic workspaces, deletes all Synthetic workspaces, then recreates the fixed 12-workspace set and feedback. Imported Synthetic workspace fields/extra Synthetic workspaces are lost. Real records remain; ID conflicts or retained restricted dependencies roll back the transaction. |
| `npm run db:synthetic -- --seed 2101` | Keeps existing Synthetic workspace fields/list, deletes all Synthetic feedback including imported Synthetic feedback, then regenerates for the ordered existing list. It does not recreate missing workspaces. Counts need not be 366 for a custom list. |
| `npm run db:synthetic -- --clear` | Deletes all Synthetic feedback and all Synthetic workspaces. Destructive; the public Synthetic catalog disappears until initialized/imported again. Real records remain; retained foreign-key dependencies can reject and roll back the clear. |
| `npm run db:import -- --synthetic data/synthetic-workspaces.template.json` | Validated transactional same-marker upsert; overwrites fields for matching Synthetic IDs without deleting referenced workspaces. |
| `npm run db:feedback:import -- data/noise-feedback.template.json` | Validated transactional insert-only feedback import. Import its workspace first. Duplicate IDs/natural keys reject the batch; fixed template dates are not fresh evidence. |
| `npm run db:audit` | Read-only validation/count/coverage of public **real** workspaces, excluding Synthetic records. Zero real records in the default demo is expected, not Synthetic-demo failure. |

All lifecycle/import writes use transactions. A failure does not justify deleting retained real data, disabling foreign keys, or altering SQL manually. A CLI stack/error can contain more detail than API diagnostics; keep raw terminal output private and redact it before sharing. Future real imports are outside the current Synthetic course demonstration and require separate authorization and human evidence review.

## Freshness Is Not a Database Failure

`db:demo` and regeneration default to **current time**; `--seed` defaults to 2101. Optional `--now` accepts a valid UTC timestamp. For reproducibility, record all three: seed, timestamp, ordered workspace list. For example, a deliberately frozen run is:

```sh
npm run db:demo -- --seed 2101 --now 2026-12-04T12:00:00.000Z
```

A frozen date eventually falls outside the live 90-day feedback window. To refresh a disposable demonstration, stop, back up, then run `npm run db:demo` **without `--now`**, and restart. To preserve custom Synthetic workspace fields, choose feedback-only regeneration instead, understanding that it still destroys imported Synthetic feedback. Do not refresh merely because Cloudberry shows Insufficient Data; that is intentional.

The workspace **May be outdated** warning is a different rule: a known valid verification date older than 90 UTC calendar days. Synthetic default verification dates are null. Reseeding does not create real verification or make unknown provenance known.

## Recovery Decisions

| Symptom | Supported Response |
| --- | --- |
| Catalog/detail 503 or unavailable UI | Check server output, launch directory, selected database path, file existence, and access permissions. Initialize only an intended new/disposable database, or restore a known closed backup. Restart and Retry. |
| `SQLITE_BUSY` or suspected competing writer | Stop the known competing process; do not clear the database. Back up only after closure, retry the intended operation, and restart. No automatic retry/lock-management service is implemented. |
| Missing/inaccessible file, `SQLITE_CANTOPEN`, `ENOENT`, `EACCES`, or generic `ERR_SQLITE_ERROR` | Verify the path privately and use a readable local file/authorized directory. Do not infer an exact root cause from the code alone or publish the path. |
| Schema/table read error or unknown failure | Stop, preserve the file, restore a known-good backup or select a separate fresh disposable database. There is no general migration/repair CLI. Do not promise that reseeding repairs arbitrary incompatible schemas. |
| CLI conflict or validation failure | Inspect the offending import/ID privately; correct the JSON or choose non-conflicting IDs. Whole-transaction rollback retains earlier data. Do not retry with a clear as a shortcut. |
| 400 | Correct the case-sensitive enum, duplicate/unknown key, search, or canonical ID. This is input rejection, not a database incident. |
| ID 12 or absent ID returns 404 | Expected public visibility rule. Do not publish the fixture to fix it. |
| Port 3000 occupied | Stop your own conflicting server, or use `--port 3001` and update browser URLs. Keep 3100 free for Playwright. |
| Noise returns 200 with Insufficient Data | Check bucket, count, and dates. Two-sample Cloudberry and expired fixed fixtures are different from a failed read. |

For restore, stop all users of the database, preserve the failed file separately, copy a known-good closed backup to the selected path, and restart with `QUIET_CUE_DB_PATH` unchanged. Verify reads before presenting. There is no restore npm script, background repair, health endpoint, or guaranteed recovery-time target.

## Verification and Evidence

Run lint, build, typecheck, Node tests and optionally Chromium browser checks using [DEVELOPER_GUIDE.md](DEVELOPER_GUIDE.md). Build precedes typecheck on fresh setup because Next-generated types may be missing. Playwright owns port 3100 and writes failure traces/screenshots to `test-results/`; configuration does not guarantee an artifact exists for a successful test. Record actual V0.3.0 commands/results in [final verification](FINAL_VERIFICATION.md), and confirm that record is available before citing it. Do not infer test totals, Windows hardware execution, remote CI success or human approval from this runbook. See [OBSERVABILITY.md](OBSERVABILITY.md) for the Copilot-generated diagnostics added in this task and their bounded redaction contract.
