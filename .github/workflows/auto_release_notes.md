---
name: Auto Update Release Notes
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: false
  job-discriminator: ${{ github.run_id }}
on:
  release:
    types: [published]
  workflow_dispatch:
    inputs:
      backfill_all:
        description: 'Backfill release notes for ALL existing releases'
        required: false
        default: 'false'
permissions:
  actions: read
  contents: read
  copilot-requests: write
timeout-minutes: 60
model: sonnet
network:
  allowed: [defaults, github]
tools:
  bash: true
imports:
  - carlkidcrypto/shared-workflows/shared/auto-release-notes-core.md@e3c8f17974d590acbc50a16212b2837510ea45ef
---

# Auto Update Release Notes

Generate and overwrite GitHub release notes for `carlkidcrypto/os-specific-runner` from local git history and PR/issue references.

## Repo-Specific Behaviour

- **Run Modes**:
  - `release: published`: process only the triggering release tag.
  - `workflow_dispatch` with `backfill_all: true`: process all releases serially (oldest first), skipping any containing `<!-- PROTECTED -->`.
  - `workflow_dispatch` with `backfill_all: false` or unset: stop and explain that `backfill_all: true` is required for manual runs.
- **Base Tag Selection**: `<!-- BASE_TAG: <tag> -->` override → earlier stable release (for stable) or earlier release (for prerelease) → lower semver git tag → root commit. Never pick a prerelease base for a stable release if an earlier stable release exists.
- **Categories** (omit empty): `Features / Enhancements`, `Bug Fixes`, `Action / Core Logic` (`index.js`, `lib.js`, `action.yml`), `Tests` (`tests/index.test.js`), `Packaging / Build` (`dist/index.js`, `package.json`), `CI / Workflows`, `Documentation` (`README.rst`, `HOWTOAI.rst`, `docs/`, `CHANGELOG.md`), `Dependencies`, `Chores / Misc`.
- **Body Format**:
  1. 1–2 sentence user-focused summary + `Compared to: <base_tag_or_root_commit>`.
  2. `## Usage` block with `uses: carlkidcrypto/os-specific-runner@<tag>` (`linux`, `macos`, `windows` inputs) and release URL.
  3. Non-empty `## <Theme>` sections with `- <summary> (#PR or short hash)`.
  4. `**Full Changelog**: https://github.com/carlkidcrypto/os-specific-runner/compare/<base_tag>...<current_tag>`.
- **Constraints**: Do not push commits, open PRs, or edit repository files; overwrite the release body via `PATCH /repos/carlkidcrypto/os-specific-runner/releases/<release_id>` (or `update_release`) unless `<!-- PROTECTED -->` is present.
