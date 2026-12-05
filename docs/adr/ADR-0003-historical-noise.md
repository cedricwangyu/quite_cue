# ADR-0003: Historical Noise Estimates, Not Live Sensing

- Status: Retrospective Draft - Pending Human Confirmation
- Drafting date: 2026-12-04 (host: PST; matches requested 2026-12-04)
- Decision/meeting date: Unverified; no historical meeting date is asserted.
- Deciders: Pending confirmation by all three team members; names and signatures not supplied.
- Owner: Pending Team Confirmation

## Context

The historical panel extends the catalog with period-specific illustrative estimates. All default workspaces and feedback are Synthetic. No microphone sensing, field collection, public feedback submission, ML prediction or human authenticity review is established. Historical noise must not silently alter existing task ranking.

## Decision

Retain the independent `NoiseEstimationService`. For a public workspace, use approved feedback matching its Synthetic marker, within the default rolling 90 elapsed days, inclusive of both endpoints. Valid observation/submission times must not exceed the reference time; real feedback without a nonblank reference is excluded. Observation time selects the exact UTC bucket; do not pool neighboring buckets.

| Dimension | Implemented rule |
| --- | --- |
| Day | Weekday: Monday-Friday; Weekend: Saturday/Sunday, UTC |
| Period | Morning: [06:00,12:00); Afternoon: [12:00,18:00); Evening: [18:00,24:00); before 06:00 excluded |
| Ordinal score | Quiet = 1; Moderate = 2; Lively = 3 |
| Estimate | Fewer than 3 samples: null mean/level; otherwise arithmetic mean |
| Level | Mean < 1.5: Quiet; 1.5 <= mean < 2.5: Moderate; mean >= 2.5: Lively |
| Count label | 0-2: Insufficient Data; 3-4: Low Confidence; 5-9: Medium Confidence; 10+: Higher Sample Confidence |

The API defaults to Weekday/Morning and returns `{ estimate, overview, notices }`. The overview uses one read snapshot/reference time. `calculatedAt` is computation time; `lastUpdated` is latest eligible submission time, not latest sensor reading. No estimate enters the ranker.

## Alternatives Considered

Retrospective comparison only; no historical deliberation is claimed.

- Live sensing: would require hardware/privacy/permission work and validated measurements outside this scope.
- Learned prediction: lacks real training and accuracy evidence.
- Pool all periods/sources: yields more samples but loses exact-bucket meaning and provenance isolation.
- Use historical means in ranking: changes existing recommendation semantics and requires separate approval/tests.

## Consequences

Insufficient data is valid output, not a service failure. The UI must preserve historical/Synthetic notices. Fixed fixtures age out; repeatability requires seed, UTC reference time and ordered workspace list, not seed alone.

## Risks and Tradeoffs

An ordinal mean assumes equal spacing/weighting. UTC may not match venue-local usage. Count labels are not calibrated statistical confidence or validated predictive accuracy. The public service isolates sources, but the exported low-level `estimateNoise` helper can report `mixed` if callers omit `isSynthetic`; internal callers must preserve the service boundary. Format validation is not authenticity verification.

## Related Requirements/Components

Implemented concerns: historical-only estimates, exact buckets, insufficient-data disclosure and unchanged ranking; formal requirement IDs remain Unverified.

- [Estimator](../../src/server/noise-estimation.ts), [bucket definitions](../../src/lib/noise.ts), [history UI](../../src/components/noise-history.tsx)
- [Estimator tests](../../tests/noise-estimation.test.ts), [API isolation tests](../../tests/noise-api.test.ts), [browser tests](../../tests/browser/noise.spec.ts)
- [Noise specification notes](../NOISE_ESTIMATION.md), [data isolation](ADR-0004-data-isolation.md)
