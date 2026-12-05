# 01 — AE 1:1 Motion Mapping & `src/ae-kit/` API Reference

Every pure After Effects 2D/2.5D motion primitive maps 1:1 to deterministic code inside `starter/src/ae-kit/`. Never hand-code raw imperative `if/else` DOM timelines; always compose these strongly-typed primitives.

## 12-Primitive AE → Remotion 1:1 Mapping Table

| AE Mechanism | `src/ae-kit/` Component / Helper | Notes |
|---|---|---|
| Easy Ease Speed Graph (`Out 85% / In 15%`) | `AE_EASE.expoOut`, `AE_EASE.cinemaSnappy` (`cubic-bezier(0.16, 1, 0.3, 1)`), `AE_EASE.aeLongTail`, `AE_EASE.aeWhip` | Use `aeInterp(frame, [f0, f1], [v0, v1], ease)` (always clamped) |
| Inertial Bounce / Spring Expression | `aeSpring(frame, fps, startFrame, 'classic' \| 'snappy' \| 'bouncy' \| 'heavySlam')` | `classic` = `{ stiffness: 170, damping: 26, mass: 1 }` |
| 3D Camera + Null Parent Rig | `<CameraRig25D keyframes={[...]} theme="paper" \| "darkroom" \| "blueprint">` | Deep background plane lives at `z = -320px` so tilted foreground plates never Z-clip |
| Depth Parallax + Optical Rack Focus | `<DepthLayer x y z>` inside `<CameraRig25D>` | Blur automatically scales with `Math.abs(z - focusZ)` |
| 180° Shutter Motion Blur | Built into `<CameraRig25D shutterBlur>` (velocity-coupled SVG `feGaussianBlur`) + `@remotion/motion-blur` `<CameraMotionBlur>` | Fires automatically on fast whips (`aeWhip`) |
| Text Animator (Position Y + Mask + Stagger) | `<StaggerReveal text startFrame staggerFrames highlightUnderline>` | Per-char `overflow: hidden` slide-up + optional skewed Blaze Orange marker bar |
| Number Slider / Odometer | `<OdometerCounter from to startFrame prefix suffix>` | `tabular-nums` + `expoOut` deceleration |
| Inertial Stamp Slam + Camera Shake | `<StampSlam label sublabel startFrame>` + `<ImpactShake triggerFrame intensity>` | `heavySlam` spring + expanding shock ring + decaying micro-shake |
| Trim Paths + Auto-Orient Along Path | `<TrimPath d startFrame durationFrames showHead>` | Powered by `@remotion/paths` (`evolvePath`, `getPointAtLength`, `getTangentAtLength`) |
| 3D Layer Flip | `<CardFlip3D flipStartFrame flipDuration width height front back>` | `preserve-3d` + `backfaceVisibility: hidden` + specular sheen sweep |
| Mounted Studio Plate / Source Document | `<EditorialProofPlate title tag theme width height tiltX tiltY>` | Tactile studio frame with layered shadow and active status beacon |
| Physical Anti-PPT Transitions | `<VoxelDissolve>`, `<PortalDive>`, `<WhipMatch>`, `<PaperTear>` | Plain opacity fade & PowerPoint bar wipes are structurally excluded |

## Key Engineering Rules for `<CameraRig25D>`
1. **Plan one expansive continuous surface** (`worldWidth = 5200`, `worldHeight = 3200`) with 2–3 physical stations connected by visual cues (cables, fulcrums, arrows, grid coordinates) so camera whips feel spatially real.
2. **Always vary shot sizes**: start tight (`zoom: 1.65–1.90` ECU) → pull back (`1.05–1.18` wide context) → `aeWhip` (`10–14` frames) to the adjacent station.
3. **Never create a bare dark slide with centered text**: darkroom scenes MUST place typography, charts, and comparisons inside physical instruments (`<EditorialProofPlate>`, `<CardFlip3D>`, animated `<TrimPath>` schematics, glowing telemetry gauges).
4. **Always call `useCinemaFonts()`** at the root of `MainFilm.tsx` so bundled fonts (`DingTalkJinBuTi`, `SmileySans`, `Inter`, `RobotoSlab`) load via `delayRender()` before frame 0.
