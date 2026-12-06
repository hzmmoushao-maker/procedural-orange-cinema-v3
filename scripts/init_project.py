#!/usr/bin/env python3
"""
Initialize a clean, self-contained Remotion + @remotion/three V5.0 cinema project
from procedural-orange-cinema-v3/starter/.

Automatically installs bundled fonts plus local HouZunSongTi (猴尊宋体, subsetted via
fontTools when available) without bloating the skill repository.

Usage:
  python3 init_project.py <target_project_dir> [--skip-install]
"""
from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path


def main() -> None:
    parser = argparse.ArgumentParser(description="Scaffold a Procedural Orange Cinema Remotion V5.0 project.")
    parser.add_argument("target", help="Destination project directory path")
    parser.add_argument("--skip-install", action="store_true", help="Copy starter & fonts without running npm install")
    args = parser.parse_args()

    skill_dir = Path(__file__).resolve().parent.parent
    starter_dir = skill_dir / "starter"
    fonts_dir = skill_dir / "assets" / "fonts"
    subset_script = skill_dir / "scripts" / "subset_fonts.py"
    dest = Path(args.target).resolve()

    if not starter_dir.is_dir():
        raise SystemExit(f"ERROR: starter/ missing at {starter_dir}")

    dest.mkdir(parents=True, exist_ok=True)
    shutil.copytree(
        starter_dir,
        dest,
        dirs_exist_ok=True,
        ignore=shutil.ignore_patterns("node_modules", "out", ".DS_Store"),
    )

    pub_fonts = dest / "public" / "fonts"
    pub_fonts.mkdir(parents=True, exist_ok=True)
    for ext in ("*.ttf", "*.otf"):
        for f in fonts_dir.glob(ext):
            shutil.copy2(f, pub_fonts / f.name)

    # Install subsetted HouZunSongTi from user's local font library (zero repo bloat!)
    if subset_script.is_file():
        subprocess.run([sys.executable, str(subset_script), str(dest)], check=False)

    (dest / "public" / "assets").mkdir(parents=True, exist_ok=True)
    (dest / "public" / "audio").mkdir(parents=True, exist_ok=True)
    (dest / "data").mkdir(parents=True, exist_ok=True)
    (dest / "out").mkdir(parents=True, exist_ok=True)

    print(f"Scaffolded Remotion V5.1 Architectural Cinema project at: {dest}")

    if not args.skip_install:
        print("Installing dependencies (npm install --prefer-offline --no-audit --no-fund)...")
        subprocess.run(
            ["npm", "install", "--prefer-offline", "--no-audit", "--no-fund"],
            cwd=str(dest),
            check=True,
        )
        print("Running TypeScript check (npm run typecheck)...")
        subprocess.run(["npm", "run", "typecheck"], cwd=str(dest), check=True)
        print("READY! After writing worlds under src/film/worlds/, re-run subset_fonts.py so all new CJK glyphs are embedded.")


if __name__ == "__main__":
    main()
