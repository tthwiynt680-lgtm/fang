import * as THREE from 'three';

export interface MaterialPalette {
  grassMain: THREE.MeshStandardMaterial;
  grassLight: THREE.MeshStandardMaterial;
  grassDark: THREE.MeshStandardMaterial;
  soilRich: THREE.MeshStandardMaterial;
  soilSandy: THREE.MeshStandardMaterial;
  pathStone: THREE.MeshStandardMaterial;
  pathWarm: THREE.MeshStandardMaterial;
  woodWarm: THREE.MeshStandardMaterial;
  woodDark: THREE.MeshStandardMaterial;
  woodLight: THREE.MeshStandardMaterial;
  thatch: THREE.MeshStandardMaterial;
  barnRed: THREE.MeshStandardMaterial;
  roofTerracotta: THREE.MeshStandardMaterial;
  roofGreen: THREE.MeshStandardMaterial;
  roofOlive: THREE.MeshStandardMaterial;
  roofGrey: THREE.MeshStandardMaterial;
  wallCream: THREE.MeshStandardMaterial;
  wallWhite: THREE.MeshStandardMaterial;
  metalSteel: THREE.MeshStandardMaterial;
  metalDark: THREE.MeshStandardMaterial;
  tankBlue: THREE.MeshStandardMaterial;
  tankCream: THREE.MeshStandardMaterial;
  waterStream: THREE.MeshPhysicalMaterial;
  waterPondLight: THREE.MeshStandardMaterial;
  waterPondDeep: THREE.MeshStandardMaterial;
  glassGreenhouse: THREE.MeshPhysicalMaterial;
  foliageGreen: THREE.MeshStandardMaterial;
  foliageBright: THREE.MeshStandardMaterial;
  foliageDeep: THREE.MeshStandardMaterial;
  flowerPink: THREE.MeshStandardMaterial;
  flowerLavender: THREE.MeshStandardMaterial;
  flowerYellow: THREE.MeshStandardMaterial;
  fruitOrange: THREE.MeshStandardMaterial;
  fruitLime: THREE.MeshStandardMaterial;
  fruitTomato: THREE.MeshStandardMaterial;
  fruitPurple: THREE.MeshStandardMaterial;
  pigPink: THREE.MeshStandardMaterial;
  pigDark: THREE.MeshStandardMaterial;
  chickenWhite: THREE.MeshStandardMaterial;
  chickenGold: THREE.MeshStandardMaterial;
  frogGreen: THREE.MeshStandardMaterial;
  fishOrange: THREE.MeshStandardMaterial;
  rockGrey: THREE.MeshStandardMaterial;
  mountainFar: THREE.MeshStandardMaterial;
  windowNight: THREE.MeshStandardMaterial;
  lampBulb: THREE.MeshStandardMaterial;
  fairyLight: THREE.MeshStandardMaterial;
  textures: THREE.Texture[];
  materials: THREE.Material[];
  createSignTexture: (
    lines: string[],
    opts?: {
      bg?: string;
      border?: string;
      text?: string;
      width?: number;
      height?: number;
      fontSize?: number;
    }
  ) => THREE.CanvasTexture;
  createRestroomSignTexture: () => THREE.CanvasTexture;
  dispose: () => void;
}

export function createMaterialPalette(maxAnisotropy: number, isSoftwareGl: boolean): MaterialPalette {
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const track = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const std = (params: THREE.MeshStandardMaterialParameters) =>
    track(
      new THREE.MeshStandardMaterial({
        flatShading: true,
        ...params,
      })
    );

  // Meadow & Ground
  const grassMain = std({ color: 0x86c959, roughness: 0.92, metalness: 0.0 });
  const grassLight = std({ color: 0xa2dc6d, roughness: 0.9, metalness: 0.0 });
  const grassDark = std({ color: 0x5ea342, roughness: 0.92, metalness: 0.0 });
  const soilRich = std({ color: 0x6b442a, roughness: 0.95, metalness: 0.0 });
  const soilSandy = std({ color: 0xc29e74, roughness: 0.94, metalness: 0.0 });
  const pathStone = std({ color: 0xd6cfc2, roughness: 0.85, metalness: 0.04 });
  const pathWarm = std({ color: 0xdcc39b, roughness: 0.9, metalness: 0.0 });

  // Woods & Thatch
  const woodWarm = std({ color: 0xa86b3a, roughness: 0.82, metalness: 0.02 });
  const woodDark = std({ color: 0x694123, roughness: 0.85, metalness: 0.02 });
  const woodLight = std({ color: 0xd1a16b, roughness: 0.8, metalness: 0.02 });
  const thatch = std({ color: 0xd4b362, roughness: 0.95, metalness: 0.0 });

  // Architecture
  const barnRed = std({ color: 0xb83b32, roughness: 0.72, metalness: 0.05 });
  const roofTerracotta = std({ color: 0xd96b43, roughness: 0.74, metalness: 0.05 });
  const roofGreen = std({ color: 0x2f7d4c, roughness: 0.7, metalness: 0.08 });
  const roofOlive = std({ color: 0x6f7f45, roughness: 0.78, metalness: 0.06 });
  const roofGrey = std({ color: 0x6b7280, roughness: 0.72, metalness: 0.15 });
  const wallCream = std({ color: 0xf6efe2, roughness: 0.84, metalness: 0.0 });
  const wallWhite = std({ color: 0xf8fafc, roughness: 0.8, metalness: 0.02 });

  // Metals & Tanks
  const metalSteel = std({ color: 0x9ca3af, roughness: 0.35, metalness: 0.78 });
  const metalDark = std({ color: 0x374151, roughness: 0.42, metalness: 0.72 });
  const tankBlue = std({ color: 0x2563eb, roughness: 0.32, metalness: 0.18 });
  const tankCream = std({ color: 0xefe2b8, roughness: 0.48, metalness: 0.1 });

  // Water & Glass
  const waterStream = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      roughness: 0.14,
      metalness: 0.05,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: 0.88,
      flatShading: true,
    })
  );
  const waterPondLight = std({ color: 0x38bdf8, roughness: 0.18, metalness: 0.06 });
  const waterPondDeep = std({ color: 0x1d6fa5, roughness: 0.2, metalness: 0.08 });

  const glassGreenhouse = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xd9f7f2,
      roughness: 0.12,
      metalness: 0.0,
      transmission: isSoftwareGl ? 0 : 0.6,
      transparent: true,
      opacity: isSoftwareGl ? 0.36 : 0.55,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  // Foliage, Flowers, Fruits
  const foliageGreen = std({ color: 0x4ca644, roughness: 0.78, metalness: 0.0 });
  const foliageBright = std({ color: 0x76c945, roughness: 0.76, metalness: 0.0 });
  const foliageDeep = std({ color: 0x2e7536, roughness: 0.8, metalness: 0.0 });
  const flowerPink = std({ color: 0xf472b6, roughness: 0.65, metalness: 0.0 });
  const flowerLavender = std({ color: 0xc084fc, roughness: 0.65, metalness: 0.0 });
  const flowerYellow = std({ color: 0xfacc15, roughness: 0.6, metalness: 0.0 });
  const fruitOrange = std({ color: 0xf97316, roughness: 0.55, metalness: 0.0 });
  const fruitLime = std({ color: 0xa3e635, roughness: 0.5, metalness: 0.0 });
  const fruitTomato = std({ color: 0xef4444, roughness: 0.45, metalness: 0.0 });
  const fruitPurple = std({ color: 0x9333ea, roughness: 0.58, metalness: 0.0 });

  // Animals & Rocks
  const pigPink = std({ color: 0xf9a8d4, roughness: 0.65, metalness: 0.0 });
  const pigDark = std({ color: 0xbe185d, roughness: 0.7, metalness: 0.0 });
  const chickenWhite = std({ color: 0xfef3c7, roughness: 0.75, metalness: 0.0 });
  const chickenGold = std({ color: 0xd97706, roughness: 0.72, metalness: 0.0 });
  const frogGreen = std({ color: 0x65a30d, roughness: 0.55, metalness: 0.0 });
  const fishOrange = std({ color: 0xf97316, roughness: 0.4, metalness: 0.1 });
  const rockGrey = std({ color: 0x94a3b8, roughness: 0.88, metalness: 0.02 });
  const mountainFar = std({ color: 0x6fa87a, roughness: 0.95, metalness: 0.0 });

  // Night Emissive Materials (intensified dynamically in day/night cycle)
  const windowNight = track(
    new THREE.MeshStandardMaterial({
      color: 0xbfd8ea,
      emissive: 0xffb347,
      emissiveIntensity: 0,
      roughness: 0.25,
      metalness: 0.1,
    })
  );

  const lampBulb = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff8e7,
      emissive: 0xffcc66,
      emissiveIntensity: 0.15,
      roughness: 0.2,
      metalness: 0.0,
    })
  );

  const fairyLight = track(
    new THREE.MeshStandardMaterial({
      color: 0xffe4b5,
      emissive: 0xffa94d,
      emissiveIntensity: 0.1,
      roughness: 0.3,
      metalness: 0.0,
    })
  );

  const createSignTexture = (
    lines: string[],
    opts?: {
      bg?: string;
      border?: string;
      text?: string;
      width?: number;
      height?: number;
      fontSize?: number;
    }
  ) => {
    const w = opts?.width ?? 512;
    const h = opts?.height ?? 256;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;

    // Wood grain background
    ctx.fillStyle = opts?.bg ?? '#8b5328';
    ctx.fillRect(0, 0, w, h);

    // Subtle wood planks
    ctx.strokeStyle = 'rgba(40, 20, 5, 0.22)';
    ctx.lineWidth = 3;
    for (let y = 32; y < h; y += 44) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Border
    ctx.strokeStyle = opts?.border ?? '#522e12';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, w - 14, h - 14);

    // Inner highlight border
    ctx.strokeStyle = 'rgba(255, 224, 178, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, w - 36, h - 36);

    // Thai Text
    const fontSize = opts?.fontSize ?? (lines.length > 1 ? 42 : 52);
    ctx.font = `700 ${fontSize}px "Prompt", "Sarabun", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const lineHeight = fontSize * 1.25;
    const startY = h / 2 - ((lines.length - 1) * lineHeight) / 2;

    lines.forEach((line, idx) => {
      const y = startY + idx * lineHeight;
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillText(line, w / 2 + 2, y + 3, w - 56);
      ctx.fillStyle = opts?.text ?? '#fef3c7';
      ctx.fillText(line, w / 2, y, w - 56);
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    textures.push(tex);
    return tex;
  };

  const createRestroomSignTexture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 240, 240);

    // Divider line
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(124, 34, 8, 146);

    // Female figure (left)
    ctx.beginPath();
    ctx.arc(76, 58, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(76, 80);
    ctx.lineTo(104, 142);
    ctx.lineTo(48, 142);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(62, 142, 10, 34);
    ctx.fillRect(80, 142, 10, 34);

    // Male figure (right)
    ctx.beginPath();
    ctx.arc(180, 58, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(160, 80, 40, 54);
    ctx.fillRect(164, 134, 13, 42);
    ctx.fillRect(183, 134, 13, 42);

    ctx.font = '700 32px "Prompt", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.fillText('ห้องน้ำ', 128, 222);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    textures.push(tex);
    return tex;
  };

  return {
    grassMain,
    grassLight,
    grassDark,
    soilRich,
    soilSandy,
    pathStone,
    pathWarm,
    woodWarm,
    woodDark,
    woodLight,
    thatch,
    barnRed,
    roofTerracotta,
    roofGreen,
    roofOlive,
    roofGrey,
    wallCream,
    wallWhite,
    metalSteel,
    metalDark,
    tankBlue,
    tankCream,
    waterStream,
    waterPondLight,
    waterPondDeep,
    glassGreenhouse,
    foliageGreen,
    foliageBright,
    foliageDeep,
    flowerPink,
    flowerLavender,
    flowerYellow,
    fruitOrange,
    fruitLime,
    fruitTomato,
    fruitPurple,
    pigPink,
    pigDark,
    chickenWhite,
    chickenGold,
    frogGreen,
    fishOrange,
    rockGrey,
    mountainFar,
    windowNight,
    lampBulb,
    fairyLight,
    textures,
    materials,
    createSignTexture,
    createRestroomSignTexture,
    dispose: () => {
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
