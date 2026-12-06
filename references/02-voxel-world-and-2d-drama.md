# 02 — Architectural Studio Monochrome 3D Engine (`src/studio3d-kit/` V5.1) & Cinema 3D Camera Macros

Build calm, museum-grade Tadao Ando / Dieter Rams architectural studio 3D scenes in `@remotion/three` that blend **100% seamlessly** with V5.1 2D editorial typography — **ZERO Minecraft toy-box clutter, ZERO rainbow props, ZERO fluorescent LEDs, and ZERO noisy 16×16 pixel-tiled floors!**

---

## 1. Smooth Architectural PBR Material Library (`studioMaterials.ts`)

All materials use subtle procedural micro-grain with `THREE.LinearMipmapLinearFilter` (smooth, zero pixel flicker) and strictly honor the **85 / 12 / 3 Blaze Orange Color Quota**:

- **85% Calm Surfaces**: `plaster_light` (`#EFEAE0`), `limestone_floor` (`#EAE4D8`), `obsidian_floor` (`#11141B`), `obsidian_matte` (`#181C25`), `navy_floor` (`#101724`)
- **12% Sculptural Architecture**: `travertine` (`#E3DCCF`), `warm_concrete` (`#C6BEB0`), `graphite_matte` (`#222631`), `titanium_brushed` (`#8E96A4`), `smoked_bronze` (`#39332D`), `warm_slit` (`#B59B78`)
- **3% Single Active Focal Accent**: `blaze_orange` (`#F25114`), `blaze_emissive` (`#F25114` emissive glow), `crimson_alert` (`#E11D48` warning state)

---

## 2. Chamfered Architectural Geometry (`studioGeometry.ts`) & Primitives (`StudioProps3D.tsx`)

Never build hero objects from raw sharp-edged Lego cubes! Use chamfered beveled architectural primitives so every monolith and floor slab catches crisp studio rim speculars:

- **`<StudioStage3D preset keyframes handheldDrift shutterBlur vignette overlay2D>`**
  4 museum-grade lighting & horizon-fog presets:
  - `'gallery_daylight'` — warm sunlit plaster cyclorama (`#EFEAE0`), matches `<CameraRig25D theme="paper">` seamlessly!
  - `'warm_limestone'` — golden museum stone studio (`#E8E1D4`)
  - `'obsidian_darkroom'` — deep architectural matte darkroom (`#0B0D12`) with crisp Blaze Orange rim, matches `<CameraRig25D theme="darkroom">` seamlessly!
  - `'architectural_navy'` — technical drafting darkroom (`#0D1422`)
- **`<StudioFloor variant="daylight" | "darkroom" | "navy" />`** — seamless micro-grain architectural limestone/basalt floor merging cleanly into horizon fog.
- **`<GalleryCycloramaWall theme="daylight" | "darkroom" showBench />`** — calm gallery plaster/slate backdrop with thin vertical hairline reveals & low architectural bench (preserves 85%+ open negative space so foreground `HouZunSongTi` typography needs NO dark box scrim!).
- **`<MonolithColumns xs={[-11.5, -7.8, 7.8, 11.5]} matId="obsidian_matte" />`** — silent distant columns adding depth without visual noise.
- **`<BevelMonolith position size material accent="none" | "inlaid_strip" | "top_filament" popStartFrame />`** — chamfered travertine/obsidian plinth with recessed base shoe. Put `accent="inlaid_strip"` ONLY on the single hero focal plinth!
- **`<OpticalGrooveLine position length width />`** — flush recessed Blaze Orange `#F25114` linear floor light channel.
- **`<CantileverTower position floors riseStartFrame leanStartFrame collapseFrame />`** — Mies-style cantilevered limestone floor plates + smoked-bronze structural cores with realistic fracture & gravity collapse!
- **`<CeramicPebbles startFrame count spreadX spreadZ />`** — smooth matte ceramic river-pebbles (90% limestone/ash/charcoal + 10% Blaze Orange) with damped physical bounces.
- **`<SculptedText3D text position cellSize={0.054} fontSizePx={32} popStartFrame exitStartFrame />`** — ultra-fine laser-cut beveled 3D typography (retract cleanly via `exitStartFrame` before mounting a second title in the same sightline).

---

## 3. True Cinema 3D Camera Macros (Re-exported from `src/studio3d-kit/`)

Compose smooth monotonic 3D camera flights with `chainCameraMoves(...)` — never pan flatly back-and-forth left-right:

```tsx
import {
  BevelMonolith,
  camCraneReveal,
  camHeroPush,
  camOrbitArc,
  chainCameraMoves,
  GalleryCycloramaWall,
  StudioFloor,
  StudioStage3D,
} from '../studio3d-kit';

const CAM_KEYS = chainCameraMoves(
  camOrbitArc({
    startFrame: 0, endFrame: 90,
    center: [0, 2.2, -1.6], radius: 13.8, endRadius: 12.6,
    startHeight: 4.0, endHeight: 4.4,
    startAngleDeg: -14, endAngleDeg: 8, fov: 36, steps: 6,
  }),
  camHeroPush({
    startFrame: 90, endFrame: 170,
    target: [2.6, 2.5, -1.6], angleDeg: 8,
    startDist: 11.8, endDist: 9.6, startHeight: 4.4, endHeight: 3.4,
    startFov: 36, endFov: 34, ease: 'aeBrake',
  }),
  camCraneReveal({
    startFrame: 170, endFrame: 260,
    fromPos: [3.9, 3.4, 7.9], fromLookAt: [2.6, 2.5, -1.6],
    toPos: [4.8, 11.2, 10.6], toLookAt: [0, 0.3, -1.8],
    fromFov: 34, toFov: 38, ease: 'aeBrake',
  })
);
```

---

## 4. Opt-In Legacy Pixel/Voxel Mode (`src/voxel-kit/`)

`starter/src/voxel-kit/` remains bundled **strictly for opt-in retro pixel-art episodes** when the user explicitly asks for pixel/Minecraft/HD-2D voxel characters (`<VoxelStage>`, `<PixelActor3D>`). Even when opted in, never pile rainbow book spines, fluorescent green lamps, or checkerboard towers — keep materials low-saturation monochrome with a single Blaze Orange anchor.
