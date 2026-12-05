---
name: procedural-orange-cinema-v3
description: Direct, design, and render 16:9 (1920x1080 @ 30fps default; 3:4 & 9:16 supported) high-craft visual explainer films powered by Art-Code Separation (zero Three.js/Blender geometry modeling): Single Continuous Physical Tabletop Cinema Camera (2.2x macro ECU <-> 1.4x MCU <-> 1.0x pull-out reveals, 50mm f/1.4 shallow optical DOF & neighbor blur persistence, Venetian-blind Gobo sunlight, 180-deg 4-8 subframe directional shutter motion blur, physical marker pen, diagonal paper-tear wipe, 3D Y-axis hard-card flip), Zero-Three.js 3D Isometric Voxel Dioramas (MagicaVoxel-grade cutaway illustrations feathered seamlessly onto warm editorial paper + 32-bit HD-2D pixel actors + animated 3D isometric voxel conveyors & split-flap counters), and Bespoke 2D Anime Drama & Real Primary-Source Document Proof. Built around strict 20-30s Act-by-Act production loops with pixel coordinate grid calibration, mandatory keyframe sheet inspection, earshot foley mixing (-14 LUFS, zero hiss), audit_render.py technical QA, and mandatory MP4 watch verification.
---

# procedural-orange-cinema-v3

A clean, batch-scalable visual essay & explainer cinema system built on one founding insight: **separate Art Generation from Motion Engineering, and shoot everything with a real virtual cinema camera instead of flipping PPT slides.**

## Core Visual Constitution

1. **Art & Code Separation (Zero Three.js / Blender Geometry Modeling)**:
   - Never model people, rooms, rings, or blocks in Three.js or Blender.
   - Generate rich editorial illustrations, empty 3D isometric MagicaVoxel miniature cutaway rooms, and expressive green-screen 2D/32-bit-pixel character poses via `image-generator`, key them cleanly to transparent PNGs (`scripts/key_sprite.py`), and drive camera choreography, physics, conveyors, split-flap counters, marker pens, and real-document highlighters deterministically in HTML/SVG/CSS/JS.
2. **Locked Editorial Palette (Pure Chroma × Zero-Tint Neutrals)**:
   - **Signature Accent**: Pure Blaze Orange `#F25114` (and sunlit highlight `#FF834A` / shaded `#B83307` for 3D voxel faces).
   - **Warm Editorial Tabletop (World A)**: `#EFEAE0` archival drafting paper (`56px` subtle grid + drifting diagonal Venetian-blind Gobo sunlight), `#F6F2EA` matte print paper, `#151517` ink black. Never clip digital `#FFFFFF` (`P95 <= 246`).
   - **Deep Optical Darkroom (World B)**: `#080A0D` obsidian space with subtle warm-orange radial horizon glow and slowly drifting orange/pearl optical bokeh orbs.
   - **Zero** web-SaaS RGB cards, **zero** purple/cyan neon glows, **zero** subtitles (`subtitleMode: none`), **zero** top chapter progress bars.
3. **Typography**:
   - Chinese editorial display: `DingTalkJinBuTi` (bundled under `assets/fonts/`), Chinese literary contrast: `Songti SC` / `STSong`, English/tabular numerals: `Inter`, code/kernel displays: `SF Mono` / `JetBrains Mono`. Use decisive scale contrast (`2.5:1–4:1`) and generous negative space.

---

## Three Visual Vocabularies (Unified in One Continuous Film)

Mix these three proven vocabularies smoothly according to what each narration beat means—never trap an entire film in a static two-column "character left, card right" PPT layout:

1. **Vocabulary A — 2.5D Cinema Tabletop (`engine/cinema_world.js`)**:
   - One continuous `7200 × 4400` warm sunlit tabletop driven by ONE virtual camera (`evaluateCameraTrack` + `buildTabletopCameraTransform`).
   - **One focal hero per beat** with bold shot-size variation (`2.15×` tilted macro ECU → `1.44×` MCU → `1.16×` medium → `2.28×` counter ECU → `1.05×` pull-out reveal).
   - Neighboring stations stay physically on the tabletop and fall naturally into creamy shallow-DOF bokeh via `applyStationOpticalDOF`.
   - Physical Blaze Orange & white marker pen (`attachMarkerToPath`) circles equations, underlines terms, and slashes rejected ideas live.
2. **Vocabulary B — 3D Isometric Voxel Diorama + HD-2D Pixel Actors**:
   - Ideal for workflows, teams, pipelines, factories, and multi-agent / system metaphors.
   - Generate an **empty** 35-degree isometric MagicaVoxel miniature cutaway room on warm cream paper, feather its outer border cleanly onto World A's tabletop (`radial-gradient` CSS mask), and populate it with keyed **32-bit HD-2D pixel-art character sprites** (`image-rendering: pixelated` + grounded contact shadow), animated **3D isometric orange voxel cubes** (`createIsoVoxelCubeSVG` + `sampleConveyorPath`), pixel sparks, retro pixel status tags, and a real 3D hinged mechanical split-flap counter (`updateSplitFlapTile`).
   - Camera tracks directly into the diorama (e.g., upper balcony close-up → glide diagonally down the moving voxel conveyor → pan across working pixel characters → pull out to reveal the full humming miniature room).
3. **Vocabulary C — Deep Optical Darkroom, 2D Anime Drama & Real Primary-Source Proof**:
   - Enter via **Physical Diagonal Paper-Tear Wipe (`updatePaperTearWipe`)**—zero phantom seam before tear begins—ripping World A open to unveil a rushing 3D perspective data/code ocean floor (`rotateX(64deg)`) + monumental rolling odometer + bespoke **2D interactive IP pose** reacting physically in foreground.
   - Portal crash-dive into an oblique 3D tilted inspection/verifier wall with blazing `#F25114` laser scanline + foreground 2D IP prop tracking the beam + shallow-DOF crash-push ECU on critical rules.
   - **3D Y-Axis Hard-Card Flip (`compute3DCardFlip`)** flipping `180°` onto real primary-source documents/screenshots (`mix-blend-mode: multiply` pixel-calibrated `#F25114` highlighters under macro tilt-shift blur) → **Epic Pull-Out Reveal** + elastic verification seal slam (`animateKineticHighlight` `stamp_spring` + `computeCameraShake`).

Read the focused playbooks when directing each layer:
- Camera grammar, DOF, speed contrast & transitions: [references/01-cinema-camera-grammar.md](references/01-cinema-camera-grammar.md)
- Voxel dioramas, HD-2D pixel/2D sprite prompts & grid calibration: [references/02-voxel-diorama-and-2d-drama.md](references/02-voxel-diorama-and-2d-drama.md)
- 20–30s segmented production loop, foley audio & multi-agent role split: [references/03-segmented-pipeline-and-audio.md](references/03-segmented-pipeline-and-audio.md)

---

## Standard Production Workflow (20–30s Act-by-Act Closed Loop)

Never blind-render a multi-minute monolithic HTML stage. Slice narration into **20–30 second Acts** and run this exact 5-step loop per Act (concatenating verified Acts losslessly at the end):

### Step 1 — Word-Level Alignment & Act Slicing
1. Transcribe the user's voiceover once to word-level timestamps:
   ```bash
   python3 <SKILL>/scripts/transcribe_align.py --audio <vo.mp3> --out data/words.json
   ```
2. Slice the Act's WAV (`48 kHz` mono PCM) and shift its local `words_actXX.json` timestamps to `[0, act_dur]`.

### Step 2 — Creative Director Blueprint (Primary Lead Model)
Design the complete Act BEFORE writing code or launching executors:
- Map every spoken phrase to **one concrete visual action + one camera shot size** (leading vocal stress by 2–6 frames).
- Specify exact continuous tabletop `(worldX, worldY)` coordinates, ensuring monotonic horizontal camera progression (zero left-right ping-pong reversals).
- Plan the minimal bespoke artwork set (1–2 scenes/voxel dioramas + 2–4 `#00FF00` green-screen 2D/pixel poses referencing `assets/ip/hero_keyart.jpg` or `assets/ip/px_ip_ref.png` for the channel IP).

### Step 3 — Parallel Art Generation, Chroma Keying & Pixel Calibration
1. Generate bespoke dioramas/illustrations and `#00FF00` green-screen character sprites via `image-generator` in parallel. Inspect every output via `read_file`.
2. Key every green-screen sprite cleanly (`0.00%` residual green):
   ```bash
   python3 <SKILL>/scripts/key_sprite.py --input <raw.jpg> --output assets/<name>.png --bg-mode green --target-height 1024 --pad 10
   ```
   (Use `--target-height 512 --pad 8` for 32-bit HD-2D pixel sprites.)
3. Run `calibrate_grid.py` on every voxel diorama, real source screenshot, and prop-coupled sprite—inspect the grid via `read_file` to record exact `(x%, y%)` anchor points before coding:
   ```bash
   python3 <SKILL>/scripts/calibrate_grid.py --input assets/<img.jpg> --output _grid.jpg --step 5
   ```

### Step 4 — Exact-Beat Foley Mix & Stage Implementation
1. Synthesize crisp foley hits with `earshot` (zero ambient hiss/room tone!) and author `audio/sfx_cues.json`, then master to `-14.0 LUFS`:
   ```bash
   python3 <SKILL>/scripts/mix_cinema_audio.py \
     --vo audio/vo.wav --cues audio/sfx_cues.json \
     --out-bed audio/sfx_bed.wav --out-master audio/master.wav
   ```
2. Build deterministic `stage.html` importing `camera25d.js`, `motion2d_craft.js`, and `cinema_world.js` (exposing `window.__STAGE__ = { duration, width, height, setTime(t), ready }`, zero CSS transitions/keyframes, returning `{ timeS, motionSpeed, recommendedSamples }`).

### Step 5 — Keyframe Inspection → Shutter-Blur Render → Audit → Watch MP4
1. **Capture 8–16 Keyframes FIRST (~8s)** and inspect EVERY sheet via `read_file`:
   ```bash
   python3 <SKILL>/scripts/render_cinema.py --stage stage.html --keyframes 0.6,2.5,5.2,6.4,7.5,9.6,10.3,15.5,19.1
   ```
   Fix any orphan text wrap, overlap, clip-path seam, misaligned marker/highlighter, or floating sprite BEFORE rendering video.
2. **Render Full 180° Shutter-Blur MP4**:
   ```bash
   python3 <SKILL>/scripts/render_cinema.py --stage stage.html --render --fps 30 --duration 30.0 \
     --audio audio/master.wav --out act_draft.mp4
   ```
3. **Run Technical QA Gate & Safe Promotion**:
   ```bash
   python3 <SKILL>/scripts/audit_render.py act_draft.mp4 \
     --pipeline multimodal --theme mixed --aspect 16:9 \
     --words words_act.json --sfx-bed audio/sfx_bed.wav \
     --require-audio --promote-to act_final.mp4
   ```
4. **Watch the Final MP4 with `read_file`** from start to finish before delivering to the user.

---

## Multi-Agent Execution Protocol

When orchestrating with subagents:
- **Primary Model (Lead Director & Final Reviewer)**: Owns storyboarding, camera track design, visual coordinate calibration, keyframe inspection, and watching final MP4 renders. Never hands off creative direction blindly.
- **Executors (`delegate_task` on `antigravity` / `gemini-4-hydrogen`)**: Receive strictly scoped file briefs (`thought_level: "high"` for stage choreography, `"medium"` for audio/scripts, `"low"` for mechanical batch tasks) with exact coordinates and protected paths. Lead verifies every child output independently.
