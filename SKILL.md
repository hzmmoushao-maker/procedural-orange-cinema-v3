---
name: procedural-orange-cinema-v3
description: Direct, design, and render original, script-driven 16:9 (1920x1080 @ 30fps) visual explainer films powered by a unified Remotion + @remotion/three V4.5 Cinema Architecture. Combines an AE 1:1 2D/2.5D motion & theatrical staging library (src/ae-kit: IllustratedStage 3-layer hand-drawn story rooms, MacroDocumentTrack 2.6x optical paper macro scanner, SplitDuelStage kinetic VS arena, ActorRig2D multi-pose beat-reactive acting, CameraRig25D, StaggerReveal, OdometerCounter, TrimPath, CardFlip3D, StampSlam, and physical anti-PPT transitions VoxelDissolve/PortalDive/WhipMatch/PaperTear) with a high-density full-bleed 3D pixel/voxel world engine (src/voxel-kit: 30 micro-AO 16x16 pixel-art textures, 9 prefab studio/tech props VoxelBookshelf/VoxelPlant/VoxelHangingLamp/VoxelServerRack/VoxelWorkstation/VoxelCrateStack/VoxelWallFrame/VoxelGodRay/VoxelFloatingParticles, curved 3D camera macros camOrbitArc/camCraneReveal/camWhipSwipe/camHeroPush, 3D extruded VoxelText3D typography, and beat-reactive multi-pose PixelActor3D sprites). Enforces Rule 0 Script-First Originality + Anti-Convergence Structure Diversity, modular per-world TSX files, mandatory keyframe still inspection, earshot foley mixing (-14 LUFS, zero hiss), audit_render.py QA, and MP4 watch verification.
---

# Procedural Orange Cinema V4.5 (`procedural-orange-cinema-v3`)

Unified **Remotion + `@remotion/three` V4.5** cinema explainer skill. Every visual decision flows strictly from the user's narration script & voiceover, built on two strongly-typed, zero-PPT cinema engines:

1. **`starter/src/ae-kit/`** — 1:1 After Effects 2D/2.5D Motion & 2D Theater Library:
   - **4 Distinct 2D/2.5D Stage Vessels** (never default to plain white CSS cards on grids!):
     - `<IllustratedStage>`: 3-layer depth-parallax hand-drawn story room (uses bespoke generated 16:9 art plates + midground `<ActorRig2D>` + out-of-focus foreground depth layer + bold `1.0× → 2.4×` camera pushes & whips);
     - `<MacroDocumentTrack>`: extreme `2.4×–3.0×` 3D-tilted archival paper/document macro scanner with animated Blaze Orange highlighter tracks, crimson redline strikes, specular glare, and 85mm tilt-shift blur;
     - `<SplitDuelStage>`: high-tension skewed Blaze Orange VS clash arena where rival concepts physically push/crush across the frame;
     - `<CameraRig25D>`: continuous `5200×3200` tabletop/darkroom/blueprint world with `<DepthLayer>` optical DOF, `<EditorialProofPlate>`, `<CardFlip3D>`, `<TrimPath>`, `<StaggerReveal>`, `<OdometerCounter>`, `<StampSlam>`.
   - **Beat-Reactive Micro-Acting**: `<ActorRig2D poses={[...]} />` switches character expressions/poses right on spoken punchlines with squash-and-stretch spring pops & comic reaction badges.
   - **Physical Anti-PPT Transitions ONLY**: `<VoxelDissolve>`, `<PortalDive>`, `<WhipMatch>`, `<PaperTear>` (plain opacity fades, PowerPoint bar wipes, and bare black text slides are structurally excluded).

2. **`starter/src/voxel-kit/`** — High-Density Full-Bleed `@remotion/three` 3D Pixel/Voxel Engine:
   - **30 Micro-AO 16×16 Pixel-Art Materials** (`voxelTextures.ts`: wood, brick, slate, bookshelves, terracotta, foliage, gold ingots, servers, glowing lamps, CRT screens, conveyors, Blaze Orange glow);
   - **High-Density Composable 3D Prop Prefabs** (`VoxelProps.tsx`): `<VoxelBookshelf>`, `<VoxelPlant>`, `<VoxelHangingLamp>`, `<VoxelServerRack>`, `<VoxelWorkstation>`, `<VoxelCrateStack>`, `<VoxelWallFrame>`, `<VoxelGodRay>` (volumetric Tyndall light beams!), `<VoxelFloatingParticles>` (drifting dust/sparks) — **NEVER leave 3D voxel rooms sparse or bare-walled!**
   - **True Cinema 3D Camera Choreography Macros** (`voxelCameraMacros.ts`): `camOrbitArc` (real curved 3D orbit!), `camCraneReveal`, `camWhipSwipe` (velocity-blurred 3D whip!), `camHeroPush`, `chainCameraMoves` — **NEVER pan linearly across booths like a rail slideshow!**
   - **5 Multi-Light Cinema Presets** (`warm_atelier`, `command_split`, `indigo_arena`, `golden_sunset_rooftop`, `blueprint_lab`) with rear bounce fill light eliminating crushed pitch-black wall gaps.
   - **Multi-Pose HD-2D Actors & 3D Typography**: `<PixelActor3D poses={[...]} />` (preloaded outside `<ThreeCanvas>` via `useVoxelSprites`) + extruded 3D `<VoxelText3D exitStartFrame={...} />`.

---

## Core Design Principles (Read First)

### Rule 0 — Script-First Originality & Anti-Convergence Diversity Law
- Every new script must invent **fresh worlds, original physical metaphors, original openings, and script-matched transitions** directly from its own narration beats.
- **ANTI-CONVERGENCE BAN**: Do **NOT** default to the predictable 4-act box (`paper CSS card → dark voxel conveyor → dark CardFlip → bright 3-booth voxel room`)! Choose freely from genuinely diverse dramatic structures tailored to the script:
  1. **2D Illustrated Story Theater Cold-Open (`<IllustratedStage>`)** — generate a rich 16:9 illustrated environmental room (`bg_*.jpg`, character-free) and let `<ActorRig2D>` act out the hook inside a real parallax space with bold `1.0× → 2.2×` zoom punches;
  2. **Extreme Macro Archival Paper Hook (`<MacroDocumentTrack>`)** — drop straight into `2.6×` tilt-shift macro on a physical contract/spec/code sheet, highlight & strike lines live, then explosively pull back;
  3. **3D Voxel Cold-Open Action Hook (`<VoxelStage>`)** — open straight inside a richly dressed full-bleed 3D voxel world (`camHeroPush` → `camOrbitArc` → `camWhipSwipe`) before tearing into 2D analysis;
  4. **High-Tension Split-Duel Clash (`<SplitDuelStage>`)** — pit two opposing paradigms across a dynamic skewed Blaze Orange divider where the better idea physically shoves the misconception off-screen;
  5. **Continuous Macro-to-Wide Blueprint World (`<CameraRig25D>`)** — physical levers, `<TrimPath>` circuits, `<OdometerCounter>` gauges, and `aeWhip` spatial jumps.
- Aim for **dramatic shot-size contrast** in every 2D/2.5D act (push to `2.0×–2.8×` ECU on key details before pulling out to `1.0×–1.15×` wide context — never stay trapped in polite `1.1×–1.3×` medium shots!).

### Rule 1 — Structural Anti-PPT Enforcement
- Every world transition MUST use `<VoxelDissolve>`, `<PortalDive>`, `<WhipMatch>`, or `<PaperTear>`.
- **Forbidden**: bare black text slides, plain `opacity` cross-fades, PowerPoint solid bar wipes, bottom subtitles, top progress bars, corner chapter-pill bars, or static single-pose characters sitting still for > 2s.

### Rule 2 — High-Density Full-Bleed 3D Voxel Worlds (Zero Sparse Boxes & Zero Floating Lego JPEGs)
- NEVER generate flat 2D isometric cutaway diorama JPEGs to fake 3D! Build real `@remotion/three` worlds with `<InfiniteVoxelFloor>` + full-width walls (`x ∈ [-34, 34]`).
- **5× Environmental Richness Rule**: Every 3D voxel room MUST dress its background, midground, and atmosphere using at least **4–6 distinct prop/atmosphere elements** from `VoxelProps.tsx` (`VoxelBookshelf`, `VoxelPlant`, `VoxelHangingLamp`, `VoxelServerRack`, `VoxelWorkstation`, `VoxelCrateStack`, `VoxelWallFrame`, `VoxelGodRay`, `VoxelFloatingParticles`) plus architectural columns/rugs/baseboards. Empty bare walls fail visual review.
- **Cinema 3D Camera Rule**: Always build 3D camera flight with `voxelCameraMacros.ts` (`camHeroPush`, `camOrbitArc`, `camCraneReveal`, `camWhipSwipe`, `chainCameraMoves`). Never pan flatly back-and-forth along X like a gallery slideshow!
- **Synchronous Sprite Preload + Single-WebGL Rule**: Preload all `<PixelActor3D>` sprite paths in `MainFilm.tsx` via `useVoxelSprites([...])` outside `<ThreeCanvas>`. Never mount two `<ThreeCanvas>` instances on the exact same transition frame (alternate 2D/2.5D ↔ 3D Voxel across transition seams).

### Rule 3 — Beat-Reactive Character Micro-Acting & Modular Architecture
- Characters should **react dynamically to spoken punchlines** by switching poses/expressions (`<ActorRig2D poses={[...]} />` in 2D and `<PixelActor3D poses={[...]} />` in 3D) rather than bobbing a single frozen PNG for 10 seconds!
- Split every film into clean modular world files under `src/film/worlds/World*.tsx` (**≤ 260 lines each**), orchestrated by `src/film/MainFilm.tsx` (**≤ 120 lines**).
- **Brand Palette**: Pure Blaze Orange `#F25114` accent × Warm Archival Paper `#F2EFE9` × Deep Optical Darkroom `#0B0C10` × crisp semantic accents (`#22C55E` emerald / `#F43F5E` crimson / `#F59E0B` amber). Reference `assets/ip/` when generating consistent 2D & HD-2D character sprites.

---

## End-to-End Production Workflow

1. **Transcribe & Lock Exact Beats**:
   ```bash
   python3 <SKILL_DIR>/scripts/transcribe_align.py <voiceover.mp3> --out data/words.json
   ```
   For long films (>45s), design & verify in 25–35s Acts before full assembly.

2. **Initialize Remotion V4.5 Project**:
   ```bash
   python3 <SKILL_DIR>/scripts/init_project.py <project_dir>
   ```
   Copies `starter/` (`ae-kit/`, `voxel-kit/`, `scripts/render_stills.mjs`), copies bundled fonts into `public/fonts/`, runs `npm install --prefer-offline`, and verifies `npm run typecheck`.

3. **Design Original Director Blueprint**:
   Map every spoken sentence to:
   - Distinct stage vessel (`<IllustratedStage>` / `<MacroDocumentTrack>` / `<SplitDuelStage>` / `<CameraRig25D>` / `<VoxelStage>`),
   - Concrete physical metaphor + 3D prop dressing plan (≥ 4 prop types per 3D room!),
   - Multi-pose character reaction beats (`poses={[...]}`),
   - Bold camera choreography (`2.4×` ECU pushes in 2D; `camOrbitArc` / `camCraneReveal` / `camWhipSwipe` in 3D).

4. **Generate Bespoke Art Plates & Keyed Character Sprites**:
   - When using `<IllustratedStage>`, generate 1–2 bespoke character-free 16:9 illustrated room backgrounds (`public/assets/bg_*.jpg`) matching the script's warm studio / editorial art style (Blaze Orange accents, clean hand-drawn depth, zero baked text).
   - Generate multi-expression 2D character poses & 32-bit HD-2D pixel sprites on solid `#00FF00` green screen referencing `assets/ip/*`, then extract crisp alpha PNGs:
     ```bash
     python3 <SKILL_DIR>/scripts/key_sprite.py <raw_green.jpg> public/assets/<sprite>.png
     ```

5. **Implement Modular Worlds + Mix Clean `earshot` Audio**:
   - Author modular `src/film/worlds/World*.tsx` files using `ae-kit` & `voxel-kit` (see `references/01-ae-motion-mapping-kit.md` and `references/02-voxel-world-and-2d-drama.md`).
   - Mix clean beat-aligned `earshot` foley SFX under the voiceover (`-14 LUFS`, zero room-tone hiss):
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
   node scripts/render_stills.mjs "15,55,95,140,210,..."
   ```
   Visually inspect EVERY still before full render. Reject & fix:
   - Bare/sparse 3D walls lacking props or lighting richness,
   - Crushed pitch-black wall voids,
   - Text overlap (`exitStartFrame` missing on outgoing `<VoxelText3D>`) or edge cropping,
   - Occluded or ungrounded `<PixelActor3D>` sprites,
   - Flat CSS card monotony without shot-size drama.

7. **Full 1080p Render + Technical QA + Mandatory MP4 Watch**:
   ```bash
   npm run render
   python3 <SKILL_DIR>/scripts/audit_render.py out/film_final.mp4 \
     --pipeline multimodal --theme mixed --aspect 16:9 --sfx-bed public/audio/sfx_bed.wav
   ```
   **Watch the rendered MP4 with audio** before final delivery to confirm cinema flow, pose timing, camera fluidity, and audio sync.

---

## Reference Library
- [`references/01-ae-motion-mapping-kit.md`](references/01-ae-motion-mapping-kit.md) — Complete AE 1:1 motion mapping + `<IllustratedStage>`, `<MacroDocumentTrack>`, `<SplitDuelStage>`, `<ActorRig2D>` API reference.
- [`references/02-voxel-world-and-2d-drama.md`](references/02-voxel-world-and-2d-drama.md) — Complete V4.5 `voxel-kit` API: 30 micro-AO textures, 9 prefab props, `voxelCameraMacros`, multi-pose `PixelActor3D`, and 5 lighting presets.
- [`references/03-pipeline-audio-and-qa.md`](references/03-pipeline-audio-and-qa.md) — `init_project.py`, sprite keying, `earshot` foley mastering, ANGLE Metal rendering, and `audit_render.py` gates.
