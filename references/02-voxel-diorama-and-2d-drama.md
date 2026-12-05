# 02 — Zero-Three.js 3D Voxel Dioramas, HD-2D Pixel Actors & 2D Drama

This architecture **completely abandons procedural Three.js / Blender box modeling**. Instead, art generation owns visual richness and lighting, while deterministic browser code owns physics, timing, camera motion, and interactivity.

## 1. The Three Visual Vocabularies (Seamless Multimodal Breathing)

Every film mixes three clean, style-coherent vocabularies locked to **Pure Blaze Orange `#F25114` × Warm Archival Neutrals (`#EFEAE0` / `#F4F1EA`) × Deep Optical Obsidian (`#080A0D` / `#151517`)** (zero pure `#FFFFFF` clipping above luma 245, zero neon purple/cyan SaaS gradients):

| Vocabulary | Best Used For | Core Ingredients |
| :--- | :--- | :--- |
| **A. 2.5D Cinema Tabletop** | Framing concepts, thesis statements, numbers, paper comparisons, causal flows | `7200×4400` warm gridded tabletop, Gobo sunlight, high-contrast Swiss/editorial type, physical marker pen (`attachMarkerToPath`), mechanical split-flap counter (`updateSplitFlapTile`) |
| **B. 3D Isometric Voxel Diorama (HD-2D)** | Multi-step workflows, factories, teams, pipelines, system metaphors, resource flows | Bespoke empty MagicaVoxel-style isometric cutaway room (`image-generator`) feathered seamlessly onto the tabletop + keyed 32-bit HD-2D pixel-art character sprites standing inside with contact shadows + animated SVG 3D isometric voxel cubes (`createIsoVoxelCubeSVG`), conveyor motion (`sampleConveyorPath`), pixel sparks & retro status tags |
| **C. 2D Anime Drama & Darkroom Proof** | Emotional reactions, human protagonists, dramatic scale shock, kernel/system inspection, real primary-source proof | Bespoke expressive 2D character poses keyed from `#00FF00` green screen + 3D perspective scrolling data/code floor + oblique laser scanner + 3D Y-axis card flip onto real screenshots/papers with pixel-calibrated `#F25114` highlighters & stamp seal |

## 2. Prompting & Integrating 3D Voxel Dioramas (Zero Hard Frame!)

1. **Generate the Empty 3D Isometric Voxel Environment First**:
   - Prompt an orthographic 35-degree isometric MagicaVoxel miniature cutaway room with **STRICTLY NO characters, NO robots, NO text letters**.
   - Lock the palette to **warm cream checkered voxel tile floor (`#EFEAE0`), slatted off-white walls, dark charcoal structural beams (`#1C1E22`), and `#F25114` Blaze Orange trims** so its outer background blends cleanly into World A's warm tabletop!
   - Explicitly specify clear empty standing zones (e.g., open balcony deck, empty conveyor ramp, open floor facing workstations) for live pixel sprites and moving voxel cubes.
2. **Seamless Tabletop Integration**:
   - Feather the outer border of the diorama with a soft radial mask:
     `mask-image: radial-gradient(ellipse 92% 92% at 50% 50%, #000 72%, rgba(0,0,0,0) 100%);`
   - Subtle tone-match (`filter: saturate(0.84) brightness(0.985) contrast(1.03)`) so the miniature room sits physically **ON** the warm drafting tabletop with zero harsh rectangular picture edges!
   - Give the voxel diorama station a generous optical DOF deadzone (`deadZone: 780–850`) so the miniature stays razor-crisp while the virtual camera glides from upper balcony → down the conveyor → across the floor workstations → pulls out for a full-room reveal.

## 3. Prompting & Keying HD-2D Pixel Sprites & Bespoke 2D Poses

- **Always generate actors on flat, uniform `#00FF00` pure chroma-key neon green** with generous padding, **zero ground shadows**, and **zero green colors anywhere on clothes, lenses, or screens**.
- **Channel IP Consistency**: Reference `assets/ip/hero_keyart.jpg` (for 2D poses) and `assets/ip/px_ip_ref.png` (for 32-bit pixel chibi appearances) whenever the recurring White Hair Boy mascot appears.
- **Interactive Action Poses (Never Static Corner Clipart!)**: Every bespoke 2D or pixel pose must perform a physical story verb—pointing with glowing chalk, gripping/slamming a DOM lever layered inside clenched fists, recoiling backward from an erupting code/data surge, holding a magnifying glass locked to an active laser scanline, or cheering/directing pixel worker bots.
- **Chroma Keying**: Run `scripts/key_sprite.py --input <jpg> --output <png> --bg-mode green --target-height 512` (for pixel sprites; `1024` for 2D hero poses) `--pad 8`. Render pixel sprites with `image-rendering: pixelated` and place a grounded soft oval contact shadow directly beneath their feet.

## 4. Mandatory Pixel-Exact Calibration (`calibrate_grid.py`)

Never guess coordinates for:
- Balcony foot positions, workstation floor spots, or sloped conveyor waypoints inside a voxel diorama;
- Chalk tips, clenched hand grips, or magnifying glass lens centers on character sprites;
- Exact lines of text to highlight on real primary-source screenshots (`mix-blend-mode: multiply` inside a 1:1 aspect-locked inner canvas).

Always run:
```bash
python3 scripts/calibrate_grid.py --input assets/bg_voxel_lab.jpg --output _grid_lab.jpg --step 5
python3 scripts/calibrate_grid.py --input assets/real_source.png --output _grid_source.jpg --step 5
python3 scripts/calibrate_grid.py --input assets/char_hero.png --output _grid_hero.jpg --step 10
```
Inspect the grid images via `read_file`, record exact `(x%, y%)` coordinates, and delete temporary `_grid_*.jpg` files once verified.
