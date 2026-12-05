# 02 — Custom 3D Voxel Worlds, HD-2D Pixel Actors & 2D Drama

This system separates **Art Generation** from **Deterministic Motion Engineering** (zero Three.js / Blender primitive modeling). Every scene's architecture and every character pose must be invented fresh from the active script—never cloned from a prior topic's room layout or pose set.

## 1. Inventing Bespoke 3D Isometric Voxel Worlds (Zero Architecture Cloning)

Use a 3D isometric MagicaVoxel miniature cutaway whenever the narration describes a **spatial workflow, multi-role collaboration, bottleneck, architecture, or system metaphor**.

**CRITICAL — Vary the Voxel Room Architecture to Match the Script:**
- **Overloaded multitasking / tab chaos** → Single-level open-plan **6-cubicle grid / ring office** where a pixel character sprints frantic laps between disconnected desks (NO mezzanine balcony, NO conveyor!).
- **Decoupled front/back system (e.g., Concierge vs. Workers)** → **Split dual-room cutaway divided by a thick Blaze Orange & glass wall**: sunlit minimalist lounge on the left, high-density dark workshop on the right connected by a clean pass-through hatch.
- **Hierarchical pipeline / assembly** → Multi-tier platform + stepped ramp or horizontal assembly bay.
- **Network / dispatch / routing** → Central octagonal control hub with radiating glass corridors or pneumatic tubes.
- **Market / competition / courtroom / laboratory** → Bespoke isometric trading floor, courtroom benches, or sunlit scientific lab bench.

### Generation & Tabletop Integration Rules
1. **Generate the Voxel Room Empty**: Explicitly specify **STRICTLY NO characters, NO robots, NO text letters** so live animated sprites and props own all motion.
2. **Match Brand Lighting & Palette**: Orthographic 35-degree isometric MagicaVoxel aesthetic with soft directional warm daylight, crisp pixel-stepped ambient occlusion, cream/warm-stone flooring (`#EFEAE0`), matte charcoal structure (`#1C1E22`), and pure `#F25114` Blaze Orange trims (zero neon cyan/purple).
3. **Seamless Tabletop Blending**: When placing a light-bg isometric diorama on the warm tabletop, feather its edges cleanly with a radial CSS mask (`mask-image: radial-gradient(ellipse 92% 92% at 50% 50%, #000 72%, rgba(0,0,0,0) 100%)`) and give the diorama station a wide optical DOF deadzone (`deadZone: 780–900`) so camera moves inside the room stay razor-sharp.

## 2. Bespoke HD-2D Pixel Sprites & 2D Anime Storytelling Poses

- **Pure `#00FF00` Chroma Green Background**: Generate every character sprite full-body (or waist-up action crop) on flat solid `#00FF00` neon green, zero ground shadows, zero green clothing/lenses/screens.
- **Channel IP Consistency**: Reference `assets/ip/hero_keyart.jpg` (for 2D poses) and `assets/ip/px_ip_ref.png` (for 32-bit HD-2D pixel sprites) whenever the White Hair Boy mascot appears.
- **Script-Specific Physical Actions (Never Recycle Stock Poses)**:
  - Ask what physical verb THIS beat expresses: sprinting between desks, collapsing under floating chat windows, calmly drinking coffee while chaos happens behind glass, slamming a divider shutter down, inspecting a physical clue, holding up a glowing blueprint, toggling switches.
  - Key cleanly via `scripts/key_sprite.py --bg-mode green` (`--target-height 512 --pad 8` for pixel sprites; `--target-height 1024 --pad 10` for 2D hero poses). Render pixel sprites with `image-rendering: pixelated` and place grounded elliptical shadows under their feet.

## 3. Mandatory Pixel-Exact Calibration (`calibrate_grid.py`)

Never guess coordinates for sprite footprints, conveyor/sprint waypoints, hand grips, or real-document highlighter overlays. Always generate and visually inspect percentage grids before coding `stage.html`:

```bash
python3 scripts/calibrate_grid.py --input assets/<diorama_or_doc> --output _grid_scene.jpg --step 5
python3 scripts/calibrate_grid.py --input assets/<sprite.png> --output _grid_sprite.jpg --step 10
```
Inspect via `read_file`, record exact `(x%, y%)` anchor coordinates, and remove temporary `_grid_*.jpg` files once verified.
