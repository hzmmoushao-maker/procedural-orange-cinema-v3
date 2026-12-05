# 02 — Full-Bleed 3D Voxel World Engine (`src/voxel-kit/`) & 2D-Over-3D Staging

Build authentic, edge-to-edge 3D pixel/voxel worlds in `@remotion/three` — never flat 2D "cutaway Lego diorama" JPEGs!

## Architecture Components

### 1. Procedural 16×16 Pixel-Art Materials (`voxelTextures.ts`)
All 22 materials use deterministic 16×16 `CanvasTexture` bitmaps with `THREE.NearestFilter` + `SRGBColorSpace` for crisp tactile pixel detail (never smooth untextured plastic primitives):
- **Warm Studio / Wood / Architecture**: `oak_plank`, `oak_dark`, `cream_tile`, `warm_wall`, `brass_trim`, `window_sun`, `chalkboard`, `paper_stack`
- **Dark Industrial / Tech**: `slate_tile`, `slate_dark`, `steel_panel`, `conveyor`, `indigo_check`, `glass_teal`
- **Brand & Interactive Emissives**: `blaze_orange`, `orange_glow`, `amber_gold`, `crt_screen`, `crt_orange`, `crt_error`, `emerald_ok`, `crimson_alert`

### 2. Full-Bleed World Construction (`VoxelGrid.tsx`)
- Always ground every 3D world with `<InfiniteVoxelFloor y={-0.5} size={120} matId="..." />` so floors NEVER end inside the viewport.
- Extend walls, runways, railings, and backdrops well past `x ∈ [-32, 32]` so high crane-up reveals remain 100% edge-to-edge.
- Use `VoxelBuilder` (`add`, `box`, `slab`, `floor`) inside `useMemo`, then pass `b.list` to `<VoxelGrid voxels={...} />` (automatically batched into one `InstancedMesh` draw call per material with `0.992` micro-bevel gap and real shadows).

### 3. Real 3D Sculpted Voxel Typography (`VoxelText3D.tsx`)
```tsx
<VoxelText3D
  text="核心架构"
  position={[0, 9.3, -9.6]}
  voxelSize={0.122}
  depth={2.8}
  frontColor="#FFF8EE"
  sideColor="#F25114"
  popStartFrame={6}
  exitStartFrame={108} // Always retract outgoing 3D title before spawning a new title in the same zone!
/>
```
- Supports any Chinese or Latin text via synchronous Canvas glyph rasterization using `DingTalkJinBuTi` (after `useCinemaFonts()` resolves).
- Always set `exitStartFrame` (or unmount cleanly) before introducing a second `<VoxelText3D>` in overlapping sightlines, and verify zero edge-cropping in stills.

### 4. Grounded HD-2D Pixel Actors (`PixelActor3D.tsx`)
**CRITICAL PRELOAD CONTRACT**:
Always declare every sprite path in `MainFilm.tsx` and call `useVoxelSprites(VOXEL_SPRITES)` **OUTSIDE `<ThreeCanvas>`**:
```tsx
const VOXEL_SPRITES = ['assets/px_hero_calm.png', 'assets/px_intern_bot.png'];
const spritesReady = useVoxelSprites(VOXEL_SPRITES);
if (!fontsReady || !spritesReady) return <AbsoluteFill />;
```
Then place actors anywhere on 3D voxel floors/balconies:
```tsx
<PixelActor3D
  src="assets/px_intern_bot.png"
  position={[x, 0, z]}
  height={2.75}
  anim="idle" | "hop" | "sprint" | "panic"
  tag="写代码 ✓"
  tagBorder="#22C55E"
  tagVisibleFrom={110}
/>
```
- Uses unlit `meshBasicMaterial` + `NearestFilter` + `alphaTest={0.25}` + grounded contact shadow disc so pixel colors stay crisp and vibrant even in shadowed rooms.
- Verify sprite sightlines in stills: never hide characters behind tall desks/monitors or overlapping 3D voxel titles.

### 5. Continuous 3D Camera & 2D-Over-3D Foreground Acting (`VoxelStage.tsx`)
- Lighting presets: `'warm_atelier'` (sunlit office/studio), `'command_split'` (warm mezzanine × dark slate lower bay), `'indigo_arena'` (deep nocturnal spotlight stage).
- Drive continuous 3D camera motion via `keyframes: VoxelCameraKeyframe[]` (`pos`, `lookAt`, `fov`, `ease`) — combine low-angle push-ins, smooth orbit arcs, high crane-up reveals (`expoOut`), and fast lateral tracking sweeps (`aeWhip` with automatic directional blur).
- Use the `overlay2D` prop on `<VoxelStage>` to layer 2D illustrated character drama (`pose_*.png` reacting/pointing in foreground depth) right in front of the live 3D voxel world.
