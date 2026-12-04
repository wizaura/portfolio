"use client";

import { AnimatePresence, motion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useId, useRef, type MutableRefObject, type ReactNode } from "react";
import * as THREE from "three";

import type { Capability } from "./capabilities-data";

/* ------------------------------------------------------------------ */
/* Brand + constants                                                   */
/* ------------------------------------------------------------------ */

const BRAND = {
  background: "#071426",
  surface: "#142D4E",
  accent: "#48B8FF",
  ice: "#B7E5FF",
};

const CAMERA_FOV = 35;
const CAMERA_Z = 16;
const BACKDROP_Z = -9;

/* ------------------------------------------------------------------ */
/* Shard geometry                                                      */
/* One angular outline split into 7 facets that tile it exactly.       */
/* Each facet becomes its own thick, beveled piece of glass.           */
/* Coordinates are percent of the card.                                */
/* ------------------------------------------------------------------ */

type Pt = [number, number];

const OUTLINE: Pt[] = [
  [5, 2.5],
  [36, 0],
  [70, 1.5],
  [98, 6],
  [100, 44],
  [95, 95],
  [60, 100],
  [24, 97.5],
  [0, 91],
  [1.5, 40],
];

const [V0, V1, V2, V3, V4, V5, V6, V7, V8, V9] = OUTLINE;
const A: Pt = [30, 36];
const B: Pt = [64, 30];
const C: Pt = [78, 66];

const FACETS: Pt[][] = [
  [V0, V1, A, V9],
  [V1, V2, B, A],
  [V2, V3, V4, B],
  [V4, V5, C, B],
  [C, V5, V6],
  [A, B, C, V6, V7],
  [V9, A, V7, V8],
];

const SMALL_COUNT = 4;

type Facet = {
  mesh: THREE.Mesh;
  centroid: THREE.Vector2;
  dir: THREE.Vector2;
  start: THREE.Vector3;
  startRot: THREE.Euler;
  baseRot: THREE.Euler;
  baseZ: number;
  kick: THREE.Vector3;
  delay: number;
  phase: number;
  pulseDelay: number;
};

type Small = {
  mesh: THREE.Mesh;
  target: THREE.Vector3;
  baseRot: THREE.Euler;
  swing: THREE.Vector2;
  swingSpeed: THREE.Vector2;
  floatAmp: number;
  floatSpeed: number;
  phase: number;
  delay: number;
  startOffset: THREE.Vector3;
};

/* ------------------------------------------------------------------ */
/* Textures (same family as GlassUniverse / GlassShards)               */
/* ------------------------------------------------------------------ */

// What the glass refracts. Calmer than the About scene so text stays
// readable: dark on the left, a soft brand glow on the right.
function createBackdropTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  const base = ctx.createLinearGradient(0, 0, 1024, 512);
  base.addColorStop(0, BRAND.background);
  base.addColorStop(0.55, BRAND.surface);
  base.addColorStop(1, BRAND.background);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1024, 512);

  const orbs: [number, number, number, string][] = [
    [800, 190, 320, "rgba(72,184,255,0.34)"],
    [930, 430, 230, "rgba(72,184,255,0.22)"],
    [640, 110, 210, "rgba(183,229,255,0.16)"],
    [560, 430, 200, "rgba(72,184,255,0.12)"],
    [110, 300, 300, "rgba(20,45,78,0.9)"],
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
  for (let i = 0; i < 30; i++) {
    const x = 420 + Math.random() * 604;
    const y = Math.random() * 512;
    const len = 80 + Math.random() * 260;
    ctx.strokeStyle = `rgba(183,229,255,${0.05 + Math.random() * 0.17})`;
    ctx.lineWidth = 1 + Math.random() * 3;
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
  tex.repeat.set(0.35, 0.35);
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
  g.addColorStop(0.45, BRAND.surface);
  g.addColorStop(1, BRAND.background);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 16, 256);

  const domeTexture = new THREE.CanvasTexture(canvas);
  domeTexture.colorSpace = THREE.SRGBColorSpace;

  env.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(30, 32, 16),
      new THREE.MeshBasicMaterial({ map: domeTexture, side: THREE.BackSide })
    )
  );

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
  addPanel(1.2, 16, [-16, 2, 6], [5, 8, 11]);
  addPanel(1.2, 16, [16, -1, 4], [4, 8, 11]);
  addPanel(10, 0.8, [0, -9, 12], [3, 5, 8]);
  addPanel(6, 6, [-8, 8, -14], [3, 5, 7]);

  return env;
}

/* ------------------------------------------------------------------ */
/* Geometry helpers                                                    */
/* ------------------------------------------------------------------ */

// bevelOffset = -bevel keeps the outer silhouette exactly on the outline, so
// neighbouring facets meet at their seams instead of overlapping.
function extrudePolygon(
  points: THREE.Vector2[],
  depth: number,
  bevel: number,
  bevelSegments: number
) {
  const geometry = new THREE.ExtrudeGeometry(new THREE.Shape(points), {
    depth,
    bevelEnabled: true,
    bevelSegments,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: -bevel,
    curveSegments: 1,
    steps: 1,
  });
  geometry.translate(0, 0, -depth / 2);
  geometry.computeVertexNormals();
  return geometry;
}

// A small random shard: 3 to 5 corners, a little lopsided (radius 1).
function randomPolygon(sides: number) {
  const points: THREE.Vector2[] = [];
  const offset = Math.random() * Math.PI * 2;
  const step = (Math.PI * 2) / sides;

  for (let i = 0; i < sides; i++) {
    const angle = offset + i * step + (Math.random() - 0.5) * step * 0.55;
    const r = 0.65 + Math.random() * 0.35;
    points.push(
      new THREE.Vector2(
        Math.cos(angle) * r,
        Math.sin(angle) * r * (0.8 + Math.random() * 0.4)
      )
    );
  }
  return points;
}

const rand = (range: number) => (Math.random() - 0.5) * range;

/* ------------------------------------------------------------------ */
/* 3D glass shard                                                      */
/* ------------------------------------------------------------------ */

function ShardScene({ pulseRef }: { pulseRef: MutableRefObject<number> }) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let animationId = 0;
    let visible = false;
    let started = false;
    let startTime = 0;
    let cw = container.clientWidth;
    let ch = container.clientHeight;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Transparent canvas: the page behind shows around the shard.
    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(
      CAMERA_FOV,
      cw / Math.max(ch, 1),
      0.1,
      100
    );
    camera.position.set(0, 0, CAMERA_Z);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    renderer.setSize(cw, ch);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping; // needs three r162+
    renderer.toneMappingExposure = 1.0;

    renderer.domElement.style.display = "block";
    renderer.domElement.style.pointerEvents = "none";
    renderer.domElement.setAttribute("aria-hidden", "true");
    container.prepend(renderer.domElement);

    /* ---------- Environment ---------- */
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envMap = pmrem.fromScene(createStudioEnvironment(), 0.02).texture;

    scene.environment = envMap;
    scene.environmentIntensity = 1.1;

    /* ---------- Backdrop (what the glass refracts) ----------
       Drawn only into the glass's refraction buffer, never to the screen. */
    const backdropTexture = createBackdropTexture();
    const backdropMaterial = new THREE.MeshBasicMaterial({
      map: backdropTexture,
      transparent: false,
      blending: THREE.NoBlending,
      toneMapped: false,
    });
    const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), backdropMaterial);
    backdrop.position.z = BACKDROP_Z;
    backdrop.onBeforeRender = (currentRenderer) => {
      backdropMaterial.colorWrite = currentRenderer.getRenderTarget() !== null;
    };
    scene.add(backdrop);

    function fitBackdrop(aspect: number) {
      const distance = CAMERA_Z - BACKDROP_Z;
      const h = 2 * distance * Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2));
      backdrop.scale.set(h * aspect * 1.12, h * 1.12, 1);
    }

    /* ---------- Lights (brand colors) ---------- */
    scene.add(new THREE.AmbientLight(0x48b8ff, 0.12));

    const blueLight = new THREE.PointLight(0x48b8ff, 120, 40);
    blueLight.position.set(-5, 4, 7);
    scene.add(blueLight);

    const cyanLight = new THREE.PointLight(0xb7e5ff, 90, 35);
    cyanLight.position.set(5, -2, 6);
    scene.add(cyanLight);

    const glintLight = new THREE.PointLight(0xf0f6ff, 70, 30);
    glintLight.position.set(0, 0, 8);
    scene.add(glintLight);

    const keyLight = new THREE.DirectionalLight(0xd0e5f7, 1.2);
    keyLight.position.set(-3, 6, 10);
    scene.add(keyLight);

    /* ---------- Materials ---------- */
    const scratchMap = createScratchTexture();

    const makeGlass = (opts: Partial<THREE.MeshPhysicalMaterialParameters>) =>
      new THREE.MeshPhysicalMaterial({
        color: "#e6f3ff",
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
        attenuationColor: new THREE.Color(BRAND.accent),
        attenuationDistance: 4,
        bumpMap: scratchMap,
        bumpScale: 0.3,
        side: THREE.FrontSide,
        ...opts,
      });

    // Neighbouring pieces get slightly different glass, like the 3D scene.
    const facetMaterials = [
      makeGlass({ thickness: 1.8 }),
      makeGlass({
        color: "#d8ecff",
        thickness: 2.4,
        attenuationDistance: 3,
        roughness: 0.05,
      }),
      makeGlass({
        color: "#f0f6ff",
        thickness: 1.2,
        ior: 1.46,
        attenuationDistance: 5.5,
        dispersion: 0.15,
      }),
    ];

    const edgeMaterial = new THREE.LineBasicMaterial({
      color: BRAND.ice,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    });

    /* ---------- Card group (swayed by the pointer) ---------- */
    const group = new THREE.Group();
    scene.add(group);

    const facets: Facet[] = [];

    function clearFacets() {
      for (const f of facets) {
        group.remove(f.mesh);
        f.mesh.traverse((child) => {
          if (child instanceof THREE.LineSegments) child.geometry.dispose();
        });
        f.mesh.geometry.dispose();
      }
      facets.length = 0;
    }

    /* ---------- Small shards that drift around the edges ---------- */
    const smalls: Small[] = [];

    for (let i = 0; i < SMALL_COUNT; i++) {
      const geometry = extrudePolygon(
        randomPolygon(Math.random() < 0.5 ? 3 : 4),
        0.3,
        0.07,
        3
      );
      const mesh = new THREE.Mesh(
        geometry,
        facetMaterials[Math.floor(Math.random() * facetMaterials.length)]
      );
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 25), edgeMaterial));
      scene.add(mesh);

      smalls.push({
        mesh,
        target: new THREE.Vector3(),
        baseRot: new THREE.Euler(rand(0.8), rand(0.8), rand(Math.PI * 2)),
        swing: new THREE.Vector2(0.25 + Math.random() * 0.5, 0.25 + Math.random() * 0.5),
        swingSpeed: new THREE.Vector2(0.25 + Math.random() * 0.4, 0.25 + Math.random() * 0.4),
        floatAmp: 0.05 + Math.random() * 0.1,
        floatSpeed: 0.4 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        delay: 0.3 + Math.random() * 0.4,
        startOffset: new THREE.Vector3(rand(8), rand(8), rand(5)),
      });
    }

    /* ---------- Layout (rebuilt when the card changes size) ---------- */
    function layout() {
      cw = container!.clientWidth;
      ch = container!.clientHeight;
      if (!cw || !ch) return;

      // The canvas extends past the card by a margin, so small shards can
      // poke out. The big shard fills only the card itself.
      const parentW = container!.parentElement?.clientWidth ?? cw;
      const margin = Math.max(0, (cw - parentW) / 2);

      const aspect = cw / ch;
      const viewH =
        2 * CAMERA_Z * Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2));
      const unitsPerPx = viewH / ch;

      const W = (cw - margin * 2) * unitsPerPx;
      const H = (ch - margin * 2) * unitsPerPx;

      const depth = 30 * unitsPerPx;
      const bevel = 9 * unitsPerPx;

      clearFacets();

      const toWorld = ([px, py]: Pt) =>
        new THREE.Vector2((px / 100 - 0.5) * W, (0.5 - py / 100) * H);

      FACETS.forEach((pts, i) => {
        const world = pts.map(toWorld);

        const centroid = new THREE.Vector2();
        world.forEach((p) => centroid.add(p));
        centroid.divideScalar(world.length);

        const geometry = extrudePolygon(
          world.map((p) => p.clone().sub(centroid)),
          depth,
          bevel,
          4
        );

        const mesh = new THREE.Mesh(geometry, facetMaterials[i % facetMaterials.length]);
        mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 25), edgeMaterial));
        mesh.scale.setScalar(0.992); // hairline seams between pieces
        group.add(mesh);

        const dir = centroid.clone();
        if (dir.lengthSq() > 1e-6) dir.normalize();

        facets.push({
          mesh,
          centroid,
          dir,
          start: new THREE.Vector3(dir.x * (3 + Math.random() * 3) + rand(3), dir.y * (3 + Math.random() * 3) + rand(3), -3 - Math.random() * 3),
          startRot: new THREE.Euler(rand(2), rand(2), rand(2.5)),
          baseRot: new THREE.Euler(rand(0.05), rand(0.05), rand(0.02)),
          baseZ: rand(0.06),
          kick: new THREE.Vector3(rand(1), rand(1), rand(1)),
          delay: 0.05 + Math.random() * 0.4,
          phase: Math.random() * Math.PI * 2,
          pulseDelay: Math.random() * 0.14,
        });
      });

      // Small shards sit just around the card's corners and edges.
      const slots: [number, number, number, number][] = [
        [W * 0.5 + 0.1, H * 0.5 - 0.3, 0.8, 20],
        [-W * 0.5 - 0.05, -H * 0.5 + 0.6, 0.6, 16],
        [W * 0.5 + 0.05, -H * 0.18, 0.9, 13],
        [-W * 0.2, H * 0.5 + 0.05, 0.7, 12],
      ];

      smalls.forEach((s, i) => {
        const [x, y, z, sizePx] = slots[i];
        s.target.set(x, y, z);
        s.mesh.scale.setScalar(sizePx * unitsPerPx);
      });

      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      fitBackdrop(aspect);
    }

    layout();

    /* ---------- Pointer ---------- */
    const mouse = new THREE.Vector2(0, 0);
    const smoothMouse = new THREE.Vector2(0, 0);

    function onPointerMove(event: PointerEvent) {
      mouse.x = (event.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = -(event.clientY / window.innerHeight - 0.5) * 2;
    }

    window.addEventListener("pointermove", onPointerMove);

    /* ---------- Only render while on screen ---------- */
    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    visibilityObserver.observe(container);

    /* ---------- Animation ---------- */
    const assemblyDuration = reducedMotion ? 0 : 2200;
    const ease = (v: number) => v * v * (3 - 2 * v);
    let pulseStart = -Infinity;
    const pulseDuration = 1750;
    const splitDuration = 260;

    function animate(now: number) {
      if (disposed) return;
      animationId = requestAnimationFrame(animate);

      if (!visible) return;

      // The assembly starts the first time the card comes into view.
      if (!started) {
        started = true;
        startTime = now;
      }

      const elapsed = now - startTime;
      const t = elapsed * 0.001;
      const progress = assemblyDuration
        ? Math.min(elapsed / assemblyDuration, 1)
        : 1;
      const move = reducedMotion ? 0 : 1;

      smoothMouse.lerp(mouse, 0.05);

      // A new capability was picked: the facets break outward, then take
      // their time settling back into the pane.
      if (pulseRef.current > 0) {
        pulseStart = now;
        pulseRef.current = 0;
      }
      const pulseAge = now - pulseStart;
      const pulseProgress = THREE.MathUtils.clamp(
        (pulseAge - splitDuration) / (pulseDuration - splitDuration),
        0,
        1
      );
      const pulseEnvelope =
        pulseAge < 0
          ? 0
          : pulseAge < splitDuration
            ? ease(pulseAge / splitDuration)
            : 1 - ease(pulseProgress);
      const p = reducedMotion ? 0 : pulseEnvelope;

      // The whole pane tilts a little toward the pointer. Kept small, so the
      // text on top stays readable.
      group.rotation.y = smoothMouse.x * 0.08 + Math.sin(t * 0.3) * 0.03 * move;
      group.rotation.x = -smoothMouse.y * 0.06 + Math.sin(t * 0.22) * 0.02 * move;

      for (const f of facets) {
        const lp = reducedMotion
          ? 1
          : THREE.MathUtils.clamp((progress * 1.6 - f.delay) / 0.8, 0, 1);
        const e = ease(lp);
        const inv = 1 - e;
        const facetPulseAge = pulseAge - f.pulseDelay * 1000;
        const facetPulseProgress = THREE.MathUtils.clamp(
          (facetPulseAge - splitDuration) / (pulseDuration - splitDuration),
          0,
          1
        );
        const facetPulse = reducedMotion
          ? 0
          : facetPulseAge < 0
            ? 0
            : facetPulseAge < splitDuration
              ? ease(facetPulseAge / splitDuration)
              : 1 - ease(facetPulseProgress);

        const sway = Math.sin(t * 0.6 + f.phase) * 0.012 * move;

        f.mesh.position.set(
          f.centroid.x + f.start.x * inv + f.dir.x * facetPulse * 1.35,
          f.centroid.y + f.start.y * inv + f.dir.y * facetPulse * 1.35,
          f.baseZ + f.start.z * inv + facetPulse * (0.55 + Math.abs(f.kick.z) * 0.5)
        );

        f.mesh.rotation.set(
          f.baseRot.x + sway + f.kick.x * facetPulse * 0.58 + f.startRot.x * inv,
          f.baseRot.y - sway + f.kick.y * facetPulse * 0.58 + f.startRot.y * inv,
          f.baseRot.z + f.kick.z * facetPulse * 0.24 + f.startRot.z * inv
        );
      }

      for (const s of smalls) {
        const lp = reducedMotion
          ? 1
          : THREE.MathUtils.clamp((progress * 1.6 - s.delay) / 0.8, 0, 1);
        const e = ease(lp);
        const inv = 1 - e;

        const bob = Math.sin(t * s.floatSpeed + s.phase) * s.floatAmp * move;

        s.mesh.position.set(
          s.target.x + s.startOffset.x * inv + smoothMouse.x * 0.15,
          s.target.y + s.startOffset.y * inv + bob + smoothMouse.y * 0.1,
          s.target.z + s.startOffset.z * inv
        );

        s.mesh.rotation.set(
          s.baseRot.x + Math.sin(t * s.swingSpeed.x + s.phase) * s.swing.x * move,
          s.baseRot.y + Math.sin(t * s.swingSpeed.y + s.phase * 1.3) * s.swing.y * move,
          s.baseRot.z
        );
      }

      // Reflections shimmer slowly and respond to the pointer.
      scene.environmentRotation.y = t * 0.12 + smoothMouse.x * 0.5;
      scene.environmentRotation.x = smoothMouse.y * 0.2;

      glintLight.position.x = Math.sin(t * 0.7) * 8 + smoothMouse.x * 3;
      glintLight.position.y = Math.cos(t * 0.5) * 3 + smoothMouse.y * 2;

      blueLight.intensity = 120 + Math.sin(t * 0.8) * 12;
      cyanLight.intensity = 90 + Math.sin(t * 1.0) * 9;
      edgeMaterial.opacity = 0.32 + p * 0.4;

      renderer.render(scene, camera);
    }

    animationId = requestAnimationFrame(animate);

    /* ---------- Resize ---------- */
    let resizeTimer = 0;
    let lastW = cw;
    let lastH = ch;

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;

      renderer.setSize(w, h);

      // The card's height changes with its content, so the glass is rebuilt
      // for the new size (debounced).
      if (Math.abs(w - lastW) < 2 && Math.abs(h - lastH) < 2) return;
      lastW = w;
      lastH = h;

      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (disposed) return;
        layout();
        // Already assembled: no replay.
        startTime = performance.now() - assemblyDuration - 2000;
      }, 120);
    });

    resizeObserver.observe(container);

    return () => {
      disposed = true;

      cancelAnimationFrame(animationId);
      window.clearTimeout(resizeTimer);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);

      clearFacets();
      smalls.forEach((s) => {
        s.mesh.traverse((child) => {
          if (child instanceof THREE.LineSegments) child.geometry.dispose();
        });
        s.mesh.geometry.dispose();
      });

      backdrop.geometry.dispose();
      backdropMaterial.dispose();
      backdropTexture.dispose();
      scratchMap.dispose();

      facetMaterials.forEach((m) => m.dispose());
      edgeMaterial.dispose();

      envMap.dispose();
      pmrem.dispose();

      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [pulseRef]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute -inset-6 z-0 sm:-inset-8"
    />
  );
}

/* ------------------------------------------------------------------ */
/* Small shard for the icon                                            */
/* ------------------------------------------------------------------ */

const BADGE: Pt[] = [
  [18, 0],
  [82, 0],
  [100, 24],
  [90, 82],
  [62, 100],
  [0, 76],
  [0, 20],
];

const badgePoints = BADGE.map(([x, y]) => `${x},${y}`).join(" ");

function ShardBadge({ uid, children }: { uid: string; children: ReactNode }) {
  return (
    <span className="relative flex size-[72px] items-center justify-center text-[#C5EDFF]">
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 size-full overflow-visible [filter:drop-shadow(0_0_14px_rgba(72,184,255,0.35))]"
      >
        <defs>
          <linearGradient id={`${uid}bf`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={BRAND.ice} stopOpacity="0.3" />
            <stop offset="0.5" stopColor={BRAND.accent} stopOpacity="0.1" />
            <stop offset="1" stopColor="#071426" stopOpacity="0.5" />
          </linearGradient>
          <linearGradient id={`${uid}bs`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="0.5" stopColor={BRAND.ice} stopOpacity="0.15" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.7" />
          </linearGradient>
        </defs>
        <polygon points={badgePoints} fill={`url(#${uid}bf)`} />
        {/* One fracture across the badge */}
        <polyline
          points="18,0 46,46 0,76"
          fill="none"
          stroke="#ffffff"
          strokeOpacity={0.25}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
        <polygon
          points={badgePoints}
          fill="none"
          stroke={`url(#${uid}bs)`}
          strokeWidth={1.4}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span className="relative">{children}</span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Card                                                                */
/* ------------------------------------------------------------------ */

interface CapabilityDisplayProps {
  capability: Capability;
  index: number;
  icon: LucideIcon;
}

export default function CapabilityDisplay({
  capability,
  index,
  icon: Icon,
}: CapabilityDisplayProps) {
  const uid = useId().replace(/:/g, "");
  // Set to 1 whenever the capability changes; the glass reacts to it.
  const pulseRef = useRef(0);

  useEffect(() => {
    pulseRef.current = 1;
  }, [capability.id]);

  return (
    <div className="relative isolate min-h-[400px] p-7 sm:min-h-[470px] sm:p-10 lg:min-h-[530px] lg:p-12">
      {/* The glass itself: a broken pane of seven thick, beveled pieces */}
      <ShardScene pulseRef={pulseRef} />

      <div className="relative z-10 flex min-h-[340px] flex-col sm:min-h-[390px] lg:min-h-[434px]">
        <div className="flex items-center justify-between gap-4">
          <p className="font-mono text-[9px] tracking-[0.24em] text-[#79D0FF] [text-shadow:0_1px_12px_rgba(7,20,38,0.9)] sm:text-[10px]">
            ACTIVE CAPABILITY / 0{index + 1}
          </p>
          <span className="flex items-center gap-2 font-mono text-[9px] tracking-[0.15em] text-[#B4C8DC] [text-shadow:0_1px_12px_rgba(7,20,38,0.9)]">
            <span className="size-1.5 rounded-full bg-[#69D9C5] shadow-[0_0_10px_#69D9C5]" />
            IN FOCUS
          </span>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={capability.id}
            initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{
              opacity: 0,
              y: -6,
              filter: "blur(2px)",
              transition: { duration: 0.22, ease: "easeIn" },
            }}
            transition={{
              duration: 0.75,
              ease: [0.22, 1, 0.36, 1],
              delay: 0.22,
            }}
            aria-live="polite"
            className="mt-10 sm:mt-14"
          >
            <ShardBadge uid={`${uid}b`}>
              <Icon size={26} strokeWidth={1.5} />
            </ShardBadge>

            <h3 className="mt-6 font-display text-3xl font-semibold tracking-[-0.04em] text-white [text-shadow:0_2px_24px_rgba(7,20,38,0.8)] sm:text-5xl">
              {capability.title}
            </h3>
            <p className="mt-4 max-w-lg text-sm leading-7 text-[#B4C8DC] [text-shadow:0_2px_20px_rgba(7,20,38,0.85)] sm:text-base sm:leading-8">
              {capability.description}
            </p>

            <div className="mt-8 pt-2">
              <p className="font-mono text-[9px] tracking-[0.22em] text-[#91A8C3] [text-shadow:0_1px_12px_rgba(7,20,38,0.9)]">
                TOOLS & TECHNOLOGIES
              </p>

              {/* Tags cut like small shard fragments */}
              <div className="mt-4 flex flex-wrap gap-2">
                {capability.tech.map((technology) => (
                  <span
                    key={technology}
                    className="bg-[linear-gradient(135deg,rgba(183,229,255,0.2),rgba(72,184,255,0.07)_60%,rgba(7,20,38,0.3))] px-4 py-2 font-mono text-[10px] tracking-wide text-[#D0E5F7] [clip-path:polygon(8px_0,100%_0,calc(100%-8px)_100%,0_100%)]"
                  >
                    {technology}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="mt-auto flex items-center justify-between gap-4 pt-6">
          <p className="font-mono text-[9px] tracking-[0.18em] text-[#91A8C3] [text-shadow:0_1px_12px_rgba(7,20,38,0.9)]">
            DESIGN <span className="text-[#48B8FF]">→</span> BUILD{" "}
            <span className="text-[#48B8FF]">→</span> SHIP
          </p>
          <span className="font-mono text-[9px] text-[#79D0FF]">
            0{index + 1}
          </span>
        </div>
      </div>
    </div>
  );
}
