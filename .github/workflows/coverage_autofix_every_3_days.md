---
name: Coverage Autofix Every 3 Days
on:
  schedule:
    - cron: "0 9 */3 * *"
  workflow_dispatch:
  skip-if-match:
    query: 'is:pr is:open head:automation/coverage-autofix-every-3-days label:automated-pr'
permissions:
  actions: read
  contents: read
  copilot-requests: write
safe-outputs:
  create-pull-request:
    title-prefix: "[coverage-autofix] "
    base-branch: main
  add-labels:
    target: "*"
    allowed: [coverage, tests, javascript]
    max: 3
timeout-minutes: 45
model: sonnet
network:
  allowed: [defaults, node]
tools:
  github: false
  edit:
  bash: true
imports:
  - carlkidcrypto/shared-workflows/shared/copilot-defaults.md@f28e00b87100cb559f0d890f66eeca8c5e347b1c
  - carlkidcrypto/shared-workflows/shared/safe-outputs-pr.md@f28e00b87100cb559f0d890f66eeca8c5e347b1c
  - carlkidcrypto/shared-workflows/shared/codecov-coverage.md@f28e00b87100cb559f0d890f66eeca8c5e347b1c
  - carlkidcrypto/shared-workflows/shared/pr-preflight-checklist.md@f28e00b87100cb559f0d890f66eeca8c5e347b1c
---

# Coverage Checks And Suggested Fixes

Run a JavaScript coverage check for `carlkidcrypto/os-specific-runner` and open a minimal, scoped PR when statement or branch coverage is below 99% or reliability gaps exist.

## Repo-Specific Procedure

1. Read `/tmp/gh-aw/agent/codecov/summary.md` first (focus on `index.js` and `lib.js`).
2. Confirm locally with `npm install && npm test` (Jest writes `coverage/lcov.info` and a text summary).
3. Add targeted `describe`/`test` cases in `tests/index.test.js` (and minimal fixes in `lib.js`/`index.js` only if uncovered bugs are found).
4. **Never edit `dist/index.js` directly** — it is a generated bundle; note in the PR body that `npm run build` must be run before merging.

## Pull Request Output

- Branch: `automation/coverage-autofix-every-3-days` | Base: `main` | Title: `[coverage-autofix] <short summary>`
- Labels: `coverage`, `tests`, `javascript` (best-effort; do not fail if labeling fails).
- Body: overall coverage before/after, per-file changes for `index.js` and `lib.js`, tests added/updated, and reminder to run `npm run build`.
