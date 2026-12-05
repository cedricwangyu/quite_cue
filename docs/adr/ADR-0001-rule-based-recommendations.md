# ADR-0001: Deterministic Rule-Based Recommendations

- Status: Retrospective Draft - Pending Human Confirmation
- Drafting date: 2026-12-04 (host: PST; matches requested 2026-12-04)
- Decision/meeting date: Unverified; drafting date is not a historical meeting date.
- Deciders: Pending confirmation by all three team members; names and signatures not supplied.
- Owner: Pending Team Confirmation

## Context

The course demonstration needs inspectable task recommendations from workspace attributes, including Unknown values. Current default records are Synthetic, not evidence of venue suitability. Existing [architecture notes](../ARCHITECTURE.md) describe the implementation, not a supplied or approved original ADR. This new record retrospectively describes code; it does not replace the unavailable original ADR-001 or certify SRS compliance.

## Decision

Retain the implemented deterministic scorer. Search and AND filters select candidates before ranking. There is no LLM, learned model, hosted inference, or historical-noise input to the ranker.

| Task | Attribute matches and points | Maximum |
| --- | --- | --- |
| Quiet Study | Quiet: 2; outlets = 1: 1; Wi-Fi = 1: 1 | 4 |
| Group Discussion | group-friendly = 1: 2; Moderate or Lively: 1; Wi-Fi = 1: 1 | 4 |
| Remote Work | Wi-Fi = 1: 2; outlets = 1: 2; Quiet or Moderate: 1 | 5 |

Unknown attributes earn no points. Explanations list only contributing attributes; zero returns `No verified task match.` The wording does not authenticate Synthetic attributes. With a task, sort by descending score, then lowercase name in fixed character order, then numeric ID. Without a task, scores/explanations are null and name/ID ordering applies. JavaScript lowercase conversion is not full linguistic Unicode case folding or fuzzy matching.

## Alternatives Considered

These are retrospective comparison options, not evidence that a historical team meeting evaluated them.

- LLM recommendations: flexible prose, but introduce inference dependencies, nondeterminism and unsupported explanations.
- Learned ranking: could adapt with validated data, but no real training dataset or accuracy evidence exists here.
- Alphabetical-only catalog: simplest, but would omit task-specific scoring.

## Consequences

Rules and explanations can be traced directly to attributes and tests. Changing a weight is an explicit behavior change requiring regression checks and team confirmation. No user profile or training pipeline is needed.

## Risks and Tradeoffs

Fixed weights encode assumptions rather than demonstrated user preferences. Missing data reduces scores, not necessarily real suitability. Synthetic examples cannot validate recommendation quality. Human understanding, requirement mapping and acceptance remain pending; no usability study is inferred.

## Related Requirements/Components

Implemented concerns: task selection, Unknown handling, stable ordering and truthful explanations. Formal SRS identifiers remain Unverified.

- [Scorer](../../src/lib/ranking.ts), [catalog service](../../src/server/catalog.ts), [input validation](../../src/lib/input.ts)
- [Ranking tests](../../tests/ranking.test.ts), [catalog tests](../../tests/catalog.test.ts)
- [Historical noise separation](ADR-0003-historical-noise.md), [correction log](../AI_CORRECTION_LOG.md)

Tests are evidence locations, not a claim that they were all rerun during this drafting task.
