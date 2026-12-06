#!/usr/bin/env python3
"""
Subset large CJK display fonts (e.g. 27 MB HouZunSongTi.ttf) down to ~80-150 KB
containing strictly the glyphs used in a Remotion project's src/ and data/ files
plus standard ASCII, digits, and Chinese punctuation.

Usage:
  python3 subset_fonts.py <project_dir> [--source-font /path/to/HouZunSongTi.ttf]
"""
from __future__ import annotations

import argparse
import os
from pathlib import Path

BASE_CHARS = (
    "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
    " !?.,;:'\"()[]{}+-*/=%&#@~^_|\\<>·—…、。，！？：；（）【】《》「」『』×≠✓✗▲▼★●"
)

CANDIDATE_HOUZUN_PATHS = [
    Path.home() / "Library" / "Fonts" / "猴尊宋体(1).ttf",
    Path.home() / "Library" / "Fonts" / "猴尊宋体.ttf",
    Path.home() / "Library" / "Fonts" / "HouZunSongTi.ttf",
    Path.home() / "Library" / "Fonts" / "HouZunSong.ttf",
    Path("/Library/Fonts/HouZunSongTi.ttf"),
]


def find_houzun_font(explicit: str | None = None) -> Path | None:
    if explicit:
        p = Path(explicit).expanduser().resolve()
        if p.is_file():
            return p
    for p in CANDIDATE_HOUZUN_PATHS:
        if p.is_file():
            return p
    # Broad scan inside ~/Library/Fonts for any matching name
    user_fonts = Path.home() / "Library" / "Fonts"
    if user_fonts.is_dir():
        for f in sorted(user_fonts.iterdir()):
            low = f.name.lower()
            if f.is_file() and f.suffix.lower() in (".ttf", ".otf") and ("houzun" in low or "猴尊" in f.name):
                return f
    return None


def collect_project_chars(project_dir: Path) -> str:
    chars = set(BASE_CHARS)
    for sub in ("src", "data"):
        d = project_dir / sub
        if not d.is_dir():
            continue
        for p in d.rglob("*"):
            if p.is_file() and p.suffix.lower() in (".ts", ".tsx", ".json", ".txt", ".md"):
                try:
                    chars.update(p.read_text(encoding="utf-8", errors="ignore"))
                except OSError:
                    pass
    return "".join(sorted(chars))


def subset_font(src_font: Path, out_font: Path, text: str) -> tuple[int, int]:
    from fontTools.subset import Options, Subsetter, load_font, save_font

    opts = Options()
    opts.layout_features = ["*"]
    opts.desubroutinize = True
    font = load_font(str(src_font), opts)
    subsetter = Subsetter(options=opts)
    subsetter.populate(text=text)
    subsetter.subset(font)
    out_font.parent.mkdir(parents=True, exist_ok=True)
    tmp = out_font.with_suffix(".tmp.ttf")
    save_font(font, str(tmp), opts)
    os.replace(tmp, out_font)
    return src_font.stat().st_size, out_font.stat().st_size


def main() -> None:
    parser = argparse.ArgumentParser(description="Subset HouZunSongTi for fast Chromium rendering.")
    parser.add_argument("project_dir", help="Remotion project directory")
    parser.add_argument("--source-font", default=None, help="Optional explicit path to full HouZunSongTi.ttf")
    args = parser.parse_args()

    proj = Path(args.project_dir).resolve()
    src_font = find_houzun_font(args.source_font)
    out_font = proj / "public" / "fonts" / "HouZunSongTi.ttf"

    if src_font is None:
        if out_font.is_file():
            print(f"HouZunSongTi already present at {out_font}; no external master found.")
            return
        print("WARN: HouZunSongTi not found in ~/Library/Fonts; keeping fallback serif stack.")
        return

    text = collect_project_chars(proj)
    try:
        before_b, after_b = subset_font(src_font, out_font, text)
        print(
            f"Subsetted HouZunSongTi ({len(text)} unique glyphs): "
            f"{before_b / 1024 / 1024:.1f} MB -> {after_b / 1024:.1f} KB -> {out_font}"
        )
    except Exception as exc:
        print(f"WARN: fontTools subset failed ({exc}); copying full font instead.")
        out_font.parent.mkdir(parents=True, exist_ok=True)
        import shutil
        shutil.copy2(src_font, out_font)


if __name__ == "__main__":
    main()
