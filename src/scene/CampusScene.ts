import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CAMPUS_LOCATIONS, CampusLocation, OVERVIEW_CAMERA } from '../data/locations';
import { createMaterialPalette, MaterialPalette } from './materials';
import { buildAllLandmarks, buildCampusEnvironment, SceneDynamicRefs } from './builders';

// Pre-allocated scratch math helpers (zero GC in render loop)
const _projVec = new THREE.Vector3();
const _skyColor = new THREE.Color();
const _horizonColor = new THREE.Color();
const _sunColor = new THREE.Color();
const _hemiSky = new THREE.Color();
const _hemiGround = new THREE.Color();

const COLOR_DAWN = new THREE.Color(0xfdba74);
const COLOR_DAY = new THREE.Color(0x93d5ff);
const COLOR_DUSK = new THREE.Color(0xfb7185);
const COLOR_NIGHT = new THREE.Color(0x0f172a);

const SUN_DAY = new THREE.Color(0xfff5e0);
const SUN_WARM = new THREE.Color(0xff9e5e);
const MOON_COOL = new THREE.Color(0x93c5fd);

const HEMI_DAY_SKY = new THREE.Color(0xbbe6ff);
const HEMI_NIGHT_SKY = new THREE.Color(0x283a61);
const HEMI_DAY_GND = new THREE.Color(0x6b8e4e);
const HEMI_NIGHT_GND = new THREE.Color(0x16212c);

export interface ProjectedLabel {
  id: string;
  x: number;
  y: number;
  visible: boolean;
  distance: number;
}

export interface CampusSceneCallbacks {
  onSelectLocation: (locId: string) => void;
  onProjectLabels: (labels: ProjectedLabel[]) => void;
  onContextLost?: () => void;
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export class CampusScene {
  private container: HTMLElement;
  private callbacks: CampusSceneCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private mat: MaterialPalette;
  private refs: SceneDynamicRefs;

  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private stars: THREE.Points;
  private starsMat: THREE.PointsMaterial;
  private moonMesh: THREE.Mesh;
  private moonMat: THREE.MeshBasicMaterial;
  private sunMesh: THREE.Mesh;
  private sunMat: THREE.MeshBasicMaterial;
  private envRT: THREE.WebGLRenderTarget;

  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;

  // Camera transition state
  private flying = false;
  private targetCamPos = new THREE.Vector3(...OVERVIEW_CAMERA.position);
  private targetLookAt = new THREE.Vector3(...OVERVIEW_CAMERA.target);

  // Day/Night state
  private currentHour = 13.5;
  private targetHour = 13.5;
  private nightFactor = 0;

  // Raycasting state
  private raycaster = new THREE.Raycaster();
  private pointerDownPos = { x: 0, y: 0 };
  private ndc = new THREE.Vector2();
  private projectedLabels: ProjectedLabel[];

  constructor(container: HTMLElement, callbacks: CampusSceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x93d5ff);
    this.scene.fog = new THREE.FogExp2(0x93d5ff, 0.0055);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(46, width / height, 0.5, 320);
    this.camera.position.set(...OVERVIEW_CAMERA.position);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(...OVERVIEW_CAMERA.target);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.065;
    this.controls.screenSpacePanning = false;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.07;
    this.controls.minPolarAngle = 0.12;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 105;
    this.controls.rotateSpeed = 0.85;
    this.controls.zoomSpeed = 0.95;
    this.controls.panSpeed = 0.85;
    this.controls.addEventListener('start', () => {
      this.flying = false;
    });

    // Lighting Rig
    this.hemiLight = new THREE.HemisphereLight(0xbbe6ff, 0x6b8e4e, 0.78);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff5e0, 1.55);
    this.sunLight.position.set(28, 46, 26);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 150;
    const d = 48;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);

    // Celestial Sun & Moon discs
    this.sunMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, fog: false });
    this.sunMesh = new THREE.Mesh(new THREE.SphereGeometry(3.5, 12, 10), this.sunMat);
    this.scene.add(this.sunMesh);

    this.moonMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0,
      fog: false,
    });
    this.moonMesh = new THREE.Mesh(new THREE.SphereGeometry(2.6, 12, 10), this.moonMat);
    this.scene.add(this.moonMesh);

    // Starfield dome
    const starCount = 260;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.42;
      const r = 135;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) + 10;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.starsMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 1.3,
      transparent: true,
      opacity: 0,
      fog: false,
    });
    this.stars = new THREE.Points(starGeo, this.starsMat);
    this.scene.add(this.stars);

    // Build Low-Poly Campus
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.mat = createMaterialPalette(maxAniso, this.isSoftwareGl);
    this.refs = {
      clickables: [],
      nightPointLights: [],
      animatedFish: [],
      animatedFrogs: [],
      animatedAnimals: [],
      swayingFoliage: [],
    };
    buildCampusEnvironment(this.scene, this.mat, this.refs);
    buildAllLandmarks(this.scene, this.mat, this.refs);

    this.projectedLabels = CAMPUS_LOCATIONS.map((loc) => ({
      id: loc.id,
      x: 0,
      y: 0,
      visible: false,
      distance: 0,
    }));

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.applyTimeOfDay(this.currentHour);
    this.bindEvents();
    this.tick();
  }

  private onResize = () => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private onPointerDown = (e: PointerEvent) => {
    this.pointerDownPos.x = e.clientX;
    this.pointerDownPos.y = e.clientY;
  };

  private onPointerUp = (e: PointerEvent) => {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.ndc, this.camera);
    const hits = this.raycaster.intersectObjects(this.refs.clickables, true);
    if (hits.length > 0) {
      const locId = hits[0].object.userData.locationId as string | undefined;
      if (locId) {
        this.focusLocation(locId);
        this.callbacks.onSelectLocation(locId);
      }
    }
  };

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onContextLost?.();
  };

  private bindEvents() {
    window.addEventListener('resize', this.onResize);
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDown);
    dom.addEventListener('pointerup', this.onPointerUp);
    dom.addEventListener('webglcontextlost', this.onContextLost);
  }

  public setTimeOfDay(hour: number) {
    this.targetHour = THREE.MathUtils.clamp(hour, 5, 23.5);
  }

  public focusLocation(locId: string) {
    const loc: CampusLocation | undefined = CAMPUS_LOCATIONS.find((l) => l.id === locId);
    if (!loc) return;
    const [px, py, pz] = loc.position;
    const [tx, ty, tz] = loc.targetOffset ?? [0, 1.5, 0];
    const [cx, cy, cz] = loc.cameraOffset;

    this.targetLookAt.set(px + tx, py + ty, pz + tz);
    this.targetCamPos.set(px + cx, py + cy, pz + cz);
    this.flying = true;
  }

  public resetOverview() {
    this.targetLookAt.set(...OVERVIEW_CAMERA.target);
    this.targetCamPos.set(...OVERVIEW_CAMERA.position);
    this.flying = true;
  }

  private applyTimeOfDay(hour: number) {
    // Normalize day arc: 6.0 (sunrise) -> 12.0 (noon) -> 18.0 (sunset) -> 22.0 (night)
    const dayProgress = (hour - 6) / 12; // 0 at 6am, 0.5 at noon, 1 at 6pm
    const sunElev = Math.sin(THREE.MathUtils.clamp(dayProgress, 0, 1) * Math.PI);

    // Night factor: 0 during bright day (8:00-16:30), ramps smoothly 16:30-19:30 and 5:00-7:30
    let night = 0;
    if (hour >= 16.5) {
      night = THREE.MathUtils.smoothstep(hour, 16.5, 19.2);
    } else if (hour <= 7.5) {
      night = 1 - THREE.MathUtils.smoothstep(hour, 5.2, 7.5);
    }
    this.nightFactor = night;

    // Sky & Fog color interpolation
    if (hour < 8.5) {
      const t = THREE.MathUtils.smoothstep(hour, 5.2, 8.5);
      _skyColor.copy(COLOR_NIGHT).lerp(COLOR_DAWN, Math.min(t * 2, 1)).lerp(COLOR_DAY, Math.max((t - 0.35) / 0.65, 0));
    } else if (hour <= 16.2) {
      _skyColor.copy(COLOR_DAY);
    } else if (hour <= 19.2) {
      const t = (hour - 16.2) / 3.0;
      _skyColor.copy(COLOR_DAY).lerp(COLOR_DUSK, Math.min(t * 1.6, 1)).lerp(COLOR_NIGHT, Math.max((t - 0.45) / 0.55, 0));
    } else {
      _skyColor.copy(COLOR_NIGHT);
    }

    (this.scene.background as THREE.Color).copy(_skyColor);
    if (this.scene.fog instanceof THREE.FogExp2) {
      _horizonColor.copy(_skyColor);
      this.scene.fog.color.copy(_horizonColor);
      this.scene.fog.density = THREE.MathUtils.lerp(0.0048, 0.0068, night);
    }

    // Sun & Moon positions
    const sunAngle = (dayProgress - 0.5) * Math.PI;
    const sx = Math.sin(sunAngle) * 75;
    const sy = Math.max(Math.cos(sunAngle) * 65, -20);
    this.sunMesh.position.set(sx, sy, -45);
    this.sunMesh.visible = sy > -5;

    const moonY = THREE.MathUtils.lerp(-18, 54, night);
    this.moonMesh.position.set(-40, moonY, -55);
    this.moonMat.opacity = night;
    this.starsMat.opacity = THREE.MathUtils.clamp((night - 0.25) / 0.75, 0, 0.9);

    // Directional light switches seamlessly from Sun to soft Moonlight
    if (night < 0.75) {
      this.sunLight.position.set(THREE.MathUtils.clamp(sx, -45, 45), Math.max(sy, 16), 24);
      const warmMix = THREE.MathUtils.clamp(1 - sunElev * 1.6, 0, 1);
      _sunColor.copy(SUN_DAY).lerp(SUN_WARM, warmMix);
      this.sunLight.color.copy(_sunColor);
      this.sunLight.intensity = THREE.MathUtils.lerp(1.6, 0.35, night);
    } else {
      this.sunLight.position.set(-25, 40, -25);
      this.sunLight.color.copy(MOON_COOL);
      this.sunLight.intensity = 0.42;
    }

    // Hemisphere Fill Light
    _hemiSky.copy(HEMI_DAY_SKY).lerp(HEMI_NIGHT_SKY, night);
    _hemiGround.copy(HEMI_DAY_GND).lerp(HEMI_NIGHT_GND, night);
    this.hemiLight.color.copy(_hemiSky);
    this.hemiLight.groundColor.copy(_hemiGround);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.82, 0.42, night);

    // Building Windows, Street Lamps, Fairy Lights, PointLights & Fireflies
    const lampGlow = THREE.MathUtils.smoothstep(night, 0.3, 0.85);
    this.mat.windowNight.emissiveIntensity = lampGlow * 2.2;
    this.mat.lampBulb.emissiveIntensity = 0.1 + lampGlow * 2.8;
    this.mat.fairyLight.emissiveIntensity = 0.1 + lampGlow * 2.5;

    this.refs.nightPointLights.forEach((pl) => {
      pl.intensity = lampGlow * 22;
    });

    if (this.refs.fireflies) {
      (this.refs.fireflies.material as THREE.PointsMaterial).opacity = lampGlow * 0.85;
    }

    // Adjust environment intensity slightly at night so shadows & warm lights pop
    this.scene.environmentIntensity = THREE.MathUtils.lerp(0.75, 0.24, night);
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private tick = () => {
    if (this.disposed) return;

    const delta = Math.min(this.clock.getDelta(), 0.1);
    const elapsed = this.clock.getElapsedTime();

    // Smooth Time-of-Day transition
    if (Math.abs(this.currentHour - this.targetHour) > 0.005) {
      this.currentHour = THREE.MathUtils.damp(this.currentHour, this.targetHour, 8, delta);
      this.applyTimeOfDay(this.currentHour);
    }

    // Smooth Camera Fly-To Damping
    if (this.flying) {
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.targetCamPos.x, 5.5, delta);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.targetCamPos.y, 5.5, delta);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.targetCamPos.z, 5.5, delta);

      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.targetLookAt.x, 6.0, delta);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.targetLookAt.y, 6.0, delta);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.targetLookAt.z, 6.0, delta);

      if (
        this.camera.position.distanceTo(this.targetCamPos) < 0.08 &&
        this.controls.target.distanceTo(this.targetLookAt) < 0.08
      ) {
        this.flying = false;
      }
    }

    this.controls.update();

    // Gentle Life Animations
    this.refs.animatedFish.forEach((f) => {
      const a = elapsed * f.speed + f.phase;
      f.mesh.position.x = Math.cos(a) * f.radius;
      f.mesh.position.z = Math.sin(a) * f.radius;
      f.mesh.rotation.y = -a + Math.PI / 2;
    });

    this.refs.animatedFrogs.forEach((fr) => {
      fr.mesh.position.y = fr.baseY + Math.max(0, Math.sin(elapsed * 2.4 + fr.phase)) * 0.12;
    });

    this.refs.animatedAnimals.forEach((an) => {
      an.mesh.position.y = an.baseY + Math.abs(Math.sin(elapsed * an.speed + an.phase)) * 0.06;
      an.mesh.rotation.y = an.baseRotY + Math.sin(elapsed * 0.8 + an.phase) * 0.25;
    });

    this.refs.swayingFoliage.forEach((sf) => {
      sf.mesh.rotation.z = sf.baseRotZ + Math.sin(elapsed * 1.4 + sf.phase) * 0.045;
    });

    if (this.refs.fireflies && this.nightFactor > 0.25) {
      this.refs.fireflies.rotation.y = elapsed * 0.04;
      this.refs.fireflies.position.y = Math.sin(elapsed * 1.2) * 0.25;
    }

    this.renderer.render(this.scene, this.camera);

    // Project 3D Thai Building Labels to 2D Screen Coordinates
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    for (let i = 0; i < CAMPUS_LOCATIONS.length; i++) {
      const loc = CAMPUS_LOCATIONS[i];
      _projVec.set(
        loc.position[0] + loc.labelOffset[0],
        loc.position[1] + loc.labelOffset[1],
        loc.position[2] + loc.labelOffset[2]
      );
      const dist = _projVec.distanceTo(this.camera.position);
      _projVec.project(this.camera);

      const inFront = _projVec.z >= -1 && _projVec.z <= 1;
      const sx = ((_projVec.x + 1) / 2) * width;
      const sy = ((-_projVec.y + 1) / 2) * height;
      const inBounds = sx >= -120 && sx <= width + 120 && sy >= -60 && sy <= height + 60;

      const out = this.projectedLabels[i];
      out.x = sx;
      out.y = sy;
      out.visible = inFront && inBounds;
      out.distance = dist;
    }
    this.callbacks.onProjectLabels(this.projectedLabels);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.onResize);
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('pointerup', this.onPointerUp);
    dom.removeEventListener('webglcontextlost', this.onContextLost);

    this.controls.dispose();
    this.envRT.dispose();
    this.mat.dispose();
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).geometry.dispose();
      }
    });
    this.renderer.dispose();
    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}
