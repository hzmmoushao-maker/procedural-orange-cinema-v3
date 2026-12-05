/**
 * procedural-orange-cinema-v2 — High-Craft 2D Motion Design Primitives (V2.5)
 *
 * Replaces dull flat PowerPoint cards with studio motion-design craft:
 *   1. animateBezierDataFiber        — Luminous Bezier data fibers + traveling pulse bead
 *   2. evaluateSpatialDepthBlur      — Real multi-plane Z-depth parallax & shallow optical DOF
 *   3. animateMorphRect              — Continuous shape-morphing transitions (pill -> panel -> full)
 *   4. animateKineticHighlight       — Sweeping highlighter / hand-drawn SVG loop / spring check
 *   5. evaluateSpeedBlurredCarousel  — Velocity-blurred carousel with expo long-tail coasting
 *   6. createFrostedGlassCardCSS / createHalftonePaperCSS — Studio-grade tactile 2D surfaces
 *
 * 100% deterministic (pure function of time `t` or progress `u` — zero CSS transition wall-clocks).
 */

import { SPEED_GRAPHS, evaluateSpeedGraph } from './camera25d.js';

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function clamp01(v) {
  return clamp(v, 0, 1);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * 1. Luminous SVG Cubic Bezier Data Fiber + Traveling Pulse Bead.
 *    Deterministic progress `u ∈ [0, 1]` draws the fiber with `expo_long_tail` and streams a
 *    glowing data orb along the exact SVG geometry.
 */
export function animateBezierDataFiber(svgPathEl, pulseEl, u, opts = {}) {
  if (!svgPathEl) return { point: { x: 0, y: 0 }, eased: 0 };
  const totalLen = typeof svgPathEl.getTotalLength === 'function' ? svgPathEl.getTotalLength() : 400;
  const drawE = evaluateSpeedGraph(u, opts.curve ?? 'expo_long_tail');
  svgPathEl.style.strokeDasharray = `${totalLen.toFixed(2)}`;
  svgPathEl.style.strokeDashoffset = `${(totalLen * (1 - clamp01(drawE))).toFixed(2)}`;

  const pulseU = opts.pulseProgress ?? u;
  const pE = evaluateSpeedGraph(pulseU, opts.pulseCurve ?? 'slow_fast_slow');
  let pt = { x: 0, y: 0 };
  if (typeof svgPathEl.getPointAtLength === 'function') {
    pt = svgPathEl.getPointAtLength(clamp01(pE) * totalLen);
  }
  if (pulseEl) {
    const visible = pulseU > 0.01 && pulseU < 0.99;
    pulseEl.style.opacity = visible ? '1' : '0';
    if (pulseEl.tagName?.toLowerCase() === 'circle') {
      pulseEl.setAttribute('cx', pt.x.toFixed(2));
      pulseEl.setAttribute('cy', pt.y.toFixed(2));
    } else {
      pulseEl.style.transform = `translate3d(${pt.x.toFixed(2)}px, ${pt.y.toFixed(2)}px, 0)`;
    }
  }
  return { point: pt, eased: drawE };
}

/**
 * 3. Multi-Plane Spatial Depth & Optical Focus-Rack Evaluator.
 *    Produces crisp `blur(0px)` on the focused plane and realistic shallow-DOF bokeh blur
 *    on foreground/background floating panels without wobbling the camera.
 */
export function evaluateSpatialDepthBlur(layerZ, focusZ = 0, opts = {}) {
  const depthScale = opts.depthScale ?? 260;
  const maxBlurPx = opts.maxBlurPx ?? 11.5;
  const blurGain = opts.blurGain ?? 0.022;
  const dist = Math.abs(layerZ - focusZ);
  const deadZone = opts.deadZone ?? 32;
  const blurPx = dist <= deadZone ? 0 : clamp((dist - deadZone) * blurGain, 0, maxBlurPx);
  const scale = clamp(1 + (layerZ - focusZ) / (depthScale * 4.5), 0.72, 1.38);
  const opacity = clamp(1 - Math.max(0, dist - 220) / 760, 0.22, 1.0);
  return { blurPx, scale, opacity, dist };
}

export function applySpatialDepthToLayer(el, layerZ, focusZ = 0, opts = {}) {
  if (!el) return null;
  const res = evaluateSpatialDepthBlur(layerZ, focusZ, opts);
  el.style.filter = res.blurPx > 0.12 ? `blur(${res.blurPx.toFixed(2)}px)` : 'none';
  el.style.opacity = res.opacity.toFixed(3);
  return res;
}

/**
 * 4. Seamless Shape-Morph Transition (Zero Hard Cuts: pill -> expanded card -> full-bleed frame).
 */
export function animateMorphRect(el, fromRect, toRect, u, opts = {}) {
  if (!el) return null;
  const e = evaluateSpeedGraph(u, opts.curve ?? 'long_tail_wave', opts);
  const x = lerp(fromRect.x, toRect.x, e);
  const y = lerp(fromRect.y, toRect.y, e);
  const w = Math.max(2, lerp(fromRect.w, toRect.w, e));
  const h = Math.max(2, lerp(fromRect.h, toRect.h, e));
  const r = Math.max(0, lerp(fromRect.radius ?? 16, toRect.radius ?? 16, e));
  Object.assign(el.style, {
    position: 'absolute',
    left: `${x.toFixed(2)}px`,
    top: `${y.toFixed(2)}px`,
    width: `${w.toFixed(2)}px`,
    height: `${h.toFixed(2)}px`,
    borderRadius: `${r.toFixed(2)}px`,
  });
  return { x, y, w, h, r, e };
}

/**
 * 5. Kinetic Highlighter Sweep / Hand-Drawn SVG Loop / Spring Stamp.
 */
export function animateKineticHighlight(el, u, opts = {}) {
  if (!el) return 0;
  const mode = opts.mode ?? 'sweep';
  if (mode === 'svg_stroke') {
    const len = typeof el.getTotalLength === 'function' ? el.getTotalLength() : 320;
    const e = evaluateSpeedGraph(u, opts.curve ?? 'expo_long_tail');
    el.style.strokeDasharray = `${len.toFixed(2)}`;
    el.style.strokeDashoffset = `${(len * (1 - clamp01(e))).toFixed(2)}`;
    return e;
  }
  if (mode === 'stamp_spring') {
    const e = SPEED_GRAPHS.long_tail_wave(u, { overshoot: 0.09, freq: 1.9, decay: 6.2 });
    const sc = lerp(opts.fromScale ?? 1.48, 1.0, e);
    const rot = lerp(opts.fromRot ?? -9, opts.toRot ?? -3, clamp01(e));
    el.style.opacity = clamp01(u * 4.5).toFixed(3);
    el.style.transform = `scale(${sc.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
    return e;
  }
  const e = evaluateSpeedGraph(u, opts.curve ?? 'expo_long_tail');
  el.style.transformOrigin = 'left center';
  el.style.transform = `scaleX(${clamp01(e).toFixed(4)})`;
  return e;
}

/**
 * 6. Velocity-Blurred Horizontal/Vertical Carousel (Peak Motion Blur -> Silky Long-Tail Lock).
 */
export function evaluateSpeedBlurredCarousel(fromIndex, toIndex, u, opts = {}) {
  const cardStridePx = opts.cardStridePx ?? 360;
  const curve = opts.curve ?? 'expo_long_tail';
  const dt = 0.008;
  const e = evaluateSpeedGraph(u, curve);
  const ePrev = evaluateSpeedGraph(clamp01(u - dt), curve);
  const eNext = evaluateSpeedGraph(clamp01(u + dt), curve);
  const velIndex = (eNext - ePrev) / (2 * dt);
  const posPx = -lerp(fromIndex, toIndex, e) * cardStridePx;
  const speedPx = Math.abs(velIndex * (toIndex - fromIndex) * cardStridePx);
  const blurPx = speedPx > 260 ? clamp((speedPx - 260) * (opts.blurGain ?? 0.008), 0, opts.maxBlurPx ?? 18) : 0;
  return { posPx, blurPx, speedPx, eased: e };
}

/**
 * 7. Studio-Grade Surface CSS Builders (Frosted Spatial Glass & Tactile Halftone Paper).
 */
export function createFrostedGlassCardCSS(theme = 'dark_studio', accentHex = '#F25114') {
  const isDark = theme === 'dark_studio' || theme === 'dark' || theme === 'video_backdrop';
  if (isDark) {
    return {
      background: 'linear-gradient(155deg, rgba(32,32,32,0.82) 0%, rgba(16,16,16,0.72) 100%)',
      border: '1px solid rgba(255,255,255,0.14)',
      boxShadow: '0 24px 60px rgba(0,0,0,0.48), inset 0 1px 0 rgba(255,255,255,0.18)',
      backdropFilter: 'blur(20px) saturate(1.1)',
      borderRadius: '18px',
      color: '#F4F3EF',
      accentRing: `0 0 0 1px ${accentHex}, 0 0 28px ${accentHex}44`,
    };
  }
  return {
    background: 'linear-gradient(160deg, rgba(255,255,255,0.92) 0%, rgba(246,244,239,0.86) 100%)',
    border: '1px solid rgba(20,20,20,0.10)',
    boxShadow: '0 18px 46px rgba(18,18,18,0.10), inset 0 1px 0 rgba(255,255,255,0.95)',
    backdropFilter: 'blur(16px)',
    borderRadius: '16px',
    color: '#171717',
    accentRing: `0 0 0 1.5px ${accentHex}, 0 12px 30px ${accentHex}29`,
  };
}

export function createHalftonePaperCSS() {
  return {
    backgroundColor: '#EFECE5',
    backgroundImage:
      'radial-gradient(circle at 82% 18%, rgba(20,20,20,0.065) 1.15px, transparent 1.25px), ' +
      'radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.55) 0%, rgba(235,231,223,0.85) 100%)',
    backgroundSize: '16px 16px, 100% 100%',
  };
}
