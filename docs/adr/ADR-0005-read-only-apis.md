# ADR-0005: Read-Only Public APIs and Redacted Failures

- Status: Retrospective Draft - Pending Human Confirmation
- Drafting date: 2026-12-04 (host: PST; matches requested 2026-12-04)
- Decision/meeting date: Unverified; no historical meeting date is asserted.
- Deciders: Pending confirmation by all three team members; names and signatures not supplied.
- Owner: Pending Team Confirmation

## Context

The local catalog needs public reads, not accounts, submissions or public mutation. Untrusted queries and failed storage reads must not expose unpublished records or internal details. This retrospective draft records the implementation, not historical team approval.

## Decision

Retain GET exports for `/api/workspaces`, `/api/workspaces/[id]` and `/api/workspaces/[id]/noise-estimate` on Node. Next supplies HEAD/OPTIONS handling and rejects unsupported mutation methods with 405; GET-only exports do not mean HEAD is forbidden. Public connections are read-only; team CLI writes are separate.

Validate IDs/enums/query parameters, use bound SQL values/internal allowlists, and enforce published-only reads. Noise queries reject unknown/duplicate parameters. Return generic 400/404/503 errors and `no-store` responses. Keep catalog-local loading instead of a global loading Suspense boundary that historically streamed 200 before detail Not Found.

Caught non-input API failures call the diagnostics helper with fixed route templates. Its JSON event retains only an allowlisted error code, route, event and status; no raw exception/path/query/SQL/stack is included. It is not a general sanitizer for arbitrary route strings or global process logging.

## Alternatives Considered

Retrospective comparison only; historical deliberation is Unverified.

- Public write/feedback endpoints: require authentication, authorization and moderation outside current scope.
- Raw exception responses/logging: easier diagnosis but leaks private details.
- General root loading boundary: useful streaming, but historically conflicted with actual detail 404 status.

## Consequences

Reads and team maintenance remain distinct. Errors are safe but less diagnostic. Missing data, empty results and Insufficient Data must not be treated as read failures. Framework method behavior needs HTTP-level tests beyond direct handler calls.

## Risks and Tradeoffs

Diagnostics do not cover the server-rendered detail failure path and have no timestamps, request IDs, metrics or alerts. Security headers are defense-in-depth, not a security certification: CSP permits inline scripts/styles, production HTTPS/HSTS behavior is not established by local HTTP, and optional Google Fonts remain external requests. No rate limiting or internet-facing deployment approval is inferred.

## Related Requirements/Components

Implemented concerns: read-only public access, safe errors, visibility and actual 404; formal requirement IDs remain Unverified.

- [Catalog route](../../src/app/api/workspaces/route.ts), [detail route](../../src/app/api/workspaces/%5Bid%5D/route.ts), [noise route](../../src/app/api/workspaces/%5Bid%5D/noise-estimate/route.ts)
- [Diagnostics](../../src/server/diagnostics.ts), [diagnostics tests](../../tests/diagnostics.test.ts), [API tests](../../tests/api.test.ts), [noise API tests](../../tests/noise-api.test.ts)
- [Security config](../../next.config.ts), [security tests](../../tests/security-headers.test.ts), [observability](../OBSERVABILITY.md), [correction log](../AI_CORRECTION_LOG.md)
