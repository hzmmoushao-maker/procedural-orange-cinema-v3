---
name: procedural-orange-cinema-v3
description: Direct, design, and render original, script-driven 16:9 (1920x1080 @ 30fps) visual explainer films powered by the unified Remotion + @remotion/three V5.0 Editorial Visual Constitution & Optical Micro-Motion Architecture. Combines a de-boxed 16:9 AE 2D/2.5D motion & theatrical staging library (src/ae-kit: HouZunSongTi 3-Role Editorial Typography via automatic subset_fonts.py, FramelessLabel, FocusTicker single-focus enumeration, FallAway graceful physical negation, OpticalShotFrame dual-layer blurred-dim/sharp-clipped spotlight tracker, IllustratedStage 3-layer hand-drawn rooms, MacroDocumentTrack 2.6x archival scanner, SplitDuelStage kinetic VS arena, ActorRig2D multi-pose beat-reactive acting, CameraRig25D with smoothNoise1D handheld drift & DepthLayer blur+brightness dimming, aeBrake optical focus-pull StaggerReveal, createBeatClock semantic beat anchoring, and physical transitions VoxelDissolve/PortalDive/WhipMatch/PaperTear) with a high-density full-bleed 3D pixel/voxel world engine (src/voxel-kit: 30 micro-AO 16x16 textures, 9 prefab props, curved 3D camera macros, 3D extruded VoxelText3D, and multi-pose PixelActor3D sprites). Enforces Rule 0 Script-First Originality + Anti-Convergence Diversity, De-Boxed UI Constitution (zero pill clouds / SaaS cards / ALL-CAPS chrome), mandatory keyframe still inspection, earshot foley mixing (-14 LUFS, zero hiss), audit_render.py QA, and MP4 watch verification.
---

# Procedural Orange Cinema V5.0 (`procedural-orange-cinema-v3`)

Unified **Remotion + `@remotion/three` V5.0 — 16:9 Editorial Visual Constitution & Optical Micro-Motion Edition**. Every visual decision flows strictly from the user's narration script & voiceover, built on a strict de-boxed editorial UI constitution and two zero-PPT cinema engines:

1. **`starter/src/ae-kit/`** — 16:9 De-Boxed Editorial UI, Optical Micro-Motion & 2D Theater Library:
   - **3-Role Editorial Typography** (see [`references/04-ui-visual-constitution.md`](references/04-ui-visual-constitution.md)):
     - Role 1 (`BRAND.fontEditorial`): **`HouZunSongTi` (猴尊宋体)** — auto-subsetted per project to ~80–180 KB via `scripts/subset_fonts.py`;
     - Role 2 (`BRAND.fontLatinItalic`): whispered lowercase italic serif (`Cochin` / `Baskerville` / `Tinos`);
     - Role 3 (`BRAND.fontMono` / `BRAND.fontSans`): strictly inside genuine simulated UI/code/counters.
   - **De-Boxed Editorial Primitives** (zero pill clouds, zero SaaS card clutter, zero ALL-CAPS badges):
     - `<FramelessLabel>`: pure `HouZunSongTi` + tiny centered Blaze Orange index (`01`), zero border/fill;
     - `<FocusTicker>`: single-focus sequential enumeration (only 1 active concept sharp at a time; previous drifts & defocuses);
     - `<FallAway>`: graceful physical negation (`tumble` crooked gravity drop or `dimSink` muted fade);
     - `<OpticalShotFrame>`: 16:9 real screenshot/paper optical tracker with dual-layer blurred+dimmed base, crisp `clip-path: inset()` sharp spotlight, and 2px Blaze Orange hairline reticle;
     - `<StaggerReveal>`: optical defocus-to-sharp (`blur(12px → 0px)`) `aeBrake` focus-pull headline with optional lowercase italic `latinAccent`.
   - **4 Distinct 2D/2.5D Stage Vessels**:
     - `<IllustratedStage>`: 3-layer depth-parallax hand-drawn story room + `smoothNoise1D` organic handheld drift + `<ActorRig2D>`;
     - `<MacroDocumentTrack>`: extreme `2.4×–3.0×` 3D-tilted archival paper scanner with sharp `4px` corners, hairline dividers, Blaze Orange highlighter sweeps, and 85mm tilt-shift blur;
     - `<SplitDuelStage>`: skewed Blaze Orange VS clash arena;
     - `<CameraRig25D>`: continuous `5200×3200` world with `smoothNoise1D` handheld breath, `<DepthLayer>` synchronized `blur + brightness` focus dimming, `<EditorialProofPlate>`, `<CardFlip3D>`, `<TrimPath>`, `<OdometerCounter>`, `<StampSlam>`, and `createBeatClock` semantic dialogue anchoring.
   - **Physical Anti-PPT Transitions ONLY**: `<VoxelDissolve>`, `<PortalDive>`, `<WhipMatch>`, `<PaperTear>`.

2. **`starter/src/voxel-kit/`** — High-Density Full-Bleed `@remotion/three` 3D Pixel/Voxel Engine:
   - **30 Micro-AO 16×16 Pixel-Art Materials** (`voxelTextures.ts`);
   - **9 Composable 3D Prop Prefabs** (`VoxelProps.tsx`: `VoxelBookshelf`, `VoxelPlant`, `VoxelHangingLamp`, `VoxelServerRack`, `VoxelWorkstation`, `VoxelCrateStack`, `VoxelWallFrame`, `VoxelGodRay`, `VoxelFloatingParticles`);
   - **True Cinema 3D Camera Macros** (`voxelCameraMacros.ts`: `camOrbitArc`, `camCraneReveal`, `camWhipSwipe`, `camHeroPush`, `chainCameraMoves`) + `smoothNoise1D` organic camera drift inside `<VoxelStage>`;
   - **5 Multi-Light Cinema Presets** with rear bounce fill light + multi-pose `<PixelActor3D poses={[...]} />` + 3D extruded `<VoxelText3D>` (`DingTalkJinBuTi`).

---

## Core Design Principles (Read First)

### Rule 0 — Script-First Originality & Anti-Convergence Diversity Law
- Every new script must invent **fresh worlds, original physical metaphors, original openings, and script-matched transitions** directly from its own narration beats.
- **ANTI-CONVERGENCE BAN**: Do **NOT** default to a predictable 4-act template (`CSS card → dark voxel conveyor → dark CardFlip → bright 3-booth voxel room`)! Choose freely across `<IllustratedStage>`, `<OpticalShotFrame>`, `<MacroDocumentTrack>`, `<SplitDuelStage>`, `<CameraRig25D>`, and `<VoxelStage>` with bold shot-size contrast (`2.4×` ECU ↔ `1.05×` wide).

### Rule 1 — V5.0 De-Boxed UI Constitution & Structural Anti-PPT Enforcement
- **Read [`references/04-ui-visual-constitution.md`](references/04-ui-visual-constitution.md) before authoring any TSX!**
- **Forbidden UI clutter**: rounded pill clouds (`borderRadius: 999`), box-in-box SaaS bullet cards, fake box-and-arrow flowcharts/tables, ALL-CAPS monospace chrome (`DEV QUESTION // 01`), glowing neon indicator dots, bottom subtitles, top progress bars, or corner chapter-pill bars.
- **Strict Blaze Orange Quota**: Warm Archival Paper (`#F2EFE9`) or Deep Darkroom (`#0B0C10`) holds 85%+ of pixels; Blaze Orange (`#F25114`) marks strictly the **single active focal anchor** per frame.
- Every world transition MUST use `<VoxelDissolve>`, `<PortalDive>`, `<WhipMatch>`, or `<PaperTear>`. Plain `opacity` cross-fades and bar wipes are forbidden.

### Rule 2 — High-Density Full-Bleed 3D Voxel Worlds (Zero Sparse Boxes & Zero Floating Lego JPEGs)
- NEVER generate flat 2D isometric cutaway diorama JPEGs to fake 3D! Build real `@remotion/three` worlds with `<InfiniteVoxelFloor>` + full-width walls (`x ∈ [-34, 34]`).
- **5× Environmental Richness Rule**: Every 3D voxel room MUST dress its background, midground, and atmosphere using at least **4–6 distinct prop/atmosphere elements** from `VoxelProps.tsx`.
- **Cinema 3D Camera Rule**: Build 3D camera flight with `voxelCameraMacros.ts`. Never pan flatly back-and-forth along X like a gallery slideshow.
- **Synchronous Sprite Preload + Single-WebGL Rule**: Preload all `<PixelActor3D>` sprite paths in `MainFilm.tsx` via `useVoxelSprites([...])` outside `<ThreeCanvas>`. Never mount two `<ThreeCanvas>` instances on the exact same transition frame (alternate 2D/2.5D ↔ 3D Voxel across seams).

### Rule 3 — Beat-Reactive Micro-Acting, Semantic Beat Clock & Modular Architecture
- Anchor motion directly to spoken phrases using `createBeatClock(words.segments, 30)` instead of fragile manual frame math.
- Swap expressions/poses right on spoken punchlines (`<ActorRig2D poses={[...]} />` in 2D; `<PixelActor3D poses={[...]} />` in 3D).
- Split every film into clean modular world files under `src/film/worlds/World*.tsx` (**≤ 260 lines each**), orchestrated by `src/film/MainFilm.tsx` (**≤ 120 lines**).

---

## End-to-End Production Workflow

1. **Transcribe & Lock Exact Beats**:
   ```bash
   python3 <SKILL_DIR>/scripts/transcribe_align.py --audio <voiceover.mp3> --out data/words.json --fps 30
   ```
   For long films (>45s), design & verify in 25–35s Acts before full assembly.

2. **Initialize Remotion V5.0 Project**:
   ```bash
   python3 <SKILL_DIR>/scripts/init_project.py <project_dir>
   ```
   Copies `starter/` (`ae-kit/`, `voxel-kit/`, `scripts/render_stills.mjs`), copies bundled fonts, runs initial `subset_fonts.py` for `HouZunSongTi`, runs `npm install --prefer-offline`, and verifies `npm run typecheck`.

3. **Design Original Director Blueprint**:
   Map every spoken sentence (via `createBeatClock`) to:
   - Distinct stage vessel (`<IllustratedStage>` / `<OpticalShotFrame>` / `<MacroDocumentTrack>` / `<SplitDuelStage>` / `<CameraRig25D>` / `<VoxelStage>`),
   - De-boxed editorial typography (`<StaggerReveal>`, `<FramelessLabel>`, `<FocusTicker>`, `<FallAway>`),
   - Concrete physical metaphor + 3D prop dressing plan (≥ 4 prop types per 3D room!),
   - Multi-pose character reaction beats (`poses={[...]}`),
   - Bold camera choreography (`2.4×` ECU pushes in 2D; `camOrbitArc` / `camCraneReveal` / `camWhipSwipe` in 3D).

4. **Generate Bespoke Art Plates, Real Proof Shots & Keyed Character Sprites**:
   - Generate character-free 16:9 illustrated backgrounds (`public/assets/bg_*.jpg`) for `<IllustratedStage>`, or place real screenshots/documents under `public/assets/` for `<OpticalShotFrame>`.
   - Generate multi-expression 2D character poses & 32-bit HD-2D pixel sprites on solid `#00FF00` green screen referencing `assets/ip/*`, then extract crisp alpha PNGs:
     ```bash
     python3 <SKILL_DIR>/scripts/key_sprite.py --input <raw_green.jpg> --output public/assets/<sprite>.png --bg-mode green
     ```

5. **Implement Modular Worlds + Subset `HouZunSongTi` + Mix Clean `earshot` Audio**:
   - Author modular `src/film/worlds/World*.tsx` files following `references/04-ui-visual-constitution.md`.
   - **Re-run `subset_fonts.py` right after finalizing all copy** so every Chinese glyph in your film is baked cleanly into the ~80–180 KB `public/fonts/HouZunSongTi.ttf`:
     ```bash
     python3 <SKILL_DIR>/scripts/subset_fonts.py <project_dir>
     ```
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
   - Missing `HouZunSongTi` rendering (fallback sans-serif means `subset_fonts.py` wasn't re-run!),
   - Pill clouds, SaaS box-in-box clutter, ALL-CAPS chrome, or Blaze Orange oversaturation,
   - Bare/sparse 3D walls or crushed pitch-black wall voids,
   - Text overlap (`exitStartFrame` missing on outgoing `<VoxelText3D>`) or edge cropping,
   - Occluded or ungrounded `<PixelActor3D>` sprites.

7. **Full 1080p Render + Technical QA + Mandatory MP4 Watch**:
   ```bash
   npm run render
   python3 <SKILL_DIR>/scripts/audit_render.py out/film_final.mp4 \
     --pipeline multimodal --theme mixed --aspect 16:9 --sfx-bed public/audio/sfx_bed.wav
   ```
   **Watch the rendered MP4 with audio** before final delivery to confirm cinema flow, optical micro-motion, typography crispness, and audio sync.

---

## Reference Library
- [`references/04-ui-visual-constitution.md`](references/04-ui-visual-constitution.md) — **READ FIRST**: V5.0 16:9 De-Boxed Editorial UI Constitution, 3-Role Typography (`HouZunSongTi`), Blaze Orange Quota, and Optical Micro-Motion laws.
- [`references/01-ae-motion-mapping-kit.md`](references/01-ae-motion-mapping-kit.md) — Complete V5.0 `src/ae-kit/` API reference (`FramelessLabel`, `FocusTicker`, `FallAway`, `OpticalShotFrame`, `createBeatClock`, `IllustratedStage`, `MacroDocumentTrack`, `SplitDuelStage`, `ActorRig2D`).
- [`references/02-voxel-world-and-2d-drama.md`](references/02-voxel-world-and-2d-drama.md) — Complete `voxel-kit` API: 30 micro-AO textures, 9 prefab props, `voxelCameraMacros`, multi-pose `PixelActor3D`, and 5 lighting presets.
- [`references/03-pipeline-audio-and-qa.md`](references/03-pipeline-audio-and-qa.md) — `init_project.py`, `subset_fonts.py`, sprite keying, `earshot` foley mastering, ANGLE Metal rendering, and `audit_render.py` gates.
