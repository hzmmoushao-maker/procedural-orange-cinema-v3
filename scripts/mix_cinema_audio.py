#!/usr/bin/env python3
"""
procedural-orange-cinema-v3 — Declarative Exact-Beat Foley & EBU R128 Audio Master

Takes a voiceover WAV/MP3 + a JSON cue sheet of timed earshot foley hits, builds a pure
digital-silence SFX bed (zero room-tone hiss, silence_p10 <= -90 dB), and masters the
combined stereo track cleanly to -14.0 LUFS / -1.2 dBTP.

Cue sheet JSON format:
{
  "duration_s": 30.0,
  "sfx_dir": "./audio/sfx",
  "sfx_mix_gain": 0.64,
  "cues": [
    { "file": "marker.wav", "time_s": 0.22, "gain_db": -13.0, "max_dur_s": 0.55, "trim_start_s": 0.50 },
    { "file": "whoosh.wav", "time_s": 1.22, "gain_db": -11.5, "max_dur_s": 0.38 }
  ]
}
"""
import argparse
import json
import os
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000


def load_mono_48k(path: Path, trim_start_s: float = 0.0) -> np.ndarray:
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        tmp = tf.name
    try:
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", str(path), "-ar", str(SR), "-ac", "1", "-c:a", "pcm_f32le", tmp],
            check=True,
        )
        data, _ = sf.read(tmp, dtype="float32")
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)
    if data.ndim > 1:
        data = data.mean(axis=1)
    if trim_start_s > 0:
        data = data[int(trim_start_s * SR) :]
    peak = float(np.max(np.abs(data))) or 1.0
    data = data / peak
    fi = min(int(0.004 * SR), len(data) // 4)
    fo = min(int(0.015 * SR), len(data) // 4)
    if fi > 1:
        data[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32)
    if fo > 1:
        data[-fo:] *= np.linspace(1.0, 0.0, fo, dtype=np.float32)
    return data


def place(buf: np.ndarray, clip: np.ndarray, t_s: float, gain_db: float, max_dur_s: float | None = None):
    if max_dur_s is not None:
        max_n = int(round(max_dur_s * SR))
        if len(clip) > max_n:
            clip = clip[:max_n].copy()
            fo = min(int(0.03 * SR), len(clip) // 3)
            if fo > 1:
                clip[-fo:] *= np.linspace(1.0, 0.0, fo, dtype=np.float32)
    idx = int(round(t_s * SR))
    if idx < 0 or idx >= len(buf):
        return
    end = min(len(buf), idx + len(clip))
    buf[idx:end] += clip[: end - idx] * (10.0 ** (gain_db / 20.0))


def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        text=True,
    ).strip()
    return float(out)


def mix_audio(vo_path: Path, cues_path: Path, out_bed: Path, out_master: Path, duration_override: float | None = None):
    cfg = json.loads(cues_path.read_text(encoding="utf-8"))
    dur = float(duration_override or cfg.get("duration_s") or probe_duration(vo_path))
    sfx_dir = Path(cfg.get("sfx_dir", "."))
    if not sfx_dir.is_absolute():
        sfx_dir = (cues_path.parent / sfx_dir).resolve()
    sfx_mix_gain = float(cfg.get("sfx_mix_gain", 0.64))

    n_samples = int(round(SR * dur))
    bed = np.zeros(n_samples, dtype=np.float32)

    cache: dict[tuple[str, float], np.ndarray] = {}
    for cue in cfg.get("cues", []):
        fname = cue["file"]
        trim_s = float(cue.get("trim_start_s", 0.0))
        key = (fname, trim_s)
        if key not in cache:
            p = Path(fname) if Path(fname).is_absolute() else (sfx_dir / fname)
            cache[key] = load_mono_48k(p, trim_start_s=trim_s)
        place(
            bed,
            cache[key],
            float(cue["time_s"]),
            float(cue.get("gain_db", -12.0)),
            max_dur_s=float(cue["max_dur_s"]) if cue.get("max_dur_s") is not None else None,
        )

    bed = np.clip(bed, -0.95, 0.95)
    out_bed.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out_bed), np.stack([bed, bed], axis=1), SR, subtype="PCM_24")

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf1, tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf2:
        tmp_vo = tf1.name
        tmp_mix = tf2.name
    try:
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error", "-i", str(vo_path),
                "-t", f"{dur:.4f}", "-ar", str(SR), "-ac", "2",
                "-af", "loudnorm=I=-14.5:TP=-1.5:LRA=9",
                "-c:a", "pcm_f32le", tmp_vo,
            ],
            check=True,
        )
        vo_st, _ = sf.read(tmp_vo, dtype="float32")
        vo_pad = np.zeros((n_samples, 2), dtype=np.float32)
        L = min(n_samples, len(vo_st))
        vo_pad[:L] = vo_st[:L]

        mixed = np.clip(vo_pad + np.stack([bed, bed], axis=1) * sfx_mix_gain, -0.98, 0.98)
        sf.write(tmp_mix, mixed, SR, subtype="PCM_24")

        out_master.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error", "-i", tmp_mix,
                "-ar", str(SR), "-ac", "2",
                "-af", "loudnorm=I=-14.0:TP=-1.2:LRA=9",
                "-c:a", "pcm_s24le", str(out_master),
            ],
            check=True,
        )
    finally:
        for p in (tmp_vo, tmp_mix):
            if os.path.exists(p):
                os.remove(p)

    win = int(0.1 * SR)
    rms_db = [20 * np.log10(max(float(np.sqrt(np.mean(bed[i : i + win] ** 2))), 1e-6)) for i in range(0, max(1, n_samples - win), win)]
    print(f"OK! dur={dur:.2f}s | sfx_bed silence_p10={np.percentile(rms_db, 10):.1f} dB, active_p95={np.percentile(rms_db, 95):.1f} dB -> {out_master}")


def main():
    ap = argparse.ArgumentParser(description="Mix timed earshot foley cues under voiceover to -14.0 LUFS.")
    ap.add_argument("--vo", required=True, type=Path)
    ap.add_argument("--cues", required=True, type=Path)
    ap.add_argument("--out-bed", required=True, type=Path)
    ap.add_argument("--out-master", required=True, type=Path)
    ap.add_argument("--duration", type=float, default=None)
    args = ap.parse_args()
    mix_audio(args.vo, args.cues, args.out_bed, args.out_master, duration_override=args.duration)


if __name__ == "__main__":
    main()
