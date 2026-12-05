#!/usr/bin/env python3
"""
procedural-orange-cinema-v3 — Cross-Directory Playwright + Chrome Cinema Renderer

Features:
  - Serves the common ancestor of stage.html and SKILL_ROOT over localhost HTTP so relative
    ES module imports (`../../.agents/skills/procedural-orange-cinema-v3/engine/...`) work
    cleanly from ANY project directory.
  - `--keyframes 0.6,2.5,5.2,...`: captures crisp 2x2 contact sheets (`sheet_1.jpg`, ...) in
    seconds for mandatory visual look-dev verification before rendering video.
  - `--render`: deterministic frame-by-frame capture with adaptive 4-8 subframe 180-deg
    directional shutter motion blur (`recommendedSamples` returned by `window.__STAGE__.setTime(t)`),
    BT.709 H.264 encode, and optional stereo AAC audio mux.
  - `--self-test`: end-to-end smoke test verifying `cinema_world.js` + keyframe sheets + MP4 output.
"""
import argparse
import functools
import http.server
import io
import os
import socketserver
import subprocess
import tempfile
import threading
import time
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

SKILL_ROOT = Path(__file__).resolve().parent.parent
CHROME_EXECUTABLE = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

ASPECT_DIMENSIONS = {
    "16:9": (1920, 1080),
    "3:4": (1080, 1440),
    "9:16": (1080, 1920),
    "4:5": (1080, 1350),
    "1:1": (1080, 1080),
}


class _QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        return

    def do_GET(self):
        if self.path.split("?", 1)[0] == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
            return
        super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


class _Server(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True


def resolve_serve_root(html_path: Path) -> tuple[Path, str]:
    hp = html_path.resolve()
    common = Path(os.path.commonpath([str(hp.parent), str(SKILL_ROOT)]))
    rel = hp.relative_to(common).as_posix()
    return common, rel


def start_server(root_dir: Path):
    handler = functools.partial(_QuietHandler, directory=str(root_dir))
    httpd = _Server(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def open_stage(pw, port: int, html_rel: str, width: int, height: int):
    kwargs = {
        "headless": True,
        "args": [
            "--headless=new",
            "--enable-webgl",
            "--use-gl=angle",
            "--use-angle=metal",
            "--ignore-gpu-blocklist",
            "--font-render-hinting=none",
        ],
    }
    if os.path.exists(CHROME_EXECUTABLE):
        kwargs["executable_path"] = CHROME_EXECUTABLE
    browser = pw.chromium.launch(**kwargs)
    ctx = browser.new_context(viewport={"width": width, "height": height}, device_scale_factor=1)
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.goto(f"http://127.0.0.1:{port}/{html_rel}", wait_until="networkidle")
    page.evaluate("() => window.__STAGE__ && window.__STAGE__.ready ? window.__STAGE__.ready : true")
    if errors:
        print("STAGE ERRORS:", errors)
    return browser, page, errors


def capture_rgb(page) -> np.ndarray:
    raw = page.screenshot(type="jpeg", quality=96)
    return np.asarray(Image.open(io.BytesIO(raw)).convert("RGB"), dtype=np.float32)


def run_keyframes(html_path: Path, times: list[float], out_dir: Path, width: int, height: int):
    serve_root, html_rel = resolve_serve_root(html_path)
    httpd, port = start_server(serve_root)
    out_dir.mkdir(parents=True, exist_ok=True)
    imgs = []
    try:
        with sync_playwright() as pw:
            browser, page, errors = open_stage(pw, port, html_rel, width, height)
            for ts in times:
                page.evaluate("(t) => window.__STAGE__.setTime(t)", float(ts))
                raw = page.screenshot(type="png")
                imgs.append((ts, Image.open(io.BytesIO(raw)).convert("RGB")))
            browser.close()
            if errors:
                raise RuntimeError(f"Stage JS/resource errors during keyframe capture: {errors}")
    finally:
        httpd.shutdown()

    # Pack into crisp 2x2 contact sheets (width x height)
    cell_w, cell_h = width // 2, height // 2
    sheets = []
    for s_idx in range(0, len(imgs), 4):
        chunk = imgs[s_idx : s_idx + 4]
        sheet = Image.new("RGB", (width, height), (12, 12, 14))
        draw = ImageDraw.Draw(sheet)
        for j, (ts, im) in enumerate(chunk):
            thumb = im.resize((cell_w, cell_h), Image.Resampling.LANCZOS)
            x = (j % 2) * cell_w
            y = (j // 2) * cell_h
            sheet.paste(thumb, (x, y))
            draw.rectangle([x + 8, y + 8, x + 200, y + 36], fill=(15, 16, 18))
            draw.text((x + 16, y + 14), f"t = {ts:.2f}s", fill=(242, 81, 20))
        sp = out_dir / f"sheet_{s_idx // 4 + 1}.jpg"
        sheet.save(sp, quality=92)
        sheets.append(sp)
        print(f"Saved keyframe sheet -> {sp}")
    return sheets


def run_render(
    html_path: Path,
    out_mp4: Path,
    fps: int,
    duration: float | None,
    width: int,
    height: int,
    audio_path: Path | None = None,
    max_samples: int = 8,
):
    serve_root, html_rel = resolve_serve_root(html_path)
    httpd, port = start_server(serve_root)
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    video_only = out_mp4.with_name(out_mp4.stem + "_video_only.mp4") if audio_path else out_mp4

    t0 = time.time()
    shutter_frames = 0
    proc = None
    try:
        with sync_playwright() as pw:
            browser, page, errors = open_stage(pw, port, html_rel, width, height)
            if errors:
                browser.close()
                raise RuntimeError(f"Stage JS/resource errors before render: {errors}")

            dur = float(duration) if duration is not None else float(page.evaluate("() => window.__STAGE__.duration || 10.0"))
            total_frames = int(round(fps * dur))

            cmd = [
                "ffmpeg", "-y", "-loglevel", "warning",
                "-f", "rawvideo", "-vcodec", "rawvideo",
                "-pix_fmt", "rgb24", "-s", f"{width}x{height}", "-r", str(fps),
                "-i", "-",
                "-c:v", "libx264", "-preset", "medium", "-crf", "16",
                "-pix_fmt", "yuv420p",
                "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                "-movflags", "+faststart",
                str(video_only),
            ]
            proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
            dt_frame = 1.0 / fps

            for f in range(total_frames):
                t_base = f * dt_frame
                meta = page.evaluate("(t) => window.__STAGE__.setTime(t)", t_base) or {}
                samples = min(max_samples, max(1, int(meta.get("recommendedSamples", 1))))
                if samples <= 1:
                    raw = page.screenshot(type="jpeg", quality=96)
                    frame_u8 = np.asarray(Image.open(io.BytesIO(raw)).convert("RGB"), dtype=np.uint8)
                else:
                    shutter_frames += 1
                    acc = np.zeros((height, width, 3), dtype=np.float32)
                    for s in range(samples):
                        frac = (s + 0.5) / samples
                        ts = min(dur, t_base + frac * dt_frame * 0.55)
                        page.evaluate("(t) => window.__STAGE__.setTime(t)", ts)
                        acc += capture_rgb(page)
                    frame_u8 = np.clip(acc / samples, 0, 255).astype(np.uint8)
                proc.stdin.write(frame_u8.tobytes())
                if (f + 1) % 60 == 0 or f == total_frames - 1:
                    print(f"Rendered {f + 1}/{total_frames} frames ({time.time() - t0:.1f}s elapsed, shutter_blur_frames={shutter_frames})")
            browser.close()
    finally:
        if proc and proc.stdin:
            proc.stdin.close()
            proc.wait()
        httpd.shutdown()

    if proc and proc.returncode != 0:
        raise RuntimeError(f"ffmpeg exited with code {proc.returncode}")

    if audio_path:
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "warning",
                "-i", str(video_only), "-i", str(audio_path),
                "-map", "0:v:0", "-map", "1:a:0",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                "-shortest", "-movflags", "+faststart",
                str(out_mp4),
            ],
            check=True,
        )
        if video_only.exists() and video_only != out_mp4:
            video_only.unlink()
    print(f"DONE! Rendered MP4 -> {out_mp4}")


def self_test():
    with tempfile.TemporaryDirectory(prefix="v3_cinema_test_") as td:
        td_path = Path(td)
        # Put smoke test inside SKILL_ROOT/.tmp_selftest or temp dir so commonpath resolves cleanly
        rel_engine = os.path.relpath(SKILL_ROOT / "engine", td_path).replace("\\", "/")
        stage_html = td_path / "test_stage.html"
        stage_html.write_text(
            f"""<!DOCTYPE html><html><body style="margin:0;width:1920px;height:1080px;background:#EFEAE0;overflow:hidden;">
<div id="w" style="position:absolute;width:4000px;height:2400px;transform-origin:0 0;">
  <div id="box" style="position:absolute;left:900px;top:600px;width:420px;height:200px;background:#151517;color:#F3EFE7;font:700 64px sans-serif;display:flex;align-items:center;justify-content:center;border-left:10px solid #F25114;">V3 OK</div>
  <svg id="svg" style="position:absolute;left:0;top:0;width:4000px;height:2400px;"></svg>
</div>
<script type="module">
import {{ evaluateCameraTrack }} from '{rel_engine}/camera25d.js';
import {{ buildTabletopCameraTransform, createIsoVoxelCubeSVG }} from '{rel_engine}/cinema_world.js';
const w = document.getElementById('w');
const cube = createIsoVoxelCubeSVG(24);
cube.setAttribute('transform', 'translate(1420, 700)');
document.getElementById('svg').appendChild(cube);
const TRACK = [
  {{ time: 0.0, x: 1050, y: 700, zoom: 1.8, pitch: 10 }},
  {{ time: 0.7, x: 1320, y: 700, zoom: 1.2, pitch: 2, ease: 'slow_fast_slow' }},
  {{ time: 1.0, x: 1320, y: 700, zoom: 1.3, pitch: 2, ease: 'expo_long_tail' }},
];
function setTime(t) {{
  const cam = evaluateCameraTrack(TRACK, t);
  w.style.transform = buildTabletopCameraTransform(cam);
  return {{ timeS: t, motionSpeed: cam.velocity.speedPxPerS, recommendedSamples: cam.velocity.speedPxPerS > 400 ? 4 : 1 }};
}}
window.__STAGE__ = {{ duration: 1.0, width: 1920, height: 1080, setTime, ready: Promise.resolve(true) }};
setTime(0);
</script></body></html>""",
            encoding="utf-8",
        )
        run_keyframes(stage_html, [0.1, 0.4, 0.7, 0.95], td_path / "kf", 1920, 1080)
        out_mp4 = td_path / "selftest.mp4"
        run_render(stage_html, out_mp4, fps=30, duration=1.0, width=1920, height=1080)
        assert out_mp4.exists() and out_mp4.stat().st_size > 10000
        print("SELF-TEST PASSED!")


def main():
    ap = argparse.ArgumentParser(description="Deterministic Playwright+Chrome cinema renderer for procedural-orange-cinema-v3.")
    ap.add_argument("--stage", type=Path, help="Path to stage.html")
    ap.add_argument("--aspect", default="16:9", choices=list(ASPECT_DIMENSIONS.keys()))
    ap.add_argument("--keyframes", type=str, default=None, help="Comma-separated timestamps in seconds for 2x2 contact sheets")
    ap.add_argument("--kf-dir", type=Path, default=None, help="Output directory for keyframe sheets (default: <stage_dir>/keyframes)")
    ap.add_argument("--render", action="store_true", help="Render full MP4")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--duration", type=float, default=None)
    ap.add_argument("--audio", type=Path, default=None, help="Optional mastered WAV to mux")
    ap.add_argument("--out", type=Path, default=None, help="Output MP4 path")
    ap.add_argument("--max-samples", type=int, default=8)
    ap.add_argument("--self-test", action="store_true")
    args = ap.parse_args()

    if args.self_test:
        self_test()
        return

    if not args.stage:
        ap.error("--stage is required unless --self-test is specified")

    w, h = ASPECT_DIMENSIONS[args.aspect]
    if args.keyframes:
        times = [float(x.strip()) for x in args.keyframes.split(",") if x.strip()]
        kf_dir = args.kf_dir or (args.stage.parent / "keyframes")
        run_keyframes(args.stage, times, kf_dir, w, h)
    if args.render:
        out_mp4 = args.out or (args.stage.parent / "render_draft.mp4")
        run_render(args.stage, out_mp4, args.fps, args.duration, w, h, audio_path=args.audio, max_samples=args.max_samples)


if __name__ == "__main__":
    main()
