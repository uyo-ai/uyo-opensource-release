<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/hiuyo-wordmark-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/hiuyo-wordmark-light.svg" />
  <img src="./docs/assets/hiuyo-wordmark-light.svg" alt="hiuyo logo" height="50" />
</picture>

# uyo-opensource-release

**由 `uyo` 开源的高标准项目发布与多平台 Agent Skills 治理规范——不绑死单一平台，由用户按需勾选目标平台后动态生成对应规范、完成隐私/密钥/断链审计并打包发布。**

[![Author: uyo](https://img.shields.io/badge/Author-uyo-FF6B4A?style=flat-square)](https://github.com/uyo-ai)
[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-SKILL.md-FFB84D?style=flat-square)](https://skills.sh)
[![CI](https://github.com/uyo-ai/uyo-opensource-release/actions/workflows/ci.yml/badge.svg)](https://github.com/uyo-ai/uyo-opensource-release/actions/workflows/ci.yml)
[![GitHub Stars](https://img.shields.io/github/stars/uyo-ai/uyo-opensource-release?style=flat-square&color=FFB84D)](https://github.com/uyo-ai/uyo-opensource-release/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/uyo-ai/uyo-opensource-release?style=flat-square)](https://github.com/uyo-ai/uyo-opensource-release/network/members)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-16a34a?style=flat-square)](./CONTRIBUTING.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](./LICENSE)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [贡献指南](./CONTRIBUTING.md) · [安全规范](./SECURITY.md)

<br />

<img src="./docs/assets/uyo-hero-banner.png" alt="uyo-opensource-release 创意封面图" width="100%" />

</div>

---

## 核心特性

1. **按平台动态选配，不被单一平台绑死**：先让用户勾选目标发布平台，只生成与校验所选平台的并集规则：
   - **`github-oss`**：通用 GitHub 高标准开源套件（MIT/Apache 选型、`CONTRIBUTING`、`SECURITY`、`CODE_OF_CONDUCT`、PR/Issue 模板、矩阵 CI、Star 趋势图、Topics、noreply 提交邮箱）
   - **`agentskills`**：开放 Agent Skills 标准（`skills.sh` / Antigravity / Claude Code / Cursor / Codex / Copilot，保持极简 `name` + `description`）
   - **`workbuddy` / `tencent-skillhub`**：腾讯 WorkBuddy 开放平台与 SkillHub 叠加规范（顶层 `version` / `author` / 中英文展示名与描述 / 条数严格一致的 `examples_zh` 与 `examples_en`）
   - **`claude-skills`**：Anthropic Claude.ai 自定义技能（`name <= 64`、`description <= 1024`、沙箱安全 ZIP）
   - **`clawhub`**：OpenClaw / ClawHub（语义化 `version`、`license`）
   - **`cindy`**：Cindy 桌面 Agent（标准 `SKILL.md` + 可移植相对路径）
   - **`redskillhub`**：小红书 SkillHub 及国内通用单 ZIP 技能平台
   - *(同时附带 SkillsMP、钉钉悟空 / 阿里 Qoder、字节扣子 Coze、飞书 Aily、Dify / FastGPT 的生态分发适配说明。)*
2. **开源前零依赖硬核审计**：自动拦截密钥/Token、本机路径（`/Users/...`）、断链、无效 YAML 块描述及平台字段缺失。
3. **纯净单 Skill 打包器**：自动按目标平台校验 Frontmatter，剔除 `.git`、`.DS_Store`、`__MACOSX`、`.pytest_cache`、`__pycache__`、`package.json`、`docs/` 等冗余文件。

---

## 安装与快速使用

```bash
# 一键安装到 AI 编程工具
npx skills add uyo-ai/uyo-opensource-release

# 仅按 GitHub + 开放 Agent Skills 通用标准审计（不强加 WorkBuddy 字段）
node scripts/audit_release.mjs /path/to/repo --platforms=github-oss,agentskills

# 多平台组合审计
node scripts/audit_release.mjs /path/to/repo --platforms=github-oss,agentskills,workbuddy,claude-skills,clawhub

# 按目标平台打包纯净 Skill ZIP
python3 scripts/pack_skill_zip.py /path/to/skill ./dist/skill.zip --platform workbuddy

# 运行单元测试与 8 平台全量自检
npm test && npm run audit:self
```

---

## 仓库目录结构

```text
uyo-opensource-release/
├── .github/
│   ├── workflows/ci.yml           # Node 18/20/22 + Python 自动化单测与 8 平台全量自检
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── ISSUE_TEMPLATE/
├── SKILL.md                       # 多平台高标准开源发布总控规范
├── README.md                      # 英文主文档
├── README.zh-CN.md                # 中文完整文档
├── CONTRIBUTING.md                # PR 与贡献规范
├── SECURITY.md                    # 安全披露策略
├── CODE_OF_CONDUCT.md             # 社区行为准则
├── LICENSE                        # MIT 协议
├── package.json
├── docs/assets/                   # hiuyo 明暗双主题字标与创意封面图
├── references/
│   ├── skill-platform-spec.md     # 8 平台 Profile 矩阵与周边生态适配说明
│   ├── governance-checklist.md    # 开源协议、社区文件与隐私安全红线
│   └── branding-and-growth.md     # 品牌 Logo、封面图、Social Preview 与 Star 趋势图规范
├── scripts/
│   ├── audit_release.mjs          # 零依赖多平台发布审计脚本（--platforms=...）
│   └── pack_skill_zip.py          # 零依赖多平台纯净 Skill ZIP 打包器
└── tests/
    └── audit.test.mjs             # 自动化测试套件
```

---

## Star 趋势（Star History）

<a href="https://www.star-history.com/#uyo-ai/uyo-opensource-release&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=uyo-ai/uyo-opensource-release&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=uyo-ai/uyo-opensource-release&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=uyo-ai/uyo-opensource-release&type=Date" />
 </picture>
</a>

---

## 参与贡献与安全规范

- 提交 PR 前请先阅读 [CONTRIBUTING.md](./CONTRIBUTING.md)，并确保 `npm test && npm run audit:self` 通过；
- 安全漏洞与红线问题请按 [SECURITY.md](./SECURITY.md) 私密上报；
- 社区交流遵循 [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md)。

## 开源协议

[MIT](./LICENSE) © 2026 uyo (uyo-ai)
