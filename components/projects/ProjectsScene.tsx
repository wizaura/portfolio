"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";

import { SLAB_TINTS, type GlassTint } from "@/components/ui/glassTints";

/* ---------- Brand palette (from globals.css) ---------- */
const BRAND = {
  background: "#10243B",
  surface: "#21486B",
  accent: "#69C8FF",
  ice: "#E0F4FF",
};

/* The camera is placed so that 1 world unit = 100 screen px, whatever the
   size of the grid. A narrow field of view keeps every card (top or bottom)
   seen almost straight on. */
const CAMERA_FOV = 14;
const WORLD_PER_PX = 0.01;

/* Slab proportions in px. Each pane gets its own rough outer silhouette. */
const DEPTH_PX = 30;
const BEVEL_PX = 9;

type OutlinePoint = [number, number];

const GLASS_OUTLINES: OutlinePoint[][] = [
  [[0.025, 0.025], [0.29, 0], [0.63, 0.02], [0.98, 0.01], [0.96, 0.29], [1, 0.58], [0.975, 0.975], [0.67, 0.96], [0.34, 1], [0.02, 0.98], [0.035, 0.68], [0, 0.35]],
  [[0.015, 0.035], [0.34, 0.01], [0.69, 0.025], [0.99, 0], [1, 0.34], [0.975, 0.67], [0.99, 0.985], [0.64, 1], [0.31, 0.97], [0, 0.99], [0.025, 0.6], [0, 0.27]],
  [[0.035, 0], [0.37, 0.025], [0.71, 0], [0.975, 0.03], [1, 0.39], [0.98, 0.7], [0.96, 1], [0.61, 0.975], [0.29, 0.995], [0.015, 0.96], [0, 0.63], [0.025, 0.3]],
  [[0.01, 0.03], [0.31, 0.015], [0.66, 0], [0.99, 0.035], [0.97, 0.32], [1, 0.64], [0.985, 0.98], [0.7, 1], [0.37, 0.98], [0, 0.965], [0.02, 0.69], [0, 0.34]],
  [[0.03, 0.01], [0.35, 0.035], [0.68, 0], [0.97, 0.02], [1, 0.37], [0.98, 0.72], [0.97, 0.99], [0.62, 0.97], [0.3, 1], [0.015, 0.975], [0, 0.61], [0.025, 0.29]],
  [[0.02, 0.035], [0.3, 0], [0.65, 0.02], [0.985, 0], [0.97, 0.3], [1, 0.61], [0.98, 0.965], [0.65, 0.99], [0.33, 0.97], [0, 1], [0.03, 0.66], [0, 0.31]],
];

type Slot = {
  group: THREE.Group;
  mesh: THREE.Mesh | null;
  rim: THREE.LineLoop | null;
  edgeMaterial: THREE.LineBasicMaterial;
  material: THREE.MeshPhysicalMaterial;
  outline: OutlinePoint[];
  size: { w: number; h: number };
  base: THREE.Vector3;
  hover: number; // smoothed 0..1
  hoverTarget: number;
  startTime: number; // 0 until the card first scrolls into view
};

/* ---------- Procedural textures (same family as GlassShards) ---------- */

// What the glass refracts. Brand colors, brighter on the right.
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
    [790, 230, 330, "rgba(72,184,255,0.45)"],
    [930, 430, 230, "rgba(72,184,255,0.3)"],
    [640, 120, 210, "rgba(183,229,255,0.22)"],
    [560, 420, 200, "rgba(72,184,255,0.18)"],
    [110, 300, 280, "rgba(35,76,111,0.5)"],
  ];
  for (const [x, y, r, color] of orbs) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 512);
  }

  // Light streaks that bend visibly through the thick glass.
  ctx.lineCap = "round";
  for (let i = 0; i < 34; i++) {
    const x = 300 + Math.random() * 724;
    const y = Math.random() * 512;
    const len = 80 + Math.random() * 280;
    ctx.strokeStyle = `rgba(183,229,255,${0.07 + Math.random() * 0.28})`;
    ctx.lineWidth = 1 + Math.random() * 4;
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

/* ---------- Helpers ---------- */

function roughGlassShape(w: number, h: number, outline: OutlinePoint[]) {
  // Reverse the screen-space clockwise path to give ExtrudeGeometry a
  // counter-clockwise outer contour. The slab remains one continuous piece.
  const points = outline
    .map(([x, y]) => new THREE.Vector2((x - 0.5) * w, (0.5 - y) * h))
    .reverse();
  const shape = new THREE.Shape();
  shape.moveTo(points[0].x, points[0].y);
  points.slice(1).forEach((point) => shape.lineTo(point.x, point.y));
  shape.closePath();
  return shape;
}

// Position of an element inside an ancestor, ignoring CSS transforms (the
// cards fade and slide in, and getBoundingClientRect would include that).
function offsetIn(el: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;

  while (node && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

interface ProjectsSceneProps {
  /** How many cards there are. */
  count: number;
  /** The card elements; the glass is placed exactly behind each one. */
  cardRefs: MutableRefObject<(HTMLElement | null)[]>;
  /** Settles the pane into place when it first enters the viewport. */
  animateEntrance?: boolean;
  /** Glass colour: brand "blue" (default) or real-glass "green". */
  tint?: GlassTint;
}

export default function ProjectsScene({
  count,
  cardRefs,
  animateEntrance = false,
  tint = "blue",
}: ProjectsSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    const root = container?.parentElement;
    if (!container || !root) return;

    let disposed = false;
    let animationId = 0;
    let visible = false;
    let cw = container.clientWidth;
    let ch = container.clientHeight;

    const U = WORLD_PER_PX;
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2));

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Transparent canvas: the page behind shows around the cards.
    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(
      CAMERA_FOV,
      cw / Math.max(ch, 1),
      1,
      200
    );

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
    scene.environmentIntensity = 1.2;

    /* ---------- Backdrop (what the glass refracts) ----------
       Drawn only into the glass's refraction buffer, never to the screen. */
    const backdropTexture = createBackdropTexture();
    const glassTint = SLAB_TINTS[tint];
    const backdropMaterial = new THREE.MeshBasicMaterial({
      map: backdropTexture,
      color: glassTint.backdrop,
      transparent: false,
      blending: THREE.NoBlending,
      toneMapped: false,
    });
    const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), backdropMaterial);
    backdrop.onBeforeRender = (currentRenderer) => {
      backdropMaterial.colorWrite = currentRenderer.getRenderTarget() !== null;
    };
    scene.add(backdrop);

    /* ---------- Lights ----------
       Directional, so they look the same however tall the grid is. */
    scene.add(new THREE.AmbientLight(0x48b8ff, 0.12));

    const keyLight = new THREE.DirectionalLight(0xd0e5f7, 1.4);
    keyLight.position.set(-3, 6, 10);
    scene.add(keyLight);

    const blueLight = new THREE.DirectionalLight(0x48b8ff, 1.0);
    blueLight.position.set(5, -3, 7);
    scene.add(blueLight);

    const iceLight = new THREE.DirectionalLight(0xb7e5ff, 0.8);
    iceLight.position.set(0, 6, 8);
    scene.add(iceLight);

    // Moving glint: sweeps highlights across the bevels.
    const glintLight = new THREE.DirectionalLight(0xf0f6ff, 1.1);
    glintLight.position.set(0, 0, 8);
    scene.add(glintLight);

    /* ---------- Materials ---------- */
    const scratchMap = createScratchTexture();

    const makeGlass = (opts: Partial<THREE.MeshPhysicalMaterialParameters>) =>
      new THREE.MeshPhysicalMaterial({
        color: glassTint.base[0],
        metalness: 0,
        roughness: 0.035,
        transmission: 1,
        thickness: 1.0,
        ior: 1.5,
        dispersion: 0.35, // chromatic fringing (three r163+)
        clearcoat: 1,
        clearcoatRoughness: 0.03,
        specularIntensity: 1,
        specularColor: new THREE.Color("#ffffff"),
        attenuationColor: new THREE.Color(glassTint.attenuation),
        bumpMap: scratchMap,
        bumpScale: 0.25,
        side: THREE.FrontSide,
        ...opts,
        // Shorter distance = stronger tint through thick glass.
        attenuationDistance:
          (opts.attenuationDistance ?? 4) * glassTint.attenuationScale,
      });

    // Neighbouring cards get slightly different glass.
    const glassMaterials = [
      makeGlass({}),
      makeGlass({
        color: glassTint.base[1],
        thickness: 1.3,
        attenuationDistance: 3,
        roughness: 0.05,
      }),
      makeGlass({
        color: glassTint.base[2],
        thickness: 0.8,
        ior: 1.46,
        attenuationDistance: 5.5,
        dispersion: 0.2,
      }),
    ];

    /* ---------- One slab per card ---------- */
    const slots: Slot[] = Array.from({ length: count }, (_, i) => {
      const group = new THREE.Group();
      group.visible = false;
      scene.add(group);

      return {
        group,
        mesh: null,
        rim: null,
        edgeMaterial: new THREE.LineBasicMaterial({
          color: glassTint.edge,
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
        }),
        material: glassMaterials[i % glassMaterials.length],
        outline: GLASS_OUTLINES[i % GLASS_OUTLINES.length],
        size: { w: 0, h: 0 },
        base: new THREE.Vector3(),
        hover: 0,
        hoverTarget: 0,
        startTime: 0,
      };
    });

    function disposeSlotGeometry(slot: Slot) {
      if (slot.mesh) {
        slot.group.remove(slot.mesh);
        slot.mesh.geometry.dispose();
        slot.mesh = null;
      }
      if (slot.rim) {
        slot.group.remove(slot.rim);
        slot.rim.geometry.dispose();
        slot.rim = null;
      }
    }

    // A single, unbroken pane with a rough, individually shaped perimeter.
    // bevelOffset = -bevel keeps the outer silhouette exactly on the card.
    function buildSlot(slot: Slot, w: number, h: number) {
      disposeSlotGeometry(slot);

      const W = w * U;
      const H = h * U;
      const depth = DEPTH_PX * U;
      const bevel = BEVEL_PX * U;

      const shape = roughGlassShape(W, H, slot.outline);

      const geometry = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelSegments: 5,
        bevelSize: bevel,
        bevelThickness: bevel,
        bevelOffset: -bevel,
        curveSegments: 10,
        steps: 1,
      });
      geometry.translate(0, 0, -depth / 2);

      const mesh = new THREE.Mesh(geometry, slot.material);
      slot.group.add(mesh);
      slot.mesh = mesh;

      // Crisp rim line around the front edge, like the shard edges.
      const rimGeometry = new THREE.BufferGeometry().setFromPoints(
        shape.getPoints(10).map((p) => new THREE.Vector3(p.x, p.y, depth / 2))
      );
      const rim = new THREE.LineLoop(rimGeometry, slot.edgeMaterial);
      slot.group.add(rim);
      slot.rim = rim;

      slot.size = { w, h };
    }

    /* ---------- Layout (rebuilt whenever the grid changes size) ---------- */
    function layout() {
      cw = container!.clientWidth;
      ch = container!.clientHeight;
      if (!cw || !ch) return;

      const aspect = cw / ch;
      const viewH = ch * U;
      const camZ = viewH / 2 / tanHalf;

      camera.aspect = aspect;
      camera.far = camZ + 50;
      camera.position.set(0, 0, camZ);
      camera.updateProjectionMatrix();

      const dist = camZ + 2;
      const backdropH = 2 * dist * tanHalf;
      backdrop.position.z = -2;
      backdrop.scale.set(backdropH * aspect * 1.1, backdropH * 1.1, 1);

      slots.forEach((slot, i) => {
        const el = cardRefs.current[i];
        if (!el) return;

        const { x, y } = offsetIn(el, root!);
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        if (!w || !h) return;

        const cx = x - container!.offsetLeft + w / 2;
        const cy = y - container!.offsetTop + h / 2;

        slot.base.set((cx - cw / 2) * U, (ch / 2 - cy) * U, 0);

        if (Math.abs(w - slot.size.w) > 1 || Math.abs(h - slot.size.h) > 1) {
          buildSlot(slot, w, h);
        }
      });
    }

    layout();

    /* ---------- Hover and focus on the real card elements ---------- */
    const cleanups: (() => void)[] = [];

    slots.forEach((slot, i) => {
      const el = cardRefs.current[i];
      if (!el) return;

      const on = () => (slot.hoverTarget = 1);
      const off = () => (slot.hoverTarget = 0);

      el.addEventListener("pointerenter", on);
      el.addEventListener("pointerleave", off);
      el.addEventListener("focusin", on);
      el.addEventListener("focusout", off);

      cleanups.push(() => {
        el.removeEventListener("pointerenter", on);
        el.removeEventListener("pointerleave", off);
        el.removeEventListener("focusin", on);
        el.removeEventListener("focusout", off);
      });
    });

    /* ---------- Each slab appears when its card scrolls into view ---------- */
    const cardObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;

          const index = cardRefs.current.indexOf(entry.target as HTMLElement);
          const slot = slots[index];
          if (!slot || slot.startTime) continue;

          // Same stagger as the cards' fade-in: three per row.
          slot.startTime = performance.now() + (index % 3) * 90;
        }
      },
      { threshold: 0.12 }
    );

    cardRefs.current.slice(0, count).forEach((el) => {
      if (el) cardObserver.observe(el);
    });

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
      { threshold: 0 }
    );
    visibilityObserver.observe(container);

    /* ---------- Animation ---------- */
    const t0 = performance.now();

    function animate(now: number) {
      if (disposed) return;
      animationId = requestAnimationFrame(animate);

      if (!visible) return;

      const t = (now - t0) * 0.001;
      smoothMouse.lerp(mouse, 0.05);

      for (const slot of slots) {
        if (!slot.startTime || now < slot.startTime) {
          slot.group.visible = false;
          continue;
        }
        slot.group.visible = true;

        const entranceProgress = animateEntrance
          ? THREE.MathUtils.clamp((now - slot.startTime) / 820, 0, 1)
          : 1;
        const settle = 1 - Math.pow(1 - entranceProgress, 3);

        slot.hover += (slot.hoverTarget - slot.hover) * 0.12;
        const h = slot.hover;

        // Keep the slab registered to the HTML card. Pointer movement changes
        // only the reflections, so the image and rough glass edge stay aligned.
        slot.group.position.copy(slot.base);
        slot.group.position.y += (1 - settle) * 28 * U;
        slot.group.rotation.set(0, 0, (1 - settle) * -0.018);
        slot.group.scale.setScalar(0.86 + settle * 0.14);

        slot.edgeMaterial.opacity = (0.3 + 0.5 * h) * settle;
      }

      // Reflections shimmer slowly and respond to the pointer.
      const motionScale = reducedMotion ? 0 : 1;
      scene.environmentRotation.y = (t * 0.12 + smoothMouse.x * 0.5) * motionScale;
      scene.environmentRotation.x = smoothMouse.y * 0.2 * motionScale;

      glintLight.position.x = (Math.sin(t * 0.5) * 8 + smoothMouse.x * 3) * motionScale;
      glintLight.position.y = (Math.cos(t * 0.4) * 5 + smoothMouse.y * 2) * motionScale;

      blueLight.intensity = 1.0 + Math.sin(t * 0.8) * 0.1 * motionScale;
      iceLight.intensity = 0.8 + Math.sin(t * 1.0) * 0.08 * motionScale;

      renderer.render(scene, camera);
    }

    animationId = requestAnimationFrame(animate);

    /* ---------- Resize ---------- */
    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;

      renderer.setSize(w, h);
      layout();
    });

    resizeObserver.observe(container);
    cardRefs.current.slice(0, count).forEach((el) => {
      if (el) resizeObserver.observe(el);
    });

    return () => {
      disposed = true;

      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      cardObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      cleanups.forEach((fn) => fn());

      slots.forEach((slot) => {
        disposeSlotGeometry(slot);
        slot.edgeMaterial.dispose();
      });

      backdrop.geometry.dispose();
      backdropMaterial.dispose();
      backdropTexture.dispose();
      scratchMap.dispose();
      glassMaterials.forEach((m) => m.dispose());

      envMap.dispose();
      pmrem.dispose();

      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [count, cardRefs, tint]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute -inset-4 z-0"
    />
  );
}
