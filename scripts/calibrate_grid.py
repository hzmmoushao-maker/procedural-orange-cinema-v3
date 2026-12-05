#!/usr/bin/env python3
"""
procedural-orange-cinema-v3 — Pixel Coordinate Calibration Grid Tool

Draws a crisp 5% or 10% Blaze Orange percentage coordinate grid over any diorama background,
primary-source screenshot, or keyed transparent sprite PNG, and prints exact image dimensions
plus outer border hex color (for seamless tabletop feathering).
"""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw


def make_grid(input_path: Path, output_path: Path, step_pct: int = 5, max_width: int = 1280):
    im = Image.open(input_path)
    orig_w, orig_h = im.size

    if im.mode == "RGBA":
        bg = Image.new("RGB", im.size, (32, 33, 37))
        bg.paste(im, (0, 0), im)
        rgb = bg
    else:
        rgb = im.convert("RGB")

    arr = np.asarray(rgb)
    c = min(20, orig_w // 4, orig_h // 4)
    corners = np.concatenate([
        arr[:c, :c].reshape(-1, 3),
        arr[:c, -c:].reshape(-1, 3),
        arr[-c:, :c].reshape(-1, 3),
    ])
    med = np.median(corners, axis=0).astype(int)
    border_hex = f"#{med[0]:02X}{med[1]:02X}{med[2]:02X}"

    scale = min(1.0, max_width / max(1, orig_w))
    gw, gh = max(64, int(round(orig_w * scale))), max(64, int(round(orig_h * scale)))
    canvas = rgb.resize((gw, gh), Image.Resampling.LANCZOS)
    draw = ImageDraw.Draw(canvas)

    for pct in range(step_pct, 100, step_pct):
        x = int(round(gw * pct / 100.0))
        y = int(round(gh * pct / 100.0))
        major = (pct % 10 == 0)
        col = (242, 81, 20) if major else (242, 130, 80)
        draw.line([(x, 0), (x, gh)], fill=col, width=1)
        draw.line([(0, y), (gw, y)], fill=col, width=1)
        draw.text((x + 2, 3), f"{pct}", fill=(220, 45, 0))
        draw.text((3, y + 2), f"{pct}", fill=(220, 45, 0))

    output_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(output_path, quality=90)
    print(f"OK! {input_path.name}: {orig_w}x{orig_h} (aspect={orig_w/orig_h:.4f}), outer_hex={border_hex} -> {output_path}")


def main():
    ap = argparse.ArgumentParser(description="Overlay percentage coordinate grid for pixel-exact stage alignment.")
    ap.add_argument("--input", required=True, type=Path)
    ap.add_argument("--output", required=True, type=Path)
    ap.add_argument("--step", type=int, default=5, help="Grid spacing in percent (default: 5; use 10 for sprites)")
    ap.add_argument("--max-width", type=int, default=1280)
    args = ap.parse_args()
    make_grid(args.input, args.output, step_pct=args.step, max_width=args.max_width)


if __name__ == "__main__":
    main()
