---
name: procedural-orange-cinema-v3
description: Direct, design, and render original, script-driven 16:9 (1920x1080 @ 30fps default; 3:4 & 9:16 supported) visual explainer films powered by Art-Code Separation (zero Three.js/Blender geometry modeling) and real virtual cinema camera craft (dramatic shot-size contrast, shallow optical DOF, 180-deg 4-8 subframe directional shutter motion blur, custom 2.5D tabletops, bespoke 3D isometric voxel miniature worlds + HD-2D pixel actors, bespoke 2D anime storytelling, and authentic primary-source visuals). Built on a strict Script-First Anti-Template philosophy (every video invents fresh worlds, architectures, openings, and transitions tailored strictly to its own narration) with 20-30s Act-by-Act loops, pixel coordinate calibration, keyframe inspection, earshot foley mixing (-14 LUFS, zero hiss), audit_render.py technical QA, and mandatory MP4 watch verification.
---

# procedural-orange-cinema-v3

A **script-first** visual essay & explainer cinema system. Its purpose is to give every topic a **bespoke, memorable visual world** shot with genuine cinema camera craft—**NEVER a reusable fill-in-the-blank template.**

## Rule 0 — Script-First Originality (Anti-Template Iron Law)

**This Skill is a cinematography & craft toolkit, NOT a fixed beat sequence.**

- **NEVER recycle a fixed storyboard order** across different videos (e.g., never default to *"marker circle → brand → left character → balcony+conveyor voxel room → slashed paper → diagonal tear → code ocean → oblique laser+magnifier → 3D card flip+stamp"*).
- **Start every video from a blank director's slate**: Read the spoken transcript first, identify the unique human tension, irony, system structure, or turning point in THIS script, and invent **original physical metaphors, room architectures, opening hooks, character actions, and transitions** that could ONLY belong to this story.
- **Vary every dimension from video to video**:
  - **Opening Hook**: Open inside a tight 2D character emotional reaction, OR a bustling 3D voxel room, OR a stark darkroom kinetic numeral/object, OR a sunlit tabletop prop—whichever grabs attention in second 0 for THIS script.
  - **3D Voxel Room Architecture**: Design the room layout strictly from the script's metaphor (e.g., a 6-cubicle office maze, a glass-partitioned front-desk vs. back-workshop, a multi-floor cross-section tower, a trading floor, a courtroom, a shipping warehouse, a city intersection)—never clone one generic balcony/conveyor layout.
  - **Transitions & Props**: `engine/cinema_world.js` is an **a-la-carte toolbox**. Pick only the 2–4 mechanics that naturally fit THIS script—or build bespoke SVG/CSS mechanics when the story calls for something fresh (sliding glass partitions, collapsing notification stacks, split-screen mirror worlds, screen pull-outs, portal iris zooms).
  - **Channel IP Actions**: Invent bespoke physical verbs for the recurring White Hair Boy mascot (`assets/ip/hero_keyart.jpg` / `assets/ip/px_ip_ref.png`) that enact THIS script's emotion (sprinting frantic laps, buried under tabs, sipping coffee calmly, pulling down a divider wall, juggling props, peeking around a door)—never reuse the same two stock reactions.

---

## Core Visual & Technical Constitution

1. **Art & Code Separation (Zero Three.js / Blender Geometry Modeling)**:
   - Never construct people, furniture, rooms, or geometric sculptures in Three.js or Blender.
   - Generate bespoke editorial illustrations, empty MagicaVoxel-grade 3D isometric miniature rooms, and expressive `#00FF00` green-screen 2D/32-bit-pixel character sprites via `image-generator`; key cleanly with `scripts/key_sprite.py`; drive virtual camera motion, shallow optical DOF, physics, counters, paths, and interactive overlays deterministically in HTML/SVG/CSS/JS.
2. **Cohesive Brand Palette (Pure Chroma × Zero-Tint Neutrals)**:
   - **Signature Accent**: Pure Blaze Orange `#F25114` (with `#FF834A` / `#B83307` shading on 3D voxel faces).
   - **Warm Archival Light World**: `#EFEAE0` matte paper (`56px` optional subtle grid + soft drifting diagonal sunlight Gobo), `#F6F2EA` print sheets, `#151517` ink black. Never clip glaring digital `#FFFFFF` (`P95 <= 246`).
   - **Deep Optical Darkroom World**: `#080A0D` obsidian space with subtle warm radial light and drifting translucent optical bokeh.
   - **Zero** web-SaaS RGB gradients/cards, **zero** subtitles (`subtitleMode: none`), **zero** top chapter progress bars.
3. **Typography**:
   - Chinese editorial display: `DingTalkJinBuTi` (`assets/fonts/`), Chinese literary contrast: `Songti SC` / `STSong`, English/tabular numerals: `Inter`, monospace displays: `SF Mono` / `JetBrains Mono`. Maintain decisive scale contrast (`2.5:1–4:1`) and generous negative space.
4. **Cinema Camera, Never Static PPT**:
   - Never lay out an act as static full-screen two-column ("character left, card right") slides at `scale(1.0 → 1.1)`.
   - Use **one continuous physical space per world**, **one clear focal hero per beat**, **bold shot-size contrast** (`2.2×` macro ECU ↔ `1.4×` close-up ↔ `1.0×` pull-out reveal), **shallow optical DOF** on out-of-focus neighbors/backgrounds, **monotonic camera tracks** (no aimless left-right ping-pong), **velocity contrast** (calm reading breath → fast 8–12 frame whip/push/pull with 4–8 subframe 180° shutter motion blur → damped spring lock leading vocal stress by 2–6 frames).

---

## A-La-Carte Creative Toolbox (Choose Only What Fits the Script)

All primitives live in `engine/camera25d.js`, `engine/motion2d_craft.js`, and `engine/cinema_world.js`—mix freely or write bespoke SVG/DOM mechanics:
- **Camera & Lens**: `evaluateCameraTrack`, `buildTabletopCameraTransform`, `applyStationOpticalDOF`, `computeCameraShake`, `createBokehOrbs` / `updateBokehOrbs`.
- **Optional Spatial Transitions**: horizontal/vertical `whip`, vector-chase tracking pan, portal zoom-through (`rush_out_accel` + `match_velocity_in`), sliding architectural partition/curtain, `updatePaperTearWipe` (zero-seam jagged tear), `compute3DCardFlip` (180° Y-axis flip), `animateMorphRect` (shape morph).
- **Optional Tactile & HD-2D Voxel Props**: `createIsoVoxelCubeSVG`, `sampleConveyorPath`, `updateSplitFlapTile`, `attachMarkerToPath`, `animateBezierDataFiber`, `animateKineticHighlight`, custom animated sprite paths (e.g., sprinting pixel loops, stacking bubbles, progress bars, split-room doors).

Focused playbooks:
- Camera grammar, shot-size contrast & optical lens craft: [references/01-cinema-camera-grammar.md](references/01-cinema-camera-grammar.md)
- Custom 3D voxel worlds, HD-2D pixel actors, 2D drama & grid calibration: [references/02-voxel-diorama-and-2d-drama.md](references/02-voxel-diorama-and-2d-drama.md)
- 20–30s segmented production loop, foley audio & Lead/Executor split: [references/03-segmented-pipeline-and-audio.md](references/03-segmented-pipeline-and-audio.md)

---

## Standard Production Workflow (20–30s Act-by-Act Closed Loop)

Slice narration into **20–30 second Acts** (always ending on clean sentence boundaries) and execute this 5-step loop per Act:

1. **Word Alignment & Slice**:
   ```bash
   python3 <SKILL>/scripts/transcribe_align.py --audio <vo.mp3> --out data/words.json
   ```
   Slice the Act's `48 kHz` WAV and shift local `words_actXX.json` timestamps to `[0, dur]`.
2. **Script-First Creative Director Conception (Primary Lead Model)**:
   - Read the Act's exact spoken words and invent **original visual metaphors, room layouts, shot sizes, and transitions tailored strictly to this copy** (explicitly verifying nothing was copy-pasted from a prior video's beat order!).
   - Plan exact world coordinates (monotonic camera progression) and the minimal bespoke art set (1–2 scenes/custom voxel rooms + 2–4 `#00FF00` green-screen poses).
3. **Parallel Art Generation, Keying & Pixel Calibration**:
   - Generate bespoke environments and `#00FF00` green-screen sprites via `image-generator` and inspect EVERY image with `read_file`.
   - Key sprites cleanly with `scripts/key_sprite.py --bg-mode green` (`--target-height 512` for pixel sprites, `1024` for 2D poses).
   - Run `scripts/calibrate_grid.py` on every diorama, real source document, and prop-coupled sprite—inspect the grid via `read_file` to extract pixel-exact `(x%, y%)` coordinates.
4. **Foley Mix & Deterministic Stage**:
   - Synthesize clean `earshot` foley hits matching THIS script's physical objects (zero ambient hiss) -> `scripts/mix_cinema_audio.py` -> `-14.0 LUFS` master + digital-silence `sfx_bed.wav`.
   - Build deterministic `stage.html` (`window.__STAGE__ = { duration, width, height, setTime(t), ready }`, zero CSS transitions/keyframes, returning `{ timeS, motionSpeed, recommendedSamples }`).
5. **Keyframe Sheet Inspection → 180° Shutter Render → QA Audit → Watch Final MP4**:
   - Capture 8–16 keyframes (`scripts/render_cinema.py --stage stage.html --keyframes ...`) and inspect EVERY sheet via `read_file` BEFORE rendering video.
   - Render (`scripts/render_cinema.py --stage stage.html --render --fps 30 --audio audio/master.wav --out act_draft.mp4`).
   - Run `scripts/audit_render.py` (`--pipeline multimodal --theme mixed --aspect 16:9 --words ... --sfx-bed ... --require-audio --promote-to act_final.mp4`) requiring `exit_code == 0`.
   - **Watch the entire promoted `act_final.mp4` via `read_file`** before delivering to the user.

## Multi-Agent Role Split
- **Primary Model (Lead Director & Reviewer)**: Owns original script-to-visual conception, shot choreography, art review, coordinate calibration, keyframe inspection, and final MP4 watching.
- **Executors (`delegate_task` on `antigravity` / `gemini-4-hydrogen`)**: Execute strictly scoped code/asset/render briefs (`thought_level: "high"` for choreography/stage builds, `"medium"`/`"low"` for scoped scripts/batch tasks). Lead independently verifies all outputs.
