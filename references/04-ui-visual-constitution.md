# 04 — V5.0 16:9 Editorial Visual Constitution (De-Boxed UI & Optical Micro-Motion)

This constitution cures cluttered, web-dashboard-looking UI overlays ("SaaS box disease") and enforces cohesive, magazine-editorial cinema craft across every 16:9 (1920×1080) scene.

---

## 1. Locked 3-Role Typography System (Zero Font Anarchy)

Never mix 5+ random display fonts on one canvas. Lock every text element strictly to one of three editorial roles (plus a dedicated 3D voxel geometry face):

| Role | Token | Typeface | Strict Usage |
|---|---|---|---|
| **Role 1 — Editorial Primary** | `BRAND.fontEditorial` (`BRAND.fontDisplay`) | **`HouZunSongTi` (猴尊宋体)** | ALL 2D/2.5D Chinese headlines, `<StaggerReveal>`, `<FramelessLabel>`, `<FocusTicker>`, `<StampSlam>`, `<MacroDocumentTrack>` titles/clauses, `<OpticalShotFrame>` callouts. |
| **Role 2 — Whispered Editorial Latin** | `BRAND.fontLatinItalic` | **`Cochin` / `Baskerville` / `Tinos` Italic** | Lowercase italic English accents (`editorial cinema`, `workflow`, `source note`). **NEVER** shout ALL-CAPS monospace chrome (`DEV QUESTION // 01`, `OVERFLOW WARNING`, `STEP 02`)! |
| **Role 3 — Simulated UI & Data Only** | `BRAND.fontMono` / `BRAND.fontSans` | `Inter` / `SF Mono` | **STRICTLY** inside genuine simulated code terminals, file paths, or rolling numeric `<OdometerCounter>` gauges. Never for storytelling titles or narrative labels. |
| **Role 3D — Voxel Extrusion Only** | `BRAND.fontVoxelBold` | `DingTalkJinBuTi` | Reserved exclusively inside 3D `<VoxelText3D>` where chunky uniform strokes extrude cleanly into physical 3D cubes. |

### Zero-Bloat Font Subsetting (`scripts/subset_fonts.py`)
`HouZunSongTi` is ~27 MB raw and is **never** committed raw into Git or copied full-size into a bundle.
- `init_project.py` auto-locates local `HouZunSongTi` (`~/Library/Fonts/`) and creates an initial subset.
- **MANDATORY before stills & final render**: After authoring all `src/film/worlds/*.tsx` copy, re-run:
  ```bash
  python3 <SKILL_DIR>/scripts/subset_fonts.py <project_dir>
  ```
  This scans every string in `src/` and `data/` and writes a razor-sharp ~80–180 KB subset to `public/fonts/HouZunSongTi.ttf` containing 100% of your film's characters.

---

## 2. The De-Boxing Law (Kill SaaS Chrome & Pill Clouds)

If an element does not represent a **real physical artifact** (a paper sheet, book cover, browser/code screenshot, brass/matte instrument plate, or 3D prop), **DO NOT PUT A BOX AROUND IT.**

### Explicitly Banned UI Anti-Patterns
1. **Rounded Pill Clouds & Tag Walls**: Never render 3–5 rounded pills (`borderRadius: 999`, translucent tint + colored border) floating on screen to list concepts.
2. **Box-in-Box SaaS Bullet Lists**: Never stack nested rounded rectangles inside a rounded card (`borderRadius: 16–20`) with bullet icons and tiny gray subtext.
3. **Fake Flowcharts, Architecture Boxes & Tables**: Replace boxes-and-arrows diagrams with **physical metaphors** (3D voxel factory/atelier, `<SplitDuelStage>` clash, `<TrimPath>` single glowing circuit, or `<OpticalShotFrame>` spotlight on real material).
4. **ALL-CAPS Tech Chrome & Neon Status Dots**: Ban `MODULE // 01`, `LIVE •`, `WARNING`, glowing orange indicator LEDs, and top-corner chapter-pill bars.
5. **Heavy Red Cross-Outs on Modern Prose**: Reserve crimson strike lines only for literal paper-proof redlining inside `<MacroDocumentTrack>`. For negating concepts on open stage, use `<FallAway>` physical negation.

### Mandatory V5.0 De-Boxed Replacements

| Instead of... | Use V5.0 Primitive | Craft Standard |
|---|---|---|
| Corner chapter pill / boxed subtitle badge | **`<FramelessLabel index="01" text="..." />`** | Pure `HouZunSongTi` + tiny centered Blaze Orange index (`01`), zero border, zero fill, optical defocus-to-sharp entrance. |
| 4-pill concept cloud / 3-row SaaS bullet card | **`<FocusTicker items={[...]} />`** | **One focal point at a time**: only the spoken concept stands sharp in focus; previous item gently drifts up and defocuses (`blur(11px)`). |
| Giant red `✕` stamp / jagged cross-out | **`<FallAway atFrame={f} mode="tumble" \| "dimSink">`** | Old concept desaturates, tilts crookedly, and tumbles out of frame (`tumble`) or sinks quietly into muted gray (`dimSink`). |
| Redrawn fake UI boxes / static screenshots | **`<OpticalShotFrame src="..." cam={[...]} spots={[...]} />`** | Real screenshot/paper with smooth optical pan/zoom + dual-layer blurred/dimmed surround + razor-sharp `clip-path: inset()` spotlight & 2px Blaze Orange hairline reticle. |
| Rounded `20px` glowing cards | **`<EditorialProofPlate>` / `<MacroDocumentTrack>`** | Sharp `4px` archival corners, `1px` crisp hairlines, 3px Blaze Orange left accent tick, lowercase italic Latin tag. |

---

## 3. Strict Blaze Orange Color Quota (85 / 12 / 3 Law)

- **85%+ Neutral Canvas**: Warm Archival Paper (`#F2EFE9` / `#E9E3D7`) or Deep Optical Darkroom (`#0B0C10` / `#13161E`) carries the spatial breathing room.
- **~12% Editorial Ink**: Deep charcoal `#151413` (on paper) or warm ivory `#F4F1EA` (in darkroom) with muted archival secondary ink (`#6A6359` / `#929BB0`).
- **Strictly 1 Active Anchor in Blaze Orange (`#F25114`)**: At any single frame, Blaze Orange belongs ONLY to the active focal point — the centered index (`01`), the active `<OpticalShotFrame>` reticle, the sweeping marker highlight, the razor divider in `<SplitDuelStage>`, or the hero 3D focal prop. Never paint 4 cards, 3 borders, and 5 pills orange simultaneously.

---

## 4. Optical Micro-Motion Standards (Feel Like Glass & Lens, Not CSS)

1. **Optical Focus-Pull Entrances (`aeBrake` + `blur(12px → 0px)`)**:
   - Editorial headlines (`<StaggerReveal>`), frameless labels (`<FramelessLabel>`), and focus items (`<FocusTicker>`) enter through the lens: de-focused (`blur(12px)`) → crystal-sharp focus lock using `AE_EASE.aeBrake` (`cubic-bezier(0.22, 0.9, 0.28, 1)`), with subtle vertical rise (`20–34px`) and matching soft defocus on exit.
2. **Synchronized Out-of-Focus Luminance Dimming**:
   - In `<DepthLayer>` (`dimOnDefocus = true`), whenever an element sits off the active `focusZ` plane, it BOTH blurs AND dims (`brightness(0.55–1.0)`) so the viewer's eye locks effortlessly onto the active focal layer.
3. **Non-Periodic Organic Handheld Drift (`smoothNoise1D`)**:
   - Never use robotic `Math.sin(frame * k)` metronome swaying! All three stages (`<CameraRig25D>`, `<IllustratedStage>`, `<VoxelStage>`) and `<OpticalShotFrame>` / `<MacroDocumentTrack>` breathe with deterministic non-periodic 1D value noise (`smoothNoise1D`).
4. **Semantic Dialogue Beat Clock (`createBeatClock`)**:
   - Anchor every optical entrance, pose flip, and spotlight shift directly to spoken phrases from `data/words.json`:
     ```ts
     const clock = createBeatClock(words.segments, 30);
     const fHook = clock.frameAt('真正的瓶颈', -0.05);
     ```
     This eliminates brittle hand-calculated frame offsets and guarantees dead-on narration sync.

---

## 5. Unified 3D Architectural Discipline (V5.1 — Zero Toy-Box 3D Clutter!)

The **85 / 12 / 3 Color Quota** and **De-Boxing Law** govern 3D scenes just as strictly as 2D scenes. 2D magazine frames cutting into noisy, saturated Minecraft rooms destroys aesthetic cohesion.

### Default 3D Engine: Architectural Studio Monochrome 3D (`src/studio3d-kit/`)
- **85%+ Calm Negative Space**: Seamless micro-grain warm plaster (`gallery_daylight`, `#EFEAE0`) or deep matte obsidian concrete (`obsidian_darkroom`, `#0B0D12`) merging naturally into studio horizon fog.
- **~12% Sculptural Architectural Mass**: Chamfered travertine, warm concrete, matte graphite, brushed titanium, and smoked bronze (`getBevelBoxGeometry` — crisp studio rim catchlights, zero raw Lego boxes).
- **Strictly 1 Active Focal Anchor in Blaze Orange (`#F25114`)**: One inlaid vertical light strip, one recessed floor groove (`<OpticalGrooveLine>`), or one focal keystone.

### Explicitly Banned 3D Anti-Patterns
1. **No Minecraft Toy-Box Clutter**: Never cram 4–6 decorative props into a room just to fill empty space (no rainbow bookshelves, no bright green pixel plants, no red terracotta pots, no bright orange/yellow wall paintings).
2. **No Blinking Server LEDs / Fluorescent Green Lamps**: Never light up dark 3D scenes with green desk lamps, cyan/orange CRT monitors, or red/green blinking server racks.
3. **No Checkerboard Towers or Confetti Particles**: Build 3D structures as clean architectural models (`<CantileverTower>` limestone floor slabs + recessed dark-bronze cores) and replace giant floating hexagonal particles & hard-edged cone beams with clean directional shadows and atmospheric fog.
4. **No Noisy 16×16 `NearestFilter` Plank Floors**: Use `<StudioFloor>` smooth micro-grain architectural limestone/basalt (`LinearMipmapLinearFilter`) so camera motion stays silky and flicker-free.

