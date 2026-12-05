# 01 — Cinema Camera Grammar & Optical Lens Craft

The single dividing line between **"animated PPT slides"** and **genuine motion cinema** is whether the screen behaves as a fixed slide deck or as a **50mm f/1.4 cinema camera moving physically through a continuous world**.

## 1. Anti-PPT First Principles

Never build an act as 4 separate full-screen `display: block/none` pages with fixed two-column ("character left, card right") layouts at `scale(1.00 → 1.12)`.

Instead:
1. **Single Continuous Physical World**: Place multiple narrative stations at real `(worldX, worldY)` coordinates across one large warm drafting tabletop (`7200 × 4400 px`) driven by ONE virtual camera `{ x, y, zoom, pitch, yaw, roll }` via `evaluateCameraTrack` + `buildTabletopCameraTransform`.
2. **Single Focal Hero + Generous Negative Space**: At any given second, ONE clear subject dominates the frame (`equation`, `brand wordmark`, `character + title`, `voxel balcony`, `41-day counter`, `paper manuscript`, `17,000,000 numeral`, `primary source quote`). Generous paper or darkroom breathing room gives the camera room to push, pull, and whip.
3. **Dramatic Shot-Size Variation (景别切换)**: Alternate boldly between:
   - **Macro ECU (`zoom: 2.0×–2.5×`, `pitch: 12°–16°`)**: Tight tilted macro on a key phrase, marker pen stroke, spinning split-flap digits, or real document sentence.
   - **Action Close-Up (`zoom: 1.4×–1.7×`)**: Tight framing on an interactive character action, pixel balcony, or single wordmark.
   - **Medium / Pull-Out Reveal (`zoom: 0.96×–1.18×`)**: Pull back smoothly from detail to reveal the full miniature diorama, system topology, or entire primary-source document.
4. **Spatial Continuity (Neighbor Persistence)**: When whipping vertically or tracking horizontally from Station A to Station B, keep the edge of Station A physically present on the tabletop—softly blurred at the frame border by `applyStationOpticalDOF`—so the viewer feels a real physical space rather than slide swaps.
5. **Monotonic Tracking (Zero Left-Right Ping-Pong)**: Within each tabletop sequence, keep horizontal camera `x` moving cleanly forward (or straight vertically between rows) without reversing left-right-left across the same span.

## 2. Optical Lens & Atmosphere Stack

Pure code graphics look flat and "web-UI-like" when every pixel from corner to corner is equally sharp on dead-flat solid color. Always layer:

- **Shallow Optical DOF (`applyStationOpticalDOF`)**: Active station stays razor-sharp (`blur(0px)`); neighboring tabletop stations blur proportionally to distance from camera center (up to `10.5px`). On darkroom macro panels and real-document reading close-ups, add soft top/bottom tilt-shift `backdrop-filter: blur(4–6px)` bands that fade away during pull-out reveals.
- **50mm f/1.4 Lens Vignette**: Subtle elliptical perimeter falloff (`rgba(10,8,6,0.48)` at corners) plus ultra-fine film grain (`opacity: 0.034`, `mix-blend-mode: overlay`) unifying illustrated art, pixel sprites, typography, and real screenshots into one physical film medium.
- **Living Ambient Light**:
  - **Warm Editorial Tabletop (`#EFEAE0`)**: Subtle `56px` drafting micro-grid + slowly drifting diagonal Venetian-blind sunlight shadows (Gobo overlay, `-26deg`, `mix-blend-mode: multiply`, `filter: blur(18px)`).
  - **Deep Optical Darkroom (`#080A0D`)**: Radial subtle Blaze Orange horizon glow + slowly rising translucent orange and warm-pearl bokeh orbs (`createBokehOrbs` / `updateBokehOrbs`).

## 3. Speed Contrast, Transitions & 180° Shutter Blur

Uniform slow drifting feels passive and hypnotic in the wrong way. Cinema rhythm comes from **velocity contrast**:
- **Hold / Read Breathing** (`zoom +3%–8%` via `expo_long_tail`) → **8–12 frame High-Speed Whip / Push / Pull** (`slow_fast_slow` / `whip` / `rush_out_accel`) → **Damped Spring Lock** (`springEase(u, 210, 17)` + micro camera recoil via `computeCameraShake`).
- **Lead the Vocal Stress by 2–8 Frames (`66–260ms`)**: Land decisive visual impacts (numeral lock, marker slash, stamp slam, title reveal) slightly ahead of the spoken stress word so the eye catches the impact right as the ear confirms it.
- **Adaptive 180° Directional Shutter Blur**: Return `{ timeS, motionSpeed, recommendedSamples }` from `window.__STAGE__.setTime(t)` (`8` samples when `motionSpeed > 1800`, `6` when `> 900`, `4` when `> 380`, `1` when calm).

### Five Signature Physical Transitions (Replacing Raw Hard Cuts)
1. **Vector Chase Tracking Pan**: Camera chases a live-drawn `#F25114` Bezier ink/chalk tip horizontally straight into the next station or 3D voxel diorama.
2. **Vertical Whip-Down (`whip`)**: High-speed vertical pan to the station below on the same tabletop, leaving the previous station's blurred bottom edge visible at the top margin.
3. **Physical Diagonal Paper-Tear Wipe (`updatePaperTearWipe`)**: Tears warm tabletop paper apart along a jagged white-fiber diagonal seam (zero seam visible before rip starts!) to unveil the dark optical world underneath.
4. **3D Perspective Portal Crash-Dive (`rush_out_accel`)**: Accelerates downward (`scale 1.0 → 3.2×`) straight into a rushing 3D perspective data/code ocean floor (`rotateX(64deg)`) to emerge inside an oblique 3D inspection view.
5. **3D Y-Axis Hard-Card Flip (`compute3DCardFlip`)**: Spins a dark verifier/data card `180°` around the Y-axis in `perspective: 1450px` so its physical back face reveals an archival warm-paper primary-source document already framed for macro reading.
