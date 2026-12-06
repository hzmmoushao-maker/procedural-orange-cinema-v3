# 01 — AE 1:1 Motion Mapping & V4.5 `src/ae-kit/` API Reference

Every pure After Effects 2D/2.5D motion primitive AND theatrical 2D stage vessel lives inside `starter/src/ae-kit/`. Avoid turning 2D scenes into plain white CSS cards floating on flat grids — mix `<IllustratedStage>`, `<MacroDocumentTrack>`, `<SplitDuelStage>`, and `<CameraRig25D>` with bold shot-size changes (`2.4×` ECU ↔ `1.05×` wide).

## 4 Distinct 2D/2.5D Stage Vessels (Anti-Convergence Toolkit)

### 1. `<IllustratedStage>` — 3-Layer Depth-Parallax 2D Story Theater
Mount a bespoke generated 16:9 illustrated room/backdrop (`public/assets/bg_*.jpg`, character-free!) as a living multi-plane theater:
```tsx
<IllustratedStage
  backgroundSrc="assets/bg_atelier_room.jpg"
  bgBlurPx={1.6}
  keyframes={[
    { frame: 0, x: -120, y: 20, zoom: 1.48 },
    { frame: 50, x: 0, y: 0, zoom: 1.05, ease: 'expoOut' },
    { frame: 95, x: 180, y: -30, zoom: 1.92, ease: 'cinemaSnappy' },
  ]}
  foreground={<div style={{ ... /* out-of-focus desk/frame corner moving at 1.28x parallax! */ }} />}
>
  <ActorRig2D poses={[...]} />
</IllustratedStage>
```
- Background moves at `0.65×` camera parallax with subtle optical blur; midground at `1.0×`; optional foreground at `1.28×`. Automatically adds directional shutter blur on `aeWhip` moves.

### 2. `<MacroDocumentTrack>` — Extreme `2.4×–3.0×` Optical Paper/Spec Scanner
Drop into extreme angled macro close-up on a physical document, highlight key clauses in Blaze Orange, strike through misconceptions in crimson, then pull back smoothly to reveal the whole page:
```tsx
<MacroDocumentTrack
  docTitle="OPERATIONS MANUAL // SOP v1.0"
  docBadge="EXECUTABLE SPEC"
  theme="paper" // or "dark"
  lines={[
    { id: '1', tag: 'RULE 01', text: '越写越长的万能提示词', strikeFrame: 42 },
    { id: '2', tag: 'SOP 01', text: '可反复执行的工作说明书', highlightFrame: 66 },
  ]}
  keyframes={[
    { frame: 0, x: -140, y: -110, zoom: 2.35, rotZ: -1.5 },
    { frame: 55, x: 0, y: 40, zoom: 1.85, rotZ: 0.4, ease: 'cinemaSnappy' },
    { frame: 100, x: 0, y: 0, zoom: 1.04, rotZ: 0, ease: 'expoOut' },
  ]}
  tiltShift
/>
```

### 3. `<SplitDuelStage>` — Skewed Blaze Orange VS Clash Arena
Break `CardFlip3D` monotony by letting two contrasting worlds physically collide & shove across a live skewed Blaze Orange divider beam:
```tsx
<SplitDuelStage
  splitKeyframes={[
    { frame: 0, splitPct: 54 },
    { frame: 48, splitPct: 50, ease: 'cinemaSnappy' },
    { frame: 82, splitPct: 24, ease: 'expoOut' }, // right concept physically crushes left misconception!
  ]}
  leftTheme="dark"
  rightTheme="paper"
  centerBadge="VS"
  leftContent={...}
  rightContent={...}
/>
```

### 4. `<ActorRig2D>` — Beat-Reactive Multi-Pose 2D Micro-Acting
Never leave a character frozen on one PNG for 8 seconds! Swap expressions/poses right on spoken punchlines with crisp 9-frame squash-and-stretch spring snaps & comic reaction badges:
```tsx
<ActorRig2D
  height={560}
  enterFrame={4}
  enterFrom="bottom"
  poses={[
    { startFrame: 0, src: 'assets/pose_curious.png', reactionBadge: '?' },
    { startFrame: 64, src: 'assets/pose_facepalm.png', tiltDeg: -3, reactionBadge: '寄!' },
    { startFrame: 120, src: 'assets/pose_blueprint.png', tiltDeg: 2, reactionBadge: '✓' },
  ]}
/>
```

## Core 12-Primitive AE → Remotion Mapping Table

| AE Mechanism | `src/ae-kit/` Component / Helper | Notes |
|---|---|---|
| Easy Ease Speed Graph (`Out 85% / In 15%`) | `AE_EASE.expoOut`, `cinemaSnappy`, `aeLongTail`, `aeWhip` | Use `aeInterp(frame, [f0, f1], [v0, v1], ease)` |
| Inertial Bounce / Spring | `aeSpring(frame, fps, startFrame, 'classic' \| 'snappy' \| 'bouncy' \| 'heavySlam')` | `classic` = `{ stiffness: 170, damping: 26, mass: 1 }` |
| 3D Camera + Null Parent Rig | `<CameraRig25D keyframes theme="paper" \| "darkroom" \| "blueprint">` | Deep background at `z = -320px` (zero Z-clipping!) |
| Depth Parallax + Rack Focus | `<DepthLayer x y z>` | Blur scales with `Math.abs(z - focusZ)` |
| 180° Shutter Motion Blur | Built into `<CameraRig25D>` & `<IllustratedStage>` + `<CameraMotionBlur>` | Velocity-coupled directional SVG blur |
| Text Animator (Stagger Mask) | `<StaggerReveal text startFrame staggerFrames highlightUnderline>` | Per-char `overflow: hidden` slide-up |
| Odometer / Slider | `<OdometerCounter from to startFrame prefix suffix>` | `tabular-nums` + `expoOut` |
| Inertial Stamp Slam + Shake | `<StampSlam>` + `<ImpactShake triggerFrame intensity>` | `heavySlam` spring + shock ring |
| Trim Paths + Auto-Orient | `<TrimPath d startFrame durationFrames showHead>` | `@remotion/paths` tangent arrow |
| 3D Layer Flip | `<CardFlip3D flipStartFrame flipDuration width height front back>` | `preserve-3d` + specular sheen sweep |
| Mounted Studio Plate | `<EditorialProofPlate title tag theme width height tiltX tiltY>` | Tactile studio frame + layered shadow |
| Physical Anti-PPT Transitions | `<VoxelDissolve>`, `<PortalDive>`, `<WhipMatch>`, `<PaperTear>` | Plain fade & bar wipe structurally excluded |
