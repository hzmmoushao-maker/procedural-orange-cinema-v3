import * as THREE from 'three';

export type VoxelMaterialId =
  | 'oak_plank'
  | 'oak_dark'
  | 'cream_tile'
  | 'warm_wall'
  | 'slate_tile'
  | 'slate_dark'
  | 'steel_panel'
  | 'blaze_orange'
  | 'orange_glow'
  | 'amber_gold'
  | 'chalkboard'
  | 'crt_screen'
  | 'crt_orange'
  | 'crt_error'
  | 'conveyor'
  | 'paper_stack'
  | 'glass_teal'
  | 'emerald_ok'
  | 'crimson_alert'
  | 'brass_trim'
  | 'window_sun'
  | 'indigo_check';

const seeded = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const drawPixelTexture = (
  id: VoxelMaterialId,
  painter: (ctx: CanvasRenderingContext2D, s: number) => void
): THREE.CanvasTexture => {
  const size = 16;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  painter(ctx, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  tex.name = `voxel-tex-${id}`;
  return tex;
};

const fillNoise = (
  ctx: CanvasRenderingContext2D,
  palette: string[],
  seedOffset: number,
  borderDark?: string,
  borderLight?: string
) => {
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const r = seeded(x * 19 + y * 97 + seedOffset);
      ctx.fillStyle = palette[Math.floor(r * palette.length) % palette.length];
      ctx.fillRect(x, y, 1, 1);
    }
  }
  if (borderLight) {
    ctx.fillStyle = borderLight;
    ctx.fillRect(0, 0, 16, 1);
    ctx.fillRect(0, 0, 1, 16);
  }
  if (borderDark) {
    ctx.fillStyle = borderDark;
    ctx.fillRect(0, 15, 16, 1);
    ctx.fillRect(15, 0, 1, 16);
  }
};

const materialCache = new Map<VoxelMaterialId, THREE.MeshStandardMaterial>();

export const getVoxelMaterial = (id: VoxelMaterialId): THREE.MeshStandardMaterial => {
  const existing = materialCache.get(id);
  if (existing) return existing;

  let roughness = 0.78;
  let metalness = 0.04;
  let emissive = '#000000';
  let emissiveIntensity = 0;
  let transparent = false;
  let opacity = 1;

  const tex = drawPixelTexture(id, (ctx) => {
    switch (id) {
      case 'oak_plank':
        fillNoise(ctx, ['#C99A63', '#BF8E56', '#D1A46E', '#B7864E'], 11);
        ctx.fillStyle = '#9C6D3B';
        ctx.fillRect(0, 0, 16, 1);
        ctx.fillRect(0, 8, 16, 1);
        ctx.fillRect(5, 0, 1, 8);
        ctx.fillRect(12, 8, 1, 8);
        ctx.fillStyle = '#DDB47F';
        ctx.fillRect(0, 1, 16, 1);
        ctx.fillRect(0, 9, 16, 1);
        break;
      case 'oak_dark':
        fillNoise(ctx, ['#7A5434', '#6F4B2D', '#865D3B'], 22, '#4F341D', '#996D47');
        ctx.fillStyle = '#5B3D24';
        ctx.fillRect(0, 7, 16, 1);
        break;
      case 'cream_tile':
        fillNoise(ctx, ['#EDE7DA', '#E7E0D1', '#F2EDE2', '#E2DAC9'], 33);
        ctx.fillStyle = '#CFC6B5';
        ctx.fillRect(0, 15, 16, 1);
        ctx.fillRect(15, 0, 1, 16);
        ctx.fillStyle = '#FBF8F1';
        ctx.fillRect(0, 0, 15, 1);
        ctx.fillRect(0, 0, 1, 15);
        roughness = 0.62;
        break;
      case 'warm_wall':
        fillNoise(ctx, ['#F4EFE4', '#EEE8DA', '#F7F3EA'], 44, '#D9D1C1', '#FFFFFF');
        ctx.fillStyle = '#E1D9C8';
        ctx.fillRect(0, 13, 16, 3);
        break;
      case 'slate_tile':
        fillNoise(ctx, ['#252B38', '#2A3140', '#202632', '#2E3545'], 55);
        ctx.fillStyle = '#171B24';
        ctx.fillRect(0, 15, 16, 1);
        ctx.fillRect(15, 0, 1, 16);
        ctx.fillStyle = '#384154';
        ctx.fillRect(1, 1, 13, 1);
        roughness = 0.55;
        metalness = 0.14;
        break;
      case 'slate_dark':
        fillNoise(ctx, ['#141821', '#181C27', '#10141C'], 66, '#0A0D13', '#242A3A');
        roughness = 0.65;
        metalness = 0.18;
        break;
      case 'steel_panel':
        fillNoise(ctx, ['#8894A4', '#7C8898', '#96A2B2'], 77, '#556070', '#B6C1CF');
        ctx.fillStyle = '#4B5563';
        ctx.fillRect(2, 2, 1, 1);
        ctx.fillRect(13, 2, 1, 1);
        ctx.fillRect(2, 13, 1, 1);
        ctx.fillRect(13, 13, 1, 1);
        roughness = 0.42;
        metalness = 0.35;
        break;
      case 'blaze_orange':
        fillNoise(ctx, ['#F25114', '#E6490F', '#FF5E22', '#EC4E12'], 88, '#B83304', '#FF895A');
        roughness = 0.48;
        break;
      case 'orange_glow':
        fillNoise(ctx, ['#FF6A2A', '#F25114', '#FF8347'], 99, '#D94008', '#FFC19E');
        emissive = '#F25114';
        emissiveIntensity = 0.72;
        roughness = 0.3;
        break;
      case 'amber_gold':
        fillNoise(ctx, ['#F7B928', '#E5A318', '#FFD054'], 105, '#B67B07', '#FFE99E');
        roughness = 0.32;
        metalness = 0.45;
        break;
      case 'chalkboard':
        fillNoise(ctx, ['#1D322B', '#192C25', '#223A32'], 111, '#111F1A', '#2D4B41');
        ctx.fillStyle = '#DCE6DF';
        ctx.fillRect(3, 4, 6, 1);
        ctx.fillRect(3, 7, 10, 1);
        ctx.fillStyle = '#F25114';
        ctx.fillRect(3, 10, 8, 1);
        break;
      case 'crt_screen':
        ctx.fillStyle = '#141B26';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#2A3548';
        ctx.fillRect(0, 0, 16, 2);
        ctx.fillRect(0, 14, 16, 2);
        ctx.fillRect(0, 0, 2, 16);
        ctx.fillRect(14, 0, 2, 16);
        ctx.fillStyle = '#47D1A4';
        ctx.fillRect(3, 4, 5, 1);
        ctx.fillRect(3, 6, 9, 1);
        ctx.fillRect(3, 8, 7, 1);
        ctx.fillStyle = '#F25114';
        ctx.fillRect(3, 11, 4, 1);
        emissive = '#1E3E3B';
        emissiveIntensity = 0.55;
        roughness = 0.25;
        break;
      case 'crt_orange':
        ctx.fillStyle = '#1C1412';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#382B26';
        ctx.fillRect(0, 0, 16, 2);
        ctx.fillRect(0, 14, 16, 2);
        ctx.fillRect(0, 0, 2, 16);
        ctx.fillRect(14, 0, 2, 16);
        ctx.fillStyle = '#FF6E35';
        ctx.fillRect(3, 4, 10, 2);
        ctx.fillRect(3, 8, 7, 1);
        ctx.fillRect(3, 10, 9, 2);
        emissive = '#F25114';
        emissiveIntensity = 0.62;
        roughness = 0.22;
        break;
      case 'crt_error':
        ctx.fillStyle = '#2B0F17';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#F43F5E';
        ctx.fillRect(2, 2, 12, 12);
        ctx.fillStyle = '#FFF1F2';
        ctx.fillRect(7, 4, 2, 5);
        ctx.fillRect(7, 11, 2, 2);
        emissive = '#E11D48';
        emissiveIntensity = 0.8;
        roughness = 0.25;
        break;
      case 'conveyor':
        ctx.fillStyle = '#2A313D';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#3E4859';
        ctx.fillRect(0, 2, 16, 2);
        ctx.fillRect(0, 10, 16, 2);
        ctx.fillStyle = '#F25114';
        ctx.fillRect(6, 5, 4, 2);
        ctx.fillRect(5, 7, 6, 1);
        ctx.fillStyle = '#525E73';
        ctx.fillRect(0, 0, 1, 16);
        ctx.fillRect(15, 0, 1, 16);
        roughness = 0.52;
        metalness = 0.28;
        break;
      case 'paper_stack':
        fillNoise(ctx, ['#FAF7F0', '#F2EDE2', '#FFFFFF'], 133, '#CFC7B8', '#FFFFFF');
        ctx.fillStyle = '#D7CFC0';
        ctx.fillRect(1, 3, 14, 1);
        ctx.fillRect(1, 7, 14, 1);
        ctx.fillRect(1, 11, 14, 1);
        ctx.fillStyle = '#F25114';
        ctx.fillRect(2, 5, 6, 1);
        break;
      case 'glass_teal':
        fillNoise(ctx, ['#7DD3FC', '#67C8F5', '#93DEFD'], 144, '#38BDF8', '#E0F2FE');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(2, 2, 4, 1);
        ctx.fillRect(2, 3, 2, 2);
        transparent = true;
        opacity = 0.52;
        roughness = 0.15;
        metalness = 0.1;
        break;
      case 'emerald_ok':
        fillNoise(ctx, ['#22C55E', '#16A34A', '#4ADE80'], 155, '#15803D', '#BBF7D0');
        emissive = '#16A34A';
        emissiveIntensity = 0.65;
        roughness = 0.3;
        break;
      case 'crimson_alert':
        fillNoise(ctx, ['#F43F5E', '#E11D48', '#FB7185'], 166, '#9F1239', '#FECDD3');
        emissive = '#E11D48';
        emissiveIntensity = 0.72;
        roughness = 0.3;
        break;
      case 'brass_trim':
        fillNoise(ctx, ['#C9973E', '#B8842B', '#DBA94F'], 177, '#875D19', '#F5D284');
        roughness = 0.36;
        metalness = 0.55;
        break;
      case 'window_sun':
        ctx.fillStyle = '#FFF6DF';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#FFE8B8';
        ctx.fillRect(0, 8, 16, 8);
        ctx.fillStyle = '#C6B9A4';
        ctx.fillRect(0, 0, 16, 2);
        ctx.fillRect(0, 14, 16, 2);
        ctx.fillRect(0, 0, 2, 16);
        ctx.fillRect(14, 0, 2, 16);
        ctx.fillRect(7, 0, 2, 16);
        ctx.fillRect(0, 7, 16, 2);
        emissive = '#FFE5B0';
        emissiveIntensity = 0.5;
        break;
      case 'indigo_check':
        ctx.fillStyle = '#1E2438';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#262E47';
        ctx.fillRect(0, 0, 8, 8);
        ctx.fillRect(8, 8, 8, 8);
        ctx.fillStyle = '#171C2C';
        ctx.fillRect(0, 15, 16, 1);
        ctx.fillRect(15, 0, 1, 16);
        roughness = 0.64;
        break;
    }
  });

  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness,
    metalness,
    emissive: new THREE.Color(emissive),
    emissiveIntensity,
    transparent,
    opacity,
  });
  materialCache.set(id, mat);
  return mat;
};
