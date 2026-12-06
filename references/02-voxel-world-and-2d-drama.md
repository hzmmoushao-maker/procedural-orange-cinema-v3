# 02 — High-Density 3D Voxel World Engine (`src/voxel-kit/` V4.5) & Cinema 3D Camera Macros

Build rich, full-bleed MagicaVoxel / Octopath HD-2D 3D pixel worlds in `@remotion/three` — NEVER sparse bare boxes, NEVER linear slideshow rail pans, and NEVER flat 2D cutaway diorama JPEGs!

## 1. 30 Micro-AO Procedural 16×16 Pixel Materials (`voxelTextures.ts`)
Every material applies subtle top-left rim highlights + bottom-right 1px corner AO creases with `THREE.NearestFilter` + `SRGBColorSpace`:
- **Architecture & Studio**: `oak_plank`, `oak_dark`, `cream_tile`, `warm_wall`, `brick_cream`, `carpet_weave`, `brass_trim`, `window_sun`, `chalkboard`, `paper_stack`
- **Industrial & Tech**: `slate_tile`, `slate_dark`, `steel_panel`, `conveyor`, `indigo_check`, `glass_teal`, `server_rack_front`
- **Environmental Life & Rich Decor**: `terracotta_pot`, `foliage_pixel`, `book_spine_row`, `warm_lamp_glow`, `gold_ingot`, `amber_gold`
- **Brand & Active Emissives**: `blaze_orange`, `orange_glow`, `crt_screen`, `crt_orange`, `crt_error`, `emerald_ok`, `crimson_alert`

## 2. High-Density Composable 3D Prop Prefabs (`VoxelProps.tsx`)
**Mandatory 5× Richness Rule**: Every 3D voxel room MUST combine full-bleed architecture (`<InfiniteVoxelFloor>` + wide walls/pillars) with **at least 4–6 rich environmental prop & atmosphere elements** so rooms look handcrafted and alive:
- `<VoxelBookshelf position={[x, y, z]} rotationY? scale? />` — packed multi-color studio shelves + top decor
- `<VoxelPlant position={[x, y, z]} scale? />` — terracotta pot + gently swaying layered pixel foliage
- `<VoxelHangingLamp position={[x, y, z]} cordHeight? lightIntensity? showBeam? />` — pendant brass lamp + warm local light + soft volumetric cone
- `<VoxelWorkstation position={[x, y, z]} status?: 'ok' | 'busy' | 'error' />` — oak desk, dual pixel monitors, keyboard, mug, papers, status beacon
- `<VoxelServerRack position={[x, y, z]} status?: 'ok' | 'warn' | 'error' />` — server tower with blinking LEDs & orange trim
- `<VoxelCrateStack position={[x, y, z]} accent? />` — stacked wooden/orange/paper cargo boxes
- `<VoxelWallFrame position={[x, y, z]} width? height? mat? />` — brass-framed chalkboard/art wall panels breaking up empty walls
- `<VoxelGodRay position={[x, y, z]} rotationZ? width? height? color? />` — angled volumetric sunlit Tyndall shaft
- `<VoxelFloatingParticles count? bounds? center? color? />` — drifting 3D pixel dust motes / Blaze Orange sparks

## 3. True Cinema 3D Camera Macros (`voxelCameraMacros.ts`)
**NEVER pan horizontally left-to-right across booths like a flat rail slideshow!** Compose bold curved 3D flight with `chainCameraMoves(...)`:
```tsx
const CAM_KEYS = chainCameraMoves(
  camHeroPush({
    startFrame: 0, endFrame: 65,
    target: [0, 2.5, -2], angleDeg: -24,
    startDist: 14, endDist: 8.5, startHeight: 3.4, endHeight: 3.0,
  }),
  camOrbitArc({
    startFrame: 65, endFrame: 155,
    center: [0, 2.4, -2], radius: 8.5, endRadius: 11.2,
    startHeight: 3.0, endHeight: 6.2,
    startAngleDeg: -24, endAngleDeg: 34, steps: 7,
  }),
  camWhipSwipe({
    startFrame: 155, durationFrames: 12,
    fromPos: [6.2, 6.2, 7.3], fromLookAt: [0, 2.4, -2],
    toPos: [-4.5, 4.2, 9.5], toLookAt: [-5.5, 2.2, -4.0],
  }),
  camCraneReveal({
    startFrame: 167, endFrame: 240,
    fromPos: [-4.5, 4.2, 9.5], fromLookAt: [-5.5, 2.2, -4.0],
    toPos: [0, 11.5, 19.5], toLookAt: [0, 3.2, -4.0], ease: 'expoOut',
  })
);
```
- `camOrbitArc` samples true circular 3D points so the camera sweeps smoothly along a real curve; `camWhipSwipe` automatically triggers `<VoxelStage>` velocity-coupled directional blur!

## 4. 5 Multi-Light Cinema Presets (`VoxelStage.tsx`)
All presets include soft 3-point key/rim lighting PLUS a rear bounce fill light so dark industrial rooms never crush into dead black wall voids:
- `'warm_atelier'` — sunlit editorial studio/workshop
- `'command_split'` — warm mezzanine × cool industrial slate bay
- `'indigo_arena'` — dramatic nocturnal stage with Blaze Orange rim
- `'golden_sunset_rooftop'` — warm amber twilight rooftop/command deck
- `'blueprint_lab'` — crisp architectural navy tech lab with bright drafting spots

## 5. Multi-Pose Grounded HD-2D Actors (`PixelActor3D.tsx`) & 3D Voxel Typography (`VoxelText3D.tsx`)
**Preload Contract**: Preload EVERY sprite path used in `src` or `poses[]` outside `<ThreeCanvas>` in `MainFilm.tsx` via `useVoxelSprites(VOXEL_SPRITES)`!
```tsx
<PixelActor3D
  position={[-4.2, 0, 2.2]}
  height={2.8}
  poses={[
    { startFrame: 0, src: 'assets/px_bot_calm.png', anim: 'idle', tag: '就绪' },
    { startFrame: 78, src: 'assets/px_bot_panic.png', anim: 'panic', tag: '过载!', tagBorder: '#E11D48' },
    { startFrame: 165, src: 'assets/px_bot_ready.png', anim: 'cheer', tag: '搞定 ✓', tagBorder: '#22C55E' },
  ]}
/>
```
- Always retract outgoing `<VoxelText3D>` using `exitStartFrame` (and unmount cleanly) before introducing a second `<VoxelText3D>` in the same sightline!
