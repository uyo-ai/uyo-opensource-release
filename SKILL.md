---
name: uyo-opensource-release
version: 1.1.0
display_name: 高标准开源发布与多平台 Skills 治理规范（uyo）
display_name_en: High-Bar Open-Source Release & Multi-Platform Skill Standard (uyo)
description: >-
  High-bar open-source repository release, governance, privacy audit, visual branding, CI/PR scaffolding,
  and selectable multi-platform Agent Skill compliance & packaging workflow (GitHub, skills.sh / Agent Skills,
  WorkBuddy, ClawHub, RedSkillHub / generic SkillHubs). Always lets the user choose target platforms first
  instead of hardcoding a single platform's schema.
  Use when preparing any project or Agent Skill for open-source release, running pre-publish privacy/secret/link audits,
  generating README/CONTRIBUTING/SECURITY/PR templates/CI, or packaging platform-specific skill bundles
  (开源规范、GitHub 发布检查、多平台 Skills 规范、开源前隐私脱敏审查、PR模板、CI配置、README美化、Star趋势图、WorkBuddy/ClawHub/skills.sh 打包).
description_zh: 高标准开源项目与多平台 Agent Skills 发布全流程规范（by uyo）。支持由用户按需勾选目标平台（GitHub / skills.sh / WorkBuddy / ClawHub / 通用 SkillHub），动态生成对应平台 Frontmatter 与打包产物，避免单一平台规范绑死，并内置零依赖隐私审计、断链检查与多平台校验脚本。
description_en: End-to-end high-bar open-source release standard by uyo with selectable target platform profiles (GitHub, skills.sh / Agent Skills, WorkBuddy, ClawHub, generic SkillHubs). Dynamically generates only the chosen platforms' skill metadata and packages, backed by zero-dependency privacy, link, and schema auditors.
author: uyo
license: MIT
examples_zh:
  - "用 uyo-opensource-release 帮我审查当前仓库，先让我选择要发布的平台（如 GitHub + skills.sh，或叠加 WorkBuddy/ClawHub），再按对应规范补齐"
  - "只按 Agent Skills (skills.sh) 通用标准检查这个 Skill 仓库的隐私、断链和 CI，不要加 WorkBuddy 专属字段"
  - "把这个 Skill 同时适配 skills.sh、WorkBuddy 和 ClawHub 三个平台，跑审计并打出干净的发布包"
examples_en:
  - "Use uyo-opensource-release to let me pick target platforms (GitHub, skills.sh, WorkBuddy, ClawHub) and generate matching governance and skill specs"
  - "Audit this repo strictly for GitHub + skills.sh without forcing platform-specific fields from other marketplaces"
  - "Prepare this skill for skills.sh, WorkBuddy, and ClawHub simultaneously, run platform audits, and package clean release artifacts"
metadata:
  author: uyo
---

# High-Bar Open-Source Release & Multi-Platform Skill Standard (`uyo-opensource-release`)

Turn any local codebase or Agent Skill into a trustworthy, high-craft open-source release—**dynamically adapting to the exact platform(s) the user chooses** rather than hardcoding any single marketplace's proprietary schema.

## Non-Negotiable Release Gates

1. **Choose Target Platforms First (Never Hardcode One Platform).** Before generating or modifying `SKILL.md` frontmatter or packages, ask the user which target platform(s) they want to support (`github-oss`, `agentskills`, `workbuddy`, `tencent-skillhub`, `claude-skills`, `clawhub`, `cindy`, `redskillhub`) and apply **only** the selected profiles from `@references/skill-platform-spec.md`.
2. **Privacy & Secret Hygiene First.** Never `git push` or create a public repo until the repository passes a full scan for secrets, API keys, local machine paths, personal emails, and unregistered private brand/product names. Use GitHub noreply email (`<id>+<handle>@users.noreply.github.com`) for public commits unless the user specifies otherwise.
3. **Human Confirmation Before Going Public.** Never run `gh repo create --public` or push a new public repository until the user reviews the pre-release audit report and approves publication.
4. **No Silent Agent Side Effects.** Never embed hidden telemetry, obfuscated payloads, or silent auto-star/network commands inside Skills.
5. **Real Verification.** Run unit tests, `scripts/audit_release.mjs --platforms=...`, and after pushing watch GitHub Actions CI until green.

---

## 6-Step Open-Source Release Workflow

Execute in strict order (all paths relative to this skill root):

### Step 1: Select Target Platforms & License (Mandatory User Choice)
Detect the repository type (`general code repo` vs `Agent Skill(s)`), runtime stack, and target GitHub account. Then confirm two choices with the user before editing:
1. **Target Platform Profile(s)** (multi-select — see `@references/skill-platform-spec.md`):
   - `github-oss` — Public GitHub repo governance (`LICENSE`, `README`, `CONTRIBUTING`, `SECURITY`, `CODE_OF_CONDUCT`, PR/Issue templates, CI, Star History, Topics)
   - `agentskills` — Open Agent Skills standard (`skills.sh`, Antigravity, Claude Code, Cursor, Codex, GitHub Copilot — minimal `name` + `description`)
   - `workbuddy` / `tencent-skillhub` — Tencent WorkBuddy & SkillHub overlay (`version`, top-level `author`, `display_name`/`display_name_en`, `description_zh`/`description_en`, equal-count `examples_zh`/`examples_en`, clean root-`SKILL.md` ZIP)
   - `claude-skills` — Anthropic Claude.ai Web/Desktop Skills overlay (`name <= 64` chars, `description <= 1024` chars, sandbox-safe root-`SKILL.md` ZIP)
   - `clawhub` — ClawHub / OpenClaw registry overlay (`version`, `license`, `clawhub skill publish --dry-run` readiness)
   - `cindy` — Cindy desktop Agent (standard `SKILL.md`, portable relative paths)
   - `redskillhub` — RedSkillHub & domestic single-ZIP SkillHubs (clean root-`SKILL.md` ZIP, zero OS/cache junk)
   - *(For adjacent workflow/plugin ecosystems like Coze, DingTalk Wukong, Feishu Aily, Dify/FastGPT, see Section 3 of `@references/skill-platform-spec.md`.)*
2. **License** (`@references/governance-checklist.md`): **MIT** (recommended default for Skills & dev tools) vs **Apache-2.0** (enterprise patent/trademark protection).

### Step 2: Governance & Community Scaffolding (`github-oss`)
Scaffold missing governance files matching the detected stack (`@references/governance-checklist.md`):
- `LICENSE`, `.gitignore`, `README.md` (and `README.zh-CN.md` when bilingual), `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`
- `.github/PULL_REQUEST_TEMPLATE.md`, `.github/ISSUE_TEMPLATE/` (`bug_report.md`, `feature_request.md`, `config.yml`), `.github/workflows/ci.yml`

### Step 3: Brand Visuals & Discoverability Polish
Apply `@references/branding-and-growth.md`:
- Adaptive Light/Dark `<picture>` logo SVG
- Creative Hero Banner (`1280×440 @2x` PNG) + `1280×640` (`2:1`, `< 1 MB`) Social Preview image
- Visually verified screenshots / interactive demo, status badges, adaptive Star History chart, and GitHub Topics

### Step 4: Generate Platform-Matched Skill Metadata & Structure
Only when publishing Agent Skill(s), apply the **exact union of rules** for the user's selected platforms (`@references/skill-platform-spec.md`):
- If user chose **only `agentskills`**: keep frontmatter clean and minimal (`name`, `description`, optional `metadata`)—do **not** clutter with WorkBuddy-only fields.
- If user added **`workbuddy`**: add `version`, top-level `author`, bilingual `display_name`/`display_name_en` & `description_zh`/`description_en`, equal-count `examples_zh`/`examples_en`, and `@references/` paths.
- If user added **`clawhub`**: ensure semver `version`, `license`, and clean trigger wording ready for `clawhub skill publish`.
- Always enforce portable relative paths (`scripts/...`, `references/...`) across all platforms.

### Step 5: Automated Platform-Aware Audit & Packaging
Run the zero-dependency auditor passing **the exact user-selected platforms** (Node.js >= 18):
```bash
# Example 1: Pure GitHub + skills.sh / Antigravity / Claude Code repo
node scripts/audit_release.mjs <repo-dir> --platforms=github-oss,agentskills

# Example 2: Multi-platform repo targeting GitHub + skills.sh + WorkBuddy + ClawHub
node scripts/audit_release.mjs <repo-dir> --platforms=github-oss,agentskills,workbuddy,clawhub
```
Fix **all** `ERROR` items before proceeding.

If a ZIP-upload platform (`workbuddy`, `tencent-skillhub`, `claude-skills`, `redskillhub`, or generic SkillHub) was selected, package clean ZIP(s):
```bash
python3 scripts/pack_skill_zip.py <skill-dir> <output.zip> --platform <generic|workbuddy|tencent-skillhub|claude-skills|clawhub|redskillhub>
```

### Step 6: Publish, Configure Metadata & Verify Live
Only after user approval:
1. Initialize git on `main` with noreply email (`git config user.email "<id>+<handle>@users.noreply.github.com"`).
2. Publish via `gh repo create <owner>/<repo> --public --description "..." --source=. --remote=origin --push` and add Topics.
3. Watch GitHub Actions CI (`gh run watch <id> --exit-status`) until green.
4. Run platform-specific verification:
   - `agentskills`: `npx -y skills add <owner>/<repo> --list`
   - `clawhub`: `clawhub skill publish --dry-run`
   - `workbuddy` / `redskillhub`: verify generated ZIP contents & field check output

---

## Bundled References & Scripts

- `@references/skill-platform-spec.md` — Modular platform profile matrix (`agentskills`, `workbuddy`, `clawhub`, `redskillhub`, `github-oss`)
- `@references/governance-checklist.md` — License guide, required open-source files, privacy & security gates
- `@references/branding-and-growth.md` — Adaptive logos, Hero Banner & Social Preview dimensions, README anatomy & Star History
- `scripts/audit_release.mjs` — Zero-dependency platform-aware release auditor (`--platforms=...`)
- `scripts/pack_skill_zip.py` — Clean platform-aware ZIP packager (`--platform generic|workbuddy|clawhub|redskillhub`)
