# Quiet Cue User Guide

## Release and Purpose

Quiet Cue V0.3.0 is the final course demonstration for Software Engineering Group 6, not a production service. It helps you compare study and work spaces without signing in. All default venues and historical feedback are Synthetic: fictional demonstration data, not collected or verified real-world evidence. Photos illustrate categories, not the named venues.

Your demonstrator starts the application at http://localhost:3000. Setup and recovery are covered in [RUNBOOK.md](RUNBOOK.md). The core experience uses a local database and local images; it does not require real source APIs. Optional Google Fonts requests can fail offline and installed fonts will be used instead. Installation and browser downloads should be completed before an offline demonstration.

## Find a Space

1. Open the catalog. A freshly initialized default dataset has 11 public spaces; one unpublished fixture is deliberately hidden.
2. Search by workspace name or area. Search updates automatically, ignores surrounding whitespace, and compares lowercase text. The input accepts up to 100 UTF-16 code units; some characters use more than one unit.
3. Choose a category, noise level, or cost, and check any required amenities. Every selected condition must match. An unchecked amenity means no requirement, not a requirement that it be unavailable.
4. Select **Quiet Study**, **Group Discussion**, or **Remote Work** to rank the remaining results. Select the same task again to remove it. Without a task, results are alphabetical.
5. Open a workspace card for details. **Back to results** restores the catalog search and filters carried by that link. The catalog URL can also be bookmarked or shared locally.

Use **Clear All Filters** to remove search, filters, and the task selection. Individual active-filter buttons remove just that condition.

## Understand Matches and Details

Task scores use the stored workspace attributes, not live conditions. Quiet Study favors quietness, outlets, and Wi-Fi. Group Discussion favors group suitability, moderate/lively noise, and Wi-Fi. Remote Work favors Wi-Fi, outlets, and quiet/moderate noise. Explanations list the attributes that contributed points. They are deterministic rules, not AI predictions or proof that a venue was verified.

Details show the address, category, description, noise, amenities, cost, opening hours, and provenance fields. **Unknown** means missing information, not **No** or **Not available**. Unknown amenities do not satisfy checked amenity filters or earn amenity points.

Default Synthetic records have unknown collection methods, verification dates, source URLs, and observation references. The Synthetic detail disclaimer explicitly states fictional demo data with no real-world collection or verification; a generic **Collected** statement is not evidence of real collection. This distinction has a [browser regression](../tests/browser/catalog.spec.ts). A valid verification date older than 90 UTC calendar days produces **May be outdated.** Missing dates do not trigger that warning, but are not evidence of freshness. Do not travel to a fictional venue or treat its opening hours as a real service promise.

## Read Historical Noise

On a detail page, find **Historical Noise Estimation**. Choose **Weekday** or **Weekend** and **Morning**, **Afternoon**, or **Evening**. These controls use UTC, not the device's local timezone:

| Period | UTC Hours |
| --- | --- |
| Morning | 06:00 to before 12:00 |
| Afternoon | 12:00 to before 18:00 |
| Evening | 18:00 to before 24:00 |

Feedback from 00:00 to before 06:00 is excluded. The estimate considers eligible approved feedback in the past 90 elapsed days for the selected bucket. The three-period overview shows all periods for the selected day type; it is calculated from feedback, not a decorative chart.

Read the sample count alongside the estimated level. Fewer than three samples gives **Insufficient Data**, not Quiet. Confidence is count-based: 3-4 samples are Low Confidence, 5-9 are Medium Confidence, and 10 or more are Higher Sample Confidence. These labels are not validated statistical accuracy.

**Last Updated** is the latest submission time among matching feedback; **Calculated At** is the calculation time. Neither is a live sensor reading. Historical estimates do not alter catalog task rankings. In a fresh default dataset, Cloudberry (ID 10) intentionally has two approved samples in each bucket and demonstrates Insufficient Data.

## Empty Results and Errors

- **No workspaces match your search.** Relax a requirement or clear all filters.
- An invalid bookmarked query can show a validation error. Clear filters or return to `/`.
- **Results temporarily unavailable.** Use **Retry** after the demonstrator has checked the local server and database.
- **Historical noise estimates temporarily unavailable.** Retry that section after recovery; catalog details and historical estimates have separate read paths.
- Missing or unpublished workspace IDs are not publicly accessible. Returning to the catalog is the expected response, not an invitation to publish the hidden record.
- Old fixed-date feedback may no longer match the 90-day window. Ask the demonstrator to follow the backed-up, stopped-server refresh procedure; changing controls cannot make expired data fresh.

There are no accounts, reservations, maps, live monitoring, or public feedback submissions in this release.

## Evidence Boundary

This guide was generated/assisted by GitHub Copilot in this task; tool/model version is Unverified and human modifications/review are Pending. See [AI provenance](AI_PROVENANCE.md). Current executed technical results belong in [final verification](FINAL_VERIFICATION.md) once available, not predicted test counts. Local benchmark and automated security/inventory results do not constitute a load study, human usability validation, legal/IP clearance or release approval.
