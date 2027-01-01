---
name: Docs Continuous Improvement
on:
  workflow_dispatch:
  schedule:
    - cron: "0 0 */3 * *"
  skip-if-match:
    query: 'is:pr is:open head:automation/docs-continuous-improvement label:documentation label:automated-pr'
permissions:
  actions: read
  contents: read
  copilot-requests: write
timeout-minutes: 45
model: sonnet
network:
  allowed: [defaults, github, node, "github.community"]
imports:
  - carlkidcrypto/shared-workflows/shared/docs-continuous-improvement-core.md@f28e00b87100cb559f0d890f66eeca8c5e347b1c
  - carlkidcrypto/shared-workflows/shared/pr-preflight-checklist.md@f28e00b87100cb559f0d890f66eeca8c5e347b1c
tools:
  github: false
  edit:
  bash: true
steps:
  - name: Pre-fetch and run docs audit
    run: |
      mkdir -p /tmp/gh-aw/agent
      if [ -f ".github/scripts/audit_docs.py" ]; then
        cp .github/scripts/audit_docs.py /tmp/gh-aw/agent/audit_docs.py
      elif ! curl -fsSL --retry 5 --retry-delay 2 --retry-all-errors \
        "https://raw.githubusercontent.com/carlkidcrypto/shared-workflows/75599aad2a535029909b7e47909b9a53e7e028c3/scripts/audit_docs.py" \
        -o /tmp/gh-aw/agent/audit_docs.py; then
        rm -f /tmp/gh-aw/agent/audit_docs.py
        echo "Audit unavailable: failed to fetch audit_docs.py" > /tmp/gh-aw/agent/docs_audit.txt
      fi
      if [ -f /tmp/gh-aw/agent/audit_docs.py ]; then
        python3 /tmp/gh-aw/agent/audit_docs.py > /tmp/gh-aw/agent/docs_audit.txt 2>&1 || true
      fi
---

# Documentation Continuous Improvement

Review and improve repository documentation gradually over time.

## Scope

Audit and improve:

- `README.rst`
- `HOWTOAI.rst`
- `docs/**`
- JSDoc comments and inline documentation in `index.js` and `lib.js`
- `action.yml` input descriptions where clearly incorrect or missing

## Goals

- Fix typos, grammar, and broken wording
- Fix inaccurate or misleading statements
- Improve clarity where current text could cause user confusion
- Add or correct missing/incorrect JSDoc comments for exported functions in `lib.js` (`formatShell`, `getTempWorkingDir`, `fileExtensions`, `builtInShells`)
- Keep edits small and focused each run (no massive rewrites)

## Constraints

- Do not change API behavior or runtime logic; documentation-only edits
- Do not edit `dist/index.js` — it is a generated bundle and must never be edited directly
- Avoid changing generated artifacts
- If no meaningful improvements are found, do not edit files

## Pull Request

If changes are made, create or update one PR:

- Branch: `automation/docs-continuous-improvement`
- Base: `main`
- Title style: `[docs-improvement] <short summary>`

PR body must include:

- Files updated
- Types of improvements (typos, clarifications, JSDoc comments, etc.)
- Any follow-up documentation gaps discovered

## Pre-Computed Audit

- Read `/tmp/gh-aw/agent/docs_audit.txt` first (generated before the agent started) instead of curling external scripts.
- If `/tmp/gh-aw/agent/audit_docs.py` is present, re-run `python3 /tmp/gh-aw/agent/audit_docs.py` locally after edits to verify zero regressions.
