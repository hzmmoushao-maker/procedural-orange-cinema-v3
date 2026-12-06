# 01 — AE 1:1 Motion Mapping & V5.0 `src/ae-kit/` API Reference

Every pure After Effects 2D/2.5D motion primitive, V5.0 de-boxed editorial component, AND theatrical 2D stage vessel lives inside `starter/src/ae-kit/`. Read [`references/04-ui-visual-constitution.md`](04-ui-visual-constitution.md) first so every visual choice adheres to the 3-Role Typography & De-Boxing Law.

---

## V5.0 De-Boxed Editorial & Optical Micro-Motion Primitives

### 1. `<FramelessLabel>` — Pure `HouZunSongTi` Label + Blaze Orange Index (Zero Box!)
Replaces corner chapter pills, rounded badges, and boxed headers:
```tsx
<FramelessLabel
  index="01"
  text="去框化视觉秩序"
  subLatin="editorial focus"
  startFrame={clock.frameAt('真正的秩序')}
  exitFrame={clock.frameAt('但是')}
  fontSize={64}
  theme="paper" // or "dark"
/>
```

### 2. `<FocusTicker>` — Single-Focus Sequential Enumeration (Anti-Pill-Cloud!)
When narrating 2–5 sequential items, NEVER draw a cloud of rounded pills. Show strictly ONE sharp focal concept at a time; the previous concept gently rises and defocuses (`blur(11px)`):
```tsx
<FocusTicker
  theme="paper"
  fontSize={74}
  items={[
    { frame: clock.frameAt('先看输入'), index: '01', text: '明确输入边界', subLatin: 'input contract' },
    { frame: clock.frameAt('再看流程'), index: '02', text: '固定执行工序', subLatin: 'pipeline steps' },
    { frame: clock.frameAt('最后验收'), index: '03', text: '量化验收门禁', subLatin: 'quality gate' },
  ]}
/>
```

### 3. `<FallAway>` — Graceful Physical Negation
Refined alternative to heavy red cross-outs: desaturates + tilts crookedly and drops out of frame (`mode="tumble"`) or sinks quietly into muted gray (`mode="dimSink"`):
```tsx
<FallAway atFrame={clock.frameAt('其实完全没用')} mode="tumble" direction="right">
  <FramelessLabel text="越写越长的提示词" startFrame={0} theme="paper" />
</FallAway>
```

### 4. `<OpticalShotFrame>` — 16:9 Dual-Layer Blurred/Dimmed + Crisp Spotlight Tracker
Stage real screenshots, PDF pages, academic papers, or code editors with smooth optical zoom/pan in natural image pixel coordinates, dual-layer outside defocus+dimming, a razor-sharp `clip-path: inset()` cutout, exact 2px Blaze Orange hairline reticle, and `smoothNoise1D` micro-breath:
```tsx
<OpticalShotFrame
  src="assets/real_paper_page.png"
  imageWidth={1920}
  imageHeight={1080}
  frameRect={{ x: 160, y: 80, width: 1600, height: 920 }}
  sourceLabel="technical archive · section 3.2"
  cam={[
    { frame: 0, cx: 960, cy: 540, viewW: 1920 },
    { frame: 40, cx: 640, cy: 420, viewW: 1050, ease: 'aeBrake' },
    { frame: 95, cx: 1220, cy: 680, viewW: 960, ease: 'aeBrake' },
  ]}
  spots={[
    { frame: 36, rect: [340, 320, 620, 190], label: '核心约束条款' },
    { frame: 90, rect: [940, 580, 560, 200], label: '自动化校验门禁' },
  ]}
/>
```

### 5. `createBeatClock` — Semantic Dialogue Anchoring
Anchor every animation directly to spoken phrases from `data/words.json` (never fragile hand-counted frame math):
```ts
import words from '../../data/words.json';
import { createBeatClock } from '../ae-kit';

const clock = createBeatClock(words.segments, 30);
const fOpen = clock.frameAt('很多人以为');
const fFlip = clock.frameAt('其实恰恰相反', -0.06); // lead punchline by 2 frames!
```

---

## 4 Distinct 2D/2.5D Stage Vessels (Anti-Convergence Toolkit)

### 1. `<IllustratedStage>` — 3-Layer Depth-Parallax 2D Story Theater
Mount a bespoke generated 16:9 illustrated room/backdrop (`public/assets/bg_*.jpg`, character-free!) with `smoothNoise1D` organic handheld camera drift and multi-plane parallax (`0.65×` bg / `1.0×` mid / `1.28×` fg):
```tsx
<IllustratedStage
  backgroundSrc="assets/bg_atelier_room.jpg"
  bgBlurPx={1.6}
  handheldDrift={1}
  keyframes={[
    { frame: 0, x: -120, y: 20, zoom: 1.48 },
    { frame: 50, x: 0, y: 0, zoom: 1.05, ease: 'aeBrake' },
    { frame: 95, x: 180, y: -30, zoom: 1.92, ease: 'cinemaSnappy' },
  ]}
  foreground={<div style={{ ... }} />}
>
  <ActorRig2D poses={[...]} />
</IllustratedStage>
```

### 2. `<MacroDocumentTrack>` — Extreme `2.4×–3.0×` Optical Archival Paper Scanner
Sharp `4px` archival corners, hairline row dividers (zero box-in-box rows), `HouZunSongTi` clauses, whispered lowercase italic badge, animated Blaze Orange highlighter tracks, crimson redline strikes, specular glare, `smoothNoise1D` lens breath, and 85mm tilt-shift blur:
```tsx
<MacroDocumentTrack
  docTitle="执行说明书"
  docBadge="archival spec · v1.0"
  theme="paper"
  lines={[
    { id: '1', tag: '01', text: '越写越长的万能提示词', strikeFrame: 42 },
    { id: '2', tag: '02', text: '可反复执行的工作说明书', highlightFrame: 66 },
  ]}
  keyframes={[
    { frame: 0, x: -140, y: -110, zoom: 2.35, rotZ: -1.5 },
    { frame: 55, x: 0, y: 40, zoom: 1.85, rotZ: 0.4, ease: 'aeBrake' },
    { frame: 100, x: 0, y: 0, zoom: 1.04, rotZ: 0, ease: 'aeBrake' },
  ]}
  tiltShift
/>
```

### 3. `<SplitDuelStage>` — Skewed Blaze Orange VS Clash Arena
```tsx
<SplitDuelStage
  splitKeyframes={[
    { frame: 0, splitPct: 54 },
    { frame: 48, splitPct: 50, ease: 'cinemaSnappy' },
    { frame: 82, splitPct: 24, ease: 'aeBrake' },
  ]}
  leftTheme="dark"
  rightTheme="paper"
  centerBadge="对决"
  leftContent={...}
  rightContent={...}
/>
```

### 4. `<ActorRig2D>` — Beat-Reactive Multi-Pose 2D Micro-Acting
Swap expressions/poses right on spoken punchlines with crisp 9-frame squash-and-stretch spring snaps:
```tsx
<ActorRig2D
  height={560}
  enterFrame={4}
  enterFrom="bottom"
  poses={[
    { startFrame: 0, src: 'assets/pose_curious.png', reactionBadge: '?' },
    { startFrame: 64, src: 'assets/pose_facepalm.png', tiltDeg: -3, reactionBadge: '寄' },
    { startFrame: 120, src: 'assets/pose_blueprint.png', tiltDeg: 2, reactionBadge: '✓' },
  ]}
/>
```

---

## Core AE → Remotion V5.0 Primitive Mapping Table

| AE Mechanism | `src/ae-kit/` Component / Helper | V5.0 Upgrade Notes |
|---|---|---|
| Easy Ease Speed Graph | `AE_EASE.aeBrake`, `expoOut`, `cinemaSnappy`, `aeLongTail`, `aeWhip` | `aeBrake` = `cubic-bezier(0.22, 0.9, 0.28, 1)` silky optical focus-lock |
| Organic Handheld Camera | `smoothNoise1D(x, seed)` | Built into `<CameraRig25D>`, `<IllustratedStage>`, `<VoxelStage>`, `<OpticalShotFrame>`, `<MacroDocumentTrack>` |
| Inertial Bounce / Spring | `aeSpring(frame, fps, startFrame, 'classic' \| 'snappy' \| 'bouncy' \| 'heavySlam')` | `classic` = `{ stiffness: 170, damping: 26, mass: 1 }` |
| 3D Camera + Null Parent Rig | `<CameraRig25D keyframes theme="paper" \| "darkroom" \| "blueprint">` | Deep background at `z = -320px` (zero Z-clipping!) |
| Depth Parallax + Rack Focus | `<DepthLayer x y z dimOnDefocus>` (`<CameraRig25D dofDimStrength>`) | Synchronized optical blur **+ luminance dimming** off `focusZ`! |
| 180° Shutter Motion Blur | Built into `<CameraRig25D>` & `<IllustratedStage>` | Velocity-coupled directional SVG blur |
| Optical Focus-Pull Headline | `<StaggerReveal text latinAccent opticalBlurPx exitFrame>` | `HouZunSongTi` + `blur(12px → 0px)` `aeBrake` focus-pull + lowercase italic accent |
| De-Boxed Label / Ticker / Negation | `<FramelessLabel>`, `<FocusTicker>`, `<FallAway>` | Zero pill clouds, zero SaaS cards, graceful physical negation |
| Real Asset Spotlight | `<OpticalShotFrame src cam spots>` | Dual-layer blur/dim + `clip-path: inset()` sharp cutout + 2px Blaze Orange hairline |
| Odometer / Slider | `<OdometerCounter from to startFrame prefix suffix>` | `tabular-nums` + `expoOut` (strictly Role 3 mono) |
| Inertial Stamp Slam + Shake | `<StampSlam>` + `<ImpactShake triggerFrame intensity>` | `HouZunSongTi` + sharp `4px` seal + shock ring |
| Trim Paths + Auto-Orient | `<TrimPath d startFrame durationFrames showHead>` | `@remotion/paths` tangent arrow |
| 3D Layer Flip | `<CardFlip3D flipStartFrame flipDuration width height front back>` | `preserve-3d` + `6px` editorial corners + specular sheen |
| Archival Proof Plate | `<EditorialProofPlate title tag theme width height tiltX tiltY>` | Sharp `4px` corners, 3px Blaze Orange tick, `HouZunSongTi` + lowercase italic tag |
| Physical Anti-PPT Transitions | `<VoxelDissolve>`, `<PortalDive>`, `<WhipMatch>`, `<PaperTear>` | Plain fade & bar wipe structurally excluded |
