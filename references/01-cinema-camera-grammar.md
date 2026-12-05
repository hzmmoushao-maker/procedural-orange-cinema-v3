# 01 — Cinema Camera Grammar & Optical Lens Craft

The dividing line between **"animated PPT slides"** and **genuine motion cinema** is whether the viewport acts as a fixed slide frame or as a **50mm f/1.4 cinema camera moving physically through a living space**—with every shot invented for the specific script, never copied from a fixed template.

## 1. Anti-PPT & Anti-Template First Principles

1. **Single Continuous Physical Space**: Place related narrative stations across one continuous world (e.g., a sunlit drafting tabletop, an open office floorplan, a split blueprint room, or a dark optical stage) driven by ONE virtual camera `{ x, y, zoom, pitch, yaw, roll }` via `evaluateCameraTrack` + `buildTabletopCameraTransform`.
2. **Single Focal Hero + Generous Negative Space**: At any moment, ONE unmistakable subject owns the eye. Generous breathing room lets the camera push in tight, pull out wide, or whip cleanly to a neighbor without clutter.
3. **Dramatic Shot-Size Contrast (景别切换)**: Alternate deliberately between tight Macro ECU (`2.0×–2.5×`), Action Close-Up (`1.35×–1.75×`), and Pull-Out Wide Reveals (`0.95×–1.18×`)—in whatever sequence serves THIS script's emotional reveal (e.g., start wide on chaos → crash-zoom to an exhausted face; OR start ECU on a tiny clue → pull out to reveal a huge split architecture!).
4. **Spatial Continuity (Blurred Neighbor Persistence)**: When the camera tracks or whips from Station A to Station B inside the same world, Station A remains physically on the canvas and recedes softly into optical bokeh (`applyStationOpticalDOF`) rather than popping out of existence.
5. **Monotonic Camera Flow (Zero Aimless Ping-Pong)**: Keep major camera pans flowing in coherent monotonic trajectories (no jittery left-right-left oscillation over the same span).

## 2. Optical Lens & Atmosphere Craft

Give pure HTML/SVG/illustrated layers true photographic air and depth:
- **Shallow Optical DOF (`applyStationOpticalDOF`)**: Keep only the active focal plane razor-sharp (`blur(0px)`); blur distant stations and foreground/background framing bands softly (`4–10px`).
- **50mm f/1.4 Lens Vignette + Subtle Film Grain**: Soft elliptical edge darkening + `opacity: 0.032–0.038` overlay grain unifies illustrated art, pixel sprites, typography, and real documents into one cohesive optical capture.
- **Living Ambient Light**:
  - Warm archival light scenes: drifting diagonal Venetian-blind sunlight shadows (Gobo, `-26deg`, `mix-blend-mode: multiply`, soft blur).
  - Deep optical darkroom scenes: subtle warm radial light pools + floating translucent optical bokeh orbs (`createBokehOrbs` / `updateBokehOrbs`).

## 3. Velocity Contrast, 180° Shutter Blur & Transition Menu

Great motion rhythm alternates between **calm reading breath** (`+3%–8%` slow push), **8–12 frame explosive camera motion** (`slow_fast_slow` / `whip` / `rush_out_accel` with `4–8` subframe 180° directional shutter blur), and **damped spring lock** (`springEase` + `computeCameraShake`) leading the spoken stress word by **2–6 frames**.

### A-La-Carte Transition Menu (Pick Only What Fits the Script's Meaning — Never Use All in One Clip!)
- **Tracking Pan / Chase**: Follow a moving character, arrow, cursor, or thrown object straight into the next station.
- **Vertical / Horizontal Whip (`whip`)**: Fast directional blur pan between adjacent stations on the same canvas.
- **Portal Zoom-Through (`rush_out_accel` → `match_velocity_in`)**: Dive cleanly through a doorway, window frame, screen bezel, or letter hole (`O`/`0`) into a new dimension.
- **Architectural Partition / Curtain Wipe**: Slide a bold Blaze Orange wall, frosted glass divider, or split shutter across frame when contrasting two modes (e.g., "before vs. after", "front-end vs. back-end").
- **Screen Pull-Out Reveal**: Start full-frame inside a digital/darkroom space, then pull backward to reveal it sits inside a physical monitor or desk on warm paper (or vice versa).
- **Physical Paper-Tear Wipe (`updatePaperTearWipe`)**: Rip a paper surface diagonally (zero seam before tear) when violently discarding an old assumption to expose an underlying reality.
- **3D Y-Axis Hard-Card Flip (`compute3DCardFlip`)**: Flip a card/interface `180°` in 3D space when turning directly from a claim/engine to its physical backside proof or receipt.
- **Shape Morph (`animateMorphRect`)**: Smoothly expand a small pill/tile/bubble into the entire next canvas.
