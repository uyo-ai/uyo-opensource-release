# Contributing to uyo-opensource-release

Contributions for new Agent Skill platform profiles, auditor rules, or CI templates are warmly welcome!

## Principles

1. **Keep platform profiles modular.** Never force one marketplace's proprietary frontmatter fields onto users who did not select that platform.
2. **Zero external runtime dependencies** in `scripts/audit_release.mjs` (Node.js >= 18) and `scripts/pack_skill_zip.py` (Python 3.9+ stdlib).
3. **Strict privacy hygiene**: zero real keys, internal domains, private brands, or local filesystem paths.
4. **Conventional Commits**: use `feat:`, `fix:`, `docs:`, `test:`, `chore:`.

## Local Verification (Required Before Opening a PR)

```bash
npm test
npm run audit:self
```
