#!/usr/bin/env python3
"""Platform-aware clean Skill ZIP packager.

Places SKILL.md directly at the ZIP root and strips .git, .github, .DS_Store,
__MACOSX, .pytest_cache, __pycache__, node_modules, dist, and tests.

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


def extract_yaml_scalar(fm: str, key: str) -> str:
    block = re.search(rf"^{re.escape(key)}:\s*[>|]-?\n((?:[ \t]+.+\n?)+)", fm, re.M)
    if block:
        return re.sub(r"^[ \t]+", "", block.group(1), flags=re.M).strip()
    inline = re.search(rf"^{re.escape(key)}:\s*(.+)$", fm, re.M)
    if not inline:
        return ""
    raw = inline.group(1).strip()
    if re.match(r"^[>|]-?$", raw):
        return ""
    return raw.strip("\"'")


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
        if not re.search(r"^version:\s*\d+\.\d+\.\d+", fm, re.M):
            raise SystemExit("[clawhub] SKILL.md missing semver version (e.g. 1.0.0)")

    if platform in ("workbuddy", "tencent-skillhub"):
        for key in ("version:", "display_name:", "display_name_en:", "description_zh:", "description_en:", "author:"):
            if not re.search(rf"^{re.escape(key)}", fm, re.M):
                raise SystemExit(f"[{platform}] SKILL.md missing required frontmatter field: {key}")
        for key in ("display_name", "display_name_en"):
            val = extract_yaml_scalar(fm, key)
            if len(val) > 60:
                raise SystemExit(f"[{platform}] {key} exceeds 60 chars ({len(val)})")
        zh_m = re.search(r"^examples_zh:\n((?:  - .+(?:\n|$))+)", fm, re.M)
        en_m = re.search(r"^examples_en:\n((?:  - .+(?:\n|$))+)", fm, re.M)
        if zh_m or en_m:
            zh_n = len(zh_m.group(1).strip().splitlines()) if zh_m else 0
            en_n = len(en_m.group(1).strip().splitlines()) if en_m else 0
            if zh_n != en_n:
                raise SystemExit(f"[{platform}] examples_zh ({zh_n}) and examples_en ({en_n}) counts must match")


def pack_skill(skill_dir: Path, out_zip: Path, platform: str = "generic") -> dict:
    skill_md = skill_dir / "SKILL.md"
    if not skill_md.is_file():
        raise SystemExit(f"Missing SKILL.md in {skill_dir}")

    fm_parts = skill_md.read_text(encoding="utf-8").split("---", 2)
    if len(fm_parts) < 3:
        raise SystemExit("SKILL.md missing YAML frontmatter")
    validate_frontmatter(fm_parts[1], platform)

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
