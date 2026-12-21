# Release Tools

Standardized automation and validation utilities for managing releases, version bumps, and documentation checks across `os-specific-runner`.

## Overview

The `release_tools/` directory delegates version bumping to the unified `carlkidcrypto/shared-workflows` engine (`scripts/bump_version.py`) via a thin local shim (`release.sh`) configured by `release_tools/release_config.json`.

## Available Tools

### `release.sh`

Thin consumer shim (`shared-workflows/scripts/bump_version_shim.sh`, pinned to `a4fd4c862d701ebca58944ad31ec99267c5dcda1`) that delegates version bumps to `shared-workflows/scripts/bump_version.py` using `release_tools/release_config.json`.

- **Validation**: Supports SemVer-compliant Calendar Versioning (CalSemVer, e.g. `2026.12.15` for stable releases, `2026.12.15-beta.0` for pre-releases without leading zeroes) and Semantic Versioning.
- **Auto-detection**: Automatically extracts the current version from `package.json` (`version_source` in `release_config.json`).
- **Safety checks**:
  - Updates version strings and `v`-prefixed tags across `package.json`, `package-lock.json`, `README.rst`, `sphinx_docs_build/source/conf.py`, `sphinx_docs_build/source/software_requirements.rst`, and other tracked non-excluded files.
  - Leaves historical files (e.g. `CHANGELOG.md`), dependency caches, test fixtures (`tests/**`), and build dists intact.
  - Runs `black --check sphinx_docs_build/source/conf.py` and configured `verify_commands` (`npm test -- --silent`, `npm run build`) when `--verify` is passed.

### `release_config.json`

Repository-specific configuration consumed by `bump_version.py` (`version_source`, `excludes`, `semver_files`, `extra_files`, and `verify_commands`).

### Command-Line Usage

```bash
# Preview changes without modifying files
./release_tools/release.sh --dry-run 2026.12.15

# Bump version and automatically verify tests and bundle build
./release_tools/release.sh --verify 2026.12.15

# Bump version directly
./release_tools/release.sh 2026.12.15

# Emit machine-readable JSON output
./release_tools/release.sh --dry-run --json 2026.12.15
```

### Options

| Flag | Long Option | Description |
| :--- | :--- | :--- |
| `-n` | `--dry-run` | Shows files that would be modified without writing changes. |
| `-v` | `--verify` | Runs `black --check` on `conf.py`, Jest tests, and `@vercel/ncc` production build. |
| | `--json` | Emits machine-readable JSON output. |
| `-h` | `--help` | Displays help message and examples. |

### Environment Variables

| Variable | Default | Description |
| :--- | :--- | :--- |
| `SHARED_WORKFLOWS_DIR` | `../shared-workflows` (sibling checkout) | Path to a local clone of `carlkidcrypto/shared-workflows` containing `scripts/bump_version.py`. |
| `SHARED_WORKFLOWS_SHA` | `a4fd4c862d701ebca58944ad31ec99267c5dcda1` | Pinned `shared-workflows` commit SHA recorded by the shim. |

---

## Managed File Touchpoints

When running `release.sh` in `os-specific-runner`, the following files are synchronized:

1. `package.json` &mdash; Node.js package version (`"version": "<VER>"`)
2. `package-lock.json` &mdash; npm lockfile dependency & package root version
3. `sphinx_docs_build/source/conf.py` &mdash; Sphinx documentation release variable (`release = "v<VER>"`)
4. `sphinx_docs_build/source/software_requirements.rst` &mdash; Versioned documentation archive path example in `[DOCS-04]`
5. `README.rst` &mdash; Badges and action usage examples

### Excluded Files

The following files are intentionally excluded from version bump scripts:
- `CHANGELOG.md` &mdash; Maintained by release workflow
- `node_modules/**`, `dist/**`, `coverage/**` &mdash; Build and test artifacts
- `docs/**` &mdash; Built documentation deployment artifacts
- `sphinx_docs_build/landing/**` &mdash; Landing page and version matrix
- `.github/workflows/auto_release_notes.md`, `tests/**` &mdash; Release notes template and unit test fixtures

---

## Standard Release Checklist

1. **Create a release branch or worktree**:
   ```bash
   git checkout -b chore/bump-v2026.12.15
   ```
2. **Execute version bump with verification**:
   ```bash
   ./release_tools/release.sh --verify 2026.12.15
   ```
3. **Inspect the git status and diff**:
   ```bash
   git diff
   ```
4. **Stage updated files, commit, and push**:
   ```bash
   git add package.json package-lock.json README.rst sphinx_docs_build/source/conf.py sphinx_docs_build/source/software_requirements.rst
   git commit -m "chore: bump version to 2026.12.15"
   git push -u origin chore/bump-v2026.12.15
   ```
5. **Open Pull Request**:
   - Open a PR targeting `main`.
   - Wait for maintainer review and merge.
