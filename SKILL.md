---
name: procedural-orange-cinema-v3
description: Direct, design, and render original, script-driven 16:9 (1920x1080 @ 30fps) visual explainer films powered by a unified Remotion + @remotion/three Cinema Architecture. Combines a strongly-typed 12-primitive AE 1:1 2D/2.5D motion library (src/ae-kit: CameraRig25D, StaggerReveal, OdometerCounter, TrimPath, CardFlip3D, StampSlam, EditorialProofPlate, and strictly physical anti-PPT transitions VoxelDissolve/PortalDive/WhipMatch/PaperTear) with a real full-bleed 3D pixel/voxel world engine (src/voxel-kit: procedural 16x16 pixel-art textures, InfiniteVoxelFloor, material-batched VoxelGrid, 3D sculpted VoxelText3D typography, grounded HD-2D PixelActor3D sprites, and continuous 3D camera rigs with optional 2D illustrated foreground acting). Enforces Rule 0 Script-First Originality (every film invents fresh worlds and visual metaphors tailored strictly to its own narration), modular per-world TSX files, mandatory keyframe still inspection, earshot foley mixing (-14 LUFS, zero hiss), audit_render.py technical QA, and MP4 watch verification.
---

# Procedural Orange Cinema V4 (`procedural-orange-cinema-v3`)

Unified **Remotion + `@remotion/three`** cinema explainer skill. Every visual decision flows strictly from the user's narration script & voiceover, built on two strongly-typed, zero-PPT cinema engines:

1. **`starter/src/ae-kit/`** — 1:1 After Effects 2D/2.5D motion library (`CameraRig25D`, `StaggerReveal`, `OdometerCounter`, `TrimPath`, `CardFlip3D`, `StampSlam`, `EditorialProofPlate`, and physical transitions `VoxelDissolve`, `PortalDive`, `WhipMatch`, `PaperTear`). Plain opacity fades, PowerPoint bar wipes, and empty black text slides are structurally excluded.
2. **`starter/src/voxel-kit/`** — Real full-bleed `@remotion/three` 3D pixel/voxel engine (`voxelTextures` 22 procedural 16×16 pixel-art materials, `InfiniteVoxelFloor`, `VoxelBuilder`/`VoxelGrid`, real 3D extruded `VoxelText3D` typography, grounded HD-2D `PixelActor3D` sprite billboards, and `VoxelStage` continuous 3D camera + 2D foreground overlay). Never fake 3D worlds with flat "cutaway Lego diorama" JPEGs!

---

## Core Design Principles (Read First)

### Rule 0 — Script-First Originality (Anti-Template Law)
- Every new script must invent **fresh worlds, original physical metaphors, original openings, and script-matched transitions** directly from its own narration beats.
- NEVER clone a fixed beat count, a hardcoded room layout, or another video's opening/climax structure.
- Read the exact words first (`transcribe_align.py`), then design 2–4 distinct physical worlds that literalize *this* script's core tension and payoff.

### Rule 1 — Structural Anti-PPT Enforcement
- Every 2D/2.5D scene lives inside `<CameraRig25D>` (continuous physical studio surface — warm archival paper `#F2EFE9`, optical darkroom `#0B0C10`, or architectural blueprint — with Venetian Gobo light, 50mm lens vignette, and velocity-coupled directional shutter motion blur).
- Every world-to-world bridge MUST use a physical transition from `ae-kit/TransitionsAE.tsx`:
  - `<VoxelDissolve>` (24×14 pixel/voxel block cascade dissolving cleanly into an already-moving 3D voxel world)
  - `<PortalDive>` (accelerated camera dive straight through a screen/aperture)
  - `<WhipMatch>` (10–14 frame velocity-matched directional whip-pan with motion blur)
  - `<PaperTear>` (jagged diagonal paper tear with deckle fiber bevel)
- **Forbidden**: bare black slides with centered text, plain `opacity` cross-fades between scenes, PowerPoint solid bar wipes, bottom subtitles, or top progress bars.

### Rule 2 — Real Edge-to-Edge 3D Voxel Worlds (Zero Floating Lego JPEGs)
- Whenever a script calls for a 3D pixel/voxel world, build it in **`<VoxelStage>` (`@remotion/three`)** — NEVER generate a flat 2D isometric cutaway diorama image!
- **Full-Bleed Guarantee**: Always include `<InfiniteVoxelFloor>` + wide walls/horizons extending far past all camera frustum edges (`±30..40` units) so the audience is *inside* the world, never looking at a cut-off floating toy slab.
- **Synchronous Sprite Preload Contract**: Every transparent PNG sprite used in `<PixelActor3D>` MUST be preloaded outside `<ThreeCanvas>` via `useVoxelSprites([...])` in `MainFilm.tsx` (alongside `useCinemaFonts()`), ensuring 100% crisp rendering on frame 0 with zero async race.
- **Single-WebGL-Context Rule**: Never mount two `<ThreeCanvas>` scenes on the exact same transition frame. Alternate **2.5D `<CameraRig25D>` ↔ 3D `<VoxelStage>`** across transition seams so at most ONE WebGL context renders per frame.

### Rule 3 — Modular World Decomposition & Brand Identity
- Split every film into modular world files under `src/film/worlds/World*.tsx` (**≤ 260 lines each**), orchestrated by a clean declarative `src/film/MainFilm.tsx` (**≤ 120 lines**). Never write a 900-line monolithic file.
- **Brand Palette**: Pure Blaze Orange `#F25114` accent × Warm Archival Paper `#F2EFE9` × Deep Optical Darkroom `#0B0C10` × crisp semantic status highlights (`#22C55E` emerald / `#F43F5E` crimson / `#F59E0B` amber).
- **Character Continuity**: Reference `assets/ip/hero_keyart.jpg`, `assets/ip/turnaround_sheet.jpg`, and `assets/ip/px_ip_ref.png` when generating bespoke 2D illustrated character poses or HD-2D pixel sprites on solid `#00FF00` green screen, then cleanly key them via `scripts/key_sprite.py`.

---

## End-to-End Production Workflow

1. **Transcribe & Lock Exact Beats**:
   ```bash
   python3 <SKILL_DIR>/scripts/transcribe_align.py <voiceover.mp3> --out data/words.json
   ```
   For long films (>45s), plan and verify in 25–35s Acts (`Act 1`, `Act 2`, ...) before full assembly.

2. **Initialize Remotion V4 Project**:
   ```bash
   python3 <SKILL_DIR>/scripts/init_project.py <project_dir>
   ```
   Copies `starter/` (including `ae-kit/`, `voxel-kit/`, `scripts/render_stills.mjs`), installs bundled fonts into `public/fonts/`, runs `npm install --prefer-offline`, and verifies `npm run typecheck`.

3. **Design Director Blueprint (Script-First)**:
   Map every spoken sentence to:
   - Its visual world (`2.5D Studio / Darkroom` vs `3D Full-Bleed Voxel World`),
   - Concrete physical prop/actor action (`noun -> physical object`, `verb -> real movement`, `number -> OdometerCounter / VoxelText3D`),
   - Camera shot-size progression (ECU → Medium → Pull-Back / High Crane → Whip),
   - Exact physical transition seam (`VoxelDissolve` / `PortalDive` / `WhipMatch` / `PaperTear`).

4. **Generate & Key Bespoke Character Sprites (Only What This Script Needs)**:
   - Generate 2D illustrated poses & 32-bit HD-2D pixel sprites on clean `#00FF00` green screen referencing `assets/ip/*`.
   - Key transparently into `public/assets/*.png`:
     ```bash
     python3 <SKILL_DIR>/scripts/key_sprite.py <raw_green.jpg> public/assets/<sprite>.png
     ```

5. **Implement Modular Worlds + Declarative `MainFilm.tsx`**:
   - Author each world cleanly under `src/film/worlds/` using `ae-kit` and `voxel-kit` (read `references/01-ae-motion-mapping-kit.md` and `references/02-voxel-world-and-2d-drama.md` for full APIs).
   - Mix clean beat-aligned `earshot` foley SFX under the voiceover into `public/audio/master.wav` (`-14 LUFS`, zero room-tone hiss):
     ```bash
     python3 <SKILL_DIR>/scripts/mix_cinema_audio.py \
       --vo public/audio/vo.wav \
       --cues public/audio/sfx_cues.json \
       --out-bed public/audio/sfx_bed.wav \
       --out-master public/audio/master.wav
     ```

6. **Mandatory Pre-Render Gate (Typecheck + Keyframe Still Inspection)**:
   ```bash
   npm run typecheck
   node scripts/render_stills.mjs "18,62,92,124,165,..."
   ```
   **Visually inspect EVERY rendered still** before full video render. Check for:
   - Zero Z-clipping, zero text overlap (`exitStartFrame` on outgoing `<VoxelText3D>` before spawning the next!),
   - All `<PixelActor3D>` sprites cleanly visible, unoccluded, and grounded with contact shadows,
   - Zero floating Lego borders (100% edge-to-edge 3D floor/walls),
   - Crisp framing and Blaze Orange focal hierarchy.

7. **Full 1080p Render + Technical QA + Mandatory MP4 Watch**:
   ```bash
   npm run render
   python3 <SKILL_DIR>/scripts/audit_render.py out/film_final.mp4 \
     --pipeline multimodal --theme mixed --aspect 16:9 --sfx-bed public/audio/sfx_bed.wav
   ```
   Finally, **watch the rendered MP4** to verify motion fluidity, transition rhythm, lip/beat sync, and audio cleanliness before delivering.

---

## Reference Library
- [`references/01-ae-motion-mapping-kit.md`](references/01-ae-motion-mapping-kit.md) — Complete 12-primitive AE → Remotion 1:1 mapping table & `ae-kit` API reference.
- [`references/02-voxel-world-and-2d-drama.md`](references/02-voxel-world-and-2d-drama.md) — Complete `voxel-kit` (`@remotion/three`) full-bleed 3D pixel world & 2D-over-3D staging guide.
- [`references/03-pipeline-audio-and-qa.md`](references/03-pipeline-audio-and-qa.md) — `init_project.py`, sprite keying, `earshot` foley mastering, ANGLE Metal rendering, and `audit_render.py` gates.
