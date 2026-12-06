# 03 — Pipeline, Font Subsetting, Audio Mastering (`earshot`), Rendering & QA Gates

## 1. Project Initialization
```bash
python3 <SKILL_DIR>/scripts/init_project.py <project_dir>
```
Instantiates `starter/`, copies bundled fonts (`DingTalkJinBuTi.ttf`, `SmileySans.otf`, `Inter.ttf`, `RobotoSlab.ttf`, `Tinos-*.ttf`) into `public/fonts/`, auto-runs `subset_fonts.py` to create an initial lightweight `HouZunSongTi.ttf` subset from local system fonts, installs npm packages (`--prefer-offline`), and runs `tsc --noEmit`.

## 2. Transcription & Semantic Beat Alignment
```bash
python3 <SKILL_DIR>/scripts/transcribe_align.py --audio <voiceover.mp3> --out data/words.json --fps 30
```
Bind motion directly to spoken clauses inside TSX via `createBeatClock(words.segments, 30)` (`clock.frameAt("台词片段", offsetSec)`). For films longer than 45s, design and verify Act-by-Act (25–35s slices) before full-length assembly.

## 3. Automatic `HouZunSongTi` Font Subsetting (Mandatory After Editing Copy!)
The full `HouZunSongTi` (猴尊宋体) typeface is ~27 MB and is NEVER committed raw to Git or bundled full-size. Right after finalizing your `src/film/` strings (and before rendering stills or video), run:
```bash
python3 <SKILL_DIR>/scripts/subset_fonts.py <project_dir>
```
- Automatically locates local `HouZunSongTi` (`~/Library/Fonts/猴尊宋体*.ttf` or `--font /path/to/HouZunSongTi.ttf`).
- Scans every character across `src/` and `data/` (+ full ASCII, numbers, CJK punctuation).
- Writes a crisp **~80–180 KB** subset to `<project_dir>/public/fonts/HouZunSongTi.ttf` via `fontTools`.

## 4. Clean Green-Screen Sprite Keying
Generate 2D illustrated poses and 32-bit HD-2D pixel sprites on solid `#00FF00` chroma green (never checkered/white backgrounds), then extract crisp alpha PNGs:
```bash
python3 <SKILL_DIR>/scripts/key_sprite.py --input raw_pose.jpg --output public/assets/pose_hero.png --bg-mode green
```

## 5. Beat-Aligned `earshot` Foley & `-14 LUFS` Mastering (Zero Hiss!)
Synthesize crisp foley hits via `earshot` (whooshes, mechanical ticks, voxel pops, shutter transitions, comic stamp slams, alert chimes — **NEVER** continuous `room_tone` or noisy ambient beds!), list exact timestamps in `public/audio/sfx_cues.json`, and master:
```bash
python3 <SKILL_DIR>/scripts/mix_cinema_audio.py \
  --vo public/audio/vo.wav \
  --cues public/audio/sfx_cues.json \
  --out-bed public/audio/sfx_bed.wav \
  --out-master public/audio/master.wav
```
Target metrics: `silence_p10 <= -90 dB` on `sfx_bed.wav`, final `master.wav` integrated loudness `-14.0 LUFS`, true peak `<= -1.2 dBTP`.

## 6. Fast Single-Bundle Keyframe Still Inspection (Mandatory Before Full Render)
```bash
python3 <SKILL_DIR>/scripts/subset_fonts.py .
npm run typecheck
node scripts/render_stills.mjs "18,62,92,124,165,268,408,548,628,708,755,792,890,960"
```
Inspect EVERY still visually for:
- **Authentic `HouZunSongTi` rendering** (crisp classical Songti serifs — NEVER fallback sans-serif!),
- **De-Boxed V5.0 UI compliance** (zero pill clouds, zero box-in-box SaaS cards, zero ALL-CAPS tech badges, single Blaze Orange focal anchor),
- Clean `<OpticalShotFrame>` spotlight clipping and `<DepthLayer>` blur+dim focus separation,
- Complete visibility of tilted 2.5D plates (zero Z-clipping),
- All 3D `<PixelActor3D>` sprites loaded, grounded, and unoccluded,
- Clean `<VoxelText3D>` framing with zero overlap and zero edge cropping,
- 100% edge-to-edge full-bleed 3D architecture (zero floating Lego slab borders),
- Seamless mid-transition visual clarity (`VoxelDissolve` / `PortalDive` / `WhipMatch` / `PaperTear`).

## 7. Full 1080p Render & Technical QA Promotion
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
