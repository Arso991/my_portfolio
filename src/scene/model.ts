// The 3D objects: the device with its screen, the sheets of each site, the phone, the lights.
import {
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  Euler,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PCFShadowMap,
  PMREMGenerator,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  Texture,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
  type MeshPhysicalMaterialParameters,
} from "three";
import { FIRST_PROJECT } from "../data/projects";
import type { SiteAssets } from "./assets";
import { edged, plain, slab, spread, toModel } from "./geometry";
import { blend, clamp, lerp } from "./math";
import type { Counts, Pose } from "./poses";
import {
  LOGO_H,
  LOGO_W,
  PAGE_H,
  PAGE_W,
  PLATE_H,
  PLATE_W,
  createSheet,
  paintLogo,
  paintPlan,
  paintPlate,
  type Palette,
} from "./textures";
import type { Turn } from "./turn";

/** Centre and size of a slot, in window pixels. */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** What each part follows in the pose: device, plan, sheet or text. */
type Kind = "base" | "plan" | "sheet" | "text";

interface Part {
  mesh: Mesh<BufferGeometry, MeshPhysicalMaterial>;
  kind: Kind;
  index: number;
  z: number;
}

interface Site {
  assets: SiteAssets;
  parts: Part[];
  counts: Counts;
  plan: CanvasTexture;
  phone: Texture;
  textures: Texture[];
}

const SHADE = 0.34;

export class Model {
  readonly counts = (): Counts => this.site?.counts ?? { d: 0, c: 0, rise: [] };

  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera();
  private readonly sun = new DirectionalLight("#fff", 1.45);
  private readonly group = new Group();
  private readonly floor = new Group();
  private readonly device: Part[] = [];
  private readonly sites = new Map<string, Site>();
  private site: Site | null = null;

  private readonly frame: Part;
  private readonly cover: Part;
  private readonly pane: Mesh<BufferGeometry, MeshBasicMaterial[]>;
  private readonly shade: Mesh<PlaneGeometry, MeshBasicMaterial>;
  private readonly phone = new Group();
  private readonly phoneBody: Mesh<BufferGeometry, MeshStandardMaterial>;
  private readonly phoneScreen: Mesh<BufferGeometry, MeshPhysicalMaterial>;
  private readonly phoneLogo: Mesh<BufferGeometry, MeshStandardMaterial>;

  private readonly plate = createSheet(PLATE_W, PLATE_H);
  private readonly logo = createSheet(LOGO_W, LOGO_H);
  private readonly plateTexture = this.texture(this.plate);
  private readonly logoTexture = this.texture(this.logo);
  private readonly planScale: number;

  private readonly euler = new Euler();
  private readonly vector = new Vector3();
  private width = 1;
  private height = 1;
  private palette: Palette;

  constructor(canvas: HTMLCanvasElement, palette: Palette) {
    this.palette = palette;
    this.planScale = window.innerWidth <= 860 ? 1 : 1.3;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.scene.add(this.group, this.floor);
    this.light();

    // The device: technical plate, ivory frame, back cover with the logo.
    this.device.push(
      this.part(spread(slab(-45, -45, PLATE_W, PLATE_H, 44, 14), PLATE_W, PLATE_H), "base", 0, -14, 0, {
        map: this.plateTexture,
        roughness: 0.4,
      }),
    );
    const window_ = { w: 1606, h: 1006, r: 18 };
    this.frame = this.part(slab(-45, -45, PLATE_W, PLATE_H, 44, 26, window_), "base", 0, 0, 1, { roughness: 0.5 });
    this.cover = this.part(slab(-45, -45, PLATE_W, PLATE_H, 44, 36), "base", 0, -50, 0, { roughness: 0.5 });
    this.device.push(
      this.frame,
      this.cover,
      this.part(new PlaneGeometry(900, 341).rotateY(Math.PI), "base", 0, -51, 0.5, {
        map: this.logoTexture,
        alphaTest: 0.02,
      }),
    );

    // The glass sheet that carries the texts.
    const glass = () => new MeshBasicMaterial({ transparent: true, depthWrite: false });
    this.pane = new Mesh(slab(0, 0, PAGE_W, PAGE_H, 14, 5), [glass(), glass()]);
    this.pane.renderOrder = 29;
    this.group.add(this.pane);

    // The phone: body, screen, logo on the back.
    this.phoneBody = new Mesh(
      slab(PAGE_W / 2 - 211, PAGE_H / 2 - 416, 422, 832, 58, 34),
      new MeshStandardMaterial({ roughness: 0.3, metalness: 0.2, transparent: true }),
    );
    this.phoneScreen = new Mesh(
      spread(slab(PAGE_W / 2 - 195, PAGE_H / 2 - 400, 390, 800, 44, 3), 390, 800),
      new MeshPhysicalMaterial({ transparent: true, roughness: 0.5, specularIntensity: 0.12 }),
    );
    this.phoneScreen.position.z = 32.5;
    this.phoneLogo = new Mesh(
      new PlaneGeometry(320, 121).rotateY(Math.PI),
      new MeshStandardMaterial({ map: this.logoTexture, transparent: true, alphaTest: 0.02 }),
    );
    this.phoneLogo.position.z = -0.8;
    [this.phoneBody, this.phoneScreen, this.phoneLogo].forEach((mesh, i) => {
      mesh.renderOrder = 60 + i;
      mesh.castShadow = mesh.receiveShadow = i === 0;
      this.phone.add(mesh);
    });
    this.group.add(this.phone);

    // The pool of shade under the device.
    this.shade = new Mesh(
      new PlaneGeometry(3350, 2650),
      new MeshBasicMaterial({ map: this.texture(softSpot()), transparent: true, depthWrite: false }),
    );
    this.shade.renderOrder = -1;
    this.floor.add(this.shade);
  }

  /** A soft studio: pale walls, one large light above, one on the left, and the sun that casts the shadows. */
  private light() {
    const studio = new Scene();
    studio.background = new Color(0.62, 0.65, 0.7);
    const lamps = [
      [9, 9, 0, 9, 3, 2.3],
      [5, 9, -9, 2, 4, 1.9],
      [4, 7, 9, 0, 5, 0.9],
    ];
    for (const [w, h, x, y, z, power] of lamps) {
      const lamp = new Mesh(
        new PlaneGeometry(w, h),
        new MeshBasicMaterial({ color: new Color(power, power, power), side: DoubleSide }),
      );
      lamp.position.set(x, y, z);
      lamp.lookAt(0, 0, 0);
      studio.add(lamp);
    }
    const generator = new PMREMGenerator(this.renderer);
    this.scene.environment = generator.fromScene(studio, 0.035).texture;
    this.scene.environmentIntensity = 0.72;
    generator.dispose();
    disposeTree(studio);

    const { shadow } = this.sun;
    this.sun.castShadow = true;
    shadow.mapSize.set(2048, 2048);
    shadow.radius = 5;
    shadow.normalBias = 1.2;
    shadow.bias = -0.0006;
    this.scene.add(this.sun, this.sun.target);
  }

  private texture(source: HTMLCanvasElement | HTMLImageElement) {
    const texture = new CanvasTexture(source as HTMLCanvasElement);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }

  private part(
    geometry: BufferGeometry,
    kind: Kind,
    index: number,
    z: number,
    order: number,
    look: MeshPhysicalMaterialParameters,
  ): Part {
    const material = new MeshPhysicalMaterial({ roughness: 0.55, metalness: 0, transparent: true, ...look });
    if (material.map) {
      material.emissiveMap = material.map;
      material.emissive = new Color(0);
    }
    const mesh = new Mesh(geometry, material);
    mesh.renderOrder = order;
    mesh.castShadow = mesh.receiveShadow = true;
    this.group.add(mesh);
    return { mesh, kind, index, z };
  }

  /** Turns one peeled site into 3D sheets, the first time it is needed. */
  addSite(assets: SiteAssets) {
    if (this.sites.has(assets.id)) return;
    const { blocks, texts } = assets.layout;
    const levels = assets.levels.map((image) => this.texture(image));
    const text = this.texture(assets.text);
    const phone = this.texture(assets.phone);
    const planCanvas = createSheet(PAGE_W * this.planScale, PAGE_H * this.planScale);
    paintPlan(planCanvas, assets.layout, this.palette);
    const plan = this.texture(planCanvas);

    const parts: Part[] = [];
    const rise = [0];
    const full = (thickness: number) =>
      edged(plain(spread(slab(0, 0, PAGE_W, PAGE_H, 14, thickness), PAGE_W, PAGE_H), 10, 10));
    parts.push(this.part(full(9), "plan", 0, 1, 2, { vertexColors: true, map: plan }));
    parts.push(this.part(full(6), "sheet", 0, 12, 3, { vertexColors: true, map: levels[0] }));

    blocks.forEach((b, i) => {
      const corner = (b.x < 4 || b.x + b.w > PAGE_W - 4) && (b.y < 4 || b.y + b.h > PAGE_H - 4);
      const sheet = spread(slab(b.x, b.y, b.w, b.h, Math.max(b.r, corner ? 14 : 3), 9), PAGE_W, PAGE_H);
      const geometry = edged(plain(sheet, b.x + b.w / 2, b.y + Math.min(8, b.h / 2)));
      const order = 3 + b.l * 0.01 + i * 0.0001;
      const look = { vertexColors: true, map: levels[b.l] };
      parts.push(this.part(geometry, "sheet", i + 1, 18 + (b.l - 1) * 10, order, look));
      rise.push(26 + (b.l - 1) * 40);
    });

    texts.forEach((b, i) => {
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;
      const [x, y] = toModel(cx, cy);
      const under = blocks.filter((q) => cx > q.x && cx < q.x + q.w && cy > q.y && cy < q.y + q.h);
      const top = Math.max(18, ...under.map((q) => 18 + (q.l - 1) * 10 + 9)) + 1.5;
      const geometry = spread(new PlaneGeometry(b.w, b.h).translate(x, y, 0), PAGE_W, PAGE_H);
      const look = { map: text, alphaTest: 0.03, side: DoubleSide, roughness: 0.8 };
      const part = this.part(geometry, "text", i, top, 30 + i, look);
      part.mesh.receiveShadow = false;
      parts.push(part);
    });

    for (const { mesh } of parts) mesh.visible = false;
    this.sites.set(assets.id, {
      assets,
      parts,
      counts: { d: blocks.length + 1, c: texts.length, rise },
      plan,
      phone,
      textures: [...levels, text, phone, plan],
    });
  }

  /** Puts a site on the model at once. */
  show(id: string) {
    const next = this.sites.get(id);
    if (!next || next === this.site) return;
    if (this.site) {
      for (const { mesh } of this.site.parts) mesh.visible = false;
      // Hidden sites give their images back to the graphics card, except the one the method needs again.
      if (this.site.assets.id !== FIRST_PROJECT) this.site.textures.forEach((texture) => texture.dispose());
    }
    this.site = next;
    const { material } = this.phoneScreen;
    material.map = material.emissiveMap = next.phone;
  }

  /** Repaints everything that depends on the theme or on the language. */
  async paint(palette: Palette) {
    this.palette = palette;
    const { main, night, shell, dark } = palette;
    const ivory = dark ? blend(shell, night, 0.16) : shell;
    this.frame.mesh.material.color.set(ivory);
    this.cover.mesh.material.color.set(main);
    this.phoneBody.material.color.set(dark ? ivory : "#17171d");
    this.pane.material[0].color.set(blend(main, "#ffffff", 0.22));
    this.pane.material[1].color.set(main);
    this.shade.material.color.set(dark ? "#04030b" : blend(main, "#3b3850", 0.7));

    paintPlate(this.plate, palette);
    this.plateTexture.needsUpdate = true;
    for (const { assets, plan } of this.sites.values()) {
      paintPlan(plan.image as HTMLCanvasElement, assets.layout, palette);
      plan.needsUpdate = true;
    }
    try {
      await paintLogo(this.logo, palette);
      this.logoTexture.needsUpdate = true;
    } catch (error) {
      console.warn(error); // only the back of the device is without its logo
    }
  }

  resize(width: number, height: number, pixelRatio: number) {
    this.width = width;
    this.height = height;
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(width, height, false);
    const { camera } = this;
    camera.fov = 20;
    camera.aspect = width / height;
    // At this distance, one unit on the plane z = 0 is one pixel.
    camera.position.set(0, 0, height / 2 / Math.tan((camera.fov * Math.PI) / 360));
    camera.near = 100;
    camera.far = camera.position.z * 2 + 2000;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(); // the labels are placed before the next picture is drawn
  }

  /**
   * Places everything for one picture.
   * look: the lean towards the pointer. phoneLight: 0 the phone's screen is off, 1 it is on.
   */
  pose(pose: Pose, box: Box, turn: Turn, look: { x: number; y: number }, phoneLight: number) {
    const s = pose;
    const { euler, vector, group, floor, sun } = this;
    const rx = s.rx + look.y * 0.12;
    const ry = s.ry + look.x * 0.24;
    euler.set(rx, ry, s.rz);
    floor.rotation.copy(euler);

    // Fit the turned box inside the slot, whatever the pose.
    const limits = () => {
      const [halfW, halfH] = [s.hw, s.hh];
      for (let i = 0; i < 8; i++) {
        vector.set(i & 1 ? halfW : -halfW, i & 2 ? halfH : -halfH, i & 4 ? s.z1 : s.z0).applyEuler(euler);
        x0 = Math.min(x0, vector.x);
        x1 = Math.max(x1, vector.x);
        y0 = Math.min(y0, vector.y);
        y1 = Math.max(y1, vector.y);
      }
    };
    let [x0, x1, y0, y1] = [1e9, -1e9, 1e9, -1e9];
    limits();
    if (turn.loose > 0.001) {
      // Being turned: keep one size that fits every angle of the full turn.
      const near = [x0, x1, y0, y1];
      [x0, x1, y0, y1] = [1e9, -1e9, 1e9, -1e9];
      for (let i = 0; i < 12; i++) {
        const angle = (i * Math.PI) / 6;
        euler.set(rx + turn.tip, ry + angle * (1 - s.tt), s.rz + angle * s.tt);
        limits();
      }
      x0 = lerp(near[0], x0, turn.loose);
      x1 = lerp(near[1], x1, turn.loose);
      y0 = lerp(near[2], y0, turn.loose);
      y1 = lerp(near[3], y1, turn.loose);
    }
    euler.set(rx + turn.tip, ry + turn.spin * (1 - s.tt), s.rz + turn.spin * s.tt);
    group.rotation.copy(euler);
    const scale = Math.min(box.w / (x1 - x0), box.h / (y1 - y0)) * 0.97;
    group.scale.setScalar(scale);
    group.position.set(
      box.x - this.width / 2 - (scale * (x0 + x1)) / 2,
      this.height / 2 - box.y - (scale * (y0 + y1)) / 2,
      0,
    );
    floor.scale.copy(group.scale);
    floor.position.copy(group.position);

    for (const part of [...this.device, ...(this.site?.parts ?? [])]) {
      let z = s.baseZ;
      let a = s.baseA;
      if (part.kind === "plan") [z, a] = [s.planZ, s.planA];
      if (part.kind === "sheet") [z, a] = [s.dZ[part.index], s.dA[part.index]];
      if (part.kind === "text") [z, a] = [s.cZ[part.index], s.cA[part.index]];
      const { mesh } = part;
      const { material } = mesh;
      mesh.visible = a > 0.01;
      mesh.position.z = part.z + z;
      mesh.castShadow = a > 0.6;
      material.opacity = a;
      if (material.emissiveMap) {
        const lit = part.kind === "base" ? 0 : s.lit;
        material.specularIntensity = 1 - lit;
        material.color.setScalar(1 - lit);
        material.emissive.setScalar(lit);
      }
    }

    const glass = clamp((s.cZ[0] - 900) / 300) * s.cA[0];
    this.pane.visible = glass > 0.01;
    this.pane.position.z = s.cZ[0] + 8;
    this.pane.material[0].opacity = 0.7 * glass;
    this.pane.material[1].opacity = 0.9 * glass;

    this.phone.visible = s.pA > 0.01;
    this.phone.position.set(s.px, s.py, s.pz);
    for (const { material } of [this.phoneBody, this.phoneScreen, this.phoneLogo]) material.opacity = s.pA;
    this.phoneBody.castShadow = s.pA > 0.6;
    this.phoneScreen.material.color.setScalar(0.01);
    this.phoneScreen.material.emissive.setScalar(0.99 * phoneLight);

    const flat = 1 - clamp(-s.rx / 0.6);
    this.shade.position.set(lerp(20, 60, flat), lerp(-20, -70, flat), s.z0 - lerp(210, 120, flat));
    this.shade.material.opacity = SHADE * s.wall;

    // The light follows the model, so that the shadow stays sharp.
    const reach = Math.hypot(box.w, box.h) * 0.62;
    sun.target.position.set(box.x - this.width / 2, this.height / 2 - box.y, 0);
    sun.position.copy(sun.target.position).add(vector.set(-0.5, 1, 0.95).normalize().multiplyScalar(reach * 2.2));
    const eye = sun.shadow.camera;
    if (Math.abs(eye.right - reach) > 1) {
      eye.left = eye.bottom = -reach;
      eye.right = eye.top = reach;
      eye.near = reach * 0.3;
      eye.far = reach * 4.4;
      eye.updateProjectionMatrix();
    }
    group.updateMatrixWorld();
  }

  /** Window position of the right-hand corner of a layer, where its label goes. */
  corner(halfW: number, halfH: number, z: number): { x: number; y: number } {
    let best = { x: -Infinity, y: 0 };
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const { x, y } = this.vector
          .set(sx * halfW, sy * halfH, z)
          .applyMatrix4(this.group.matrixWorld)
          .project(this.camera);
        if (x > best.x) best = { x, y };
      }
    }
    return { x: (best.x * 0.5 + 0.5) * this.width, y: (0.5 - best.y * 0.5) * this.height };
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    disposeTree(this.scene);
    for (const site of this.sites.values()) site.textures.forEach((texture) => texture.dispose());
    this.scene.environment?.dispose();
    this.sun.dispose();
    this.renderer.dispose();
  }
}

/** A white rounded patch with very soft edges. */
function softSpot(): HTMLCanvasElement {
  const canvas = createSheet(512, 512);
  const g = canvas.getContext("2d")!;
  g.shadowColor = "#fff";
  g.shadowBlur = 90;
  g.shadowOffsetX = 1000; // only the shadow falls inside the canvas
  g.fillRect(126 - 1000, 150, 260, 212);
  return canvas;
}

function disposeTree(scene: Scene) {
  scene.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    object.geometry.dispose();
    for (const material of [object.material].flat() as (Material & { map?: Texture | null })[]) {
      material.map?.dispose();
      material.dispose();
    }
  });
}
