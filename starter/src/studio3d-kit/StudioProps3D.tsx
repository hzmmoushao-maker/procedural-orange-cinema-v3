import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { aeInterp, aeSpring, smoothNoise1D } from '../ae-kit/aeCurves';
import { getBevelBoxGeometry, getPebbleGeometry } from './studioGeometry';
import { getStudioMaterial, StudioMaterialId } from './studioMaterials';
import { useStudio3DClock } from './StudioStage3D';

/**
 * Seamless Architectural Micro-Grain Floor (ZERO Minecraft checkerboard/plank stripes!)
 */
export const StudioFloor: React.FC<{
  variant?: 'daylight' | 'darkroom' | 'navy';
  y?: number;
  size?: number;
}> = ({ variant = 'daylight', y = 0, size = 180 }) => {
  const matId: StudioMaterialId =
    variant === 'daylight' ? 'limestone_floor' : variant === 'navy' ? 'navy_floor' : 'obsidian_floor';
  const mat = useMemo(() => getStudioMaterial(matId), [matId]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow material={mat}>
      <planeGeometry args={[size, size]} />
    </mesh>
  );
};

/**
 * Quiet Museum Cyclorama Back Wall with Subtle Hairline Vertical Shadow Reveals & Low Plinth Bench
 * Preserves 85%+ serene negative space so foreground typography & hero objects dominate effortlessly.
 */
export const GalleryCycloramaWall: React.FC<{
  z?: number;
  theme?: 'daylight' | 'darkroom';
  showBench?: boolean;
}> = ({ z = -9.8, theme = 'daylight', showBench = true }) => {
  const isLight = theme === 'daylight';
  const wallMat = useMemo(() => getStudioMaterial(isLight ? 'plaster_light' : 'obsidian_matte'), [isLight]);
  const revealMat = useMemo(() => getStudioMaterial(isLight ? 'warm_concrete' : 'graphite_matte'), [isLight]);
  const benchMat = useMemo(() => getStudioMaterial(isLight ? 'travertine' : 'graphite_matte'), [isLight]);

  return (
    <group>
      <mesh position={[0, 7.5, z]} receiveShadow material={wallMat}>
        <boxGeometry args={[68, 17, 0.8]} />
      </mesh>
      {[-9.6, -3.2, 3.2, 9.6].map((rx) => (
        <mesh key={rx} position={[rx, 7.5, z + 0.44]} material={revealMat}>
          <boxGeometry args={[0.05, 16, 0.06]} />
        </mesh>
      ))}
      {showBench && (
        <mesh position={[0, 0.28, z + 1.0]} receiveShadow castShadow material={benchMat}>
          <boxGeometry args={[34, 0.56, 1.2]} />
        </mesh>
      )}
    </group>
  );
};

/**
 * Silent Distant Architectural Columns (gives monumental gallery depth without stealing attention!)
 */
export const MonolithColumns: React.FC<{
  xs?: number[];
  z?: number;
  height?: number;
  width?: number;
  matId?: StudioMaterialId;
}> = ({ xs = [-11.5, -7.8, 7.8, 11.5], z = -13.5, height = 18, width = 1.1, matId = 'obsidian_matte' }) => {
  const mat = useMemo(() => getStudioMaterial(matId), [matId]);
  return (
    <group>
      {xs.map((cx) => (
        <mesh key={cx} position={[cx, height * 0.5 - 0.2, z]} receiveShadow material={mat}>
          <boxGeometry args={[width, height, width]} />
        </mesh>
      ))}
    </group>
  );
};

export interface BevelMonolithProps {
  position: [number, number, number];
  size?: [number, number, number];
  bevel?: number;
  material?: StudioMaterialId;
  /** Strictly ONE focal element per shot should set accent="inlaid_strip" or "top_filament" */
  accent?: 'none' | 'inlaid_strip' | 'top_filament';
  showBaseShoe?: boolean;
  popStartFrame?: number;
  scaleY?: number;
  rotation?: [number, number, number];
}

/**
 * Chamfered Architectural Monolith / Stele with crisp specular bevels & optional single Blaze Orange strip
 */
export const BevelMonolith: React.FC<BevelMonolithProps> = ({
  position,
  size = [1.28, 3.2, 1.28],
  bevel = 0.055,
  material = 'travertine',
  accent = 'none',
  showBaseShoe = true,
  popStartFrame,
  scaleY = 1,
  rotation = [0, 0, 0],
}) => {
  const { frame, fps } = useStudio3DClock();
  const [w, h, d] = size;
  const bodyGeo = useMemo(() => getBevelBoxGeometry(w, h, d, bevel), [w, h, d, bevel]);
  const shoeGeo = useMemo(() => getBevelBoxGeometry(w + 0.24, 0.14, d + 0.24, 0.025), [w, d]);
  const bodyMat = useMemo(() => getStudioMaterial(material), [material]);
  const shoeMat = useMemo(() => getStudioMaterial('warm_concrete'), []);
  const accentMat = useMemo(() => getStudioMaterial('blaze_emissive'), []);
  const capMat = useMemo(() => getStudioMaterial(accent !== 'none' ? 'blaze_orange' : 'graphite_matte'), [accent]);

  const pop = popStartFrame !== undefined ? aeSpring(frame, fps, popStartFrame, 'classic') : 1;
  if (popStartFrame !== undefined && frame < popStartFrame) return null;
  const sy = Math.max(0.001, pop * scaleY);

  return (
    <group position={position} rotation={rotation} scale={[1, sy, 1]}>
      {showBaseShoe && (
        <mesh geometry={shoeGeo} position={[0, 0.07, 0]} castShadow receiveShadow material={shoeMat} />
      )}
      <mesh
        geometry={bodyGeo}
        position={[0, h * 0.5 + (showBaseShoe ? 0.12 : 0), 0]}
        castShadow
        receiveShadow
        material={bodyMat}
      />
      {accent === 'inlaid_strip' && (
        <mesh position={[0, h * 0.5 + (showBaseShoe ? 0.12 : 0), d * 0.5 + 0.015]} material={accentMat}>
          <boxGeometry args={[Math.max(0.08, w * 0.09), h * 0.86, 0.03]} />
        </mesh>
      )}
      {accent === 'top_filament' && (
        <mesh position={[0, h + (showBaseShoe ? 0.14 : 0.02), 0]} material={accentMat}>
          <boxGeometry args={[w * 0.96, 0.06, d * 0.96]} />
        </mesh>
      )}
      {accent !== 'top_filament' && (
        <mesh position={[0, h + (showBaseShoe ? 0.14 : 0.02), 0]} castShadow material={capMat}>
          <boxGeometry args={[w * 0.95, 0.05, d * 0.95]} />
        </mesh>
      )}
    </group>
  );
};

/**
 * Flush Recessed Blaze Orange Optical Floor Light Channel
 */
export const OpticalGrooveLine: React.FC<{
  position?: [number, number, number];
  length?: number;
  width?: number;
  rotationY?: number;
}> = ({ position = [0, 0.02, -5.5], length = 34, width = 0.14, rotationY = 0 }) => {
  const mat = useMemo(() => getStudioMaterial('blaze_emissive'), []);
  return (
    <mesh position={position} rotation={[0, rotationY, 0]} material={mat}>
      <boxGeometry args={[width, 0.04, length]} />
    </mesh>
  );
};

interface PebbleItem {
  tx: number;
  tz: number;
  delay: number;
  startY: number;
  rx: number;
  ry: number;
  rz: number;
  rotY: number;
  color: THREE.Color;
}

/**
 * Smooth Matte Ceramic Architectural Pebbles (90% neutral limestone/ash/charcoal + ~10% Blaze Orange)
 * Replaces loud blocky Minecraft scattered cubes with tactile gallery sculpture.
 */
export const CeramicPebbles: React.FC<{
  startFrame: number;
  count?: number;
  spreadX?: number;
  spreadZ?: number;
  centerZ?: number;
}> = ({ startFrame, count = 72, spreadX = 9.5, spreadZ = 7.0, centerZ = -1.8 }) => {
  const { frame } = useStudio3DClock();
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => getPebbleGeometry(), []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.52, metalness: 0.06 }), []);

  const items = useMemo<PebbleItem[]>(() => {
    const palette = ['#DDD6C9', '#C8C0B2', '#9F978B', '#3E3C39', '#252422', '#DDD6C9', '#C8C0B2', '#F25114'];
    return Array.from({ length: count }, (_, i) => ({
      tx: smoothNoise1D(i * 1.71, 6) * spreadX,
      tz: centerZ + smoothNoise1D(i * 2.39, 14) * spreadZ,
      delay: Math.abs(smoothNoise1D(i * 3.11, 22)) * 26,
      startY: 9.0 + (i % 6) * 1.25,
      rx: 0.28 + (i % 3) * 0.07,
      ry: 0.19 + (i % 3) * 0.04,
      rz: 0.25 + (i % 4) * 0.06,
      rotY: i * 0.9,
      color: new THREE.Color(palette[i % palette.length]),
    }));
  }, [count, spreadX, spreadZ, centerZ]);

  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < items.length; i++) {
      const b = items[i];
      const dt = frame - (startFrame + b.delay);
      if (dt < 0) {
        dummy.position.set(b.tx, -50, b.tz);
        dummy.scale.set(0.001, 0.001, 0.001);
      } else {
        const t = dt / 18;
        let y = b.startY - 10.2 * t * t;
        const floorY = b.ry;
        if (y <= floorY) {
          const hitT = Math.sqrt(Math.max(0.01, (b.startY - floorY) / 10.2));
          const bt = Math.max(0, t - hitT);
          const bounce = Math.abs(Math.sin(bt * 6.8)) * Math.exp(-bt * 2.9) * 1.35;
          y = floorY + bounce;
        }
        dummy.position.set(b.tx, y, b.tz);
        dummy.rotation.set(y > floorY + 0.05 ? dt * 0.08 : 0, b.rotY, y > floorY + 0.05 ? dt * 0.05 : 0);
        dummy.scale.set(b.rx, b.ry, b.rz);
      }
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      m.setColorAt(i, b.color);
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [frame, startFrame, items]);

  if (frame < startFrame - 2) return null;
  return <instancedMesh ref={ref} args={[geo, mat, items.length]} castShadow receiveShadow frustumCulled={false} />;
};

interface GlyphCell {
  x: number;
  y: number;
  colNorm: number;
}
const sculptedRasterCache = new Map<string, GlyphCell[]>();

const rasterizeFineGlyphs = (text: string, fontSizePx: number): GlyphCell[] => {
  const key = `${text}__${fontSizePx}`;
  const hit = sculptedRasterCache.get(key);
  if (hit) return hit;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const fontSpec = `800 ${fontSizePx}px "DingTalkJinBuTi", "PingFang SC", sans-serif`;
  ctx.font = fontSpec;
  const w = Math.max(16, Math.ceil(ctx.measureText(text).width) + 8);
  const h = Math.ceil(fontSizePx * 1.28);
  canvas.width = w;
  canvas.height = h;
  ctx.clearRect(0, 0, w, h);
  ctx.font = fontSpec;
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillText(text, w / 2, h / 2 + 1);

  const img = ctx.getImageData(0, 0, w, h).data;
  const cells: GlyphCell[] = [];
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      if (img[(py * w + px) * 4 + 3] > 118) {
        cells.push({ x: px - w / 2, y: h / 2 - py, colNorm: px / w });
      }
    }
  }
  sculptedRasterCache.set(key, cells);
  return cells;
};

const fineCubeGeo = new THREE.BoxGeometry(0.98, 0.98, 1.0);

/**
 * Laser-Cut Fine Architectural 3D Typography (high-res 32px grid, sleek 1.2x depth, zero chunky Lego look!)
 */
export const SculptedText3D: React.FC<{
  text: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  cellSize?: number;
  depth?: number;
  frontColor?: string;
  sideColor?: string;
  popStartFrame?: number;
  exitStartFrame?: number;
  fontSizePx?: number;
}> = ({
  text,
  position,
  rotation = [0, 0, 0],
  cellSize = 0.054,
  depth = 1.2,
  frontColor = '#22211E',
  sideColor = '#A59E92',
  popStartFrame = 0,
  exitStartFrame,
  fontSizePx = 32,
}) => {
  const { frame, fps } = useStudio3DClock();
  const fRef = useRef<THREE.InstancedMesh>(null);
  const bRef = useRef<THREE.InstancedMesh>(null);

  const cells = useMemo(() => rasterizeFineGlyphs(text, fontSizePx), [text, fontSizePx]);
  const fMat = useMemo(() => new THREE.MeshStandardMaterial({ color: frontColor, roughness: 0.42, metalness: 0.14 }), [frontColor]);
  const bMat = useMemo(() => new THREE.MeshStandardMaterial({ color: sideColor, roughness: 0.56, metalness: 0.18 }), [sideColor]);

  useLayoutEffect(() => {
    const fm = fRef.current;
    const bm = bRef.current;
    if (!fm || !bm) return;
    const dummy = new THREE.Object3D();

    for (let i = 0; i < cells.length; i++) {
      const c = cells[i];
      const delay = c.colNorm * 7;
      const enterP = aeSpring(frame, fps, popStartFrame + delay, 'classic');
      const exitP =
        exitStartFrame !== undefined ? aeSpring(frame, fps, exitStartFrame + delay * 0.5, 'snappy') : 0;
      const p = Math.max(0, enterP * (1 - exitP));
      const s = Math.max(0.0001, p);
      const liftY = (1 - enterP) * -0.9 + exitP * 1.4;

      dummy.position.set(c.x * cellSize, c.y * cellSize + liftY, depth * 0.5 * cellSize);
      dummy.scale.set(cellSize * s, cellSize * s, cellSize * 0.5 * s);
      dummy.updateMatrix();
      fm.setMatrixAt(i, dummy.matrix);

      dummy.position.set(c.x * cellSize, c.y * cellSize + liftY, -0.1 * cellSize);
      dummy.scale.set(cellSize * 1.01 * s, cellSize * 1.01 * s, cellSize * depth * s);
      dummy.updateMatrix();
      bm.setMatrixAt(i, dummy.matrix);
    }
    fm.instanceMatrix.needsUpdate = true;
    bm.instanceMatrix.needsUpdate = true;
  }, [cells, frame, fps, popStartFrame, exitStartFrame, cellSize, depth]);

  if (cells.length === 0) return null;
  return (
    <group position={position} rotation={rotation}>
      <instancedMesh ref={fRef} args={[fineCubeGeo, fMat, cells.length]} castShadow frustumCulled={false} />
      <instancedMesh ref={bRef} args={[fineCubeGeo, bMat, cells.length]} castShadow frustumCulled={false} />
    </group>
  );
};

interface CantileverSlab {
  bx: number;
  by: number;
  bz: number;
  sx: number;
  sy: number;
  sz: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  rz: number;
  delay: number;
  color: THREE.Color;
}

/**
 * Brutalist / Mies-style Cantilevered Architectural Tower (Monochrome Limestone Slabs + Smoked Bronze Cores)
 * Supports clean story-by-story rise, keystone shear lean, and full gravity physics collapse!
 */
export const CantileverTower: React.FC<{
  position?: [number, number, number];
  floors?: number;
  riseStartFrame?: number;
  leanStartFrame?: number;
  collapseFrame?: number;
}> = ({
  position = [0, 0, -3.6],
  floors = 11,
  riseStartFrame = 0,
  leanStartFrame,
  collapseFrame,
}) => {
  const { frame, fps } = useStudio3DClock();
  const ref = useRef<THREE.InstancedMesh>(null);
  const slabGeo = useMemo(() => getBevelBoxGeometry(1, 1, 1, 0.04), []);
  const slabMat = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.44, metalness: 0.14 }), []);

  const slabs = useMemo<CantileverSlab[]>(() => {
    const out: CantileverSlab[] = [];
    const limestone = new THREE.Color('#DDD7CB');
    const warmConcrete = new THREE.Color('#BEB7AA');
    const darkBronze = new THREE.Color('#232833');
    const interiorSlit = new THREE.Color('#A68C6B');

    for (let s = 0; s < floors; s++) {
      const y = 2.1 + s * 0.88;
      const wSpan = s < Math.floor(floors * 0.72) ? 5.6 : 3.9;
      for (const seg of [-1, 0, 1]) {
        const segW = wSpan / 3;
        const bx = seg * segW;
        const n1 = smoothNoise1D(s * 2.7 + seg * 1.9, 5);
        const n2 = smoothNoise1D(s * 3.3 + seg * 2.1, 13);
        out.push({
          bx,
          by: y,
          bz: 0,
          sx: segW - 0.04,
          sy: 0.24,
          sz: s < Math.floor(floors * 0.72) ? 2.6 : 2.1,
          vx: seg * 1.5 + 2.4 + n1 * 1.8,
          vy: 0.7 + Math.abs(n2) * 1.2,
          vz: n2 * 1.9,
          rx: n1 * 2.8,
          rz: -1.4 - Math.abs(n2) * 2.2,
          delay: s * 1.1 + Math.abs(seg) * 0.7,
          color: s % 3 === 0 ? limestone : warmConcrete,
        });
        if (s < floors - 1) {
          out.push({
            bx: bx * 0.84,
            by: y + 0.44,
            bz: 0,
            sx: seg === 0 ? segW * 0.78 : segW * 0.52,
            sy: 0.62,
            sz: s < Math.floor(floors * 0.72) ? 2.0 : 1.6,
            vx: seg * 1.3 + 2.1 + n2 * 1.6,
            vy: 0.5 + Math.abs(n1) * 1.1,
            vz: n1 * 1.7,
            rx: n2 * 3.1,
            rz: -1.2 - Math.abs(n1) * 2.4,
            delay: s * 1.1 + 0.5,
            color: seg === 0 && s % 2 === 1 ? interiorSlit : darkBronze,
          });
        }
      }
    }
    return out;
  }, [floors]);

  const lean =
    leanStartFrame !== undefined
      ? aeInterp(frame, [leanStartFrame, leanStartFrame + 18], [0, 1.6], 'aeWhip')
      : 0;

  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < slabs.length; i++) {
      const b = slabs[i];
      if (frame < riseStartFrame) {
        dummy.position.set(0, -60, 0);
        dummy.scale.set(0.001, 0.001, 0.001);
      } else {
        const storyP = aeSpring(frame, fps, riseStartFrame + b.delay, 'classic');
        const riseY = (1 - storyP) * 3.6;
        const leanFactor = lean * (b.by * 0.095);
        const ct =
          collapseFrame !== undefined
            ? Math.max(0, (frame - (collapseFrame + b.delay * 0.65)) / 24)
            : 0;
        const cx = b.bx + leanFactor + b.vx * ct;
        const cyRaw = b.by + riseY + b.vy * ct - 14.5 * ct * ct;
        const floorY = b.sy * 0.5 + (i % 3) * 0.08;
        const cy = Math.max(floorY, cyRaw);
        const cz = b.bz + b.vz * ct;
        const landed = cyRaw <= floorY ? 0.82 : 1;

        dummy.position.set(cx, cy, cz);
        dummy.rotation.set(b.rx * ct * landed, (i % 5) * 0.08 * ct, b.rz * ct * landed - lean * 0.14);
        const sc = Math.max(0.001, storyP);
        dummy.scale.set(b.sx * sc, b.sy * sc, b.sz * sc);
      }
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      m.setColorAt(i, b.color);
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [frame, fps, slabs, riseStartFrame, lean, collapseFrame]);

  return (
    <group position={position}>
      <instancedMesh ref={ref} args={[slabGeo, slabMat, slabs.length]} castShadow receiveShadow frustumCulled={false} />
    </group>
  );
};
