# procedural-orange-cinema-v3 (v5.1 — Editorial Visual Constitution × Architectural Studio 3D Edition)

High-craft, script-driven 16:9 (1920×1080 @ 30fps) visual explainer cinema skill unifying **2D magazine-editorial motion** and **museum-grade Architectural Studio Monochrome 3D** under one strict 85/12/3 visual constitution:

- **V5.1 De-Boxed 16:9 Editorial UI & Optical Micro-Motion (`starter/src/ae-kit/`)**: Locked 3-Role Typography (`HouZunSongTi` 猴尊宋体 auto-subsetted via `scripts/subset_fonts.py` + whispered lowercase italic Latin + strictly UI-only mono), `<FramelessLabel>`, `<FocusTicker>`, `<FallAway>`, `<OpticalShotFrame>` (16:9 dual-layer blurred/dimmed + sharp `clip-path: inset()` spotlight tracker), optical defocus-to-sharp `aeBrake` `<StaggerReveal>`, `<DepthLayer>` synchronized `blur + brightness` focus dimming, `smoothNoise1D` organic handheld camera drift, `createBeatClock` semantic dialogue anchoring, `<IllustratedStage>`, `<MacroDocumentTrack>`, `<SplitDuelStage>`, `<ActorRig2D>`, and physical transitions (`PaperTear`, `PortalDive`, `WhipMatch`, `VoxelDissolve`).
- **Architectural Studio Monochrome 3D (`starter/src/studio3d-kit/` — Default 3D Engine)**: `@remotion/three` Tadao Ando / Dieter Rams studio cyclorama & obsidian darkroom (`<StudioStage3D>` with 4 presets), smooth micro-grain architectural PBR materials (`LinearMipmapLinearFilter` — zero noisy Minecraft pixel mosaic!), chamfered beveled geometry (`getBevelBoxGeometry`), `<StudioFloor>`, `<GalleryCycloramaWall>`, `<MonolithColumns>`, `<BevelMonolith>`, `<OpticalGrooveLine>`, `<CantileverTower>`, `<CeramicPebbles>`, laser-cut `<SculptedText3D>`, curved 3D camera macros (`camOrbitArc`, `camCraneReveal`, `camWhipSwipe`, `camHeroPush`, `chainCameraMoves`), and strict 85/12/3 single-Blaze-Orange focal discipline.
- **Clean Studio Media Pipeline (`scripts/`)**: `init_project.py`, `subset_fonts.py`, `transcribe_align.py`, `key_sprite.py`, `mix_cinema_audio.py` (`earshot` foley → `-14 LUFS`, zero hiss), and `audit_render.py`.

## Quick Start

```bash
# 1. Scaffold a clean Remotion V5.1 project (auto-subsets HouZunSongTi)
python3 scripts/init_project.py /path/to/my_film

# 2. Align VO word timestamps
python3 scripts/transcribe_align.py --audio /path/to/voiceover.mp3 --out /path/to/my_film/data/words.json --fps 30

# 3. Build original modular worlds under src/film/worlds/ using ae-kit + studio3d-kit
# 4. Re-subset HouZunSongTi to include all new Chinese glyphs (~80-250 KB)
python3 scripts/subset_fonts.py /path/to/my_film

# 5. Typecheck & inspect keyframe stills
cd /path/to/my_film
npm run typecheck
node scripts/render_stills.mjs "15,60,120,240"

# 6. Render 1080p @ 30fps MP4 with Metal ANGLE GPU
npm run render
```

See [SKILL.md](SKILL.md) and `references/` (start with [`references/04-ui-visual-constitution.md`](references/04-ui-visual-constitution.md)) for full direction, component APIs, and QA gates.
