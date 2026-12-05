# 03 — Pipeline, Audio Mastering (`earshot`), Rendering & QA Gates

## 1. Project Initialization
```bash
python3 <SKILL_DIR>/scripts/init_project.py <project_dir>
```
Instantiates `starter/`, copies bundled fonts (`DingTalkJinBuTi.ttf`, `SmileySans.otf`, `Inter.ttf`, `RobotoSlab.ttf`, `Tinos-*.ttf`) into `public/fonts/`, installs npm packages (`--prefer-offline`), and runs `tsc --noEmit`.

## 2. Transcription & Beat Alignment
```bash
python3 <SKILL_DIR>/scripts/transcribe_align.py <voiceover.mp3> --out data/words.json
```
Compute exact 30fps frame indices (`Math.round(start_s * 30)`) for every spoken clause. For films longer than 45s, design and verify Act-by-Act (25–35s slices) before final full-length assembly.

## 3. Clean Green-Screen Sprite Keying
Generate 2D illustrated poses and 32-bit HD-2D pixel sprites on solid `#00FF00` chroma green (never checkered/white backgrounds), then extract crisp alpha PNGs:
```bash
python3 <SKILL_DIR>/scripts/key_sprite.py raw_pose.jpg public/assets/pose_hero.png
```

## 4. Beat-Aligned `earshot` Foley & `-14 LUFS` Mastering (Zero Hiss!)
Synthesize crisp foley hits via `earshot` (whooshes, mechanical ticks, voxel pops, shutter transitions, comic stamp slams, alert chimes — **NEVER** continuous `room_tone` or noisy ambient beds!), list exact timestamps in `public/audio/sfx_cues.json`, and master:
```bash
python3 <SKILL_DIR>/scripts/mix_cinema_audio.py \
  --vo public/audio/vo.wav \
  --cues public/audio/sfx_cues.json \
  --out-bed public/audio/sfx_bed.wav \
  --out-master public/audio/master.wav
```
Target metrics: `silence_p10 <= -90 dB` on `sfx_bed.wav`, final `master.wav` integrated loudness `-14.0 LUFS`, true peak `<= -1.2 dBTP`.

## 5. Fast Single-Bundle Keyframe Still Inspection (Mandatory Before Full Render)
```bash
npm run typecheck
node scripts/render_stills.mjs "18,62,92,124,165,268,408,548,628,708,755,792,890,960"
```
Inspect EVERY still visually for:
- Complete visibility of all tilted 2.5D plates (zero Z-clipping),
- All 3D `<PixelActor3D>` sprites loaded, grounded, and unoccluded,
- Clean `<VoxelText3D>` framing with zero overlap and zero edge cropping,
- 100% edge-to-edge full-bleed 3D architecture (zero floating Lego slab borders),
- Seamless mid-transition visual clarity (`VoxelDissolve` / `PortalDive` / `WhipMatch` / `PaperTear`).

## 6. Full 1080p Render & Technical QA Promotion
```bash
npm run render
# Uses: --codec=h264 --crf=18 --gl=angle --browser-executable="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --concurrency=4
```
Run technical QA:
```bash
python3 <SKILL_DIR>/scripts/audit_render.py out/film_final.mp4 \
  --pipeline multimodal --theme mixed --aspect 16:9 \
  --sfx-bed public/audio/sfx_bed.wav
```
Then **watch the full rendered MP4** before presenting to the user.
