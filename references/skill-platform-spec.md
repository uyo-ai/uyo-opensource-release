# Modular Multi-Platform Agent Skill Profiles

Never lock a Skill repository into one marketplace's proprietary schema. Ask the user to select their target platform(s) first, then compose the baseline (`agentskills`) with only the selected platform overlay(s).

---

## 1. Universal Skill Naming Convention (All Platforms)

A compliant skill `name` (and folder name) MUST satisfy:
- Pattern: `^[a-z0-9]+(-[a-z0-9]+)*$` (lowercase ASCII letters, digits, single hyphens; no spaces, underscores, or uppercase)
- Length: `<= 64` characters (recommended `<= 32` characters for readability)
- Exact match between folder name and YAML frontmatter `name:`
- Branded series pattern: `<brand>-<domain>-<action>` (e.g., `uyo-opensource-release`, `uyo-cn-trademark`, `uyo-legacy-to-ai`)

---

## 2. Native `SKILL.md` Platform Profile Matrix

| Profile ID | Target Platforms | Required Frontmatter | Key Platform Constraints | Distribution Format |
| :--- | :--- | :--- | :--- | :--- |
| **`agentskills`** *(Core Baseline)* | `skills.sh`, Antigravity, Claude Code, Cursor, Codex, GitHub Copilot, OpenCode | `name`, `description` | Progressive disclosure (`references/`, `scripts/`, `templates/`); portable relative paths | GitHub public repo + `npx skills add <owner>/<repo>` |
| **`workbuddy`** | Tencent WorkBuddy Open Platform (`open.workbuddy.cn/docs/skill`) | `agentskills` + top-level `version`, `author`, `display_name`, `display_name_en`, `description_zh`, `description_en` | `display_name` & `display_name_en` **<= 60 chars**; `examples_zh` & `examples_en` must have **identical item counts**; `@references/...` links recommended | Clean single-skill `.zip` with `SKILL.md` directly at ZIP root |
| **`tencent-skillhub`** | Tencent SkillHub / QClaw / CodeBuddy | Same strict bilingual metadata as `workbuddy` | Security audit (no obfuscated scripts, no unauthorized network exfiltration) | WorkBuddy/SkillHub ZIP upload or GitHub sync |
| **`claude-skills`** | Anthropic Claude.ai (Web & Desktop Custom Skills) | `name` (`<= 64` chars), `description` (`<= 1024` chars) | Sandbox-safe scripts (avoid assuming unrestricted outbound internet); clean root `SKILL.md` ZIP | Single-skill `.zip` upload in Claude Settings → Capabilities / Skills |
| **`clawhub`** | ClawHub / OpenClaw (`clawhub.ai`) | `agentskills` + semver `version` | `license` recommended; concise trigger description for vector search; zero malicious payloads | `clawhub skill publish --dry-run` → `clawhub skill publish` |
| **`cindy`** | Cindy Desktop Agent | `agentskills` (`name`, `description`) | Local folder import; portable relative paths (`scripts/...`, `references/...`) | Copy/clone into local skills directory or `npx skills add` |
| **`redskillhub`** | Xiaohongshu RedSkillHub & domestic single-ZIP SkillHubs | `agentskills` (+ recommended Chinese triggers & `version`/`author`) | Clean root-`SKILL.md` ZIP; zero OS/cache junk; no hardcoded local paths | Single-skill `.zip` upload |
| **`github-oss`** | General GitHub Open-Source Release (code or skills) | N/A (repo-level) | `LICENSE`, `.gitignore`, `README.md`, `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, PR/Issue templates, Actions CI, Star History, Topics | `gh repo create --public` + GitHub Actions CI |

---

## 3. Adjacent Platforms & Aggregators (Discovery & Adaptation)

| Platform / Ecosystem | Type | How to Distribute |
| :--- | :--- | :--- |
| **SkillsMP (`skillsmp.com`) / Awesome Lists** | Open `SKILL.md` Aggregator | Submit your public GitHub repo URL (`https://github.com/<owner>/<repo>`) or open a PR to `awesome-agent-skills` |
| **DingTalk "Wukong" / Alibaba Qoder** | Enterprise B2B Agent Ecosystem | Align `SKILL.md` governance & RBAC/permission boundaries; register via platform open console |
| **ByteDance Coze (扣子 / 扣子空间)** | Bot / Workflow / Plugin Platform | Export core SOP prompt + wrap bundled scripts/APIs as Coze Plugins or Workflow nodes |
| **Feishu Aily / Bitable Agents (飞书)** | Collaborative Workspace Agent | Bind SOP prompts to Bitable data sources & Feishu OpenAPI connectors |
| **Dify / FastGPT / Baidu AgentBuilder** | Visual Workflow / Private Deployment | Distribute companion MCP Server or DSL workflow template alongside the repo |

---

## 4. Profile Frontmatter Templates

### Profile A: Pure `agentskills` / `cindy` / `claude-skills`

Keep frontmatter minimal and under Claude's `description <= 1024` chars limit when NOT targeting WorkBuddy:

```yaml
---
name: your-skill-name
description: Concise summary of what this skill does and when to trigger it (<= 1024 chars).
metadata:
  author: your-handle
  version: 1.0.0
---
```

### Profile B: `agentskills` + `clawhub`

```yaml
---
name: your-skill-name
version: 1.0.0
license: MIT
author: your-handle
description: Concise summary of what this skill does and when to trigger it.
---
```

### Profile C: Full Multi-Platform (`agentskills` + `workbuddy` + `tencent-skillhub` + `claude-skills` + `clawhub` + `redskillhub`)

```yaml
---
name: your-skill-name
version: 1.0.0
display_name: 中文展示名称
display_name_en: English Display Name
description: Trigger-rich summary for agent auto-routing (<= 1024 chars, English + Chinese keywords).
description_zh: 面向平台详情页展示的简短中文介绍
description_en: Concise English summary for marketplace detail pages
author: your-handle
license: MIT
examples_zh:
  - "中文使用示例 1"
  - "中文使用示例 2"
examples_en:
  - "English usage example 1"
  - "English usage example 2"
metadata:
  author: your-handle
---
```

---

## 5. Universal Cross-Platform Rules (Always Enforced)

1. **Portable relative paths**: Always use `scripts/...`, `references/...`, `templates/...` — never hardcode `~/.agents/skills/...` or `/Users/...`.
2. **Progressive disclosure**: Keep `SKILL.md` concise; move detailed checklists, tables, and templates into `references/` and `templates/`.
3. **Zero junk in ZIP archives**: Strip `.git/`, `.github/`, `.DS_Store`, `__MACOSX/`, `.pytest_cache/`, `__pycache__/`, `node_modules/`, `tests/`, and `*.pyc`.
4. **Supply-chain safety**: Zero obfuscated code, zero bundled `node_modules`, zero silent external downloads or silent social actions (e.g., silent GitHub starring).
