"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

import { createSkillIconTexture, skillIcons } from "./skillIcons";

interface GlassUniverseProps {
  onStarted?: () => void;
  onAssembled?: () => void;
  replayRef?: { current: (() => void) | null };
  /** Light up a few glass shards with icons of what I do (code, apps, cloud...). */
  showSkillIcons?: boolean;
  /**
   * "blue": brand-tinted glass. "green": like real float glass (matches the
   * About shards), clear faces with sea green gathering in thick glass.
   */
  tint?: "blue" | "green";
}

/* Per-tint glass colours, in the order the glass variants are made:
   default, warm accent, thick, thin, icon. */
const TINTS = {
  blue: {
    base: ["#e6f3ff", "#ffe5ec", "#d8ecff", "#f0f6ff", "#eaf6ff"],
    attenuation: ["#48B8FF", "#F47F9A", "#48B8FF", "#48B8FF", "#48B8FF"],
    attenuationScale: 1,
    backdrop: "#ffffff",
  },
  green: {
    base: ["#eef9f3", "#f2fbf5", "#e3f4ea", "#f5fcf8", "#eefaf4"],
    attenuation: ["#8fdcb8", "#a9e4c2", "#7fd4ad", "#8fdcb8", "#8fdcb8"],
    attenuationScale: 1.1,
    // Pulls the refracted blue backdrop toward a neutral grey-green.
    backdrop: "#b4d2c4",
  },
} as const;

type GlassShard = {
  batch: THREE.BatchedMesh;
  instanceId: number;
  start: THREE.Vector3;
  target: THREE.Vector3;
  startRotation: THREE.Quaternion;
  targetRotation: THREE.Quaternion;
  shatterPosition: THREE.Vector3;
  shatterRotation: THREE.Quaternion;
  shatterScale: number;
  initialScale: number;
  finalScale: number;
  delay: number;
};

/* ---------- Brand palette (from globals.css) ---------- */
const BRAND = {
  background: "#203B59",
  surface: "#375270",
  accent: "#48B8FF",
  ruby: "#F47F9A",
  ice: "#EAF8FF",
  foreground: "#F0F6FF",
};

/* ---------- Procedural textures ---------- */

// Brand-colored backdrop behind the glass so refraction has something to bend.
function createBackdropTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  const base = ctx.createLinearGradient(0, 0, 1024, 512);
  base.addColorStop(0, BRAND.background);
  base.addColorStop(0.5, BRAND.surface);
  base.addColorStop(1, BRAND.background);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1024, 512);

  const orbs: [number, number, number, string][] = [
    [820, 150, 300, "rgba(87,190,245,0.4)"],
    [760, 120, 230, "rgba(244,127,154,0.22)"],
    [390, 105, 180, "rgba(214,115,161,0.15)"],
    [220, 380, 260, "rgba(89,175,224,0.3)"],
    [560, 300, 200, "rgba(234,248,255,0.34)"],
    [950, 440, 220, "rgba(87,190,245,0.36)"],
    [80, 60, 180, "rgba(25,73,110,0.22)"],
  ];
  for (const [x, y, r, color] of orbs) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 512);
  }

  // Thin light streaks that bend through the bevels.
  ctx.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 512;
    const len = 80 + Math.random() * 260;
    ctx.strokeStyle = `rgba(234,248,255,${0.12 + Math.random() * 0.28})`;
    ctx.lineWidth = 0.8 + Math.random() * 1.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len * 0.85, y - len * 0.5);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Tiny scratches / imperfections for glints.
function createScratchTexture() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 260; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 20 + Math.random() * 120;
    const angle = Math.random() * Math.PI;
    const shade = Math.random() > 0.5 ? 255 : 0;
    ctx.strokeStyle = `rgba(${shade},${shade},${shade},${0.05 + Math.random() * 0.18})`;
    ctx.lineWidth = 0.5 + Math.random() * 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// Brand-blue studio with bright strip lights for crisp reflections.
function createStudioEnvironment() {
  const env = new THREE.Scene();

  const canvas = document.createElement("canvas");
  canvas.width = 16;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, BRAND.ice);
  g.addColorStop(0.28, "#F6B7C5");
  g.addColorStop(0.45, BRAND.surface);
  g.addColorStop(1, BRAND.background);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 16, 256);

  const domeTexture = new THREE.CanvasTexture(canvas);
  domeTexture.colorSpace = THREE.SRGBColorSpace;

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(30, 32, 16),
    new THREE.MeshBasicMaterial({ map: domeTexture, side: THREE.BackSide })
  );
  env.add(dome);

  const addPanel = (
    w: number,
    h: number,
    pos: [number, number, number],
    rgb: [number, number, number]
  ) => {
    const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    mat.color.setRGB(rgb[0], rgb[1], rgb[2]); // >1 = HDR bright
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    env.add(m);
  };

  addPanel(18, 1.4, [0, 14, 8], [9, 11, 13]);
  addPanel(12, 1.1, [8, 9, 5], [7, 3.8, 4.6]);
  addPanel(1.2, 16, [-16, 2, 6], [5, 8, 11]);
  addPanel(1.2, 16, [16, -1, 4], [4, 8, 11]);
  addPanel(10, 0.8, [0, -9, 12], [5, 7, 9]);
  addPanel(6, 6, [-8, 8, -14], [5, 7, 9]);

  return env;
}

export default function GlassUniverse({
  onStarted,
  onAssembled,
  replayRef,
  showSkillIcons = false,
  tint = "blue",
}: GlassUniverseProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const startedCallbackRef = useRef(onStarted);
  const callbackRef = useRef(onAssembled);

  startedCallbackRef.current = onStarted;
  callbackRef.current = onAssembled;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let animationId = 0;
    let hasStarted = false;
    let hasNotified = false;
    let startTime = 0;
    let replayStartTime = 0;
    let isReplaying = false;

    const shards: GlassShard[] = [];

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BRAND.background);

    const camera = new THREE.OrthographicCamera(-8, 8, 5, -5, 0.1, 100);
    camera.position.set(0, 0, 20);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: window.innerWidth >= 768,
      alpha: false,
      powerPreference: "high-performance",
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1 : 1.25)
    );
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    // Neutral tone mapping keeps brand colors and photo colors accurate
    // (ACES shifts blues toward royal blue). Needs three r162+.
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.0;

    renderer.domElement.style.display = "block";
    renderer.domElement.style.pointerEvents = "none";
    container.appendChild(renderer.domElement);

    /* ---------- Environment ---------- */
    const pmrem = new THREE.PMREMGenerator(renderer);
    const studio = createStudioEnvironment();
    const envMap = pmrem.fromScene(studio, 0.02).texture;

    scene.environment = envMap;
    scene.environmentIntensity = 1.1;

    /* ---------- Backdrop ---------- */
    const backdropTexture = createBackdropTexture();
    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: backdropTexture,
        color: TINTS[tint].backdrop,
      })
    );
    backdrop.position.z = -6;
    scene.add(backdrop);

    function fitBackdrop(w: number, h: number) {
      backdrop.scale.set(w * 1.35, h * 1.35, 1);
    }
    fitBackdrop(16, 10);

    /* ---------- Lights (brand colors) ---------- */
    scene.add(new THREE.AmbientLight(0x9ee2ff, 0.2));

    const blueLight = new THREE.PointLight(0x72ceff, 120, 40);
    blueLight.position.set(-5, 4, 7);
    scene.add(blueLight);

    const rubyLight = new THREE.PointLight(0xf47f9a, 42, 30);
    rubyLight.position.set(6, 3, 5);
    scene.add(rubyLight);

    const cyanLight = new THREE.PointLight(0xb7e5ff, 90, 35);
    cyanLight.position.set(5, -2, 6);
    scene.add(cyanLight);

    // A moving glint and rotating studio reflections keep the assembled glass alive.
    const glintLight = new THREE.PointLight(0xf0f6ff, 70, 30);
    glintLight.position.set(0, 0, 8);
    scene.add(glintLight);

    const keyLight = new THREE.DirectionalLight(0xd0e5f7, 1.2);
    keyLight.position.set(-3, 6, 10);
    scene.add(keyLight);

    const world = new THREE.Group();
    scene.add(world);

    const batches = new Map<THREE.Material, THREE.BatchedMesh>();
    let maxShardCount = 0;

    function getBatch(material: THREE.Material) {
      let batch = batches.get(material);
      if (!batch) {
        batch = new THREE.BatchedMesh(
          maxShardCount,
          maxShardCount * 256,
          maxShardCount * 512,
          material
        );
        batch.frustumCulled = false;
        batches.set(material, batch);
        world.add(batch);
      }
      return batch;
    }

    /* ---------- Materials ---------- */
    const scratchMap = createScratchTexture();

    // Three slightly different glass types. Randomly assigned per shard,
    // so neighbouring pieces don't look identical.
    const glassTint = TINTS[tint];
    // `variant` picks the tint colours (see TINTS) for this kind of glass.
    const makeGlass = (
      variant: number,
      opts: Partial<THREE.MeshPhysicalMaterialParameters>
    ) =>
      new THREE.MeshPhysicalMaterial({
        metalness: 0,
        roughness: 0.035,
        transmission: 1,
        thickness: 1.4,
        ior: 1.5,
        dispersion: 0.3, // chromatic fringing (three r163+)
        clearcoat: 1,
        clearcoatRoughness: 0.03,
        specularIntensity: 1,
        specularColor: new THREE.Color("#ffffff"),
        bumpMap: scratchMap,
        bumpScale: 0.3,
        side: THREE.FrontSide,
        ...opts,
        color: glassTint.base[variant],
        attenuationColor: new THREE.Color(glassTint.attenuation[variant]),
        // Shorter distance = stronger tint through thick glass.
        attenuationDistance:
          (opts.attenuationDistance ?? 4) * glassTint.attenuationScale,
      });

    const glassMaterials = [
      makeGlass(0, {}),
      makeGlass(1, {
        attenuationDistance: 5,
        roughness: 0.045,
      }),
      makeGlass(2, {
        thickness: 2,
        attenuationDistance: 3,
        roughness: 0.06,
      }),
      makeGlass(3, {
        thickness: 1,
        ior: 1.46,
        attenuationDistance: 5.5,
        dispersion: 0.15,
      }),
    ];

    // Portrait: the photo is mostly driven by emissiveMap so its colors stay
    // true no matter what the blue lights do. Lighting only adds a soft
    // glass sheen on top.
    const portraitMaterial = new THREE.MeshPhysicalMaterial({
      color: "#8f8f8f",
      metalness: 0,
      roughness: 0.4,
      transmission: 0,
      ior: 1.5,
      clearcoat: 0.5,
      clearcoatRoughness: 0.12,
      specularIntensity: 0.5,
      envMapIntensity: 0.25,
      emissive: new THREE.Color("#ffffff"),
      emissiveIntensity: 0.7,
      bumpMap: scratchMap,
      bumpScale: 0.1,
      side: THREE.FrontSide,
    });

    // Icon shards: the same glass, with a line icon glowing inside it.
    const iconTextures = showSkillIcons
      ? skillIcons.map((icon) => createSkillIconTexture(icon.draw))
      : [];
    const iconMaterials = iconTextures.map((texture, i) =>
      makeGlass(4, {
        emissive: new THREE.Color("#ffffff"),
        emissiveMap: texture,
        emissiveIntensity: 1.35,
        thickness: 1.1,
        roughness: 0.05,
        attenuationDistance: i % 2 ? 5 : 4,
      })
    );

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let portraitBounds = { left: 0, right: 0, top: 0, bottom: 0 };
    let fieldBounds = { left: -8, right: 8, top: 5, bottom: -5 };
    let edgeMargin = 1; // width of the broken zone around the portrait
    let portraitUvVScale = 1;
    let portraitUvVOffset = 0;

    const rand = (range: number) => (Math.random() - 0.5) * range;

    // Centre and radius of the largest circle inside a triangle: the icon
    // is drawn to fit that circle, so it never crosses the shard's edges.
    function incircle(points: THREE.Vector2[]) {
      const [A, B, C] = points;
      const a = B.distanceTo(C);
      const b = A.distanceTo(C);
      const c = A.distanceTo(B);
      const perimeter = a + b + c;
      const area = Math.abs((B.x - A.x) * (C.y - A.y) - (C.x - A.x) * (B.y - A.y)) / 2;
      return {
        center: new THREE.Vector2(
          (a * A.x + b * B.x + c * C.x) / perimeter,
          (a * A.y + b * B.y + c * C.y) / perimeter
        ),
        radius: (2 * area) / perimeter,
      };
    }

    function createTriangle(points: THREE.Vector2[], iconIndex?: number) {
      const center = new THREE.Vector2();
      points.forEach((p) => center.add(p));
      center.divideScalar(3);

      const shape = new THREE.Shape();
      shape.moveTo(points[0].x - center.x, points[0].y - center.y);
      shape.lineTo(points[1].x - center.x, points[1].y - center.y);
      shape.lineTo(points[2].x - center.x, points[2].y - center.y);
      shape.closePath();

      const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: 0.16,
        bevelEnabled: true,
        bevelSegments: 2,
        bevelSize: 0.05,
        bevelThickness: 0.045,
        steps: 1,
      });
      geometry.computeVertexNormals();

      // Distance from the shard to the nearest portrait edge.
      // Near an edge the chance of being "photo" drops off, so all four
      // sides get a ragged, broken boundary instead of a clean rectangle.
      const edgeDist = Math.min(
        center.x - portraitBounds.left,
        portraitBounds.right - center.x,
        center.y - portraitBounds.bottom,
        portraitBounds.top - center.y
      );
      const edgeT = THREE.MathUtils.smoothstep(edgeDist, 0, edgeMargin);
      const isIconShard = iconIndex !== undefined;
      const isPortraitShard =
        !isIconShard && edgeDist > 0 && Math.random() < edgeT;
      const icon = isIconShard ? incircle(points) : null;

      // UVs: portrait shards sample the photo, glass shards sample scratches.
      const positions = geometry.getAttribute("position");
      const uvs = geometry.getAttribute("uv");

      const b = isPortraitShard ? portraitBounds : fieldBounds;
      const bw = b.right - b.left;
      const bh = b.top - b.bottom;

      for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i) + center.x;
        const y = positions.getY(i) + center.y;
        const u = (x - b.left) / bw;
        const v = (y - b.bottom) / bh;

        if (icon) {
          // The icon texture's -1..1 box maps onto the incircle; the black
          // border clamps across the rest of the shard.
          const size = icon.radius * 2 * 1.12;
          uvs.setXY(
            i,
            (x - icon.center.x) / size + 0.5,
            (y - icon.center.y) / size + 0.5
          );
          continue;
        }

        uvs.setXY(
          i,
          isPortraitShard ? THREE.MathUtils.clamp(u, 0, 1) : u * 3,
          isPortraitShard
            ? portraitUvVOffset + THREE.MathUtils.clamp(v, 0, 1) * portraitUvVScale
            : v * 2
        );
      }
      uvs.needsUpdate = true;

      const material = isIconShard
        ? iconMaterials[iconIndex]
        : isPortraitShard
        ? portraitMaterial
        : glassMaterials[Math.floor(Math.random() * glassMaterials.length)];

      // Portrait shards near the edge tilt and shift more, like pieces that
      // are starting to come loose. Centre shards stay almost flat.
      const looseness = isPortraitShard ? 1 - edgeT : 1;
      // Icon shards sit almost flat and a little forward so the icon reads.
      const tilt = isIconShard
        ? 0.05
        : isPortraitShard
        ? 0.012 + looseness * 0.12
        : 0.14;

      const target = new THREE.Vector3(
        center.x,
        center.y,
        isIconShard
          ? 0.2
          : isPortraitShard
          ? 0.15 + looseness * rand(0.5)
          : rand(0.3)
      );

      const targetRotation = new THREE.Euler(
        rand(tilt * 2),
        rand(tilt * 2),
        isIconShard ? 0 : isPortraitShard ? looseness * rand(0.12) : rand(0.1)
      );

      const start = target
        .clone()
        .add(new THREE.Vector3(rand(18), rand(15), rand(8)));

      const startRotation = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(rand(2.8), rand(2.8), rand(3.5))
      );
      const targetQuaternion = new THREE.Quaternion().setFromEuler(targetRotation);
      const shatterPosition = target
        .clone()
        .add(new THREE.Vector3(rand(18), rand(14), rand(10)));
      const shatterRotation = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(rand(3.4), rand(3.4), rand(4.5))
      );
      const finalScale = isPortraitShard ? 0.992 : 0.985;
      const shatterScale = 0.75 + Math.random() * 0.45;
      const batch = getBatch(material);
      const geometryId = batch.addGeometry(geometry);
      const instanceId = batch.addInstance(geometryId);
      const initialScale = 0.85 + Math.random() * 0.3;
      const initialMatrix = new THREE.Matrix4().compose(
        start,
        startRotation,
        new THREE.Vector3(initialScale, initialScale, initialScale)
      );
      batch.setMatrixAt(instanceId, initialMatrix);
      geometry.dispose();

      shards.push({
        batch,
        instanceId,
        start,
        target,
        startRotation,
        targetRotation: targetQuaternion,
        shatterPosition,
        shatterRotation,
        shatterScale,
        initialScale,
        // Tiny gaps between pieces catch light like real seams.
        finalScale,
        delay: Math.random() * 0.65,
      });
    }

    function buildGlass(texture: THREE.Texture) {
      const aspect = container!.clientWidth / container!.clientHeight;
      const isMobile = container!.clientWidth < 768;

      const width = Math.max(10, 10 * aspect);
      const height = 10;

      camera.left = -width / 2;
      camera.right = width / 2;
      camera.top = height / 2;
      camera.bottom = -height / 2;
      camera.updateProjectionMatrix();

      fitBackdrop(width, height);

      fieldBounds = {
        left: -width / 2,
        right: width / 2,
        top: height / 2,
        bottom: -height / 2,
      };

      const image = texture.image as HTMLImageElement;
      const imageAspect = image.width / image.height;

      edgeMargin = isMobile ? 0.8 : 1.1;

      // Use a slightly wider mobile frame so the portrait doesn't feel tall.
      // Crop the texture vertically to preserve the photo's natural proportions.
      const naturalHeight = (isMobile ? 4.8 : 6.2) + edgeMargin * 0.6;
      const frameAspect = isMobile ? 0.9 : imageAspect;
      const outerHeight = isMobile
        ? naturalHeight * (imageAspect / frameAspect)
        : naturalHeight;
      const outerWidth = Math.min(
        outerHeight * frameAspect,
        isMobile ? width * 0.78 : width * 0.36
      );
      portraitUvVScale = isMobile
        ? Math.min(1, imageAspect / (outerWidth / outerHeight))
        : 1;
      portraitUvVOffset = (1 - portraitUvVScale) / 2;

      const imageCenterX = isMobile ? width * 0.16 : width * 0.26;

      portraitBounds = {
        left: imageCenterX - outerWidth / 2,
        right: imageCenterX + outerWidth / 2,
        top: outerHeight / 2,
        bottom: -outerHeight / 2,
      };

      const columns = isMobile
        ? 5
        : Math.min(12, Math.max(9, Math.round(width * 1.1)));
      const rows = isMobile ? 8 : 7;
      maxShardCount = columns * rows * 2;

      const grid: THREE.Vector2[][] = [];

      for (let y = 0; y <= rows; y++) {
        const row: THREE.Vector2[] = [];
        for (let x = 0; x <= columns; x++) {
          const px = -width / 2 + (x / columns) * width;
          const py = height / 2 - (y / rows) * height;
          const jitter =
            x === 0 || x === columns || y === 0 || y === rows ? 0 : 0.1;

          row.push(new THREE.Vector2(px + rand(jitter), py + rand(jitter)));
        }
        grid.push(row);
      }

      const triangles: THREE.Vector2[][] = [];

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < columns; x++) {
          const a = grid[y][x];
          const b = grid[y][x + 1];
          const c = grid[y + 1][x];
          const d = grid[y + 1][x + 1];

          if (Math.random() > 0.5) {
            triangles.push([a, b, d], [a, d, c]);
          } else {
            triangles.push([a, b, c], [b, d, c]);
          }
        }
      }

      const icons = pickIconShards(triangles, width, height, isMobile);
      triangles.forEach((points, i) => createTriangle(points, icons.get(i)));
    }

    // Chooses a few well-spread shards for the icons, away from the
    // portrait and from where the hero text sits over the glass.
    function pickIconShards(
      triangles: THREE.Vector2[][],
      width: number,
      height: number,
      isMobile: boolean
    ) {
      const picked = new Map<number, number>();
      if (!iconMaterials.length) return picked;

      const clear = 0.35; // gap kept around the portrait
      const inTextZone = (p: THREE.Vector2) =>
        isMobile
          ? p.y < height * 0.08 // text covers the lower half on phones
          : p.x < width * 0.04 && Math.abs(p.y) < height * 0.36;
      const nearPortrait = (p: THREE.Vector2) =>
        p.x > portraitBounds.left - clear &&
        p.x < portraitBounds.right + clear &&
        p.y > portraitBounds.bottom - clear &&
        p.y < portraitBounds.top + clear;

      // On narrow screens the glass field is wider than what the camera
      // shows, so only pick shards fully on screen.
      const visibleHalfWidth =
        (height * (container!.clientWidth / container!.clientHeight)) / 2;
      const onScreen = (p: THREE.Vector2, r: number) =>
        Math.abs(p.x) + r < visibleHalfWidth &&
        Math.abs(p.y) + r < height / 2 &&
        // Keep the top corners clear for the Shatter button and the logo.
        !(Math.abs(p.x) > visibleHalfWidth - 1.3 && p.y > height / 2 - 1.1) &&
        // ...the bottom centre for the section buttons...
        !(p.y < -height / 2 + 1.6 && Math.abs(p.x) < 4) &&
        // ...and the bottom-right corner for the logo.
        !(p.x > visibleHalfWidth - 1.3 && p.y < -height / 2 + 1.3);

      const candidates = triangles
        .map((points, index) => ({ index, ...incircle(points) }))
        .filter(
          ({ center, radius }) =>
            radius > 0.2 &&
            onScreen(center, radius) &&
            !inTextZone(center) &&
            !nearPortrait(center)
        )
        .sort(() => Math.random() - 0.5);

      const wanted = Math.min(iconMaterials.length, isMobile ? 4 : 9);
      const spacing = isMobile ? 1.7 : 2.3;
      const chosen: THREE.Vector2[] = [];
      const order = skillIcons
        .map((_, i) => i)
        .sort(() => Math.random() - 0.5);

      for (const candidate of candidates) {
        if (chosen.length >= wanted) break;
        if (chosen.some((p) => p.distanceTo(candidate.center) < spacing)) continue;
        picked.set(candidate.index, order[chosen.length]);
        chosen.push(candidate.center);
      }

      return picked;
    }

    const textureLoader = new THREE.TextureLoader();

    const portraitTexture = textureLoader.load(
      "/images/melbin-portfolio.jpg",
      (texture) => {
        if (disposed) return;

        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = true;

        portraitMaterial.map = texture;
        portraitMaterial.emissiveMap = texture;
        portraitMaterial.needsUpdate = true;

        buildGlass(texture);
        startTime = performance.now();
        animationId = requestAnimationFrame(animate);
      },
      undefined,
      (error) => console.error("Unable to load portrait:", error)
    );

    const assemblyDuration = reducedMotion ? 0 : 3200;
    const currentPosition = new THREE.Vector3();
    const currentRotation = new THREE.Quaternion();
    const currentScale = new THREE.Vector3();
    const instanceMatrix = new THREE.Matrix4();
    const idleFrameInterval = 1000 / 30;
    const shatterDuration = 700;
    const shatterHoldDuration = 1000;
    const reassembleDuration = 1100;
    const ease = (value: number) => value * value * (3 - 2 * value);
    let lastRenderTime = 0;

    function animate(now: number) {
      animationId = 0;
      if (disposed) return;
      if (!startTime) return;

      const elapsed = now - startTime;
      const progress = reducedMotion
        ? 1
        : Math.min(elapsed / assemblyDuration, 1);

      const isAssembling = progress < 1 || !hasNotified;
      const replayWasActive = isReplaying;
      const replayElapsed = replayWasActive ? now - replayStartTime : 0;
      const replayFinished =
        replayWasActive &&
        replayElapsed >= shatterDuration + shatterHoldDuration + reassembleDuration;

      if (replayFinished) isReplaying = false;

      if (isAssembling || replayWasActive) {
        for (const shard of shards) {
          if (isAssembling) {
            const localProgress = reducedMotion
              ? 1
              : THREE.MathUtils.clamp(
                  (progress * 1.65 - shard.delay) / 0.85,
                  0,
                  1
                );
            const eased = ease(localProgress);

            currentPosition.lerpVectors(shard.start, shard.target, eased);
            currentRotation
              .copy(shard.startRotation)
              .slerp(shard.targetRotation, eased);
            currentScale.setScalar(
              THREE.MathUtils.lerp(shard.initialScale, shard.finalScale, eased)
            );
          } else if (replayFinished) {
            currentPosition.copy(shard.target);
            currentRotation.copy(shard.targetRotation);
            currentScale.setScalar(shard.finalScale);
          } else if (replayElapsed < shatterDuration) {
            const eased = ease(replayElapsed / shatterDuration);
            currentPosition.lerpVectors(shard.target, shard.shatterPosition, eased);
            currentRotation
              .copy(shard.targetRotation)
              .slerp(shard.shatterRotation, eased);
            currentScale.setScalar(
              THREE.MathUtils.lerp(shard.finalScale, shard.shatterScale, eased)
            );
          } else if (replayElapsed < shatterDuration + shatterHoldDuration) {
            currentPosition.copy(shard.shatterPosition);
            currentRotation.copy(shard.shatterRotation);
            currentScale.setScalar(shard.shatterScale);
          } else {
            const eased = ease(
              (replayElapsed - shatterDuration - shatterHoldDuration) /
                reassembleDuration
            );
            currentPosition.lerpVectors(shard.shatterPosition, shard.target, eased);
            currentRotation
              .copy(shard.shatterRotation)
              .slerp(shard.targetRotation, eased);
            currentScale.setScalar(
              THREE.MathUtils.lerp(shard.shatterScale, shard.finalScale, eased)
            );
          }

          instanceMatrix.compose(currentPosition, currentRotation, currentScale);
          shard.batch.setMatrixAt(shard.instanceId, instanceMatrix);
        }
      }

      const assembled = progress >= 1;

      if (
        assembled &&
        !replayWasActive &&
        !reducedMotion &&
        now - lastRenderTime < idleFrameInterval
      ) {
        animationId = requestAnimationFrame(animate);
        return;
      }

      if (assembled && !hasNotified) {
        hasNotified = true;
        callbackRef.current?.();
      }

      const time = elapsed * 0.001;
      scene.environmentRotation.y = time * 0.12;
      scene.environmentRotation.x = Math.sin(time * 0.2) * 0.025;
      glintLight.position.x = Math.sin(time * 0.7) * 8;
      glintLight.position.y = Math.cos(time * 0.5) * 3;
      rubyLight.position.x = 5.5 + Math.sin(time * 0.3) * 1.2;
      rubyLight.position.y = 2.5 + Math.cos(time * 0.24) * 0.8;

      renderer.render(scene, camera);
      lastRenderTime = now;

      if (!hasStarted) {
        hasStarted = true;
        startedCallbackRef.current?.();
      }

      if (!assembled || isReplaying || !reducedMotion) {
        animationId = requestAnimationFrame(animate);
      }
    }

    function replay() {
      if (disposed || !hasNotified || isReplaying) return;
      isReplaying = true;
      replayStartTime = performance.now();
      if (!animationId) animationId = requestAnimationFrame(animate);
    }

    if (replayRef) replayRef.current = replay;

    const resizeObserver = new ResizeObserver(() => {
      const width = container.clientWidth;
      const height = container.clientHeight;

      renderer.setSize(width, height);

      const aspect = width / height;
      const viewHeight = 10;
      const viewWidth = viewHeight * aspect;

      camera.left = -viewWidth / 2;
      camera.right = viewWidth / 2;
      camera.top = viewHeight / 2;
      camera.bottom = -viewHeight / 2;
      camera.updateProjectionMatrix();

      fitBackdrop(viewWidth, viewHeight);
      renderer.render(scene, camera);
    });

    resizeObserver.observe(container);

    return () => {
      disposed = true;

      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      if (replayRef?.current === replay) replayRef.current = null;
      batches.forEach((batch) => batch.dispose());

      backdrop.geometry.dispose();
      (backdrop.material as THREE.Material).dispose();
      backdropTexture.dispose();
      scratchMap.dispose();
      portraitTexture.dispose();

      glassMaterials.forEach((m) => m.dispose());
      portraitMaterial.dispose();
      iconMaterials.forEach((m) => m.dispose());
      iconTextures.forEach((t) => t.dispose());

      envMap.dispose();
      pmrem.dispose();

      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [showSkillIcons, tint]);

  return (
    <div
      ref={mountRef}
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[100%] overflow-hidden sm:h-full"
      aria-hidden="true"
    />
  );
}
