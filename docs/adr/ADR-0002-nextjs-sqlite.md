# ADR-0002: Next.js on Node with Local SQLite

- Status: Retrospective Draft - Pending Human Confirmation
- Drafting date: 2026-12-04 (host: PST; matches requested 2026-12-04)
- Decision/meeting date: Unverified; no historical meeting date is asserted.
- Deciders: Pending confirmation by all three team members; names and signatures not supplied.
- Owner: Pending Team Confirmation

## Context

Quiet Cue is an installable local course application, not a static HTML export or production certification. The implementation already uses Next.js App Router, React and the built-in `node:sqlite` API. Historical [architecture notes](../ARCHITECTURE.md) are retained unchanged; this is a new retrospective draft, not reconstruction of the unavailable original ADR.

## Decision

Retain Next.js on the Node runtime and server-side SQLite. [Package configuration](../../package.json) requires Node `>=22.18.0`; that declaration is not proof that the minimum version was tested. [Runtime reads](../../src/server/database.ts) open `DatabaseSync` with `readOnly: true` and close connections after use. Public handlers export GET; team CLI commands perform validated transactional writes. A local path can be selected with `QUIET_CUE_DB_PATH`; it must not be exposed in responses/logs.

No hosted database, LLM service or Edge-runtime SQLite support is implemented. React client components do not directly access the database. Historical noise uses one read transaction and reference time for the overview. See [read-only API decision](ADR-0005-read-only-apis.md).

## Alternatives Considered

Retrospective comparison only; historical discussion is Unverified.

- Hosted relational database: may suit multi-instance deployment, but adds credentials, network dependencies and operational scope.
- Native SQLite npm binding: may offer different capabilities, but adds native installation dependencies.
- Static export: simpler hosting, but would not preserve the current server query/CLI-storage workflow.

## Consequences

Database access stays on the Node server and the demonstration can run locally without database hosting. Runtime and CLI responsibilities remain separate. Operators need a compatible Node version, correct working directory, recoverable database and explicit backup practices.

## Risks and Tradeoffs

Synchronous SQLite and full-result queries can block requests at larger scale. Local storage is not multi-instance hosting, an SLA or tested disaster recovery. Node may emit an SQLite ExperimentalWarning. `CREATE TABLE IF NOT EXISTS` is not general schema migration/repair. Windows instructions and configured CI are not executed Windows evidence. No production HTTPS or load-test result is asserted.

## Related Requirements/Components

Implemented concerns: local installation, server-only storage and read-only public access; formal requirement IDs remain Unverified.

- [Database](../../src/server/database.ts), [schema](../../src/server/schema.ts), [CLI seed](../../scripts/seed-demo.ts)
- [API tests](../../tests/api.test.ts), [noise API tests](../../tests/noise-api.test.ts)
- [Developer guide](../DEVELOPER_GUIDE.md), [runbook](../RUNBOOK.md), [historical verification](../VERIFICATION.md)

Current final-release checks belong in `docs/FINAL_VERIFICATION.md` when created, not in the old verification history.
