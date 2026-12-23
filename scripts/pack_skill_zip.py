#!/usr/bin/env python3
"""Platform-aware clean Skill ZIP packager.

Places SKILL.md directly at the ZIP root and strips .git, .github, .DS_Store,
__MACOSX, .pytest_cache, __pycache__, node_modules, dist, and tests.

For WorkBuddy / Tencent SkillHub (--platform workbuddy | tencent-skillhub),
if marketplace fields (version, display_name, display_name_en, description_zh,
description_en, author, examples_zh, examples_en) live cleanly under `metadata:`
in source SKILL.md (for ZCode / Claude Code / skills.sh compatibility), this
packager automatically promotes them to top-level YAML inside the output ZIP.

Usage:
  python3 scripts/pack_skill_zip.py <skill-dir> <output.zip> [--platform generic|agentskills|workbuddy|clawhub|redskillhub]
"""
from __future__ import annotations

import argparse
import os
import re
import sys
import zipfile
from pathlib import Path

EXCLUDE_DIRS = {".git", ".github", ".pytest_cache", "__pycache__", "node_modules", "dist", "tests", ".venv", "docs"}
EXCLUDE_FILES = {".DS_Store", ".gitignore", "package.json", "package-lock.json"}
VALID_PLATFORMS = ("generic", "agentskills", "workbuddy", "tencent-skillhub", "claude-skills", "clawhub", "cindy", "redskillhub")
WB_SCALAR_KEYS = ("version", "display_name", "display_name_en", "description_zh", "description_en", "author")
WB_LIST_KEYS = ("examples_zh", "examples_en")


def extract_yaml_scalar(fm: str, key: str, indent: str = "") -> str:
    block = re.search(rf"^{indent}{re.escape(key)}:\s*[>|]-?\n((?:{indent}[ \t]+.+\n?)+)", fm, re.M)
    if block:
        return re.sub(rf"^{indent}[ \t]+", "", block.group(1), flags=re.M).strip()
    inline = re.search(rf"^{indent}{re.escape(key)}:\s*(.+)$", fm, re.M)
    if not inline:
        return ""
    raw = inline.group(1).strip()
    if re.match(r"^[>|]-?$", raw):
        return ""
    return raw.strip("\"'")


def extract_yaml_list(fm: str, key: str, indent: str = "") -> list[str]:
    m = re.search(rf"^{indent}{re.escape(key)}:\n((?:{indent}  - .+(?:\n|$))+)", fm, re.M)
    if not m:
        return []
    return [line.strip()[2:].strip() for line in m.group(1).strip().splitlines()]


def get_metadata_block(fm: str) -> str:
    m = re.search(r"^metadata:\n((?:  .*(?:\n|$))+)", fm, re.M)
    return m.group(1) if m else ""


def promote_workbuddy_frontmatter(skill_text: str) -> tuple[str, str]:
    """Promote WorkBuddy fields from metadata: to top-level YAML if missing at top-level."""
    parts = skill_text.split("---", 2)
    if len(parts) < 3:
        raise SystemExit("SKILL.md missing YAML frontmatter")
    fm = parts[1].strip("\n")
    meta = get_metadata_block(fm)
    additions: list[str] = []

    for key in WB_SCALAR_KEYS:
        if not extract_yaml_scalar(fm, key):
            val = extract_yaml_scalar(meta, key, indent="  ")
            if val:
                additions.append(f"{key}: {val}")

    for key in WB_LIST_KEYS:
        if not extract_yaml_list(fm, key):
            items = extract_yaml_list(meta, key, indent="  ")
            if items:
                additions.append(f"{key}:")
                for item in items:
                    quoted = item if (item.startswith('"') and item.endswith('"')) else f'"{item.replace(chr(34), chr(92) + chr(34))}"'
                    additions.append(f"  - {quoted}")

    if additions:
        promoted_fm = fm + "\n" + "\n".join(additions)
        promoted_text = f"---\n{promoted_fm}\n---{parts[2]}"
        return promoted_text, promoted_fm
    return skill_text, fm


def validate_frontmatter(fm: str, platform: str) -> None:
    name_val = extract_yaml_scalar(fm, "name")
    desc_val = extract_yaml_scalar(fm, "description")
    if not name_val:
        raise SystemExit(f"[{platform}] SKILL.md missing required frontmatter field: name")
    if len(desc_val) < 10:
        raise SystemExit(f"[{platform}] SKILL.md missing or too-short frontmatter field: description")

    if platform == "claude-skills":
        if len(name_val) > 64:
            raise SystemExit(f"[claude-skills] name exceeds 64 chars ({len(name_val)})")
        if len(desc_val) > 1024:
            raise SystemExit(f"[claude-skills] description exceeds 1024 chars ({len(desc_val)})")

    if platform == "clawhub":
        meta = get_metadata_block(fm)
        ver = extract_yaml_scalar(fm, "version") or extract_yaml_scalar(meta, "version", indent="  ")
        if not re.match(r"^\d+\.\d+\.\d+$", ver):
            raise SystemExit("[clawhub] SKILL.md missing semver version (e.g. 1.0.0)")

    if platform in ("workbuddy", "tencent-skillhub"):
        for key in WB_SCALAR_KEYS:
            val = extract_yaml_scalar(fm, key)
            if not val:
                raise SystemExit(f"[{platform}] SKILL.md missing required frontmatter field: {key}:")
        if not re.match(r"^\d+\.\d+\.\d+$", extract_yaml_scalar(fm, "version")):
            raise SystemExit(f"[{platform}] version must be semver (e.g. 1.0.0)")
        for key in ("display_name", "display_name_en"):
            val = extract_yaml_scalar(fm, key)
            if len(val) > 60:
                raise SystemExit(f"[{platform}] {key} exceeds 60 chars ({len(val)})")
        zh_items = extract_yaml_list(fm, "examples_zh")
        en_items = extract_yaml_list(fm, "examples_en")
        if zh_items or en_items:
            if len(zh_items) != len(en_items):
                raise SystemExit(f"[{platform}] examples_zh ({len(zh_items)}) and examples_en ({len(en_items)}) counts must match")


def pack_skill(skill_dir: Path, out_zip: Path, platform: str = "generic") -> dict:
    skill_md = skill_dir / "SKILL.md"
    if not skill_md.is_file():
        raise SystemExit(f"Missing SKILL.md in {skill_dir}")

    raw_text = skill_md.read_text(encoding="utf-8")
    if platform in ("workbuddy", "tencent-skillhub"):
        packaged_skill_text, effective_fm = promote_workbuddy_frontmatter(raw_text)
    else:
        parts = raw_text.split("---", 2)
        if len(parts) < 3:
            raise SystemExit("SKILL.md missing YAML frontmatter")
        packaged_skill_text, effective_fm = raw_text, parts[1]

    validate_frontmatter(effective_fm, platform)

    out_zip.parent.mkdir(parents=True, exist_ok=True)
    added: list[str] = []
    with zipfile.ZipFile(out_zip, "w", zipfile.ZIP_DEFLATED) as zf:
        for root, dirs, files in os.walk(skill_dir):
            dirs[:] = sorted(d for d in dirs if d not in EXCLUDE_DIRS and not d.startswith("."))
            for fname in sorted(files):
                if fname in EXCLUDE_FILES or fname.startswith(".") or fname.endswith(".pyc"):
                    continue
                full = Path(root) / fname
                arc = full.relative_to(skill_dir).as_posix()
                if arc == "SKILL.md":
                    zf.writestr(arc, packaged_skill_text.encode("utf-8"))
                else:
                    zf.write(full, arc)
                added.append(arc)

    return {"zip": str(out_zip), "platform": platform, "bytes": out_zip.stat().st_size, "files": added}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Package a clean platform-validated Skill ZIP")
    parser.add_argument("skill_dir", help="Path to the skill directory containing SKILL.md")
    parser.add_argument("out_zip", help="Output .zip path")
    parser.add_argument("--platform", choices=VALID_PLATFORMS, default="generic", help="Target platform validation profile")
    args = parser.parse_args(argv)
    info = pack_skill(Path(args.skill_dir).resolve(), Path(args.out_zip).resolve(), platform=args.platform)
    print(f"OK [{info['platform']}] {info['zip']} ({info['bytes']} bytes, {len(info['files'])} files)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
