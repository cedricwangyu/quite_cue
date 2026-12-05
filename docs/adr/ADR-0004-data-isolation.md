# ADR-0004: Synthetic Data Isolation and Publication Boundaries

- Status: Retrospective Draft - Pending Human Confirmation
- Drafting date: 2026-12-04 (host: PST; matches requested 2026-12-04)
- Decision/meeting date: Unverified; no historical meeting date is asserted.
- Deciders: Pending confirmation by all three team members; names and signatures not supplied.
- Owner: Pending Team Confirmation

## Context

Default demonstration data is exclusively Synthetic. Real-format templates and test-only real-marker fixtures support future validation; they are not collected evidence. Public APIs have no feedback submission or moderation workflow. The unavailable original ADR/SRS and existing histories are not reconstructed by this draft.

## Decision

Preserve `published` as the public visibility boundary and legacy workspace `is_demo` as the Synthetic marker. Feedback uses `is_synthetic` and `source_type`; validated imports require source/marker and workspace/feedback marker agreement. Runtime noise queries filter to the workspace marker, never combining Synthetic and real feedback in public estimates.

Workspace imports validate and upsert same-marker IDs in one transaction, preserving dependent feedback; opposite-marker conflicts and invalid batches roll back. Feedback imports insert rather than upsert, rejecting duplicate IDs/natural keys and mismatched/missing workspaces. `ON DELETE RESTRICT` protects dependencies. Approved real feedback requires a nonblank source reference; future real publication still needs actual authorized collection and human evidence review.

Synthetic lifecycle operations target Synthetic rows and use transactions. Clear deletes Synthetic feedback before Synthetic workspaces; retained dependencies/conflicts must fail rather than erase real data. These operations can still destroy custom Synthetic content and require backups/disposable paths.

## Alternatives Considered

Retrospective comparison only; historical team discussion is Unverified.

- Mix all sources with one label: simpler aggregation but misleading provenance and sample counts.
- Delete/reinsert workspace updates: simpler replacement but violates dependent-feedback preservation.
- Separate databases for each source: stronger physical separation but different operational/query complexity; current separation is logical, not physical.
- Publish validated real-format records without human review: validation cannot establish authenticity and is insufficient.

## Consequences

Demonstration labels remain explicit; tests may intentionally construct invalid or real-marker fixtures without representing field collection. CLI validation, database constraints and runtime filtering are distinct layers, not interchangeable approval mechanisms.

## Risks and Tradeoffs

Direct SQL can bypass import policy; schema checks do not enforce every cross-table marker relationship. The low-level estimator can return `mixed` without its source option, unlike the public service. Logical separation is not a separate storage/security tenant. Future real records need independently confirmed provenance, consent where applicable and human approval; none is supplied here.

## Related Requirements/Components

Implemented concerns: published-only access, source isolation, provenance fields and atomic lifecycle safety; formal requirement IDs remain Unverified.

- [Schema](../../src/server/schema.ts), [workspace validation](../../src/server/data-validation.ts), [feedback validation](../../src/server/feedback-validation.ts)
- [Workspace import](../../scripts/import-records.ts), [feedback import](../../scripts/import-feedback.ts), [Synthetic lifecycle](../../scripts/manage-synthetic.ts)
- [Import tests](../../tests/import.test.ts), [feedback import tests](../../tests/feedback-import.test.ts), [noise data tests](../../tests/noise-data.test.ts), [API tests](../../tests/noise-api.test.ts)
- [Correction log entry 6](../AI_CORRECTION_LOG.md), [technical debt](../TECHNICAL_DEBT.md)
