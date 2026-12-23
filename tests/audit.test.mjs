import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { auditRepository } from '../scripts/audit_release.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

test('auditRepository passes on uyo-opensource-release with zero errors and zero warnings across all 8 platforms', () => {
  const res = auditRepository(ROOT, {
    platforms: ['github-oss', 'agentskills', 'workbuddy', 'tencent-skillhub', 'claude-skills', 'clawhub', 'cindy', 'redskillhub'],
  });
  assert.equal(res.ok, true, `Expected pass, got errors: ${res.errors.join('; ')}`);
  assert.equal(res.skillsChecked, 1);
  assert.equal(res.errors.length, 0);
  assert.equal(res.warnings.length, 0, `Expected zero warnings, got: ${res.warnings.join('; ')}`);
});

test('minimal skills.sh skill passes agentskills/cindy/claude-skills without WorkBuddy fields, but fails when workbuddy or clawhub is selected', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'uyo-platform-test-'));
  try {
    fs.writeFileSync(path.join(tmp, 'README.md'), '# Minimal Skill\n');
    fs.writeFileSync(path.join(tmp, 'LICENSE'), 'MIT\n');
    fs.writeFileSync(path.join(tmp, '.gitignore'), 'node_modules/\n');
    fs.mkdirSync(path.join(tmp, 'minimal-skill'));
    fs.writeFileSync(
      path.join(tmp, 'minimal-skill', 'SKILL.md'),
      `---
name: minimal-skill
description: A minimal open Agent Skill following skills.sh baseline only.
---
# Minimal Skill
`,
    );

    const openRes = auditRepository(tmp, { platforms: ['github-oss', 'agentskills', 'cindy', 'claude-skills'] });
    assert.equal(openRes.ok, true, `Minimal skills.sh skill should pass agentskills/cindy/claude-skills: ${openRes.errors.join('; ')}`);

    const wbRes = auditRepository(tmp, { platforms: ['github-oss', 'agentskills', 'workbuddy'] });
    assert.equal(wbRes.ok, false);
    assert.ok(wbRes.errors.some((e) => e.includes('[workbuddy]') && e.includes('display_name')));

    const clawRes = auditRepository(tmp, { platforms: ['github-oss', 'agentskills', 'clawhub'] });
    assert.equal(clawRes.ok, false);
    assert.ok(clawRes.errors.some((e) => e.includes('[clawhub]') && e.includes('version')));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('auditRepository catches broken links, leaked local paths, empty block descriptions, and mismatched WorkBuddy examples counts', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'uyo-audit-test-'));
  try {
    fs.writeFileSync(path.join(tmp, 'README.md'), 'See [missing](./does-not-exist.md) and /Users/alice/secret.txt\n');
    fs.writeFileSync(path.join(tmp, 'LICENSE'), 'MIT\n');
    fs.writeFileSync(path.join(tmp, '.gitignore'), 'node_modules/\n');
    fs.mkdirSync(path.join(tmp, 'demo-skill'));
    fs.writeFileSync(
      path.join(tmp, 'demo-skill', 'SKILL.md'),
      `---
name: demo-skill
version: 1.0.0
display_name: 示例
display_name_en: ${'A'.repeat(65)}
description: >-
description_zh: 示例描述
description_en: Demo description
author: uyo
examples_zh:
  - "一"
  - "二"
examples_en:
  - "One"
---
# Demo
`,
    );

    const res = auditRepository(tmp, { platforms: ['github-oss', 'agentskills', 'workbuddy'] });
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('broken relative link')));
    assert.ok(res.errors.some((e) => e.includes('Hardcoded macOS/Linux home path')));
    assert.ok(res.errors.some((e) => e.includes('missing or too-short "description"')));
    assert.ok(res.errors.some((e) => e.includes('display_name_en length (65) exceeds 60 chars')));
    assert.ok(res.errors.some((e) => e.includes('[workbuddy] examples_zh (2) and examples_en (1) counts must match')));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('pack_skill_zip.py builds a clean ZIP excluding package.json/docs and enforces claude-skills description limit', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'uyo-pack-test-'));
  try {
    const outZip = path.join(tmp, 'self.zip');
    const packScript = path.join(ROOT, 'scripts', 'pack_skill_zip.py');
    execFileSync('python3', [packScript, ROOT, outZip, '--platform', 'workbuddy'], { encoding: 'utf8' });
    assert.ok(fs.existsSync(outZip));

    const listOut = execFileSync(
      'python3',
      ['-c', `import zipfile, json; print(json.dumps(zipfile.ZipFile(${JSON.stringify(outZip)}).namelist()))`],
      { encoding: 'utf8' },
    );
    const entries = JSON.parse(listOut);
    assert.ok(entries.includes('SKILL.md'));
    assert.ok(!entries.includes('package.json'));
    assert.ok(!entries.some((e) => e.startsWith('docs/') || e.startsWith('.github/') || e.startsWith('tests/')));

    // Test claude-skills > 1024 char description rejection
    const longDir = path.join(tmp, 'long-skill');
    fs.mkdirSync(longDir);
    fs.writeFileSync(
      path.join(longDir, 'SKILL.md'),
      `---\nname: long-skill\ndescription: ${'a'.repeat(1100)}\n---\n# Long\n`,
    );
    assert.throws(() => {
      execFileSync('python3', [packScript, longDir, path.join(tmp, 'long.zip'), '--platform', 'claude-skills'], {
        stdio: 'pipe',
      });
    });
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
