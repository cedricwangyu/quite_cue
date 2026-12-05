# V0.3.0 Final Security Review

## Scope and Evidence

Prepared on December 4, 2026 PST (executions continued on December 5 UTC). This is an AI-assisted source review and local technical verification, not a penetration test, human approval or production security certification. Default records and feedback are Synthetic. Current outcomes are in [FINAL_VERIFICATION.md](FINAL_VERIFICATION.md); supplied historical V0.3 CI/Semgrep results remain separately labeled in [VERIFICATION.md](VERIFICATION.md).

## Controls and Dispositions

| Risk/control | Current implementation and evidence | Disposition for the local course demo |
| --- | --- | --- |
| SQL injection | Parameter binding, internal query allowlists, escaped literal LIKE and JavaScript lowercase; catalog/API injection-like tests retained | Mitigate; no arbitrary SQL interface |
| XSS | React inert text, no dangerous HTML rendering, HTTP(S) source validation, browser malicious-name regression and CSP | Mitigate; CSP is defense in depth, not proof of no XSS |
| Invalid input | Duplicate/unknown query keys rejected, enum allowlists, canonical safe IDs, 100 raw UTF-16-unit search limit, control characters rejected | Mitigate; Unicode normalization is intentionally not added |
| Unauthorized writes | Public routes export GET only; framework rejects write verbs; public SQLite connections are read-only; maintainer CLI writes require OS access | Mitigate; local OS privileges are the maintainer boundary, not an application RBAC system |
| Hidden data | Catalog/detail/noise service resolve published-only records; absent and hidden IDs share 404 | Mitigate; direct database access remains privileged |
| Imports/data loss | Strict full-field validation, matching Synthetic markers, unique feedback keys, FK RESTRICT, atomic rollback, dependency-preserving workspace upsert | Mitigate; CLI can replace Synthetic records, so stop/back up before destructive operations |
| API error leakage | Generic client 503; fixed-route JSON diagnostic event with allowlisted code only; regression injects path/SQL/unsafe error code | Fix now: remove raw exception messages from all three API catch blocks |
| Dependency advisories | Initial clean install found 1 high/1 critical package. cross-spawn locked 7.1.2 (override ^7.1.1); scoped minimatch 11.0.10 (override ^11.0.10). Clean installation, floor test, lint and audit repeated | Fix now; final audit zero known vulnerabilities, not a permanent guarantee |
| Security headers | CSP, nosniff, DENY, referrer/permissions policies, production HSTS and disabled X-Powered-By; configuration and production smoke checks | Mitigate; HTTP loopback does not exercise HTTPS/HSTS enforcement |
| CSP inline scripts/styles | `unsafe-inline` remains for Next hydration and current styles; `unsafe-eval` development-only. No request nonce pipeline | Accept with rationale for isolated local demo; nonce deployment deferred because rendering/proxy changes have regression cost |
| CSP fonts | Exactly Google stylesheet/font hosts allowed; other assets local. Font fallback works without network | Mitigate; no wildcard font/CDN permission. Historical font defect reproduction unavailable; current compatibility tested |
| No application rate limiting | Read-only small dataset; synchronous reads still consume resources | Accept for loopback classroom use only. Before public exposure, add measured gateway/application limits and abuse tests |
| Development origins | Existing dev config permits IPv4 development origins; production start does not use this setting | Mitigate by binding demo to 127.0.0.1 and using production mode. Do not expose dev server on untrusted networks |
| Development dependency compatibility | Scoped minimatch major override remains; ESLint 9 is reported unsupported by registry. Final zero-warning lint succeeds | Accept compatibility for this demo; defer coordinated ESLint/Next plugin migration, retain audit and floor checks |
| Secrets and logs | No application API secret is required; environment/database/test outputs excluded. Semgrep secrets pack included. API logs omit raw request/message/SQL/path | Mitigate; no claim of full Git-history or enterprise secret scanning. Maintainer CLI exceptions may contain local details and must not be publicly shared |
| Supply chain | npm ci uses committed lock/integrity, GitHub Actions pinned to commit SHAs, Semgrep version pinned in CI | Mitigate; live registry rules and packages remain external supply-chain trust. No signed SBOM or vendored rule snapshot |

## Actual Scans

- Full and production-only npm audits: zero known vulnerabilities after correction; [raw full audit](evidence/NPM_AUDIT.json).
- Semgrep OSS 1.186.0: the seven CI packs `p/default`, `p/typescript`, `p/react`, `p/nextjs`, `p/secrets`, `p/github-actions`, `p/owasp-top-ten`; 254 rules actually run against 38 source/config/script targets; zero findings and zero errors in the final report. [Raw scan](evidence/SEMGREP.json) lists targets.
- Default Semgrep ignores skipped 12 test paths; no authenticated Pro rules, supply-chain SAST rules, full dependency code scan or similarity scan were run. New diagnostics and evidence scripts are included. Registry pack contents can change.
- An initial scan had two JSX PartialParsing spans. Encoding ampersands as standard JSX entities preserved rendered headings; the final scan has no parsing errors. This is parser compatibility, not an application vulnerability finding.
- Successful scans cannot establish absence of vulnerabilities. Windows-specific advisory exploitation was not reproduced on macOS; corrected dependency ranges and compatibility were verified locally.

## Human Gates and Deployment Boundary

All three members must confirm security risk acceptance, component ownership and code-review sign-off. Current technical gates do not approve real-data publication. Before Internet deployment, add authentication/authorization for any future writes, rate limiting, request correlation, retention/privacy policy, HTTPS checks, persistence/backup design and actual load/abuse testing. See [TECHNICAL_DEBT.md](TECHNICAL_DEBT.md), [OBSERVABILITY.md](OBSERVABILITY.md) and [ACCOUNTABILITY_DRAFT.md](ACCOUNTABILITY_DRAFT.md).