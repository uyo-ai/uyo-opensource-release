<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/hiuyo-wordmark-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/hiuyo-wordmark-light.svg" />
  <img src="./docs/assets/hiuyo-wordmark-light.svg" alt="hiuyo logo" height="50" />
</picture>

# uyo-opensource-release

**High-bar open-source release & selectable multi-platform Agent Skill standard by `uyo` — covering GitHub governance, privacy/secret audits, visual branding, and modular platform compliance (`skills.sh`, WorkBuddy, Tencent SkillHub, Claude.ai, ClawHub, Cindy, RedSkillHub).**

[![Author: uyo](https://img.shields.io/badge/Author-uyo-FF6B4A?style=flat-square)](https://github.com/uyo-ai)
[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-SKILL.md-FFB84D?style=flat-square)](https://skills.sh)
[![CI](https://github.com/uyo-ai/uyo-opensource-release/actions/workflows/ci.yml/badge.svg)](https://github.com/uyo-ai/uyo-opensource-release/actions/workflows/ci.yml)
[![GitHub Stars](https://img.shields.io/github/stars/uyo-ai/uyo-opensource-release?style=flat-square&color=FFB84D)](https://github.com/uyo-ai/uyo-opensource-release/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/uyo-ai/uyo-opensource-release?style=flat-square)](https://github.com/uyo-ai/uyo-opensource-release/network/members)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-16a34a?style=flat-square)](./CONTRIBUTING.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](./LICENSE)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [Contributing](./CONTRIBUTING.md) · [Security](./SECURITY.md)

<br />

<img src="./docs/assets/uyo-hero-banner.png" alt="uyo-opensource-release Hero Banner" width="100%" />

</div>

---

## Why This Skill Exists

Open-sourcing a codebase or Agent Skill should not mean leaking local paths, breaking Markdown links, missing CI/PR templates, or getting locked into a single marketplace's proprietary frontmatter.

`uyo-opensource-release` enforces a clean 6-step release workflow where **you choose the exact target platform(s) first**:

| Platform Profile | Targets | What It Enforces |
| :--- | :--- | :--- |
| **`github-oss`** | Any public GitHub repo | `LICENSE`, `README`, `CONTRIBUTING`, `SECURITY`, `CODE_OF_CONDUCT`, PR/Issue templates, CI, Star History, Topics, noreply commit email |
| **`agentskills`** | `skills.sh`, Antigravity, Claude Code, Cursor, Codex, GitHub Copilot | Lean `name` + `description` baseline, progressive disclosure, portable relative paths |
| **`workbuddy`** / **`tencent-skillhub`** | Tencent WorkBuddy & SkillHub / QClaw | Top-level `version`, `author`, bilingual `display_name`/`description`, strictly equal `examples_zh` / `examples_en` counts, clean root-`SKILL.md` ZIP |
| **`claude-skills`** | Anthropic Claude.ai Web & Desktop Skills | `name <= 64` chars, `description <= 1024` chars, sandbox-safe root-`SKILL.md` ZIP |
| **`clawhub`** | ClawHub / OpenClaw (`clawhub.ai`) | Semver `version`, `license`, clean trigger wording for `clawhub skill publish` |
| **`cindy`** | Cindy Desktop Agent | Standard `SKILL.md`, portable relative paths |
| **`redskillhub`** | Xiaohongshu RedSkillHub & domestic single-ZIP SkillHubs | Clean root-`SKILL.md` ZIP, zero OS/cache junk, no hardcoded local paths |

*(Also includes adaptation notes for adjacent ecosystems: SkillsMP, DingTalk Wukong / Alibaba Qoder, Coze, Feishu Aily, Dify / FastGPT.)*

---

## Installation

```bash
npx skills add uyo-ai/uyo-opensource-release
```

## Quick Start

### 1. Use with Your Coding Agent
> "Use `uyo-opensource-release` to let me choose target platforms, audit this repo for privacy/links/governance, scaffold missing CI and PR templates, and prepare it for open-source release."

### 2. Run the Zero-Dependency CLI Tools Directly

```bash
# Audit for GitHub + open Agent Skills (minimal baseline, no WorkBuddy-only noise)
node scripts/audit_release.mjs /path/to/repo --platforms=github-oss,agentskills

# Audit across multiple platforms at once
node scripts/audit_release.mjs /path/to/repo --platforms=github-oss,agentskills,workbuddy,claude-skills,clawhub

# Package a clean platform-validated ZIP (generic | agentskills | workbuddy | tencent-skillhub | claude-skills | clawhub | cindy | redskillhub)
python3 scripts/pack_skill_zip.py /path/to/skill ./dist/skill.zip --platform workbuddy

# Run built-in tests & self-audit
npm test && npm run audit:self
```

---

## Repository Structure

```text
uyo-opensource-release/
├── .github/
│   ├── workflows/ci.yml           # Node 18/20/22 + Python automated tests & 8-platform self-audit
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── ISSUE_TEMPLATE/
├── SKILL.md                       # Multi-platform open-source release orchestrator
├── README.md                      # English documentation
├── README.zh-CN.md                # Chinese documentation
├── CONTRIBUTING.md
├── SECURITY.md
├── CODE_OF_CONDUCT.md
├── LICENSE
├── package.json
├── docs/assets/                   # Adaptive hiuyo light/dark wordmarks
├── references/
│   ├── skill-platform-spec.md     # 8-platform profile matrix & adjacent ecosystems
│   ├── governance-checklist.md    # License, governance files & privacy gates
│   └── branding-and-growth.md     # Logo, Hero Banner, Social Preview & Star History guide
├── scripts/
│   ├── audit_release.mjs          # Zero-dependency platform-aware release auditor
│   └── pack_skill_zip.py          # Clean platform-aware Skill ZIP packager
└── tests/
    └── audit.test.mjs             # Automated test suite
```

---

## Star History

<a href="https://www.star-history.com/#uyo-ai/uyo-opensource-release&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=uyo-ai/uyo-opensource-release&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=uyo-ai/uyo-opensource-release&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=uyo-ai/uyo-opensource-release&type=Date" />
 </picture>
</a>

## License

[MIT](./LICENSE) © 2026 uyo (uyo-ai)
