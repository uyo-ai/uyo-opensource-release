# Open-Source Governance & Hygiene Checklist

## 1. License Selection Matrix

| License | Best For | Key Trade-off |
| :--- | :--- | :--- |
| **MIT** (Default) | Agent Skills, code templates, CLIs, libraries seeking maximum adoption | Permissive, zero friction for commercial teams; no explicit patent clause |
| **Apache-2.0** | Enterprise frameworks, SDKs, brand-sensitive platforms | Adds explicit patent grant + trademark boundary + change-notice requirement |
| **GPL-3.0 / AGPL-3.0** | End-user applications intentionally enforcing copyleft | **Avoid for Agent Skills containing code templates** — legal teams block them over copyleft contamination fears |

## 2. Mandatory Repository Files

- [ ] `LICENSE` — Full license text with accurate copyright year & owner
- [ ] `.gitignore` — Covers OS junk (`.DS_Store`), secrets (`.env`, `.env.*`), build outputs (`dist/`, `build/`), dependencies (`node_modules/`, `.venv/`), test caches (`.pytest_cache/`, `__pycache__/`, `coverage/`)
- [ ] `README.md` — Value proposition in first 3 lines, install command, quick start, visuals, license (plus `README.zh-CN.md` if targeting Chinese + global developers)
- [ ] `CONTRIBUTING.md` — Branch naming, Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`), local verification commands, review bar
- [ ] `SECURITY.md` — Non-negotiable security invariants + private disclosure instructions (GitHub Private Vulnerability Reporting)
- [ ] `CODE_OF_CONDUCT.md` — Community expectations & enforcement
- [ ] `.github/PULL_REQUEST_TEMPLATE.md` — Checklist aligned with CI checks
- [ ] `.github/ISSUE_TEMPLATE/` — `bug_report.md`, `feature_request.md`, and `config.yml` pointing security reports to `SECURITY.md`
- [ ] `.github/workflows/ci.yml` — Automated tests across supported runtime versions + relative Markdown link verification

## 3. Pre-Publish Privacy & Security Gate

Run `node scripts/audit_release.mjs <repo-path>` and verify zero hits for:
- Hardcoded secrets (`sk-`, `ghp_`, `gho_`, `AKIA`, `BEGIN PRIVATE KEY`, bearer JWTs)
- Local machine paths (`/Users/<user>/`, `/home/<user>/`, `C:\Users\`)
- Personal emails or unregistered internal brand/product names
- Public git commit email leaking a private inbox (configure repo-local `<id>+<handle>@users.noreply.github.com`)
- Untracked build/test caches (`.pytest_cache`, `__pycache__`, `.DS_Store`, `node_modules`)
