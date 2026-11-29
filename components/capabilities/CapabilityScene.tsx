"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

import type { Capability } from "./capabilities-data";
import {
  BRAND,
  rand,
  extrudePolygon,
  randomPolygon,
  createScratchTexture,
  createStudioEnvironment,
  createRefractionBackdrop,
  createIconTexture,
} from "./glassKit";

/* Below this width the shards move to the top and the list sits underneath.
   Keep in sync with the `lg:` classes in Capabilities.tsx. */
const STACKED_BREAKPOINT = 1024;

/* Distance (px) from the top of the section to the top of the shard cluster
   when stacked. Keep in sync with the padding-top calc in Capabilities.tsx. */
const STACKED_TOP_PX = 76;

const CAMERA_FOV = 32;
const CAMERA_Z = 16;
const BACKDROP_Z = -9;

const SHARD_R = 1.35; // radius of a capability shard in world units (desktop)
const DESKTOP_SMALL = 8;
const STACKED_SMALL = 5;

/* Broken outlines for the capability shards (unit radius). */
const OUTLINES: [number, number][][] = [
  [[-0.85, -0.55], [-0.1, -0.95], [0.8, -0.6], [0.95, 0.25], [0.25, 0.95], [-0.7, 0.6]],
  [[-0.9, -0.2], [-0.35, -0.9], [0.55, -0.85], [0.95, -0.05], [0.6, 0.85], [-0.45, 0.9]],
  [[-0.8, -0.7], [0.3, -0.95], [0.95, -0.3], [0.75, 0.7], [-0.2, 0.95], [-0.95, 0.2]],
  [[-0.95, -0.35], [-0.3, -0.95], [0.7, -0.8], [0.9, 0.35], [0.15, 0.95], [-0.75, 0.7]],
];

type Slot = {
  mesh: THREE.Mesh;
  logo: THREE.Mesh;
  logoMaterial: THREE.MeshBasicMaterial;
  logoTexture: THREE.Texture;
  edgeMaterial: THREE.LineBasicMaterial;
  target: THREE.Vector3;
  startOffset: THREE.Vector3;
  startRot: THREE.Euler;
  baseRot: THREE.Euler;
  swing: THREE.Vector2;
  swingSpeed: THREE.Vector2;
  floatAmp: number;
  floatSpeed: number;
  phase: number;
  delay: number;
  parallax: number;
  scale: number;
  tiltSign: number;
  activeT: number; // smoothed 0..1
};

type SmallShard = {
  mesh: THREE.Mesh;
  active: boolean;
  radius: number;
  cands: [number, number][];
  z: number;
  parallax: number;
  scale: number;
  target: THREE.Vector3;
  startOffset: THREE.Vector3;
  startRot: THREE.Euler;
  baseRot: THREE.Euler;
  swing: THREE.Vector2;
  swingSpeed: THREE.Vector2;
  spinZ: number;
  floatAmp: number;
  floatSpeed: number;
  phase: number;
  delay: number;
};

interface CapabilitySceneProps {
  items: Capability[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

export default function CapabilityScene({
  items,
  activeIndex,
  onSelect,
}: CapabilitySceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const anchorRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // The scene reads these every frame, so changing the active capability
  // never rebuilds it.
  const activeRef = useRef(activeIndex);
  const selectRef = useRef(onSelect);
  activeRef.current = activeIndex;
  selectRef.current = onSelect;

  const shown = items.slice(0, 4);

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

    // Transparent: no scene background, so the page behind shows through.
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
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

    /* ---------- Refraction backdrop ----------
       Drawn only into the glass's refraction buffer, never to the screen:
       colorWrite is switched on while rendering into an offscreen target
       (the transmission pass) and off for the visible frame. */
    const backdropTexture = createRefractionBackdrop();
    const backdropMaterial = new THREE.MeshBasicMaterial({
      map: backdropTexture,
      transparent: false,
      blending: THREE.NoBlending, // keeps the texture's alpha
      toneMapped: false,
    });

    const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), backdropMaterial);
    backdrop.position.z = BACKDROP_Z;
    backdrop.onBeforeRender = (r) => {
      backdropMaterial.colorWrite = r.getRenderTarget() !== null;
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

    // Follows the selected shard and lights it up.
    const focusLight = new THREE.PointLight(0x48b8ff, 0, 20);
    focusLight.position.set(0, 0, 5);
    scene.add(focusLight);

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

    // Thick, fairly clear glass so the icon stays readable.
    const slotMaterial = makeGlass({
      color: "#eaf6ff",
      thickness: 2.2,
      ior: 1.52,
      dispersion: 0.5,
      attenuationDistance: 3.5,
      roughness: 0.02,
    });

    const smallMaterials = [
      makeGlass({}),
      makeGlass({
        color: "#d8ecff",
        thickness: 2,
        attenuationDistance: 3,
        roughness: 0.06,
      }),
      makeGlass({
        color: "#f0f6ff",
        thickness: 1,
        ior: 1.46,
        attenuationDistance: 5.5,
        dispersion: 0.15,
      }),
    ];

    const smallEdgeMaterial = new THREE.LineBasicMaterial({
      color: BRAND.ice,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
    });

    /* ---------- Capability shards (one per item) ---------- */
    const slots: Slot[] = shown.map((item, i) => {
      const outline = OUTLINES[i % OUTLINES.length];

      const geometry = extrudePolygon(
        outline.map(([x, y]) => new THREE.Vector2(x * SHARD_R, y * SHARD_R)),
        0.45,
        0.14,
        4
      );

      const mesh = new THREE.Mesh(geometry, slotMaterial);

      // Each shard has its own edge material so the selected one can glow.
      const edgeMaterial = new THREE.LineBasicMaterial({
        color: BRAND.ice,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
      });
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 25), edgeMaterial));

      // The icon sits just in front of the glass face and turns with it.
      geometry.computeBoundingBox();
      const front = geometry.boundingBox!.max.z;

      const logoTexture = createIconTexture(item.icon);
      const logoMaterial = new THREE.MeshBasicMaterial({
        map: logoTexture,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        toneMapped: false,
      });

      const logo = new THREE.Mesh(
        new THREE.PlaneGeometry(SHARD_R * 1.15, SHARD_R * 1.15),
        logoMaterial
      );
      logo.position.z = front + 0.02;
      mesh.add(logo);

      scene.add(mesh);

      return {
        mesh,
        logo,
        logoMaterial,
        logoTexture,
        edgeMaterial,
        target: new THREE.Vector3(),
        startOffset: new THREE.Vector3(rand(12), rand(10) - 3, -4 - Math.random() * 3),
        startRot: new THREE.Euler(rand(2.4), rand(2.4), rand(3)),
        baseRot: new THREE.Euler(rand(0.12), rand(0.12), rand(0.2)),
        swing: new THREE.Vector2(0.12 + Math.random() * 0.1, 0.16 + Math.random() * 0.12),
        swingSpeed: new THREE.Vector2(0.3 + Math.random() * 0.2, 0.25 + Math.random() * 0.2),
        floatAmp: 0.1 + Math.random() * 0.08,
        floatSpeed: 0.45 + Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2,
        delay: 0.05 + i * 0.12,
        parallax: 0.16 + i * 0.04,
        scale: 1,
        tiltSign: i % 2 === 0 ? 1 : -1,
        activeT: 0,
      };
    });

    /* ---------- Small decorative shards ---------- */
    const smalls: SmallShard[] = [];

    for (let i = 0; i < DESKTOP_SMALL; i++) {
      const radius = 0.26 + Math.pow(Math.random(), 1.5) * 0.5;
      const sides = Math.random() < 0.5 ? 3 : Math.random() < 0.6 ? 4 : 5;

      const geometry = extrudePolygon(
        randomPolygon(sides, radius),
        0.08 + radius * 0.12,
        0.02 + radius * 0.03,
        3
      );

      const mesh = new THREE.Mesh(
        geometry,
        smallMaterials[Math.floor(Math.random() * smallMaterials.length)]
      );
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 25), smallEdgeMaterial));
      scene.add(mesh);

      const z = -1.2 + Math.random() * 3.4;

      smalls.push({
        mesh,
        active: false,
        radius,
        cands: Array.from({ length: 60 }, () => [Math.random(), Math.random()]),
        z,
        parallax: 0.1 + (z + 1.2) * 0.12,
        scale: 1,
        target: new THREE.Vector3(),
        startOffset: new THREE.Vector3(rand(14), rand(12), rand(8)),
        startRot: new THREE.Euler(rand(3), rand(3), rand(4)),
        baseRot: new THREE.Euler(rand(0.8), rand(0.8), rand(Math.PI * 2)),
        swing: new THREE.Vector2(0.25 + Math.random() * 0.5, 0.25 + Math.random() * 0.5),
        swingSpeed: new THREE.Vector2(0.25 + Math.random() * 0.4, 0.25 + Math.random() * 0.4),
        spinZ: rand(0.25),
        floatAmp: 0.08 + Math.random() * 0.16,
        floatSpeed: 0.4 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        delay: 0.2 + Math.random() * 0.5,
      });
    }

    /* ---------- Layout (recomputed on resize) ---------- */
    function layout() {
      cw = container!.clientWidth;
      ch = container!.clientHeight;
      if (!cw || !ch) return;

      const aspect = cw / ch;
      const viewH =
        2 * CAMERA_Z * Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2));
      const viewW = viewH * aspect;
      const unitsPerPx = viewH / ch;

      const stacked = cw < STACKED_BREAKPOINT;

      let centers: [number, number][];
      let radius: number;
      let region: { xMin: number; xMax: number; yMin: number; yMax: number };
      let smallCount: number;

      if (stacked) {
        // Phones and tablets: a 2 x 2 cluster across the top.
        const boxH = Math.min(window.innerHeight * 0.36, cw) * unitsPerPx;
        const cy = viewH / 2 - STACKED_TOP_PX * unitsPerPx - boxH / 2;

        radius = Math.min(viewW * 0.21, boxH * 0.26);
        centers = [
          [-viewW * 0.25, cy + boxH * 0.2],
          [viewW * 0.25, cy + boxH * 0.28],
          [-viewW * 0.22, cy - boxH * 0.26],
          [viewW * 0.27, cy - boxH * 0.2],
        ];
        region = {
          xMin: -viewW / 2 + 0.3,
          xMax: viewW / 2 - 0.3,
          yMin: cy - boxH * 0.62,
          yMax: Math.min(viewH / 2 - 0.3, cy + boxH * 0.58),
        };
        smallCount = STACKED_SMALL;
      } else {
        // Desktop: cluster on the right of the list.
        radius = SHARD_R;
        const cx = Math.min(viewW * 0.25, viewW / 2 - 1.6 - radius - 0.3);

        centers = [
          [cx - 1.5, 2.0],
          [cx + 1.6, 1.2],
          [cx - 1.6, -1.6],
          [cx + 1.4, -2.2],
        ];
        region = {
          xMin: cx - 4.6,
          xMax: viewW / 2 - 0.3,
          yMin: -viewH / 2 + 0.4,
          yMax: viewH / 2 - 0.4,
        };
        smallCount = DESKTOP_SMALL;
      }

      const scaleK = radius / SHARD_R;
      const placed: { x: number; y: number; r: number }[] = [];

      slots.forEach((s, i) => {
        const [x, y] = centers[i] ?? centers[0];
        s.target.set(x, y, 0);
        s.scale = scaleK;
        placed.push({ x, y, r: radius });
      });

      // Small shards take the first candidate spot that touches nothing
      // already placed. Deterministic, so a resize doesn't shuffle them.
      let activeCount = 0;

      smalls.forEach((s) => {
        s.active = false;
        if (activeCount >= smallCount) return;

        const r = s.radius * scaleK;

        for (const [u, v] of s.cands) {
          const x = region.xMin + u * (region.xMax - region.xMin);
          const y = region.yMin + v * (region.yMax - region.yMin);

          if (placed.every((p) => Math.hypot(p.x - x, p.y - y) > p.r + r + 0.35)) {
            s.target.set(x, y, s.z);
            s.scale = scaleK;
            s.active = true;
            placed.push({ x, y, r });
            activeCount++;
            break;
          }
        }
      });

      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      fitBackdrop(aspect);
    }

    layout();

    /* ---------- Hover on the real buttons selects a capability ---------- */
    const cleanups: (() => void)[] = [];

    slots.forEach((_, i) => {
      const anchor = anchorRefs.current[i];
      if (!anchor) return;

      const onEnter = (e: PointerEvent) => {
        if (e.pointerType === "mouse") selectRef.current(i);
      };

      anchor.addEventListener("pointerenter", onEnter);
      cleanups.push(() => anchor.removeEventListener("pointerenter", onEnter));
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
      { threshold: 0.05 }
    );
    visibilityObserver.observe(container);

    /* ---------- Animation ---------- */
    const assemblyDuration = reducedMotion ? 0 : 2800;
    const ease = (v: number) => v * v * (3 - 2 * v);
    const projected = new THREE.Vector3();
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2));
    const focusTarget = new THREE.Vector3();

    function animate(now: number) {
      if (disposed) return;
      animationId = requestAnimationFrame(animate);

      if (!visible) return;

      // The assembly starts the first time the section comes into view.
      if (!started) {
        started = true;
        startTime = now;
        anchorRefs.current.forEach((a) => {
          if (a) a.style.visibility = "visible";
        });
      }

      const elapsed = now - startTime;
      const t = elapsed * 0.001;
      const progress = assemblyDuration
        ? Math.min(elapsed / assemblyDuration, 1)
        : 1;
      const move = reducedMotion ? 0 : 1;

      smoothMouse.lerp(mouse, 0.05);

      const selected = activeRef.current;

      /* Capability shards */
      slots.forEach((s, i) => {
        const lp = reducedMotion
          ? 1
          : THREE.MathUtils.clamp((progress * 1.5 - s.delay) / 0.8, 0, 1);
        const e = ease(lp);
        const inv = 1 - e;

        s.activeT += ((i === selected ? 1 : 0) - s.activeT) * 0.1;
        const a = s.activeT;

        const bob = Math.sin(t * s.floatSpeed + s.phase) * s.floatAmp * move;

        s.mesh.position.set(
          s.target.x + s.startOffset.x * inv + smoothMouse.x * s.parallax,
          s.target.y + s.startOffset.y * inv + bob + smoothMouse.y * s.parallax * 0.6,
          s.target.z + s.startOffset.z * inv + a * 0.9 - (1 - a) * 0.2
        );

        // The selected shard calms down, faces the pointer and comes forward.
        // The others turn slightly away and sit back.
        const calm = 1 - 0.65 * a;
        s.mesh.rotation.set(
          s.baseRot.x +
            Math.sin(t * s.swingSpeed.x + s.phase) * s.swing.x * calm * move -
            smoothMouse.y * 0.25 * a +
            s.startRot.x * inv,
          s.baseRot.y +
            Math.sin(t * s.swingSpeed.y + s.phase * 1.3) * s.swing.y * calm * move +
            smoothMouse.x * 0.35 * a +
            s.tiltSign * 0.28 * (1 - a) +
            s.startRot.y * inv,
          s.baseRot.z + s.startRot.z * inv
        );

        s.mesh.scale.setScalar(s.scale * (0.6 + 0.4 * e) * (1 + 0.1 * a));

        s.logoMaterial.opacity = 0.42 + 0.53 * a;
        s.edgeMaterial.opacity = 0.25 + 0.6 * a;

        // Keep the real button exactly over the shard.
        const anchor = anchorRefs.current[i];
        if (anchor) {
          const dist = CAMERA_Z - s.mesh.position.z;
          const pxPerUnit = ch / (2 * dist * tanHalfFov);
          const rPx = SHARD_R * s.mesh.scale.x * pxPerUnit * 0.85;

          projected.copy(s.mesh.position).project(camera);
          const x = (projected.x * 0.5 + 0.5) * cw;
          const y = (-projected.y * 0.5 + 0.5) * ch;

          anchor.style.width = `${rPx * 2}px`;
          anchor.style.height = `${rPx * 2}px`;
          anchor.style.transform = `translate3d(${x - rPx}px, ${y - rPx}px, 0)`;
        }
      });

      // Light that follows the selected shard.
      const selectedSlot = slots[selected];
      if (selectedSlot) {
        focusTarget.copy(selectedSlot.mesh.position);
        focusTarget.z += 4.5;
        focusLight.position.lerp(focusTarget, 0.1);
        focusLight.intensity += (90 - focusLight.intensity) * 0.08;
      }

      /* Small shards */
      for (const s of smalls) {
        s.mesh.visible = s.active;
        if (!s.active) continue;

        const lp = reducedMotion
          ? 1
          : THREE.MathUtils.clamp((progress * 1.7 - s.delay) / 0.8, 0, 1);
        const e = ease(lp);
        const inv = 1 - e;

        const bob = Math.sin(t * s.floatSpeed + s.phase) * s.floatAmp * move;

        s.mesh.position.set(
          s.target.x + s.startOffset.x * inv + smoothMouse.x * s.parallax,
          s.target.y + s.startOffset.y * inv + bob + smoothMouse.y * s.parallax * 0.6,
          s.target.z + s.startOffset.z * inv
        );

        s.mesh.rotation.set(
          s.baseRot.x + Math.sin(t * s.swingSpeed.x + s.phase) * s.swing.x * move + s.startRot.x * inv,
          s.baseRot.y + Math.sin(t * s.swingSpeed.y + s.phase * 1.3) * s.swing.y * move + s.startRot.y * inv,
          s.baseRot.z + s.spinZ * t * move + s.startRot.z * inv
        );

        s.mesh.scale.setScalar(s.scale * (0.6 + 0.4 * e));
      }

      // Reflections shimmer slowly and respond to the pointer.
      scene.environmentRotation.y = t * 0.12 + smoothMouse.x * 0.5;
      scene.environmentRotation.x = smoothMouse.y * 0.2;

      glintLight.position.x = Math.sin(t * 0.7) * 8 + smoothMouse.x * 3;
      glintLight.position.y = Math.cos(t * 0.5) * 3 + smoothMouse.y * 2;

      blueLight.intensity = 120 + Math.sin(t * 0.8) * 12;
      cyanLight.intensity = 90 + Math.sin(t * 1.0) * 9;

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

    return () => {
      disposed = true;

      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      cleanups.forEach((fn) => fn());

      const disposeMesh = (mesh: THREE.Mesh) => {
        mesh.traverse((child) => {
          if (child instanceof THREE.LineSegments) child.geometry.dispose();
        });
        mesh.geometry.dispose();
      };

      slots.forEach((s) => {
        s.logo.geometry.dispose();
        s.logoMaterial.dispose();
        s.logoTexture.dispose();
        s.edgeMaterial.dispose();
        disposeMesh(s.mesh);
      });
      smalls.forEach((s) => disposeMesh(s.mesh));

      backdrop.geometry.dispose();
      backdropMaterial.dispose();
      backdropTexture.dispose();
      scratchMap.dispose();

      slotMaterial.dispose();
      smallMaterials.forEach((m) => m.dispose());
      smallEdgeMaterial.dispose();

      envMap.dispose();
      pmrem.dispose();

      renderer.dispose();
      renderer.domElement.remove();
    };
    // The scene is built once per set of items.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  return (
    <div
      ref={mountRef}
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Real buttons, kept over each shard by the animation loop. They give
          the shards click, keyboard focus and screen-reader labels. Hidden
          until the section first appears. */}
      {shown.map((item, i) => (
        <button
          key={item.id}
          type="button"
          ref={(el) => {
            anchorRefs.current[i] = el;
          }}
          aria-label={item.title}
          aria-pressed={i === activeIndex}
          onClick={() => onSelect(i)}
          onFocus={() => onSelect(i)}
          style={{ visibility: "hidden" }}
          className="pointer-events-auto absolute left-0 top-0 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#48B8FF]"
        />
      ))}
    </div>
  );
}