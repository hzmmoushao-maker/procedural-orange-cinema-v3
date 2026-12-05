# procedural-orange-cinema-v3 (v4.0 — Remotion + `@remotion/three` Unified Architecture)

High-craft, script-driven 16:9 (1920×1080 @ 30fps) visual explainer cinema skill combining:
- **1:1 After Effects 2D/2.5D Motion Library (`starter/src/ae-kit/`)**: `CameraRig25D`, `StaggerReveal`, `OdometerCounter`, `TrimPath` (`@remotion/paths`), `CardFlip3D`, `StampSlam`, `EditorialProofPlate`, and physical anti-PPT transitions (`VoxelDissolve`, `PortalDive`, `WhipMatch`, `PaperTear`).
- **Full-Bleed Real 3D Voxel World Engine (`starter/src/voxel-kit/`)**: `@remotion/three` + 22 procedural 16×16 pixel-art `CanvasTexture` materials (`NearestFilter`), `InfiniteVoxelFloor`, batched `VoxelGrid`, real 3D extruded `VoxelText3D` typography, grounded HD-2D `PixelActor3D` sprite billboards, continuous 3D camera choreography, and optional 2D illustrated foreground acting (`overlay2D`).
- **Clean Studio Media Pipeline (`scripts/`)**: `init_project.py`, `transcribe_align.py`, `key_sprite.py`, `mix_cinema_audio.py` (`earshot` foley → `-14 LUFS`, zero room-tone hiss), and `audit_render.py`.

## Quick Start

```bash
# 1. Scaffold a clean Remotion + @remotion/three project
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
