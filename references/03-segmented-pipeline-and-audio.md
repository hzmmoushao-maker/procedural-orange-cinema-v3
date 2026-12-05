# 03 — Segmented 20–30s Production Pipeline, Foley Audio & Multi-Agent Split

Never blindly render a 2–3 minute video in one giant opaque HTML file. Long monolithic stages compound tiny timing errors and waste render time. Produce **one 20–30 second Act at a time**, visually verify every Act, then concatenate losslessly.

## 1. Role Split (Lead Director × Executor Subagents)

Follow strict design accountability:
- **Lead Orchestrator & Creative Director (Primary Model — e.g., Gemini 4 Neon `xhigh`)**:
  - Runs Whisper alignment (`transcribe_align.py`) to obtain exact word-level `words.json`.
  - Designs the complete Act-by-Act Creative Director Blueprint: exact world layout, shot sizes, camera waypoints, physical transitions, bespoke art/voxel/sprite prompts, calibrated coordinates, and foley cue timing.
  - Reviews all generated art, inspects all keyframe contact sheets via `read_file`, audits QA metrics, and **watches every rendered Act MP4 via `read_file`** before approving or delegating targeted fixes.
- **Executors (`delegate_task` on `antigravity` / `gemini-4-hydrogen`, `thought_level: "high"` for stage choreography/coding or `"medium"`/`"low"` for scoped scripts/batch rendering; `image-generator` for bespoke artwork)**:
  - Execute strictly scoped, disjoint file briefs with exact coordinates, palette tokens, and protected paths.
  - Never invent off-palette web RGB cards or fall back to Three.js geometry.

## 2. Four-Step Closed Loop per 20–30s Act

### Step 1 — Audio Slice & Word Alignment
```bash
# Transcribe full VO once
python3 scripts/transcribe_align.py --audio <vo.mp3> --out data/words.json
# Slice Act WAV (e.g. 0.00s - 30.00s) and shift local words_act01.json timestamps to [0, dur]
ffmpeg -y -i <vo.mp3> -ss 0.0 -t 30.0 -ar 48000 -ac 1 -c:a pcm_s16le act01/audio/vo.wav
```

### Step 2 — Bespoke Art Generation, Keying & Grid Calibration
- Generate 1–2 scene/diorama illustrations + 2–4 bespoke green-screen 2D/pixel character poses in parallel via `image-generator`.
- Visually inspect every generated image via `read_file` before keying.
- Key sprites cleanly with `key_sprite.py --bg-mode green` and run `calibrate_grid.py` on any diorama, real screenshot, or prop-coupled sprite.

### Step 3 — Foley Cue Sheet & `-14.0 LUFS` Audio Master
Generate crisp real foley hits using `earshot` (zero ambient hiss/room tone beds!):
- Typical cinema foley kit: `marker.wav` (pen/highlighter), `whoosh.wav` (whip-pan/pull-out), `tick.wav` (mechanical split-flap/badge), `pixel_blip.wav` (HD-2D pixel tags/bots), `lever.wav` (mechanical lock), `paper.wav` (3D card flip), `paper_tear.wav` (physical tear wipe), `stamp.wav` + `sub_drop.wav` + `pass_ding.wav` (climax lock).
- Write `audio/sfx_cues.json` synced to exact camera/visual beats (`±33ms`, visual hit leading vocal stress by 2–6 frames) and run:
```bash
python3 scripts/mix_cinema_audio.py \
  --vo act01/audio/vo.wav \
  --cues act01/audio/sfx_cues.json \
  --out-bed act01/audio/sfx_bed.wav \
  --out-master act01/audio/master.wav
```

### Step 4 — Keyframe Inspection → Full Shutter-Blur Render → Audit → Watch MP4
1. **Mandatory Keyframe Contact Sheet Gate (takes ~8–12s)**:
   ```bash
   python3 scripts/render_cinema.py --stage act01/stage.html --keyframes 0.6,2.5,5.2,6.4,7.5,8.2,10.3,15.5,19.1
   ```
   Open every generated `keyframes/sheet_*.jpg` with `read_file`. Fix ANY text wrap, overlap, clip-path seam, misaligned highlighter, or sprite grounding flaw BEFORE rendering video.
2. **Full 180° Shutter-Blur Render**:
   ```bash
   python3 scripts/render_cinema.py --stage act01/stage.html --render --fps 30 --duration 30.0 \
     --audio act01/audio/master.wav --out act01/act01_draft.mp4
   ```
3. **Technical QA Gate & Safe Promotion**:
   ```bash
   python3 scripts/audit_render.py act01/act01_draft.mp4 \
     --pipeline multimodal --theme mixed --aspect 16:9 \
     --words act01/words_act01.json --sfx-bed act01/audio/sfx_bed.wav \
     --require-audio --promote-to act01/act01_final.mp4
   ```
   Must pass `exit_code == 0`: `static_stall_count == 0`, `pingpong_oscillation_count == 0`, `raw_hard_cuts` low/zero, `paper_no_clip == True`, `audio_master == True`.
4. **Mandatory Watch Gate**: Call `read_file` directly on `act01/act01_final.mp4` to watch the rendered video with audio from start to finish before presenting to the user or moving to Act 2.

## 3. Full-Film Assembly (Multi-Act Lossless Concat)
Once all 20–30s Acts are individually verified and promoted:
```bash
printf "file '%s'\n" act01/act01_final.mp4 act02/act02_final.mp4 > concat.txt
ffmpeg -y -f concat -safe 0 -i concat.txt -c copy final_film.mp4
```
