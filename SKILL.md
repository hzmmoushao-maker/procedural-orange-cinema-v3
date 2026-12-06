---
name: procedural-orange-cinema-v3
description: Direct, design, and render original, script-driven 16:9 (1920x1080 @ 30fps) visual explainer films powered by the unified Remotion + @remotion/three V5.1 Editorial Visual Constitution & Architectural Studio 3D Architecture. Combines a de-boxed 16:9 AE 2D/2.5D motion & theatrical staging library (src/ae-kit: HouZunSongTi 3-Role Editorial Typography via automatic subset_fonts.py, FramelessLabel, FocusTicker single-focus enumeration, FallAway graceful physical negation, OpticalShotFrame dual-layer blurred-dim/sharp-clipped spotlight tracker, IllustratedStage 3-layer hand-drawn rooms, MacroDocumentTrack 2.6x archival scanner, SplitDuelStage kinetic VS arena, ActorRig2D multi-pose beat-reactive acting, CameraRig25D with smoothNoise1D handheld drift & DepthLayer blur+brightness dimming, aeBrake optical focus-pull StaggerReveal, createBeatClock semantic beat anchoring, and physical transitions PaperTear/PortalDive/WhipMatch/VoxelDissolve) with a museum-grade Architectural Studio Monochrome 3D engine (src/studio3d-kit: smooth micro-grain architectural plaster/limestone/obsidian PBR materials with LinearMipmapLinearFilter, chamfered BevelMonolith, GalleryCycloramaWall, MonolithColumns, OpticalGrooveLine, CantileverTower, CeramicPebbles, fine laser-cut SculptedText3D, 4 studio light presets, and curved 3D camera macros — strictly enforcing the same 85/12/3 Blaze Orange color quota in 3D as in 2D, abolishing noisy Minecraft toy clutter). Enforces Rule 0 Script-First Originality + Anti-Convergence Diversity, unified 2D+3D Visual Constitution, mandatory keyframe still inspection, earshot foley mixing (-14 LUFS, zero hiss), audit_render.py QA, and MP4 watch verification.
---

# Procedural Orange Cinema V5.1 (`procedural-orange-cinema-v3`)

Unified **Remotion + `@remotion/three` V5.1 — Editorial Visual Constitution × Architectural Studio 3D Edition**. Every visual decision flows strictly from the user's narration script & voiceover, built on a **single unified 85/12/3 aesthetic constitution across BOTH 2D and 3D** (zero channel-switching between refined 2D magazine frames and noisy toy-box 3D!):

1. **`starter/src/ae-kit/`** — 16:9 De-Boxed Editorial UI, Optical Micro-Motion & 2D Theater Library:
   - **3-Role Editorial Typography** (see [`references/04-ui-visual-constitution.md`](references/04-ui-visual-constitution.md)):
     - Role 1 (`BRAND.fontEditorial`): **`HouZunSongTi` (猴尊宋体)** — auto-subsetted per project to ~80–250 KB via `scripts/subset_fonts.py`;
     - Role 2 (`BRAND.fontLatinItalic`): whispered lowercase italic serif (`Cochin` / `Baskerville` / `Tinos`);
     - Role 3 (`BRAND.fontMono` / `BRAND.fontSans`): strictly inside genuine simulated UI/code/counters.
   - **De-Boxed Editorial Primitives** (zero pill clouds, zero SaaS card clutter, zero ALL-CAPS badges):
     - `<FramelessLabel>`: pure `HouZunSongTi` + tiny centered Blaze Orange index (`01`), zero border/fill;
     - `<FocusTicker>`: single-focus sequential enumeration (only 1 active concept sharp at a time; previous drifts & defocuses);
     - `<FallAway>`: graceful physical negation (`tumble` crooked gravity drop or `dimSink` muted fade);
     - `<OpticalShotFrame>`: 16:9 real screenshot/paper optical tracker with dual-layer blurred+dimmed base, crisp `clip-path: inset()` sharp spotlight, `labelPosition` lock, and 2px Blaze Orange hairline reticle;
     - `<StaggerReveal>`: optical defocus-to-sharp (`blur(12px → 0px)`) `aeBrake` focus-pull headline with optional lowercase italic `latinAccent`.
   - **4 Distinct 2D/2.5D Stage Vessels**: `<IllustratedStage>`, `<MacroDocumentTrack>`, `<SplitDuelStage>`, `<CameraRig25D>` (with `smoothNoise1D` organic handheld drift, `<DepthLayer>` blur+brightness dimming, `<ActorRig2D>`, and `createBeatClock`).
   - **Physical Anti-PPT Transitions ONLY**: `<PaperTear>`, `<PortalDive>`, `<WhipMatch>`, `<VoxelDissolve>`.

2. **`starter/src/studio3d-kit/` (DEFAULT 3D ENGINE)** — Architectural Studio Monochrome 3D (`@remotion/three`):
   - **Museum-Grade Matte Architectural PBR (`studioMaterials.ts` + `studioGeometry.ts`)**: Smooth micro-grain plaster/limestone/travertine/obsidian/titanium/bronze surfaces (`LinearMipmapLinearFilter` — ZERO `NearestFilter` pixel mosaic flicker!) + chamfered beveled geometry (`getBevelBoxGeometry`) catching crisp studio rim highlights.
   - **85 / 12 / 3 Color Discipline in 3D**: 85%+ calm warm museum plaster (`#EFEAE0`) or deep obsidian concrete (`#0B0D12`) merging smoothly into horizon fog; ~12% travertine/graphite/bronze architectural structures; **STRICTLY 1 Blaze Orange (`#F25114`) focal anchor** per shot (`inlaid_strip`, `OpticalGrooveLine`, or hero keystone).
   - **Minimalist Architectural Primitives (`StudioProps3D.tsx`)**: `<StudioFloor>`, `<GalleryCycloramaWall>`, `<MonolithColumns>`, `<BevelMonolith>`, `<OpticalGrooveLine>`, `<CantileverTower>`, `<CeramicPebbles>`, `<SculptedText3D>` (high-res 32px laser-cut 3D typography), and 4 studio lighting presets (`gallery_daylight`, `obsidian_darkroom`, `warm_limestone`, `architectural_navy`).
   - **True Cinema 3D Camera Macros**: `camHeroPush`, `camOrbitArc`, `camCraneReveal`, `camWhipSwipe`, `chainCameraMoves` + `smoothNoise1D` organic camera breathing inside `<StudioStage3D>`.
   - *(Legacy `starter/src/voxel-kit/` remains available strictly if a user explicitly asks for retro pixel-art / Minecraft style — NEVER use it as default!)*

---

## Core Design Principles (Read First)

### Rule 0 — Script-First Originality & Anti-Convergence Diversity Law
- Every new script must invent **fresh worlds, original physical metaphors, original openings, and script-matched transitions** directly from its own narration beats.
- **ANTI-CONVERGENCE BAN**: Never default to a recycled 4-act template! Mix freely across `<IllustratedStage>`, `<OpticalShotFrame>`, `<MacroDocumentTrack>`, `<SplitDuelStage>`, `<CameraRig25D>`, and `<StudioStage3D>` with bold shot-size contrast (`2.4×` ECU ↔ `1.05×` wide).

### Rule 1 — Unified V5.1 2D+3D Visual Constitution (Zero SaaS Clutter & Zero Toy-Box 3D!)
- **Read [`references/04-ui-visual-constitution.md`](references/04-ui-visual-constitution.md) before authoring any TSX!**
- **Forbidden 2D UI clutter**: rounded pill clouds (`borderRadius: 999`), box-in-box SaaS bullet cards, fake box-and-arrow flowcharts/tables, ALL-CAPS monospace chrome (`DEV QUESTION // 01`), glowing neon indicator dots, bottom subtitles, top progress bars, or corner chapter-pill bars.
- **Forbidden 3D Toy-Box clutter**: **NEVER** pack 3D rooms with noisy rainbow bookshelves, fluorescent green lamps/plants, blinking red/green server LEDs, bright yellow/orange wall paintings, checkerboard Lego blocks, hard-edged cone beams, big hexagonal confetti particles, or high-contrast striped Minecraft wood floors! Every single 3D prop must earn its place in the narration and respect the 85/12/3 monochrome + single-Blaze-Orange constitution.
- Every world transition MUST use `<PaperTear>`, `<PortalDive>`, `<WhipMatch>`, or `<VoxelDissolve>`. Plain `opacity` cross-fades and bar wipes are forbidden.

### Rule 2 — Seamless 2D ↔ 3D Staging & Single-WebGL Discipline
- Match polarity cleanly across seams: `<CameraRig25D theme="paper">` ↔ `<StudioStage3D preset="gallery_daylight">` and `<CameraRig25D theme="darkroom">` ↔ `<StudioStage3D preset="obsidian_darkroom">`.
- When an IP host/character appears alongside 3D architecture, stage our cohesive 2D hand-drawn `<ActorRig2D>` cleanly inside `overlay2D` (or keep pure museum-grade architectural sculpture) so the art style never fractures into two different universes.
- **Cinema 3D Camera Rule**: Build 3D camera flight with `camHeroPush` / `camOrbitArc` / `camCraneReveal` / `camWhipSwipe` / `chainCameraMoves`. Keep lateral motion monotonic (avoid left-right ping-pong reversals).
- **Single-WebGL Rule**: Never mount two `<ThreeCanvas>` instances on the exact same transition frame (alternate 2D/2.5D ↔ 3D across transition seams, or switch cleanly at the midpoint of an opaque physical shutter).

### Rule 3 — Semantic Beat Clock & Modular Architecture
- Anchor motion directly to spoken phrases using `createBeatClock(words.segments, 30)` instead of fragile manual frame math.
- Split every film into clean modular world files under `src/film/worlds/World*.tsx` (**≤ 260 lines each**), orchestrated by `src/film/MainFilm.tsx` (**≤ 120 lines**).

---

## End-to-End Production Workflow

1. **Transcribe & Lock Exact Beats**:
   ```bash
   python3 <SKILL_DIR>/scripts/transcribe_align.py --audio <voiceover.mp3> --out data/words.json --fps 30
   ```
   For long films (>45s), design & verify in 25–45s Acts before full assembly.

2. **Initialize Remotion V5.1 Project**:
   ```bash
   python3 <SKILL_DIR>/scripts/init_project.py <project_dir>
   ```
   Copies `starter/` (`ae-kit/`, `studio3d-kit/`, `scripts/render_stills.mjs`), copies bundled fonts, runs initial `subset_fonts.py` for `HouZunSongTi`, runs `npm install --prefer-offline`, and verifies `npm run typecheck`.

3. **Design Original Director Blueprint**:
   Map every spoken sentence (via `createBeatClock`) to:
   - Distinct stage vessel (`<IllustratedStage>` / `<OpticalShotFrame>` / `<MacroDocumentTrack>` / `<SplitDuelStage>` / `<CameraRig25D>` / `<StudioStage3D>`),
   - De-boxed editorial typography (`<StaggerReveal>`, `<FramelessLabel>`, `<FocusTicker>`, `<FallAway>`),
   - Restrained architectural 3D focal metaphor (1 hero Blaze Orange anchor, 85%+ calm plaster/obsidian negative space),
   - Multi-pose 2D `<ActorRig2D>` reaction beats (`poses={[...]}`),
   - Bold monotonic camera choreography (`2.4×` ECU pushes in 2D; `camOrbitArc` / `camCraneReveal` / `camWhipSwipe` in 3D).

4. **Generate Bespoke Art Plates, Real Proof Shots & Keyed 2D Character Poses**:
   - Generate character-free 16:9 illustrated backgrounds (`public/assets/bg_*.jpg`) for `<IllustratedStage>`, or place real screenshots/documents under `public/assets/` for `<OpticalShotFrame>`.
   - Generate multi-expression 2D character poses on solid `#00FF00` green screen referencing `assets/ip/*`, then extract crisp alpha PNGs:
     ```bash
     python3 <SKILL_DIR>/scripts/key_sprite.py --input <raw_green.jpg> --output public/assets/<sprite>.png --bg-mode green
     ```

5. **Implement Modular Worlds + Subset `HouZunSongTi` + Mix Clean `earshot` Audio**:
   - Author modular `src/film/worlds/World*.tsx` files following `references/04-ui-visual-constitution.md`.
   - **Re-run `subset_fonts.py` right after finalizing all copy** so every Chinese glyph in your film is baked cleanly into the ~80–250 KB `public/fonts/HouZunSongTi.ttf`:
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
   - **3D visual noise**: rainbow props, blinking LEDs, neon green accents, checkerboard blocks, or noisy pixel-tiled floors,
   - Text overlap (`exitStartFrame` missing on outgoing `<SculptedText3D>`) or edge cropping.

7. **Full 1080p Render + Technical QA + Mandatory MP4 Watch**:
   ```bash
   npm run render
   python3 <SKILL_DIR>/scripts/audit_render.py out/film_final.mp4 \
     --pipeline multimodal --theme mixed --aspect 16:9 --sfx-bed public/audio/sfx_bed.wav
   ```
   **Watch the rendered MP4 with audio** before final delivery to confirm seamless 2D↔3D visual cohesion, optical micro-motion, typography crispness, and audio sync.

---

## Reference Library
- [`references/04-ui-visual-constitution.md`](references/04-ui-visual-constitution.md) — **READ FIRST**: Unified V5.1 2D + 3D Visual Constitution (3-Role Typography, De-Boxing Law, 85/12/3 Blaze Orange Quota, Zero Toy-Box 3D Ban).
- [`references/01-ae-motion-mapping-kit.md`](references/01-ae-motion-mapping-kit.md) — Complete V5.1 `src/ae-kit/` API reference (`FramelessLabel`, `FocusTicker`, `FallAway`, `OpticalShotFrame`, `createBeatClock`, `IllustratedStage`, `MacroDocumentTrack`, `SplitDuelStage`, `ActorRig2D`).
- [`references/02-voxel-world-and-2d-drama.md`](references/02-voxel-world-and-2d-drama.md) — Complete V5.1 **`src/studio3d-kit/` Architectural Studio 3D** API reference (`StudioStage3D`, `StudioFloor`, `GalleryCycloramaWall`, `BevelMonolith`, `OpticalGrooveLine`, `CantileverTower`, `CeramicPebbles`, `SculptedText3D`, camera macros, plus opt-in legacy `voxel-kit`).
- [`references/03-pipeline-audio-and-qa.md`](references/03-pipeline-audio-and-qa.md) — `init_project.py`, `subset_fonts.py`, sprite keying, `earshot` foley mastering, ANGLE Metal rendering, and `audit_render.py` gates.
