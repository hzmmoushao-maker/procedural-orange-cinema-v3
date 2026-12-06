# procedural-orange-cinema-v3 (v4.5 — Unified Remotion + `@remotion/three` Cinema Architecture)

High-craft, script-driven 16:9 (1920×1080 @ 30fps) visual explainer cinema skill combining:
- **AE 1:1 2D/2.5D Motion & 2D Theater Library (`starter/src/ae-kit/`)**: `<IllustratedStage>` (3-layer depth-parallax hand-drawn rooms), `<MacroDocumentTrack>` (`2.4×–3.0×` optical paper macro scanner with tilt-shift DOF), `<SplitDuelStage>` (kinetic skewed VS arena), `<ActorRig2D>` (beat-reactive multi-pose acting), `<CameraRig25D>`, `<StaggerReveal>`, `<OdometerCounter>`, `<TrimPath>`, `<CardFlip3D>`, `<StampSlam>`, and strictly physical transitions (`VoxelDissolve`, `PortalDive`, `WhipMatch`, `PaperTear`).
- **High-Density Full-Bleed 3D Voxel World Engine (`starter/src/voxel-kit/`)**: `@remotion/three` + 30 micro-AO procedural 16×16 pixel-art materials (`NearestFilter`), 9 composable 3D prop prefabs (`VoxelBookshelf`, `VoxelPlant`, `VoxelHangingLamp`, `VoxelServerRack`, `VoxelWorkstation`, `VoxelCrateStack`, `VoxelWallFrame`, `VoxelGodRay`, `VoxelFloatingParticles`), true curved 3D camera macros (`camOrbitArc`, `camCraneReveal`, `camWhipSwipe`, `camHeroPush`, `chainCameraMoves`), 5 multi-light presets, real 3D extruded `VoxelText3D`, and multi-pose `PixelActor3D`.
- **Clean Studio Media Pipeline (`scripts/`)**: `init_project.py`, `transcribe_align.py`, `key_sprite.py`, `mix_cinema_audio.py` (`earshot` foley → `-14 LUFS`, zero hiss), and `audit_render.py`.

## Quick Start

```bash
# 1. Scaffold a clean Remotion V4.5 project
python3 scripts/init_project.py /path/to/my_film

# 2. Align VO word timestamps
python3 scripts/transcribe_align.py /path/to/voiceover.mp3 --out /path/to/my_film/data/words.json

# 3. Build original modular worlds under src/film/worlds/ and compose in src/film/MainFilm.tsx
cd /path/to/my_film
npm run typecheck
node scripts/render_stills.mjs "15,60,120,240"

# 4. Render 1080p @ 30fps MP4 with Metal ANGLE GPU
npm run render
```

See [SKILL.md](SKILL.md) and `references/` for full direction, component APIs, and QA gates.
