/**
 * procedural-orange-cinema-v3 — Cinema World & HD-2D Voxel Primitives
 *
 * Pure deterministic, zero-Three.js cinema camera and tactile motion-craft library:
 *   1. applyTabletopCamera & applyStationOpticalDOF — Single continuous physical tabletop
 *      with real 50mm f/1.4 shallow-DOF distance blur on neighboring stations
 *   2. updatePaperTearWipe — Zero-seam jagged diagonal physical paper-tear world switch
 *   3. createIsoVoxelCubeSVG & sampleConveyorPath — Isometric 3D shaded voxel cubes + stepped conveyor
 *   4. attachMarkerToPath — Tip-tracked physical marker/pen prop with dynamic stroke tilt
 *   5. updateSplitFlapTile — Real 3D hinged mechanical split-flap counter
 *   6. createBokehOrbs & updateBokehOrbs — Floating darkroom optical bokeh atmosphere
 *   7. compute3DCardFlipTransform — 180-deg Y-axis hard-card flip with safe zoom dip
 *   8. computeCameraShake — Damped physical micro-impact shockwave on stamps & slashes
 *
 * 100% deterministic pure-time evaluation (zero CSS transitions or wall-clock timers).
 */

import { SPEED_GRAPHS, clamp, clamp01, lerp } from './camera25d.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Normalized clamped window progress in [0, 1]. */
export function prog(t, t0, t1) {
  return clamp01((t - t0) / Math.max(1e-5, t1 - t0));
}

/** Damped micro-impact camera recoil summed across impact timestamps. */
export function computeCameraShake(t, hitTimes = [], opts = {}) {
  const duration = opts.duration ?? 0.26;
  const ampPx = opts.amplitude ?? 8.5;
  const decay = opts.decay ?? 16.0;
  let x = 0;
  let y = 0;
  for (let i = 0; i < hitTimes.length; i++) {
    const dt = t - hitTimes[i];
    if (dt > 0 && dt < duration) {
      const a = Math.exp(-dt * decay) * ampPx;
      x += a * Math.sin(dt * 94);
      y += a * Math.cos(dt * 82);
    }
  }
  return { x, y };
}

/**
 * Apply virtual cinema camera state `{ x, y, zoom, pitch, yaw, roll }` onto a continuous
 * world-space container (e.g. 7200x4400 warm sunlit drafting tabletop).
 */
export function buildTabletopCameraTransform(cam, opts = {}) {
  const cx = opts.viewportCenterX ?? 960;
  const cy = opts.viewportCenterY ?? 540;
  const sx = opts.shakeX ?? 0;
  const sy = opts.shakeY ?? 0;
  return (
    `translate3d(${(cx + sx).toFixed(2)}px, ${(cy + sy).toFixed(2)}px, 0) ` +
    `rotateX(${(cam.pitch ?? 0).toFixed(3)}deg) ` +
    `rotateY(${(cam.yaw ?? 0).toFixed(3)}deg) ` +
    `rotateZ(${(cam.roll ?? 0).toFixed(3)}deg) ` +
    `scale(${Math.max(0.05, cam.zoom ?? 1).toFixed(4)}) ` +
    `translate3d(${(-(cam.x ?? 0)).toFixed(2)}px, ${(-(cam.y ?? 0)).toFixed(2)}px, 0)`
  );
}

/**
 * Apply genuine 50mm f/1.4 shallow-DOF optical distance blur to tabletop stations so
 * previous/neighboring stations naturally fall into creamy bokeh blur as the camera tracks away.
 * Each item: `{ el, x, y, deadZone?: number }`.
 */
export function applyStationOpticalDOF(stations, cam, opts = {}) {
  const blurGain = opts.blurGain ?? 0.0135;
  const maxBlurPx = opts.maxBlurPx ?? 10.5;
  for (let i = 0; i < stations.length; i++) {
    const st = stations[i];
    if (!st.el) continue;
    const dist = Math.hypot(st.x - cam.x, st.y - cam.y);
    const dead = st.deadZone ?? 350;
    const blurPx = dist <= dead ? 0 : clamp((dist - dead) * blurGain * (cam.zoom ?? 1), 0, maxBlurPx);
    st.el.style.filter = blurPx > 0.25 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
  }
}

/**
 * Physical diagonal Paper-Tear Wipe with ZERO phantom seam before tear begins.
 * Expects `{ tearTop, tearBot, tearLipSvg?, tearLipTop?, tearLipBot? }`.
 * Returns velocity boost for 180-deg shutter motion blur.
 */
export function updatePaperTearWipe(els, u, opts = {}) {
  const t = clamp01(u);
  const { tearTop, tearBot, tearLipSvg, tearLipTop, tearLipBot } = els;
  if (!tearTop || !tearBot) return 0;

  if (t <= 0.001) {
    tearTop.style.clipPath = 'none';
    tearTop.style.filter = 'none';
    tearTop.style.transform = 'none';
    tearBot.style.display = 'none';
    tearBot.style.transform = 'none';
    if (tearLipSvg) tearLipSvg.style.opacity = '0';
    return 0;
  }

  const e = SPEED_GRAPHS.slow_fast_slow(t);
  tearTop.style.clipPath = '';
  tearTop.style.filter = '';
  tearBot.style.display = 'block';

  const dx = e * (opts.spreadX ?? 1380);
  const dy = e * (opts.spreadY ?? 820);
  const rotTop = -e * (opts.rotTopDeg ?? 8.5);
  const rotBot = e * (opts.rotBotDeg ?? 7.5);
  const pivotX = opts.pivotX ?? 960;
  const pivotY = opts.pivotY ?? 540;

  tearTop.style.transform = `translate3d(${(-dx * 0.55).toFixed(2)}px, ${(-dy).toFixed(2)}px, 0) rotate(${rotTop.toFixed(2)}deg)`;
  tearBot.style.transform = `translate3d(${(dx * 0.55).toFixed(2)}px, ${(dy).toFixed(2)}px, 0) rotate(${rotBot.toFixed(2)}deg)`;

  if (tearLipSvg) {
    const fadeOut = 1 - clamp01((t - 0.72) / 0.28);
    tearLipSvg.style.opacity = clamp01(t * 6.0 * fadeOut).toFixed(3);
    if (tearLipTop) {
      tearLipTop.setAttribute('transform', `translate(${(-dx * 0.55).toFixed(1)}, ${(-dy).toFixed(1)}) rotate(${rotTop.toFixed(2)} ${pivotX} ${pivotY})`);
    }
    if (tearLipBot) {
      tearLipBot.setAttribute('transform', `translate(${(dx * 0.55).toFixed(1)}, ${(dy).toFixed(1)}) rotate(${rotBot.toFixed(2)} ${pivotX} ${pivotY})`);
    }
  }
  return Math.sin(Math.PI * t) * 2800;
}

/**
 * Create a crisp MagicaVoxel-style 3-face shaded 3D isometric voxel cube `<g>` with grounded shadow.
 */
export function createIsoVoxelCubeSVG(size = 18, palette = {}) {
  const g = document.createElementNS(SVG_NS, 'g');
  const w = size;
  const h = size * 0.56;
  const d = size * 0.88;
  const topCol = palette.top ?? '#FF834A';
  const leftCol = palette.left ?? '#F25114';
  const rightCol = palette.right ?? '#B83307';
  const strokeCol = palette.stroke ?? '#191A1E';

  const sh = document.createElementNS(SVG_NS, 'ellipse');
  sh.setAttribute('cx', '0');
  sh.setAttribute('cy', String(d + 4));
  sh.setAttribute('rx', String(w * 0.95));
  sh.setAttribute('ry', String(h * 0.65));
  sh.setAttribute('fill', 'rgba(20,16,12,0.30)');
  g.appendChild(sh);

  const mkPoly = (pts, fill) => {
    const p = document.createElementNS(SVG_NS, 'polygon');
    p.setAttribute('points', pts);
    p.setAttribute('fill', fill);
    p.setAttribute('stroke', strokeCol);
    p.setAttribute('stroke-width', '2');
    p.setAttribute('stroke-linejoin', 'round');
    return p;
  };
  g.appendChild(mkPoly(`${-w},0 0,${h} 0,${h + d} ${-w},${d}`, leftCol));
  g.appendChild(mkPoly(`${w},0 0,${h} 0,${h + d} ${w},${d}`, rightCol));
  g.appendChild(mkPoly(`0,${-h} ${w},0 0,${h} ${-w},0`, topCol));
  return g;
}

/**
 * Sample a piecewise-linear conveyor belt path `[{x,y}, ...]` at `u ∈ [0, 1]` with optional
 * miniature step-hop bounce along sloped segments.
 */
export function sampleConveyorPath(points, u, opts = {}) {
  if (!points || points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1) return { x: points[0].x, y: points[0].y };
  const segLens = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const l = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
    segLens.push(l);
    total += l;
  }
  const target = clamp01(u) * Math.max(1e-5, total);
  let acc = 0;
  for (let i = 0; i < segLens.length; i++) {
    if (acc + segLens[i] >= target || i === segLens.length - 1) {
      const k = segLens[i] > 1e-5 ? clamp01((target - acc) / segLens[i]) : 0;
      const p0 = points[i];
      const p1 = points[i + 1];
      const isSloped = Math.abs(p1.y - p0.y) > Math.abs(p1.x - p0.x) * 0.45;
      const hop = isSloped ? Math.abs(Math.sin(k * Math.PI * (opts.steps ?? 10))) * (opts.hopPx ?? 5.5) : 0;
      return { x: lerp(p0.x, p1.x, k), y: lerp(p0.y, p1.y, k) - hop };
    }
    acc += segLens[i];
  }
  const last = points[points.length - 1];
  return { x: last.x, y: last.y };
}

/**
 * Position a physical marker/pen SVG prop (`transform-origin: 0% 50%`, nib at local `(0, tipY)`)
 * directly on the live drawn tip of an SVG path with natural dynamic hand tilt.
 */
export function attachMarkerToPath(penEl, svgPath, offsetX, offsetY, u, alpha = 1, opts = {}) {
  if (!penEl || alpha <= 0.005 || !svgPath || typeof svgPath.getTotalLength !== 'function') {
    if (penEl) penEl.style.opacity = '0';
    return;
  }
  const len = svgPath.getTotalLength();
  const cu = clamp01(u);
  const pt = svgPath.getPointAtLength(cu * len);
  const ptA = svgPath.getPointAtLength(clamp01(cu + 0.02) * len);
  const baseTilt = opts.baseTiltDeg ?? -34;
  const dyn = Math.atan2(ptA.y - pt.y, ptA.x - pt.x) * (180 / Math.PI) * 0.08;
  const tiltDeg = baseTilt + clamp(dyn, -10, 10);
  const tipHalfH = opts.tipHalfH ?? 27;
  penEl.style.opacity = clamp01(alpha).toFixed(3);
  penEl.style.transform = `translate3d(${(offsetX + pt.x).toFixed(2)}px, ${(offsetY + pt.y - tipHalfH).toFixed(2)}px, 0) rotate(${tiltDeg.toFixed(2)}deg)`;
}

/**
 * Drive a real 3D hinged mechanical split-flap tile across a sequence of display strings/numbers.
 * Expects `{ topTxt, botTxt, leafEl, leafTxt }`.
 */
export function updateSplitFlapTile(els, sequence, u) {
  if (!els || !sequence || sequence.length === 0) return;
  const maxStep = sequence.length - 1;
  const f = clamp01(u) * maxStep;
  const idx = Math.min(maxStep, Math.floor(f));
  const frac = idx >= maxStep ? 0 : (f - idx);
  const curr = String(sequence[idx]);
  const next = String(sequence[Math.min(maxStep, idx + 1)]);

  els.topTxt.textContent = frac > 0.02 ? next : curr;
  els.botTxt.textContent = frac > 0.52 ? next : curr;
  if (frac > 0.01 && frac < 0.5) {
    els.leafEl.style.opacity = '1';
    els.leafTxt.textContent = curr;
    els.leafEl.style.transform = `rotateX(${(-frac * 180).toFixed(2)}deg)`;
    els.leafEl.style.filter = `brightness(${(1 - frac * 0.45).toFixed(3)})`;
  } else {
    els.leafEl.style.opacity = '0';
  }
}

/** Create drifting optical bokeh orbs inside a darkroom container. */
export function createBokehOrbs(container, specs = null) {
  const list = specs ?? [
    { x: 140, y: 180, r: 90, col: 'rgba(242,81,20,0.16)', sp: 22 },
    { x: 420, y: 720, r: 130, col: 'rgba(255,236,220,0.06)', sp: 16 },
    { x: 780, y: 240, r: 64, col: 'rgba(242,81,20,0.20)', sp: 28 },
    { x: 1120, y: 160, r: 140, col: 'rgba(242,81,20,0.10)', sp: 14 },
    { x: 1490, y: 310, r: 82, col: 'rgba(255,240,226,0.08)', sp: 25 },
    { x: 1740, y: 690, r: 120, col: 'rgba(242,81,20,0.14)', sp: 18 },
    { x: 290, y: 460, r: 52, col: 'rgba(255,255,255,0.07)', sp: 32 },
    { x: 1610, y: 120, r: 68, col: 'rgba(242,81,20,0.18)', sp: 24 },
  ];
  return list.map((b) => {
    const d = document.createElement('div');
    d.style.position = 'absolute';
    d.style.borderRadius = '50%';
    d.style.pointerEvents = 'none';
    d.style.left = `${b.x - b.r}px`;
    d.style.top = `${b.y - b.r}px`;
    d.style.width = `${b.r * 2}px`;
    d.style.height = `${b.r * 2}px`;
    d.style.background = `radial-gradient(circle, ${b.col} 0%, rgba(0,0,0,0) 70%)`;
    d.style.filter = 'blur(8px)';
    container.appendChild(d);
    return { el: d, spec: b };
  });
}

export function updateBokehOrbs(orbs, elapsedS) {
  for (let i = 0; i < orbs.length; i++) {
    const { el, spec } = orbs[i];
    const bx = Math.sin(elapsedS * 0.7 + i) * 18;
    const by = -((elapsedS * spec.sp) % 140);
    el.style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 0)`;
  }
}

/**
 * Evaluate a 180-deg 3D Y-axis hard-card flip with mid-spin zoom dip so card corners stay inside frame.
 */
export function compute3DCardFlip(flipU, opts = {}) {
  const u = clamp01(flipU);
  const e = SPEED_GRAPHS.slow_fast_slow(u);
  const dip = Math.sin(Math.PI * e) * (opts.midZoomDip ?? 0.22);
  return {
    rotateY: e * 180,
    rotateX: lerp(opts.fromPitch ?? 2, opts.toPitch ?? 11, e),
    scale: lerp(opts.fromScale ?? 1.44, opts.toScale ?? 1.72, e) * (1 - dip),
    tx: lerp(opts.fromX ?? 0, opts.toX ?? 48, e),
    ty: lerp(opts.fromY ?? 0, opts.toY ?? 148, e),
    velocityBoost: u > 0.04 && u < 0.96 ? Math.sin(Math.PI * u) * 2900 : 0,
  };
}
