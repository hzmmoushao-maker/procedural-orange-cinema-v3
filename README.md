# procedural-orange-cinema-v3

Zero-Three.js, Art-Code Separated Cinema Explainer Engine uniting:
- **2.5D Continuous Tabletop Cinema Camera** (dramatic shot-size switching `2.2x ECU <-> 1.4x MCU <-> 1.0x Pull-Out`, 50mm f/1.4 shallow optical DOF, Venetian-blind Gobo sunlight, 4–8 subframe 180° shutter motion blur, physical marker pen, diagonal paper-tear wipe, 3D Y-axis hard-card flip).
- **3D Isometric Voxel Dioramas + HD-2D Pixel Actors** (bespoke MagicaVoxel-style cutaway rooms seamlessly feathered onto warm editorial paper, keyed 32-bit pixel sprites, animated SVG 3D isometric voxel conveyors & mechanical split-flap counters).
- **Bespoke 2D Anime Drama & Real Primary-Source Proof** (expressive green-screen 2D interactive IP poses, 3D perspective data/code oceans, oblique optical laser verifiers, and pixel-calibrated real-document highlighters).

## Directory Layout
- `SKILL.md` — Primary director workflow & visual constitution
- `engine/` — Deterministic ES modules (`camera25d.js`, `motion2d_craft.js`, `cinema_world.js`)
- `scripts/` — `transcribe_align.py`, `key_sprite.py`, `calibrate_grid.py`, `mix_cinema_audio.py`, `render_cinema.py`, `audit_render.py`
- `references/` — Focused guides for camera grammar, voxel/2D art calibration, and 20–30s segmented production
- `assets/` — Bundled display fonts (`DingTalkJinBuTi`, `Inter`, `SmileySans`, `Tinos`) and canonical IP reference sheets

## Quick Self-Test
```bash
python3 scripts/render_cinema.py --self-test
python3 scripts/key_sprite.py --self-test
python3 scripts/audit_render.py --self-test
```
