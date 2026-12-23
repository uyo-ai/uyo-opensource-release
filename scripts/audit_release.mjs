#!/usr/bin/env node
/**
 * Zero-dependency Multi-Platform Open-Source Release & Agent Skill Auditor (Node.js >= 18).
 *
 * Supported --platforms profiles (comma-separated):
 *   github-oss   Baseline GitHub open-source governance, CI, privacy & link checks
 *   agentskills  Open Agent Skills standard (skills.sh / Antigravity / Claude Code / Cursor / Codex)
 *   workbuddy    Tencent WorkBuddy Open Platform strict frontmatter & bilingual examples check
 *   clawhub      ClawHub / OpenClaw registry check (semver version, clean trigger description)
 *   redskillhub  RedSkillHub & generic single-ZIP SkillHub portability checks
 *
 * Usage:
 *   node scripts/audit_release.mjs <repo-dir> [--platforms=github-oss,agentskills] [--json]
 *   node scripts/audit_release.mjs <repo-dir> --platforms=github-oss,agentskills,workbuddy,clawhub
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

export const SUPPORTED_PLATFORMS = new Set([
  'github-oss',
  'agentskills',
  'workbuddy',
  'tencent-skillhub',
  'claude-skills',
  'clawhub',
  'cindy',
  'redskillhub',
]);

const SKILL_PLATFORMS = new Set([
  'agentskills',
  'workbuddy',
  'tencent-skillhub',
  'claude-skills',
  'clawhub',
  'cindy',
  'redskillhub',
]);
const IGNORE_DIRS = new Set(['.git', 'node_modules', 'dist', 'build', 'coverage', '.pytest_cache', '__pycache__', '.venv']);
const TEXT_EXTS = new Set([
  '.md', '.txt', '.json', '.yml', '.yaml', '.js', '.mjs', '.cjs', '.ts', '.tsx',
  '.py', '.go', '.java', '.sh', '.html', '.css', '.svg', '.toml', '.ini', '.cfg',
]);

const SECRET_PATTERNS = [
  { label: 'Potential OpenAI/Anthropic API key', re: /\bsk-(?:proj-|ant-)?[A-Za-z0-9_-]{20,}\b/g },
  { label: 'Potential GitHub PAT/OAuth token', re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/g },
  { label: 'Potential AWS Access Key ID', re: /\bAKIA[0-9A-Z]{16}\b/g },
  { label: 'Private key block', re: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g },
  { label: 'Hardcoded macOS/Linux home path', re: /(?:\/Users\/[A-Za-z0-9._-]+\/|\/home\/[A-Za-z0-9._-]+\/)/g },
  { label: 'Hardcoded Windows user path', re: /[A-Za-z]:\\Users\\[A-Za-z0-9._-]+\\/g },
];

const PLACEHOLDER_ALLOWLIST = [
  /sk-masked-placeholder/i,
  /\/Users\/<user>\//i,
  /\/home\/<user>\//i,
  /\/Users\/<name>\//i,
];

function walkFiles(dir, rootDir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, rootDir, acc);
    } else if (entry.isFile()) {
      acc.push({ full, rel: path.relative(rootDir, full).replace(/\\/g, '/') });
    }
  }
  return acc;
}

function normalizePlatforms(platforms, strictSkill = false) {
  let list = Array.isArray(platforms) && platforms.length > 0
    ? platforms.map((p) => String(p).trim().toLowerCase()).filter(Boolean)
    : ['github-oss'];
  if (strictSkill && !list.some((p) => SKILL_PLATFORMS.has(p))) {
    list.push('agentskills');
  }
  const unique = [...new Set(list)];
  for (const p of unique) {
    if (!SUPPORTED_PLATFORMS.has(p)) {
      throw new Error(`Unsupported platform "${p}". Supported: ${[...SUPPORTED_PLATFORMS].join(', ')}`);
    }
  }
  return new Set(unique);
}

function extractYamlScalar(fm, key) {
  const blockRe = new RegExp(`^${key}:\\s*[>|]-?\\n((?:[ \\t]+.+\\n?)+)`, 'm');
  const blockMatch = blockRe.exec(fm);
  if (blockMatch) {
    return blockMatch[1].replace(/^[ \t]+/gm, '').trim();
  }
  const inlineRe = new RegExp(`^${key}:\\s*(.+)$`, 'm');
  const inlineMatch = inlineRe.exec(fm);
  if (!inlineMatch) return '';
  const raw = inlineMatch[1].trim();
  if (/^[>|]-?$/.test(raw)) return '';
  return raw.replace(/^["']|["']$/g, '');
}

function checkSkillFrontmatter(skillMdPath, relPath, expectedName, isRootSkill, platformSet) {
  const errors = [];
  const warnings = [];
  const content = fs.readFileSync(skillMdPath, 'utf8');
  const fmMatch = /^---\n([\s\S]*?)\n---/.exec(content);
  if (!fmMatch) {
    return { errors: [`${relPath}: missing YAML frontmatter`], warnings };
  }
  const fm = fmMatch[1];

  // Core Agent Skills baseline (applies to all skill platforms)
  const nameMatch = /^name:\s*([a-z0-9][a-z0-9-]*)$/m.exec(fm);
  if (!nameMatch) {
    errors.push(`${relPath}: [agentskills] missing or invalid kebab-case "name"`);
  } else if (expectedName && nameMatch[1] !== expectedName) {
    const mismatchMsg = `${relPath}: [agentskills] frontmatter name "${nameMatch[1]}" does not match directory "${expectedName}"`;
    if (isRootSkill) warnings.push(mismatchMsg);
    else errors.push(mismatchMsg);
  }

  const descVal = extractYamlScalar(fm, 'description');
  if (descVal.length < 10) {
    errors.push(`${relPath}: [agentskills] missing or too-short "description" (>= 10 chars)`);
  }

  // Claude.ai Custom Skills limits (name <= 64, description <= 1024)
  if (platformSet.has('claude-skills')) {
    if (nameMatch && nameMatch[1].length > 64) {
      errors.push(`${relPath}: [claude-skills] name length (${nameMatch[1].length}) exceeds 64 chars`);
    }
    if (descVal.length > 1024) {
      errors.push(`${relPath}: [claude-skills] description length (${descVal.length}) exceeds 1024 chars`);
    }
  }

  const metaMatch = /^metadata:\n((?:  .*(?:\n|$))+)/m.exec(fm);
  const metaBlock = metaMatch ? metaMatch[1] : '';
  const getField = (key) => {
    const top = extractYamlScalar(fm, key);
    if (top) return top;
    const mBlock = new RegExp(`^  ${key}:\\s*[>|]-?\\n((?:    .+\\n?)+)`, 'm').exec(metaBlock);
    if (mBlock) return mBlock[1].replace(/^    /gm, '').trim();
    const mInline = new RegExp(`^  ${key}:\\s*(.+)$`, 'm').exec(metaBlock);
    if (!mInline) return '';
    const raw = mInline[1].trim();
    return /^[>|]-?$/.test(raw) ? '' : raw.replace(/^["']|["']$/g, '');
  };
  const getListCount = (key) => {
    const top = new RegExp(`^${key}:\\n((?:  - .+(?:\\n|$))+)`, 'm').exec(fm);
    if (top) return top[1].trim().split('\n').length;
    const nested = new RegExp(`^  ${key}:\\n((?:    - .+(?:\\n|$))+)`, 'm').exec(metaBlock);
    if (nested) return nested[1].trim().split('\n').length;
    return null;
  };

  // ClawHub profile rules
  if (platformSet.has('clawhub')) {
    if (!/^\d+\.\d+\.\d+$/.test(getField('version'))) {
      errors.push(`${relPath}: [clawhub] missing semver "version" (e.g. 1.0.0)`);
    }
    if (!/^license:\s*\S+/m.test(fm) && !fs.existsSync(path.join(path.dirname(skillMdPath), 'LICENSE'))) {
      warnings.push(`${relPath}: [clawhub] recommend declaring "license" in frontmatter or LICENSE file`);
    }
  }

  // WorkBuddy / Tencent SkillHub Open Platform profile rules
  // Accepts keys either at top-level OR inside metadata: (auto-promoted by pack_skill_zip.py --platform workbuddy)
  if (platformSet.has('workbuddy') || platformSet.has('tencent-skillhub')) {
    const tag = platformSet.has('workbuddy') ? 'workbuddy' : 'tencent-skillhub';
    const wbRequired = ['version', 'display_name', 'display_name_en', 'description_zh', 'description_en', 'author'];
    for (const key of wbRequired) {
      const val = getField(key);
      if (!val || (key === 'version' && !/^\d+\.\d+\.\d+$/.test(val))) {
        errors.push(`${relPath}: [${tag}] missing or invalid required frontmatter field "${key}"`);
      }
    }
    const displayNameZh = getField('display_name');
    const displayNameEn = getField('display_name_en');
    if (displayNameZh.length > 60) {
      errors.push(`${relPath}: [${tag}] display_name length (${displayNameZh.length}) exceeds 60 chars`);
    }
    if (displayNameEn.length > 60) {
      errors.push(`${relPath}: [${tag}] display_name_en length (${displayNameEn.length}) exceeds 60 chars`);
    }
    const zhCount = getListCount('examples_zh');
    const enCount = getListCount('examples_en');
    if (zhCount !== null || enCount !== null) {
      if ((zhCount ?? 0) !== (enCount ?? 0)) {
        errors.push(`${relPath}: [${tag}] examples_zh (${zhCount ?? 0}) and examples_en (${enCount ?? 0}) counts must match`);
      }
    } else {
      warnings.push(`${relPath}: [${tag}] consider adding equal-count examples_zh and examples_en`);
    }
  }

  // Portability check across all skill platforms
  if (/~\/\.agents\/skills\//.test(content)) {
    const msg = `${relPath}: avoid hardcoded "~/.agents/skills/..." paths; use portable relative paths`;
    if (platformSet.has('workbuddy') || platformSet.has('tencent-skillhub') || platformSet.has('claude-skills') || platformSet.has('redskillhub')) {
      errors.push(msg);
    } else {
      warnings.push(msg);
    }
  }

  return { errors, warnings };
}

export function auditRepository(repoDir, { platforms = ['github-oss'], strictSkill = false } = {}) {
  const root = path.resolve(repoDir);
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
    throw new Error(`Directory does not exist: ${root}`);
  }

  const platformSet = normalizePlatforms(platforms, strictSkill);
  const errors = [];
  const warnings = [];

  // 1. GitHub Open-Source governance checks
  if (platformSet.has('github-oss')) {
    for (const f of ['README.md', 'LICENSE', '.gitignore']) {
      if (!fs.existsSync(path.join(root, f))) {
        errors.push(`[github-oss] Missing required open-source file: ${f}`);
      }
    }
    for (const f of ['.github/workflows/ci.yml', '.github/PULL_REQUEST_TEMPLATE.md', 'CONTRIBUTING.md', 'SECURITY.md']) {
      if (!fs.existsSync(path.join(root, f))) {
        warnings.push(`[github-oss] Recommended governance file missing: ${f}`);
      }
    }
  }

  // 2. Local junk / cache detection
  for (const junk of ['.pytest_cache', '.DS_Store', '.env']) {
    if (fs.existsSync(path.join(root, junk))) {
      warnings.push(`Found local artifact at repo root: ${junk}`);
    }
  }

  const files = walkFiles(root, root);

  // 3. Universal privacy, secret, and Markdown link audit
  let mdCount = 0;
  for (const { full, rel } of files) {
    const ext = path.extname(full).toLowerCase();
    if (!TEXT_EXTS.has(ext)) continue;
    const content = fs.readFileSync(full, 'utf8');

    if (!rel.endsWith('audit_release.mjs') && !rel.endsWith('.test.mjs')) {
      for (const { label, re } of SECRET_PATTERNS) {
        re.lastIndex = 0;
        let match;
        while ((match = re.exec(content))) {
          const hit = match[0];
          if (PLACEHOLDER_ALLOWLIST.some((allow) => allow.test(hit))) continue;
          errors.push(`${rel}: ${label} detected ("${hit.slice(0, 32)}")`);
          break;
        }
      }
    }

    if (ext === '.md') {
      mdCount += 1;
      const withoutCodeBlocks = content.replace(/```[\s\S]*?```/g, '');
      const linkRe = /(?:!?\[[^\]]*\]\(|src="|srcset=")([^")]+)[")]/g;
      let m;
      while ((m = linkRe.exec(withoutCodeBlocks))) {
        const href = m[1].split('#')[0].trim();
        if (!href || /^https?:|^mailto:|^data:/.test(href) || href.includes('<')) continue;
        const resolved = path.resolve(path.dirname(full), href);
        if (!fs.existsSync(resolved)) {
          errors.push(`${rel}: broken relative link/asset -> "${href}"`);
        }
      }
    }
  }

  // 4. Platform-aware SKILL.md validation
  const skillFiles = files.filter((f) => path.basename(f.full) === 'SKILL.md');
  const needsSkills = [...platformSet].some((p) => SKILL_PLATFORMS.has(p));
  if (needsSkills && skillFiles.length === 0) {
    errors.push(`Selected skill platform(s) [${[...platformSet].filter((p) => SKILL_PLATFORMS.has(p)).join(', ')}], but no SKILL.md files found`);
  }
  if (needsSkills || skillFiles.length > 0) {
    const effectiveSet = needsSkills ? platformSet : new Set([...platformSet, 'agentskills']);
    for (const sf of skillFiles) {
      const expectedName = path.basename(path.dirname(sf.full));
      const isRootSkill = sf.rel === 'SKILL.md';
      const res = checkSkillFrontmatter(sf.full, sf.rel, expectedName, isRootSkill, effectiveSet);
      errors.push(...res.errors);
      warnings.push(...res.warnings);
    }
  }

  return {
    ok: errors.length === 0,
    repo: root,
    platforms: [...platformSet],
    filesScanned: files.length,
    markdownChecked: mdCount,
    skillsChecked: skillFiles.length,
    errors,
    warnings,
  };
}

function runCli() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
    console.log('Usage: node audit_release.mjs <repo-dir> [--platforms=github-oss,agentskills,workbuddy,clawhub,redskillhub] [--strict-skill] [--json]');
    process.exit(args.length === 0 ? 1 : 0);
  }
  const target = args.find((a) => !a.startsWith('-'));
  const strictSkill = args.includes('--strict-skill');
  const asJson = args.includes('--json');
  const platArg = args.find((a) => a.startsWith('--platforms='));
  const platforms = platArg
    ? platArg.slice('--platforms='.length).split(',').filter(Boolean)
    : ['github-oss'];

  const result = auditRepository(target, { platforms, strictSkill });
  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`Audit target: ${result.repo}`);
    console.log(`Platforms: ${result.platforms.join(', ')}`);
    console.log(`Scanned ${result.filesScanned} file(s), ${result.markdownChecked} Markdown file(s), ${result.skillsChecked} SKILL.md file(s).`);
    for (const w of result.warnings) console.warn(`[WARN]  ${w}`);
    for (const e of result.errors) console.error(`[ERROR] ${e}`);
    console.log(result.ok ? 'RELEASE AUDIT PASSED.' : `RELEASE AUDIT FAILED (${result.errors.length} error(s)).`);
  }
  process.exit(result.ok ? 0 : 1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli();
}
