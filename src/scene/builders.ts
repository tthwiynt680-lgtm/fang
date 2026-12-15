import * as THREE from 'three';
import { MaterialPalette } from './materials';

export interface SceneDynamicRefs {
  clickables: THREE.Object3D[];
  nightPointLights: THREE.PointLight[];
  animatedFish: { mesh: THREE.Object3D; center: THREE.Vector3; radius: number; speed: number; phase: number }[];
  animatedFrogs: { mesh: THREE.Object3D; baseY: number; phase: number }[];
  animatedAnimals: { mesh: THREE.Object3D; baseRotY: number; baseY: number; phase: number; speed: number }[];
  swayingFoliage: { mesh: THREE.Object3D; baseRotZ: number; phase: number }[];
  fireflies?: THREE.Points;
  streamSurface?: THREE.Mesh;
}

function tagClickable(obj: THREE.Object3D, locationId: string, clickables: THREE.Object3D[]) {
  obj.traverse((child) => {
    child.userData.locationId = locationId;
  });
  clickables.push(obj);
}

function enableShadows(obj: THREE.Object3D, cast = true, receive = true) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

function createSignboard(
  mat: MaterialPalette,
  lines: string[],
  width: number,
  height: number,
  postHeight: number,
  opts?: { bg?: string; border?: string; text?: string; fontSize?: number; arched?: boolean }
): THREE.Group {
  const g = new THREE.Group();

  // Twin wooden posts
  const postGeo = new THREE.CylinderGeometry(0.16, 0.2, postHeight, 7);
  const leftPost = new THREE.Mesh(postGeo, mat.woodDark);
  leftPost.position.set(-width * 0.36, postHeight / 2, 0);
  const rightPost = new THREE.Mesh(postGeo, mat.woodDark);
  rightPost.position.set(width * 0.36, postHeight / 2, 0);
  g.add(leftPost, rightPost);

  // Post caps
  const capGeo = new THREE.ConeGeometry(0.24, 0.22, 6);
  const capL = new THREE.Mesh(capGeo, mat.woodWarm);
  capL.position.set(-width * 0.36, postHeight + 0.11, 0);
  const capR = new THREE.Mesh(capGeo, mat.woodWarm);
  capR.position.set(width * 0.36, postHeight + 0.11, 0);
  g.add(capL, capR);

  // Wooden backing board
  const boardGeo = new THREE.BoxGeometry(width, height, 0.22);
  const boardMesh = new THREE.Mesh(boardGeo, mat.woodDark);
  boardMesh.position.set(0, postHeight * 0.72, 0);
  g.add(boardMesh);

  if (opts?.arched) {
    const archGeo = new THREE.CylinderGeometry(width * 0.5, width * 0.5, 0.22, 12, 1, false, 0, Math.PI);
    archGeo.rotateZ(Math.PI / 2);
    archGeo.rotateY(Math.PI / 2);
    const archMesh = new THREE.Mesh(archGeo, mat.woodDark);
    archMesh.scale.set(1, 0.28, 1);
    archMesh.position.set(0, postHeight * 0.72 + height * 0.5, 0);
    g.add(archMesh);
  }

  // Front printed Thai canvas plane
  const tex = mat.createSignTexture(lines, {
    bg: opts?.bg ?? '#8b5328',
    border: opts?.border ?? '#4a2810',
    text: opts?.text ?? '#fef3c7',
    width: 640,
    height: 320,
    fontSize: opts?.fontSize,
  });
  const faceMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.72,
    metalness: 0.02,
  });
  mat.materials.push(faceMat);

  const faceGeo = new THREE.PlaneGeometry(width - 0.16, height - 0.16);
  const frontFace = new THREE.Mesh(faceGeo, faceMat);
  frontFace.position.set(0, postHeight * 0.72, 0.12);
  const backFace = new THREE.Mesh(faceGeo, faceMat);
  backFace.rotation.y = Math.PI;
  backFace.position.set(0, postHeight * 0.72, -0.12);
  g.add(frontFace, backFace);

  // Small spotlight bar on top of sign for night visibility
  const lampHood = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.22), mat.metalDark);
  lampHood.position.set(0, postHeight * 0.72 + height * 0.5 + 0.15, 0.24);
  const lampGlow = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, 0.12), mat.lampBulb);
  lampGlow.position.set(0, postHeight * 0.72 + height * 0.5 + 0.08, 0.24);
  g.add(lampHood, lampGlow);

  return g;
}

function createChrysanthemumPot(mat: MaterialPalette, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.28, 0.55, 8), mat.roofTerracotta);
  pot.position.y = 0.275;
  g.add(pot);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.45, 0.1, 8), mat.roofTerracotta);
  rim.position.y = 0.54;
  g.add(rim);

  const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52, 0), mat.foliageGreen);
  bush.position.y = 0.76;
  bush.scale.set(1.05, 0.75, 1.05);
  g.add(bush);

  const flowerOffsets: [number, number, number][] = [
    [0, 1.08, 0],
    [-0.28, 0.92, 0.22],
    [0.26, 0.94, 0.2],
    [-0.22, 0.9, -0.25],
    [0.25, 0.88, -0.22],
    [0, 0.9, 0.34],
  ];
  const bloomGeo = new THREE.DodecahedronGeometry(0.16, 0);
  flowerOffsets.forEach(([fx, fy, fz]) => {
    const f = new THREE.Mesh(bloomGeo, mat.flowerYellow);
    f.position.set(fx, fy, fz);
    g.add(f);
  });

  g.scale.setScalar(scale);
  return g;
}

function createLimeTreePot(mat: MaterialPalette): THREE.Group {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.38, 0.75, 8), mat.roofTerracotta);
  pot.position.y = 0.375;
  g.add(pot);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 1.35, 6), mat.woodDark);
  trunk.position.y = 1.2;
  g.add(trunk);

  const canopy1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), mat.foliageGreen);
  canopy1.position.set(0, 2.2, 0);
  const canopy2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.7, 0), mat.foliageBright);
  canopy2.position.set(0.35, 2.55, 0.2);
  g.add(canopy1, canopy2);

  const limeGeo = new THREE.SphereGeometry(0.12, 6, 5);
  const limePts: [number, number, number][] = [
    [0.65, 2.1, 0.45],
    [-0.65, 2.25, 0.35],
    [0.2, 2.8, 0.55],
    [-0.3, 1.95, -0.6],
    [0.5, 2.4, -0.45],
    [0, 2.0, 0.8],
  ];
  limePts.forEach(([lx, ly, lz]) => {
    const lime = new THREE.Mesh(limeGeo, mat.fruitLime);
    lime.position.set(lx, ly, lz);
    g.add(lime);
  });
  return g;
}

function createBananaCluster(mat: MaterialPalette, refs: SceneDynamicRefs): THREE.Group {
  const g = new THREE.Group();
  const stemPositions: [number, number, number, number][] = [
    [0, 0, 0, 1.15],
    [-1.4, 0, 0.9, 0.95],
    [1.3, 0, -0.8, 1.0],
    [-0.6, 0, -1.3, 0.85],
  ];

  stemPositions.forEach(([sx, _, sz, sc], idx) => {
    const tree = new THREE.Group();
    tree.position.set(sx, 0, sz);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.8 * sc, 7), mat.foliageBright);
    trunk.position.y = 1.4 * sc;
    tree.add(trunk);

    const crown = new THREE.Group();
    crown.position.y = 2.75 * sc;

    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + idx * 0.4;
      const leafGroup = new THREE.Group();
      leafGroup.rotation.y = angle;

      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 2.1 * sc), i % 2 === 0 ? mat.foliageGreen : mat.foliageBright);
      leaf.position.set(0, 0.15, 1.05 * sc);
      leaf.rotation.x = 0.28;
      leafGroup.add(leaf);
      crown.add(leafGroup);
    }

    // Hanging banana bunch
    const bunch = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.75, 6), mat.flowerYellow);
    bunch.position.set(0.35, -0.35, 0.25);
    bunch.rotation.z = -0.25;
    crown.add(bunch);

    tree.add(crown);
    refs.swayingFoliage.push({ mesh: crown, baseRotZ: 0, phase: idx * 1.4 });
    g.add(tree);
  });

  return g;
}

function createFenceSegment(mat: MaterialPalette, startX: number, endX: number, z: number) {
  const g = new THREE.Group();
  const railLen = Math.abs(endX - startX);
  const midX = (startX + endX) / 2;

  const railGeo = new THREE.BoxGeometry(railLen, 0.14, 0.12);
  const topRail = new THREE.Mesh(railGeo, mat.woodWarm);
  topRail.position.set(midX, 1.15, z);
  const botRail = new THREE.Mesh(railGeo, mat.woodWarm);
  botRail.position.set(midX, 0.52, z);
  g.add(topRail, botRail);

  const picketGeo = new THREE.BoxGeometry(0.28, 1.5, 0.12);
  const tipGeo = new THREE.ConeGeometry(0.18, 0.24, 4);
  tipGeo.rotateY(Math.PI / 4);

  const step = 0.72;
  const dir = endX > startX ? 1 : -1;
  const count = Math.floor(railLen / step);
  for (let i = 0; i <= count; i++) {
    const px = startX + dir * i * step;
    const picket = new THREE.Mesh(picketGeo, i % 2 === 0 ? mat.woodLight : mat.woodWarm);
    picket.position.set(px, 0.75, z + 0.05);
    const tip = new THREE.Mesh(tipGeo, i % 2 === 0 ? mat.woodLight : mat.woodWarm);
    tip.position.set(px, 1.6, z + 0.05);
    g.add(picket, tip);
  }
  return g;
}

function createLowPolyTree(mat: MaterialPalette, scale = 1, variant = 0): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * scale, 0.42 * scale, 2.2 * scale, 6), mat.woodDark);
  trunk.position.y = 1.1 * scale;
  g.add(trunk);

  const foliageMat = variant % 2 === 0 ? mat.foliageGreen : mat.foliageDeep;
  const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.55 * scale, 0), foliageMat);
  c1.position.set(0, 2.75 * scale, 0);
  const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15 * scale, 0), mat.foliageBright);
  c2.position.set(0.75 * scale, 2.4 * scale, 0.45 * scale);
  const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05 * scale, 0), foliageMat);
  c3.position.set(-0.7 * scale, 2.35 * scale, -0.4 * scale);
  g.add(c1, c2, c3);
  return g;
}

function createStreetLamp(mat: MaterialPalette, x: number, z: number): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.4, 6), mat.metalDark);
  base.position.y = 0.2;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 3.1, 6), mat.metalDark);
  pole.position.y = 1.75;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.08), mat.metalDark);
  arm.position.set(0.22, 3.25, 0);

  const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mat.lampBulb);
  bulb.position.set(0.46, 3.08, 0);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.2, 6), mat.metalDark);
  cap.position.set(0.46, 3.28, 0);

  g.add(base, pole, arm, bulb, cap);
  return g;
}

export function buildCampusEnvironment(scene: THREE.Scene, mat: MaterialPalette, refs: SceneDynamicRefs) {
  const envGroup = new THREE.Group();

  // 1. Expansive Ground Terrain + Subtle Meadow Hills
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(135, 145, 2, 36), mat.grassMain);
  ground.position.y = -1.02;
  ground.receiveShadow = true;
  envGroup.add(ground);

  // Main campus courtyard meadow pad (slightly raised for clean visual framing)
  const campusPad = new THREE.Mesh(new THREE.BoxGeometry(74, 0.2, 54), mat.grassLight);
  campusPad.position.set(0, -0.09, -1);
  campusPad.receiveShadow = true;
  envGroup.add(campusPad);

  // 2. Walkways connecting all zones (stacked +0.02 above campusPad to prevent Z-fighting)
  const addPath = (x: number, z: number, w: number, d: number, isStone = false) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), isStone ? mat.pathStone : mat.pathWarm);
    p.position.set(x, 0.02, z);
    p.receiveShadow = true;
    envGroup.add(p);
  };

  // Central boulevard from front gate through ซุ้มพวงชมพู & ซุ้มเสาวรส to บ้านพัก/ห้องน้ำ
  addPath(0, 2, 4.4, 42, true);
  // Front walkway behind fence
  addPath(0, 19.5, 66, 3.2, false);
  // Left zone spine & cross paths
  addPath(-24, 2, 2.8, 36, false);
  addPath(-18, 9, 24, 2.4, false);
  addPath(-18, -1, 24, 2.4, false);
  addPath(-18, -11, 24, 2.4, false);
  // Right zone paths
  addPath(15, 9, 20, 2.4, false);
  addPath(15, -7, 20, 2.4, false);

  // 3. Winding Blue Stream on Right Side (อ้างอิงลำธารด้านขวาในภาพ)
  const streamGroup = new THREE.Group();
  const streamSegments: [number, number, number, number, number][] = [
    // [x, z, length, width, rotY]
    [32.5, -10, 16, 4.2, 0.08],
    [30.5, 2, 13, 4.0, 0.35],
    [25.5, 12, 12, 3.8, 0.72],
    [16.5, 17.5, 11, 3.6, 1.18],
  ];

  streamSegments.forEach(([sx, sz, len, wid, rot]) => {
    const bank = new THREE.Mesh(new THREE.BoxGeometry(wid + 1.4, 0.14, len + 0.8), mat.soilSandy);
    bank.position.set(sx, 0.01, sz);
    bank.rotation.y = rot;
    bank.receiveShadow = true;
    streamGroup.add(bank);

    const water = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.18, len + 0.5), mat.waterStream);
    water.position.set(sx, 0.04, sz);
    water.rotation.y = rot;
    streamGroup.add(water);
  });

  // Cute wooden footbridge over stream near front-right
  const bridge = new THREE.Group();
  bridge.position.set(22, 0.22, 14.5);
  bridge.rotation.y = -0.78;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.22, 2.4), mat.woodWarm);
  bridge.add(deck);
  for (const side of [-1.05, 1.05]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.1, 0.1), mat.woodDark);
    rail.position.set(0, 0.72, side);
    bridge.add(rail);
    for (const px of [-2.1, 0, 2.1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.8, 0.14), mat.woodDark);
      post.position.set(px, 0.4, side);
      bridge.add(post);
    }
  }
  enableShadows(bridge);
  streamGroup.add(bridge);
  envGroup.add(streamGroup);

  // 4. Front Picket Fence (with central gateway opening)
  envGroup.add(createFenceSegment(mat, -34, -29.5, 23));
  envGroup.add(createFenceSegment(mat, -20.5, -5.5, 23));
  envGroup.add(createFenceSegment(mat, 5.5, 20.5, 23));
  envGroup.add(createFenceSegment(mat, 29.5, 34, 23));

  // 5. Divider row of Chrysanthemum pots along x = -10.8 (matches image)
  for (let z = -10; z <= 14; z += 4) {
    if (Math.abs(z - 10) < 0.5) continue; // Main clickable chrysanthemum-left sits here
    const pot = createChrysanthemumPot(mat, 0.9);
    pot.position.set(-10.8, 0, z);
    enableShadows(pot);
    envGroup.add(pot);
  }

  // 6. Big Canopy Tree at back-right (ต้นไม้ใหญ่ริมคลอง) & perimeter trees
  const bigTree = createLowPolyTree(mat, 2.4, 0);
  bigTree.position.set(32, 0, -21);
  enableShadows(bigTree);
  envGroup.add(bigTree);

  const perimeterTrees: [number, number, number, number][] = [
    [-38, -22, 1.5, 0],
    [-39, -6, 1.3, 1],
    [-38, 10, 1.4, 0],
    [-36, 21, 1.2, 1],
    [-16, -27, 1.5, 1],
    [0, -27, 1.7, 0],
    [14, -27, 1.5, 1],
    [36, -12, 1.3, 1],
    [37, 8, 1.4, 0],
    [36, 22, 1.2, 1],
  ];
  perimeterTrees.forEach(([tx, tz, sc, v]) => {
    const t = createLowPolyTree(mat, sc, v);
    t.position.set(tx, 0, tz);
    t.rotation.y = tx * 0.4;
    enableShadows(t);
    envGroup.add(t);
  });

  // 7. Distant Phayao Mountain Ring (ดอยพะเยาโอบล้อมขอบฟ้า)
  const mountainCount = 24;
  for (let i = 0; i < mountainCount; i++) {
    const angle = (i / mountainCount) * Math.PI * 2;
    const dist = 88 + (i % 3) * 14;
    const radius = 14 + (i % 4) * 5;
    const height = 16 + ((i * 7) % 14);
    const mGeo = new THREE.ConeGeometry(radius, height, 6);
    const m = new THREE.Mesh(mGeo, mat.mountainFar);
    m.position.set(Math.cos(angle) * dist, height * 0.42 - 1, Math.sin(angle) * dist);
    m.rotation.y = angle;
    envGroup.add(m);
  }

  // 8. Street Lamps along paths (light up at night!)
  const lampPositions: [number, number][] = [
    [-6.2, 20.5],
    [6.2, 20.5],
    [-4.2, 11],
    [4.2, 11],
    [-4.2, -4],
    [4.2, -4],
    [-22.5, 17],
    [-22.5, 0],
    [-22.5, -13],
    [14, 17],
    [14, 2],
    [14, -12],
  ];
  lampPositions.forEach(([lx, lz]) => {
    const lamp = createStreetLamp(mat, lx, lz);
    enableShadows(lamp, true, false);
    envGroup.add(lamp);
  });

  // 4 Curated Night Hub PointLights (zero-shadow for fast performance, bright warm glow)
  const hubCoords: [number, number, number][] = [
    [0, 5.5, 15],      // Front gate + ซุ้มพวงชมพู
    [0, 5.5, -6],      // ซุ้มเสาวรส + บ้านพัก + ห้องน้ำ
    [-23, 5.5, 0],     // Left zone (คอกหมู, ซุ้มรับรอง, บ่อกบ, โรงเพาะชำ)
    [20, 5.5, 2],      // Right zone (แปลงผัก, ต้นกล้วย, ป้ายต้อนรับ)
  ];
  hubCoords.forEach(([hx, hy, hz]) => {
    const pl = new THREE.PointLight(0xffb85c, 0, 34, 1.5);
    pl.position.set(hx, hy, hz);
    scene.add(pl);
    refs.nightPointLights.push(pl);
  });

  // 9. Cute Floating Fireflies Particle Cloud (visible at night)
  const fireflyCount = 48;
  const ffPositions = new Float32Array(fireflyCount * 3);
  for (let i = 0; i < fireflyCount; i++) {
    ffPositions[i * 3] = (Math.random() - 0.5) * 64;
    ffPositions[i * 3 + 1] = 1.2 + Math.random() * 4.5;
    ffPositions[i * 3 + 2] = (Math.random() - 0.5) * 44;
  }
  const ffGeo = new THREE.BufferGeometry();
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPositions, 3));
  const ffMat = new THREE.PointsMaterial({
    color: 0xfef08a,
    size: 0.45,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  mat.materials.push(ffMat);
  const fireflies = new THREE.Points(ffGeo, ffMat);
  envGroup.add(fireflies);
  refs.fireflies = fireflies;

  scene.add(envGroup);
}

export function buildAllLandmarks(scene: THREE.Scene, mat: MaterialPalette, refs: SceneDynamicRefs) {
  const root = new THREE.Group();

  // ==========================================================
  // 1. ด้านหน้า: 3 Main Educational Signboards
  // ==========================================================
  {
    const g = createSignboard(mat, ['ศูนย์การเรียนรู้', 'เกษตรประณีต'], 6.8, 2.7, 3.6, {
      fontSize: 52,
    });
    g.position.set(-25, 0, 23);
    enableShadows(g);
    tagClickable(g, 'front-precision', refs.clickables);
    root.add(g);
  }
  {
    const g = createSignboard(mat, ['ศูนย์เรียนรู้', 'เศรษฐกิจพอเพียง'], 8.2, 3.2, 4.2, {
      bg: '#6d3f1d',
      border: '#3b1e0a',
      fontSize: 58,
      arched: true,
    });
    g.position.set(0, 0, 23);
    const pL = createChrysanthemumPot(mat, 0.85);
    pL.position.set(-4.8, 0, 0.5);
    const pR = createChrysanthemumPot(mat, 0.85);
    pR.position.set(4.8, 0, 0.5);
    g.add(pL, pR);
    enableShadows(g);
    tagClickable(g, 'front-sufficiency', refs.clickables);
    root.add(g);
  }
  {
    const g = createSignboard(mat, ['โครงการชีววิถีเพื่อการ', 'พัฒนาอย่างยั่งยืน'], 7.4, 2.8, 3.6, {
      fontSize: 44,
    });
    g.position.set(25, 0, 23);
    enableShadows(g);
    tagClickable(g, 'front-bio', refs.clickables);
    root.add(g);
  }

  // ==========================================================
  // 2. โซนกลาง: ซุ้มพวงชมพู, แท็งก์น้ำ, ซุ้มเสาวรส, บ้านพัก, ห้องน้ำ
  // ==========================================================
  // ซุ้มพวงชมพู (Pink Coral Vine Arch)
  {
    const g = new THREE.Group();
    g.position.set(0, 0, 14);

    // Pillars & bases
    for (const sx of [-2.4, 2.4]) {
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.9), mat.wallWhite);
      plinth.position.set(sx, 0.275, 0);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 3.4, 8), mat.wallCream);
      col.position.set(sx, 2.2, 0);
      const pot = createChrysanthemumPot(mat, 0.85);
      pot.position.set(sx + (sx < 0 ? -0.9 : 0.9), 0, 0.6);
      g.add(plinth, col, pot);
    }

    // Curved pergola arch + flower clusters + fairy lights
    const archSegments = 11;
    for (let i = 0; i <= archSegments; i++) {
      const t = (i / archSegments) * Math.PI;
      const ax = Math.cos(t) * 2.4;
      const ay = 3.8 + Math.sin(t) * 1.9;

      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.35, 1.35), mat.woodLight);
      rib.position.set(ax, ay, 0);
      rib.rotation.z = t - Math.PI / 2;
      g.add(rib);

      // Pink & lavender low-poly flower clusters
      const flower = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.55, 0),
        i % 3 === 0 ? mat.flowerLavender : mat.flowerPink
      );
      flower.position.set(ax, ay + 0.22, (i % 2 === 0 ? 1 : -1) * 0.32);
      g.add(flower);

      // Hanging vine garland
      if (i > 1 && i < archSegments - 1) {
        const garland = new THREE.Mesh(
          new THREE.ConeGeometry(0.2, 0.9, 5),
          i % 2 === 0 ? mat.flowerPink : mat.flowerLavender
        );
        garland.rotation.x = Math.PI;
        garland.position.set(ax, ay - 0.45, (i % 2 === 0 ? 0.35 : -0.35));
        g.add(garland);

        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 5), mat.fairyLight);
        bulb.position.set(ax, ay - 0.18, 0);
        g.add(bulb);
      }
    }

    enableShadows(g);
    tagClickable(g, 'pink-arch', refs.clickables);
    root.add(g);
  }

  // แท็งก์น้ำ (Blue Water Tank on Stand)
  {
    const g = new THREE.Group();
    g.position.set(-6.5, 0, 8);

    const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.25, 2.2), mat.pathStone);
    base.position.y = 0.125;
    g.add(base);

    const legOffsets: [number, number][] = [
      [-0.75, -0.75],
      [0.75, -0.75],
      [-0.75, 0.75],
      [0.75, 0.75],
    ];
    legOffsets.forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.2, 0.16), mat.metalDark);
      leg.position.set(lx, 0.8, lz);
      g.add(leg);
    });

    const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 2.4, 12), mat.tankBlue);
    tank.position.y = 2.55;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 1.05, 0.35, 12), mat.tankBlue);
    cap.position.y = 3.92;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.12, 10), mat.metalDark);
    lid.position.y = 4.14;
    g.add(tank, cap, lid);

    enableShadows(g);
    tagClickable(g, 'water-tank', refs.clickables);
    root.add(g);
  }

  // ซุ้มเสาวรส (Curved Passion Fruit Greenhouse Tunnel)
  {
    const g = new THREE.Group();
    g.position.set(0, 0, 1.5);

    // Base raised planter walls inside tunnel
    const floor = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.15, 7.2), mat.pathStone);
    floor.position.y = 0.075;
    g.add(floor);

    for (const sx of [-2.0, 2.0]) {
      const bed = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 6.4), mat.woodWarm);
      bed.position.set(sx, 0.35, 0);
      const soil = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 6.2), mat.soilRich);
      soil.position.set(sx, 0.63, 0);
      g.add(bed, soil);

      // Passion fruit vines & fruits
      for (let z = -2.4; z <= 2.4; z += 1.2) {
        const vine = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), mat.foliageGreen);
        vine.position.set(sx, 1.35, z);
        g.add(vine);

        const fruit = new THREE.Mesh(
          new THREE.SphereGeometry(0.16, 6, 5),
          z % 2.4 === 0 ? mat.fruitPurple : mat.flowerYellow
        );
        fruit.position.set(sx + (sx < 0 ? 0.35 : -0.35), 2.1, z);
        g.add(fruit);
      }
    }

    // Steel tunnel arches + translucent greenhouse shell
    for (let z = -3.2; z <= 3.2; z += 1.6) {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(2.9, 0.08, 6, 16, Math.PI),
        mat.metalSteel
      );
      arch.position.set(0, 1.3, z);
      g.add(arch);
    }
    const sideWalls = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.35, 6.5), mat.glassGreenhouse);
    sideWalls.position.y = 0.8;
    const roofShell = new THREE.Mesh(
      new THREE.CylinderGeometry(2.92, 2.92, 6.5, 14, 1, true, 0, Math.PI),
      mat.glassGreenhouse
    );
    roofShell.rotation.z = Math.PI / 2;
    roofShell.rotation.y = Math.PI / 2;
    roofShell.position.y = 1.3;
    g.add(sideWalls, roofShell);

    // Night interior hanging bulbs
    for (const bz of [-1.8, 0, 1.8]) {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 5), mat.lampBulb);
      bulb.position.set(0, 3.6, bz);
      g.add(bulb);
    }

    enableShadows(g);
    tagClickable(g, 'passion-arch', refs.clickables);
    root.add(g);
  }

  // บ้านพัก (Traditional Elevated Thatch Hut)
  {
    const g = new THREE.Group();
    g.position.set(-2.8, 0, -12);

    // 4 Wooden stilts
    for (const [sx, sz] of [
      [-1.7, -1.5],
      [1.7, -1.5],
      [-1.7, 1.5],
      [1.7, 1.5],
    ]) {
      const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.3, 6), mat.woodDark);
      stilt.position.set(sx, 0.65, sz);
      g.add(stilt);
    }

    const deck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.22, 4.0), mat.woodWarm);
    deck.position.y = 1.25;
    g.add(deck);

    // Cabin body
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.9, 3.0), mat.woodLight);
    cabin.position.set(0, 2.3, -0.2);
    g.add(cabin);

    // Glowing door & window
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.4, 0.12), mat.woodDark);
    door.position.set(-0.7, 2.05, 1.32);
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.75, 0.12), mat.windowNight);
    win.position.set(0.75, 2.35, 1.32);
    g.add(door, win);

    // Layered thick thatch roof (pitched prism)
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.95, 4), mat.thatch);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(0, 4.15, 0);
    roof.scale.set(1.15, 1, 1.05);
    g.add(roof);

    // Ladder
    const ladder = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.35, 0.14), mat.woodDark);
    ladder.position.set(-0.7, 0.65, 2.15);
    ladder.rotation.x = -0.38;
    g.add(ladder);

    enableShadows(g);
    tagClickable(g, 'rest-house', refs.clickables);
    root.add(g);
  }

  // ห้องน้ำ (Clean White/Grey Restroom Building with Sign)
  {
    const g = new THREE.Group();
    g.position.set(6.8, 0, -12);

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.25, 3.8), mat.pathStone);
    plinth.position.y = 0.125;
    const body = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 3.3), mat.wallWhite);
    body.position.y = 1.45;
    g.add(plinth, body);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.35, 1.5, 4), mat.roofGrey);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 3.4;
    roof.scale.set(1.12, 1, 0.92);
    g.add(roof);

    // Front restroom icon plaque
    const signMat = new THREE.MeshStandardMaterial({
      map: mat.createRestroomSignTexture(),
      roughness: 0.5,
    });
    mat.materials.push(signMat);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.55), signMat);
    sign.position.set(0, 1.65, 1.67);
    g.add(sign);

    // Frosted night windows
    const winL = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.1), mat.windowNight);
    winL.position.set(-1.35, 2.0, 1.66);
    const winR = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.1), mat.windowNight);
    winR.position.set(1.35, 2.0, 1.66);
    g.add(winL, winR);

    enableShadows(g);
    tagClickable(g, 'restroom', refs.clickables);
    root.add(g);
  }

  // ==========================================================
  // 3. โซนซ้าย: โรงเพาะชำ, ซุ้มรับรองแขก, เก๊กฮวย, คอกหมู, แปลงEM,
  //             ธนาคารจุลินทรีย์, บ่อกบ, บ่อปลา, เล้าไก่, ตะไคร้, แปลงมัน, โรงเพาะเห็ด
  // ==========================================================
  // โรงเพาะชำ (Cute Plant Nursery)
  {
    const g = new THREE.Group();
    g.position.set(-30, 0, 14);

    const base = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.25, 4.4), mat.pathStone);
    base.position.y = 0.125;
    const walls = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.3, 3.8), mat.wallWhite);
    walls.position.y = 1.4;
    g.add(base, walls);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.65, 1.75, 4), mat.roofGreen);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 3.4;
    roof.scale.set(1.12, 1, 0.96);
    g.add(roof);

    // Glowing front door & windows
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.5, 0.12), mat.woodLight);
    door.position.set(0, 1.0, 1.92);
    const wL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.75, 0.12), mat.windowNight);
    wL.position.set(-1.35, 1.45, 1.92);
    const wR = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.75, 0.12), mat.windowNight);
    wR.position.set(1.35, 1.45, 1.92);
    g.add(door, wL, wR);

    // Sprout ornament on gable
    const sproutStem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.55, 5), mat.foliageGreen);
    sproutStem.position.set(0, 4.35, 0);
    const leafA = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 5), mat.foliageBright);
    leafA.scale.set(1.4, 0.5, 0.8);
    leafA.position.set(-0.22, 4.55, 0);
    const leafB = leafA.clone();
    leafB.position.set(0.22, 4.55, 0);
    g.add(sproutStem, leafA, leafB);

    // Seedling trays outside
    const tray = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 0.9), mat.woodWarm);
    tray.position.set(0, 0.35, 2.55);
    g.add(tray);
    for (let sx = -0.9; sx <= 0.9; sx += 0.45) {
      const sprout = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 5), mat.foliageBright);
      sprout.position.set(sx, 0.72, 2.55);
      g.add(sprout);
    }

    enableShadows(g);
    tagClickable(g, 'nursery', refs.clickables);
    root.add(g);
  }

  // ซุ้มรับรองแขก (Hexagonal Reception Gazebo)
  {
    const g = new THREE.Group();
    g.position.set(-18, 0, 14);

    const floor = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.4, 0.35, 6), mat.pathStone);
    floor.position.y = 0.175;
    g.add(floor);

    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const px = Math.cos(ang) * 2.55;
      const pz = Math.sin(ang) * 2.55;
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 2.5, 6), mat.woodDark);
      pillar.position.set(px, 1.45, pz);
      g.add(pillar);
    }

    // Wooden benches inside
    for (const bz of [-1.25, 1.25]) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.35, 0.65), mat.woodLight);
      bench.position.set(0, 0.62, bz);
      g.add(bench);
    }

    // Hexagonal terracotta roof
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.55, 1.9, 6), mat.roofTerracotta);
    roof.position.y = 3.55;
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.45, 6), mat.woodDark);
    finial.position.y = 4.6;
    g.add(roof, finial);

    // Hanging central night lantern
    const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), mat.lampBulb);
    lantern.position.y = 2.45;
    g.add(lantern);

    enableShadows(g);
    tagClickable(g, 'reception-gazebo', refs.clickables);
    root.add(g);
  }

  // เก๊กฮวย (โซนซ้าย)
  {
    const g = new THREE.Group();
    g.position.set(-10.8, 0, 10);
    const p1 = createChrysanthemumPot(mat, 1.25);
    const p2 = createChrysanthemumPot(mat, 1.0);
    p2.position.set(-0.9, 0, 1.1);
    const p3 = createChrysanthemumPot(mat, 1.0);
    p3.position.set(0.8, 0, -1.0);
    g.add(p1, p2, p3);
    enableShadows(g);
    tagClickable(g, 'chrysanthemum-left', refs.clickables);
    root.add(g);
  }

  // คอกหมู (Pig Barn + Fenced Yard + Cute Pigs)
  {
    const g = new THREE.Group();
    g.position.set(-30, 0, 3.5);

    // Grassy paddock
    const yard = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.14, 5.2), mat.grassDark);
    yard.position.set(0.5, 0.07, 0);
    g.add(yard);

    // Red Barn at back-left of pen
    const barn = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.4, 3.2), mat.barnRed);
    barn.position.set(-1.5, 1.3, -0.6);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.65, 1.5, 4), mat.roofTerracotta);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(-1.5, 3.2, -0.6);
    const barnDoor = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.5, 0.12), mat.woodLight);
    barnDoor.position.set(-1.5, 0.9, 1.02);
    const barnWin = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.12), mat.windowNight);
    barnWin.position.set(-1.5, 2.0, 1.02);
    g.add(barn, roof, barnDoor, barnWin);

    // Paddock wooden fence rails
    const fencePosts: [number, number][] = [
      [0.4, -2.3],
      [3.5, -2.3],
      [3.5, 0],
      [3.5, 2.3],
      [0.4, 2.3],
    ];
    fencePosts.forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.05, 0.18), mat.woodWarm);
      post.position.set(px, 0.55, pz);
      g.add(post);
    });
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 0.1), mat.woodLight);
    r1.position.set(1.95, 0.82, 2.3);
    const r2 = r1.clone();
    r2.position.set(1.95, 0.82, -2.3);
    const r3 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 4.7), mat.woodLight);
    r3.position.set(3.5, 0.82, 0);
    g.add(r1, r2, r3);

    // 3 Cute Low-Poly Pigs!
    const pigCoords: [number, number, number][] = [
      [1.7, 0, 0.5],
      [2.5, 0, -0.8],
      [0.9, 0, 1.4],
    ];
    pigCoords.forEach(([px, py, pz], idx) => {
      const pig = new THREE.Group();
      pig.position.set(px, py + 0.52, pz);
      pig.rotation.y = idx * 1.6 - 0.5;

      const body = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.58, 0.56), mat.pigPink);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.44, 0.44), mat.pigPink);
      head.position.set(0.5, 0.08, 0);
      const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.14, 6), mat.pigDark);
      snout.rotation.z = Math.PI / 2;
      snout.position.set(0.76, 0.02, 0);

      for (const [lx, lz] of [
        [-0.25, -0.18],
        [0.25, -0.18],
        [-0.25, 0.18],
        [0.25, 0.18],
      ]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.3, 0.14), mat.pigPink);
        leg.position.set(lx, -0.35, lz);
        pig.add(leg);
      }

      pig.add(body, head, snout);
      refs.animatedAnimals.push({
        mesh: pig,
        baseRotY: pig.rotation.y,
        baseY: pig.position.y,
        phase: idx * 2.1,
        speed: 2.2,
      });
      g.add(pig);
    });

    enableShadows(g);
    tagClickable(g, 'pig-pen', refs.clickables);
    root.add(g);
  }

  // แปลงการใช้ EM (EM-treated Vegetable Plot + Blue Shed + Sunflowers)
  {
    const g = new THREE.Group();
    g.position.set(-18, 0, 3);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.48, 5.4), mat.woodDark);
    frame.position.y = 0.24;
    const soil = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.44, 4.9), mat.soilRich);
    soil.position.y = 0.28;
    g.add(frame, soil);

    // Rows of cabbages, carrots, leafy greens
    for (let rz = -1.7; rz <= 1.7; rz += 1.1) {
      for (let rx = -2.2; rx <= 2.2; rx += 0.9) {
        const isCarrot = Math.abs(rz + 0.6) < 0.2;
        const plant = new THREE.Mesh(
          new THREE.DodecahedronGeometry(isCarrot ? 0.24 : 0.34, 0),
          isCarrot ? mat.fruitOrange : rx > 0 ? mat.foliageBright : mat.foliageGreen
        );
        plant.position.set(rx, 0.66, rz);
        g.add(plant);
      }
    }

    // Mini blue tool shed + sunflowers behind bed
    const shed = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.35, 1.2), mat.tankBlue);
    shed.position.set(-2.3, 0.72, -3.2);
    const shedRoof = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.7, 4), mat.roofGrey);
    shedRoof.rotation.y = Math.PI / 4;
    shedRoof.position.set(-2.3, 1.7, -3.2);
    g.add(shed, shedRoof);

    for (const sx of [0.8, 1.8, 2.6]) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.5, 5), mat.foliageGreen);
      stem.position.set(sx, 0.75, -3.1);
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 8), mat.flowerYellow);
      head.rotation.x = Math.PI / 2;
      head.position.set(sx, 1.55, -3.02);
      g.add(stem, head);
    }

    enableShadows(g);
    tagClickable(g, 'em-plot', refs.clickables);
    root.add(g);
  }

  // ธนาคารจุลินทรีย์ (Twin Bio-Fermentation Towers)
  {
    const g = new THREE.Group();
    g.position.set(-30, 0, -6);

    const pad = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.25, 3.6), mat.pathStone);
    pad.position.y = 0.125;
    g.add(pad);

    for (const tx of [-1.5, 1.5]) {
      // Steel frame legs
      for (const [lx, lz] of [
        [-0.85, -0.85],
        [0.85, -0.85],
        [-0.85, 0.85],
        [0.85, 0.85],
      ]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.8, 0.14), mat.metalSteel);
        leg.position.set(tx + lx, 1.5, lz);
        g.add(leg);
      }
      // Cross brace platform
      const plat = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 2.0), mat.metalDark);
      plat.position.set(tx, 2.85, 0);
      g.add(plat);

      // Large cream fermentation tank
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 2.1, 10), mat.tankCream);
      tank.position.set(tx, 3.95, 0);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.92, 0.35, 10), mat.tankCream);
      top.position.set(tx, 5.15, 0);
      g.add(tank, top);
    }

    // Connecting pipe
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.0, 6), mat.tankBlue);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(0, 3.4, 0.7);
    g.add(pipe);

    enableShadows(g);
    tagClickable(g, 'microbe-bank', refs.clickables);
    root.add(g);
  }

  // บ่อกบ (Frog Pond with Lily Pads & Frogs)
  {
    const g = new THREE.Group();
    g.position.set(-20.5, 0, -6.5);

    const water = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, 0.16, 16), mat.waterPondLight);
    water.position.y = 0.08;
    g.add(water);

    // Rock border
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45 + (i % 3) * 0.12, 0), mat.rockGrey);
      rock.position.set(Math.cos(a) * 3.0, 0.2, Math.sin(a) * 3.0);
      rock.scale.y = 0.65;
      g.add(rock);
    }

    // Lily pads & cute low-poly frogs
    const padCoords: [number, number, boolean][] = [
      [0, 0.2, true],
      [-1.1, -0.7, false],
      [1.2, 0.8, true],
    ];
    padCoords.forEach(([px, pz, hasFrog], idx) => {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 10), mat.foliageBright);
      pad.position.set(px, 0.18, pz);
      g.add(pad);

      if (hasFrog) {
        const frog = new THREE.Group();
        frog.position.set(px, 0.36, pz);
        const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), mat.frogGreen);
        const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 5, 4), mat.wallWhite);
        eyeL.position.set(-0.14, 0.22, 0.14);
        const eyeR = eyeL.clone();
        eyeR.position.set(0.14, 0.22, 0.14);
        frog.add(body, eyeL, eyeR);
        refs.animatedFrogs.push({ mesh: frog, baseY: 0.36, phase: idx * 1.8 });
        g.add(frog);
      }
    });

    enableShadows(g);
    tagClickable(g, 'frog-pond', refs.clickables);
    root.add(g);
  }

  // บ่อปลา (Fish Pond with Dock, Reeds & Swimming Fish)
  {
    const g = new THREE.Group();
    g.position.set(-12.2, 0, -6.5);

    const water = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.16, 16), mat.waterPondDeep);
    water.position.y = 0.08;
    g.add(water);

    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), mat.rockGrey);
      rock.position.set(Math.cos(a) * 2.9, 0.2, Math.sin(a) * 2.9);
      rock.scale.y = 0.65;
      g.add(rock);
    }

    // Small wooden dock & fishing rod
    const dock = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 2.2), mat.woodWarm);
    dock.position.set(0, 0.28, 2.2);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 2.4, 5), mat.woodDark);
    pole.position.set(0.3, 1.15, 1.6);
    pole.rotation.x = -0.65;
    g.add(dock, pole);

    // Swimming colorful fish
    for (let f = 0; f < 3; f++) {
      const fish = new THREE.Group();
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 5), mat.fishOrange);
      body.rotation.x = Math.PI / 2;
      fish.add(body);
      fish.position.set(0, 0.19, 0);
      g.add(fish);
      refs.animatedFish.push({
        mesh: fish,
        center: new THREE.Vector3(0, 0.19, 0),
        radius: 1.1 + f * 0.4,
        speed: 0.9 + f * 0.3,
        phase: f * 2.1,
      });
    }

    enableShadows(g);
    tagClickable(g, 'fish-pond', refs.clickables);
    root.add(g);
  }

  // เล้าไก่ (Chicken Coop + Wire Run + Chickens)
  {
    const g = new THREE.Group();
    g.position.set(-30, 0, -15);

    // Coop house
    const stilts = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.6, 2.2), mat.woodDark);
    stilts.position.set(-1.3, 0.3, 0);
    const house = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.8, 2.4), mat.woodLight);
    house.position.set(-1.3, 1.5, 0);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.3, 4), mat.roofOlive);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(-1.3, 3.0, 0);
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 0.1), mat.windowNight);
    win.position.set(-1.3, 1.6, 1.22);
    g.add(stilts, house, roof, win);

    // Mesh run enclosure on right side
    const runFloor = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.12, 2.6), mat.soilSandy);
    runFloor.position.set(1.6, 0.06, 0);
    const runFrame = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1.4, 2.5), mat.glassGreenhouse);
    runFrame.position.set(1.6, 0.8, 0);
    const runRoof = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.15, 2.7), mat.roofOlive);
    runRoof.position.set(1.6, 1.55, 0);
    g.add(runFloor, runFrame, runRoof);

    // 4 Cute low-poly chickens
    const chookPts: [number, number][] = [
      [1.2, 0.5],
      [2.2, -0.4],
      [1.8, 0.8],
      [0.6, -0.7],
    ];
    chookPts.forEach(([cx, cz], idx) => {
      const chook = new THREE.Group();
      chook.position.set(cx, 0.32, cz);
      chook.rotation.y = idx * 1.4;
      const body = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.24, 0),
        idx % 2 === 0 ? mat.chickenGold : mat.chickenWhite
      );
      const comb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.12), mat.fruitTomato);
      comb.position.set(0.12, 0.25, 0);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 4), mat.fruitOrange);
      beak.rotation.z = -Math.PI / 2;
      beak.position.set(0.26, 0.1, 0);
      chook.add(body, comb, beak);
      refs.animatedAnimals.push({
        mesh: chook,
        baseRotY: chook.rotation.y,
        baseY: 0.32,
        phase: idx * 1.7,
        speed: 3.5,
      });
      g.add(chook);
    });

    enableShadows(g);
    tagClickable(g, 'chicken-coop', refs.clickables);
    root.add(g);
  }

  // แปลงตะไคร้ (โซนซ้าย)
  {
    const g = new THREE.Group();
    g.position.set(-20.5, 0, -16);

    const soil = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, 4.4), mat.soilSandy);
    soil.position.y = 0.11;
    g.add(soil);

    // Lemongrass tufts
    for (let x = -2.0; x <= 2.0; x += 1.0) {
      for (let z = -1.4; z <= 1.4; z += 1.4) {
        for (let b = 0; b < 5; b++) {
          const blade = new THREE.Mesh(new THREE.ConeGeometry(0.12, 1.25, 4), mat.foliageGreen);
          blade.position.set(x + (b - 2) * 0.08, 0.72, z);
          blade.rotation.z = (b - 2) * 0.14;
          blade.rotation.x = (b % 2 === 0 ? 1 : -1) * 0.12;
          g.add(blade);
        }
      }
    }

    // Perimeter fence posts
    for (let fx = -2.6; fx <= 2.6; fx += 1.3) {
      const pBack = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.8, 0.12), mat.wallWhite);
      pBack.position.set(fx, 0.4, -2.1);
      g.add(pBack);
    }

    enableShadows(g);
    tagClickable(g, 'lemongrass-left', refs.clickables);
    root.add(g);
  }

  // แปลงมัน (Sweet Potato Mound Plot)
  {
    const g = new THREE.Group();
    g.position.set(-12, 0, -16);

    const soil = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.26, 4.4), mat.soilRich);
    soil.position.y = 0.13;
    g.add(soil);

    // 3 Soil mounds + purple sweet potatoes + green vines
    for (const mz of [-1.25, 0, 1.25]) {
      const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 4.8, 6), mat.soilRich);
      mound.rotation.z = Math.PI / 2;
      mound.scale.set(0.65, 1, 1);
      mound.position.set(0, 0.26, mz);
      g.add(mound);

      for (const px of [-1.6, 0, 1.6]) {
        const potato = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), mat.fruitPurple);
        potato.scale.set(1.4, 0.75, 0.85);
        potato.position.set(px, 0.42, mz);
        const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), mat.foliageBright);
        leaf.position.set(px + 0.3, 0.56, mz + 0.12);
        g.add(potato, leaf);
      }
    }

    enableShadows(g);
    tagClickable(g, 'sweet-potato', refs.clickables);
    root.add(g);
  }

  // โรงเพาะเห็ด (Red Gambrel Mushroom Barn)
  {
    const g = new THREE.Group();
    g.position.set(-30, 0, -24);

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.25, 5.2), mat.pathStone);
    plinth.position.y = 0.125;
    const body = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.8, 4.6), mat.barnRed);
    body.position.y = 1.65;
    g.add(plinth, body);

    // Gambrel two-tier barn roof
    const lowerRoof = new THREE.Mesh(new THREE.ConeGeometry(4.1, 1.6, 4), mat.roofTerracotta);
    lowerRoof.rotation.y = Math.PI / 4;
    lowerRoof.position.y = 3.7;
    const upperRoof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.3, 4), mat.barnRed);
    upperRoof.rotation.y = Math.PI / 4;
    upperRoof.position.y = 4.65;
    g.add(lowerRoof, upperRoof);

    // Glowing white-framed loft & side windows + double door
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.8, 0.14), mat.woodLight);
    door.position.set(0, 1.15, 2.32);
    const loftWin = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.14), mat.windowNight);
    loftWin.position.set(0, 2.75, 2.32);
    const sideWinL = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.14), mat.windowNight);
    sideWinL.position.set(-1.55, 1.5, 2.32);
    const sideWinR = sideWinL.clone();
    sideWinR.position.set(1.55, 1.5, 2.32);
    g.add(door, loftWin, sideWinL, sideWinR);

    // Cute low-poly mushrooms growing on display rack in front
    for (const mx of [-1.8, -1.3, 1.4, 1.9]) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.35, 6), mat.wallCream);
      stem.position.set(mx, 0.35, 2.85);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.2, 7), mat.tankCream);
      cap.position.set(mx, 0.56, 2.85);
      g.add(stem, cap);
    }

    enableShadows(g);
    tagClickable(g, 'mushroom-house', refs.clickables);
    root.add(g);
  }

  // ==========================================================
  // 4. โซนขวา: ยินดีต้อนรับ, เก๊กฮวย, ต้นมะนาว, ต้นกล้วย, แปลงผัก, ตะไคร้
  // ==========================================================
  // ยินดีต้อนรับ (Welcome Wooden Sign)
  {
    const g = createSignboard(mat, ['ยินดีต้อนรับ'], 3.8, 1.8, 2.8, {
      bg: '#9a6539',
      border: '#5c3518',
      fontSize: 64,
    });
    g.position.set(11.5, 0, 14);
    enableShadows(g);
    tagClickable(g, 'welcome-sign', refs.clickables);
    root.add(g);
  }

  // เก๊กฮวย (โซนขวา)
  {
    const g = new THREE.Group();
    g.position.set(7.5, 0, 11.5);
    const p1 = createChrysanthemumPot(mat, 1.25);
    const p2 = createChrysanthemumPot(mat, 0.95);
    p2.position.set(1.1, 0, 0.9);
    const p3 = createChrysanthemumPot(mat, 0.95);
    p3.position.set(-0.9, 0, 1.2);
    g.add(p1, p2, p3);
    enableShadows(g);
    tagClickable(g, 'chrysanthemum-right', refs.clickables);
    root.add(g);
  }

  // ต้นมะนาว (Lime Trees in Pots)
  {
    const g = new THREE.Group();
    g.position.set(7.5, 0, 5.5);
    const t1 = createLimeTreePot(mat);
    const t2 = createLimeTreePot(mat);
    t2.position.set(0.4, 0, -3.2);
    t2.scale.setScalar(0.88);
    g.add(t1, t2);
    enableShadows(g);
    tagClickable(g, 'lime-trees', refs.clickables);
    root.add(g);
  }

  // ต้นกล้วย (Banana Grove near Stream)
  {
    const g = createBananaCluster(mat, refs);
    g.position.set(20, 0, 12);
    enableShadows(g);
    tagClickable(g, 'banana-trees', refs.clickables);
    root.add(g);

    // Second banana cluster along mid-right bank (decorative + clickable as part of banana grove)
    const g2 = createBananaCluster(mat, refs);
    g2.position.set(28, 0, 0);
    g2.scale.setScalar(0.85);
    enableShadows(g2);
    tagClickable(g2, 'banana-trees', refs.clickables);
    root.add(g2);
  }

  // แปลงผัก (Raised Timber Vegetable Beds + Stone Path + Tomatoes/Cabbages)
  {
    const g = new THREE.Group();
    g.position.set(20, 0, 0);

    // Central stepping stones between the two raised beds
    for (let sz = -2.0; sz <= 2.0; sz += 1.0) {
      const stone = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 0.7), mat.pathStone);
      stone.position.set(0, 0.05, sz);
      g.add(stone);
    }

    for (const bx of [-2.0, 2.0]) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.65, 5.2), mat.woodWarm);
      box.position.set(bx, 0.325, 0);
      const soil = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.12, 4.95), mat.soilRich);
      soil.position.set(bx, 0.66, 0);
      g.add(box, soil);

      // Cabbages & staked tomatoes
      for (let pz = -1.8; pz <= 1.8; pz += 1.2) {
        if (bx > 0 && pz < 0) {
          // Tomato trellis
          const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 5), mat.woodDark);
          stake.position.set(bx, 1.35, pz);
          const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), mat.foliageGreen);
          bush.position.set(bx, 1.2, pz);
          const tom1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 5, 4), mat.fruitTomato);
          tom1.position.set(bx - 0.25, 1.25, pz + 0.28);
          const tom2 = tom1.clone();
          tom2.position.set(bx + 0.25, 1.05, pz - 0.25);
          g.add(stake, bush, tom1, tom2);
        } else {
          const cab = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), mat.foliageBright);
          cab.position.set(bx, 0.9, pz);
          g.add(cab);
        }
      }
    }

    // Back seedling planter bed
    const backBed = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.55, 1.6), mat.woodDark);
    backBed.position.set(0, 0.275, -4.2);
    const backSoil = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.1, 1.35), mat.soilRich);
    backSoil.position.set(0, 0.56, -4.2);
    g.add(backBed, backSoil);
    for (let sx = -2.0; sx <= 2.0; sx += 0.8) {
      const sprout = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), mat.foliageGreen);
      sprout.position.set(sx, 0.78, -4.2);
      g.add(sprout);
    }

    enableShadows(g);
    tagClickable(g, 'vegetable-plot', refs.clickables);
    root.add(g);
  }

  // ตะไคร้ (โซนขวา - Large Fenced Lemongrass Plot)
  {
    const g = new THREE.Group();
    g.position.set(21, 0, -15);

    const soil = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.22, 6.2), mat.soilSandy);
    soil.position.y = 0.11;
    g.add(soil);

    for (let x = -3.0; x <= 3.0; x += 1.5) {
      for (let z = -2.0; z <= 2.0; z += 1.35) {
        for (let b = 0; b < 5; b++) {
          const blade = new THREE.Mesh(new THREE.ConeGeometry(0.13, 1.35, 4), mat.foliageGreen);
          blade.position.set(x + (b - 2) * 0.09, 0.76, z);
          blade.rotation.z = (b - 2) * 0.15;
          g.add(blade);
        }
      }
    }

    // White fence posts along back and sides
    for (let fx = -3.8; fx <= 3.8; fx += 1.25) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, 0.14), mat.wallWhite);
      post.position.set(fx, 0.45, -3.0);
      g.add(post);
    }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.1, 0.08), mat.wallWhite);
    rail.position.set(0, 0.75, -3.0);
    g.add(rail);

    enableShadows(g);
    tagClickable(g, 'lemongrass-right', refs.clickables);
    root.add(g);
  }

  scene.add(root);
}
