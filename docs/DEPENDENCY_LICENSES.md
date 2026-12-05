# Dependency Licenses and IP Review

## Status and Method

**Engineering inventory complete; human legal/IP clearance pending.** Prepared December 4 PST / December 5 UTC, 2026. No license is inferred from a package name. `npm run licenses:inventory` reads the actual committed lockfile's license/version fields and installed package top-level LICENSE/COPYING/NOTICE/ThirdParty files. It produces [DEPENDENCY_INVENTORY.json](evidence/DEPENDENCY_INVENTORY.json) and [THIRD_PARTY_NOTICES.txt](evidence/THIRD_PARTY_NOTICES.txt), preserving source paths and original texts.

The executed inventory covers 402 lock entries, 352 installed packages, 345 notice files, and zero missing license metadata. These include optional OS binaries not installed here; metadata completeness is not license-text completeness or legal approval. No separate legal license scanner, code similarity scanner, training-data attribution analysis or human IP review was performed. Regenerate after dependency changes; do not treat this timestamped snapshot as permanent compliance.

## Direct Dependencies

| Package | Locked version | Declared license | Information/text source | Notice consideration |
| --- | --- | --- | --- | --- |
| next | 16.4.5 | MIT | Installed package.json; license.md | Preserve copyright and permission text when distributing copies/substantial portions |
| react | 19.3.1 | MIT | Installed package.json; LICENSE | Preserve license/copyright |
| react-dom | 19.3.1 | MIT | Installed package.json; LICENSE | Preserve license/copyright |
| lucide-react | 0.468.0 | ISC | Installed package.json; LICENSE | Preserve ISC permission/copyright; text acknowledges Feather/MIT portions |
| @playwright/test | 1.65.0 | Apache-2.0 | Installed package.json; LICENSE and NOTICE | Preserve Apache text and applicable NOTICE; development tool, not runtime app feature |
| @types/node | 22.20.5 | MIT | Installed package.json; LICENSE | Preserve license if redistributed |
| @types/react | 19.3.0 | MIT | Installed package.json; LICENSE | Preserve license if redistributed |
| @types/react-dom | 19.3.0 | MIT | Installed package.json; LICENSE | Preserve license if redistributed |
| eslint | 9.39.5 | MIT | Installed package.json; LICENSE | Preserve license if redistributed; support lifecycle is separate from licensing |
| eslint-config-next | 16.4.5 | MIT | Lock and installed package.json | No top-level LICENSE file found; package-specific text attribution requires human confirmation before binary/tool distribution |
| typescript | 5.9.3 | Apache-2.0 | LICENSE.txt; ThirdPartyNoticeText.txt | Preserve license and third-party notices when redistributed |

## Necessary Indirect and Special Obligations

The inventory lists every locked package/version rather than hiding indirect dependencies behind a direct-only table. Important cases:

| Package(s) | Version | Declared license/source | Review obligation and remaining uncertainty |
| --- | --- | --- | --- |
| cross-spawn | 7.1.2 | MIT; lock/installed LICENSE | Preserve text; upgraded for advisory correction |
| scoped minimatch | 11.0.10 | BlueOak-1.0.0; lock/installed LICENSE | Preserve Blue Oak notice; previous historical version/license claims must not override actual metadata |
| sharp | 0.35.5 | Apache-2.0; installed notices | Review third-party image processing/native dependencies in any distributed runtime |
| @img/sharp-libvips-* | 1.3.4 | LGPL-3.0-or-later; lock and installed darwin-arm64 notices | LGPL binary/source/relinking obligations may apply to distribution. Do not conclude the whole app must be LGPL or that obligations vanish because dependency is indirect |
| @img/sharp-wasm32 | 0.35.5 | Apache-2.0 AND LGPL-3.0-or-later AND MIT; lock | Optional package not installed on this platform; review actual payload before packaging |
| @img/sharp-win32-* | 0.35.5 | Apache-2.0 AND LGPL-3.0-or-later; lock | Windows payload not exercised or license-text verified here |
| playwright / playwright-core | 1.65.0 | Apache-2.0; installed LICENSE/NOTICE/ThirdPartyNotices | Preserve applicable notices; browser binaries have additional upstream notices outside npm package inventory |
| axe-core | 4.14.0 | MPL-2.0; lock/installed package notices | File-level copyleft obligations for redistributed covered modifications need human review; no modification made here |
| caniuse-lite | 1.0.30001823 | CC-BY-4.0; lock/installed notices | Attribution/license/change-indication requirements need review for redistributed data |
| argparse | 2.0.1 | Python-2.0; lock/installed LICENSE | Preserve relevant Python license notices |

Other declarations include MIT, Apache-2.0, ISC, BSD-2/3-Clause, CC0-1.0 and 0BSD. Exact group counts and source files are in the JSON. Retained texts improve handoff evidence but do not prove a future production bundle contains all required attribution. Reinstalling from npm retains upstream package texts; this repository does not distribute node_modules or a prebuilt platform runtime.

## Images, Fonts and Project IP

- Five local category images have original CDN URLs in [SOURCES.md](../public/images/SOURCES.md). They are illustrative, not photos of fictional venues or provenance evidence. Photographer names, canonical photo-page records and separate property/model releases are not established.
- Official `https://unsplash.com/license` retrieval returned HTTP 401 in this preparation. No successful license-page review or asset-specific rights clearance is claimed. All three members must check applicable terms and attribution, recognizable people/property/artwork/trademarks, and intended distribution before broader public release. Replace assets if rights cannot be confirmed.
- Google Fonts is requested by CSS, with offline installed-font fallback. The npm inventory does not cover externally served fonts. Confirm font family licenses and redistribution obligations before self-hosting or distributing font binaries.
- Existing source authorship and similarity are not proven by test success. No project-wide copyright similarity scan ran. No new project license or copyright header was invented. Team members must confirm authority to distribute the repository and any course-provided materials separately.

## Pending Human Checklist

All three members must confirm: actual distributed artifact boundaries; MIT/ISC/Apache notices; optional native LGPL obligations; MPL/CC-BY requirements; missing package text; Playwright/browser notices; font terms; image rights/attribution; source authorship and IP provenance. Record actual names, observations and approval only after review. These remain Pending, not automatically approved by this inventory.