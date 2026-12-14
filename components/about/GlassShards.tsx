"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/* ---------- Public types ---------- */
export type SocialKind = "linkedin" | "github" | "instagram" | "resume";

export interface ShardLink {
  kind: SocialKind;
  label: string;
  href: string;
}

/* ---------- Brand palette (from globals.css) ---------- */
const BRAND = {
  background: "#10243B",
  surface: "#21486B",
  accent: "#69C8FF",
  ice: "#E0F4FF",
  foreground: "#F0F6FF",
};

/* Same switch as GlassUniverse / Hero: below this width the shards move to
   the top and the text sits underneath. */
const STACKED_BREAKPOINT = 1024;

/* Distance (px) from the top of the section to the top of the shard cluster
   when stacked. Keep in sync with the padding-top calc in About.tsx. */
const STACKED_TOP_PX = 60;

const CAMERA_FOV = 32;
const CAMERA_Z = 16;
const BACKDROP_Z = -9;

const SOCIAL_R = 1.4; // radius of a social shard in world units (desktop)
const ABOUT_SHARD_SCALE = 0.82;
const PHONE_SHARD_SCALE = 0.55;
const DESKTOP_SMALL = 10; // small decorative shards on wide screens
const STACKED_SMALL = 4; // small decorative shards on phones and tablets

/* Three different broken outlines for the logo shards (unit radius). */
const SOCIAL_OUTLINES: [number, number][][] = [
  [[-0.85, -0.55], [-0.1, -0.95], [0.8, -0.6], [0.95, 0.25], [0.25, 0.95], [-0.7, 0.6]],
  [[-0.9, -0.2], [-0.35, -0.9], [0.55, -0.85], [0.95, -0.05], [0.6, 0.85], [-0.45, 0.9]],
  [[-0.8, -0.7], [0.3, -0.95], [0.95, -0.3], [0.75, 0.7], [-0.2, 0.95], [-0.95, 0.2]],
];

type SmallShard = {
  mesh: THREE.Mesh;
  active: boolean;
  radius: number;
  cands: [number, number][]; // candidate positions, tried in order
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

type SocialShard = {
  mesh: THREE.Mesh;
  logo: THREE.Mesh;
  logoMaterial: THREE.MeshBasicMaterial;
  logoTexture: THREE.Texture;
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
  hover: number; // smoothed 0..1
  hoverTarget: number;
};

/* ---------- Procedural textures (same family as GlassUniverse) ---------- */

// Something bright and varied behind the glass so refraction is visible.
// The left stays dark so the text remains readable.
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
    [790, 230, 330, "rgba(72,184,255,0.5)"],
    [930, 430, 230, "rgba(72,184,255,0.32)"],
    [640, 120, 210, "rgba(183,229,255,0.24)"],
    [560, 420, 200, "rgba(72,184,255,0.2)"],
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
    const x = 380 + Math.random() * 644;
    const y = Math.random() * 512;
    const len = 80 + Math.random() * 280;
    ctx.strokeStyle = `rgba(183,229,255,${0.08 + Math.random() * 0.34})`;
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

/* Logo drawn on a canvas (same outlines as the usual 24px line icons),
   with a soft blue glow so it reads as light caught in the glass. */
function createLogoTexture(kind: SocialKind) {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const s = (size / 24) * 0.74;

  const draw = () => {
    ctx.save();
    ctx.translate(size / 2 - 12 * s, size / 2 - 12 * s);
    ctx.scale(s, s);
    ctx.lineWidth = 1.9;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#ffffff";

    if (kind === "linkedin") {
      ctx.stroke(
        new Path2D(
          "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"
        )
      );
      ctx.stroke(new Path2D("M2 9h4v12H2z"));
      ctx.beginPath();
      ctx.arc(4, 4, 2, 0, Math.PI * 2);
      ctx.stroke();
    } else if (kind === "github") {
      ctx.stroke(
        new Path2D(
          "M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"
        )
      );
    } else if (kind === "instagram") {
      ctx.stroke(
        new Path2D("M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5z")
      );
      ctx.stroke(new Path2D("M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"));
      ctx.beginPath();
      ctx.moveTo(17.5, 6.5);
      ctx.lineTo(17.51, 6.5);
      ctx.stroke();
    } else {
      ctx.stroke(
        new Path2D("M6 2.5h8l4 4V21.5H6z M14 2.5v4h4 M9 12h6 M9 16h6")
      );
    }

    ctx.restore();
  };

  // Glow pass, then a crisp pass on top.
  ctx.shadowColor = "rgba(72,184,255,0.95)";
  ctx.shadowBlur = 22;
  draw();
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  draw();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/* ---------- Geometry helpers ---------- */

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
    curveSegments: 1,
    steps: 1,
  });
  geometry.center();
  geometry.computeVertexNormals();
  return geometry;
}

// A small random shard: 3 to 5 corners, a little lopsided.
function randomPolygon(sides: number, radius: number) {
  const points: THREE.Vector2[] = [];
  const offset = Math.random() * Math.PI * 2;
  const step = (Math.PI * 2) / sides;

  for (let i = 0; i < sides; i++) {
    const angle = offset + i * step + (Math.random() - 0.5) * step * 0.55;
    const r = radius * (0.65 + Math.random() * 0.35);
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

interface GlassShardsProps {
  links: ShardLink[];
  /** Scales the whole cluster (shards and the gaps between them). 1 = default. */
  size?: number;
  /**
   * "blue": brand-tinted glass. "green": like real float glass, clear faces
   * with a sea-green tint that builds up at the edges and thick parts.
   */
  tint?: "blue" | "green";
}

/* Per-tint colours. Only the attenuation (the colour light picks up while
   travelling through the glass) changes much, so faces stay clear and the
   green gathers where the glass is thickest, as it does in real glass. */
const TINTS = {
  blue: {
    base: ["#f4faff", "#f5fbff", "#e8f5ff", "#ffffff"],
    attenuation: BRAND.accent,
    attenuationScale: 1,
    edge: BRAND.ice,
    backdrop: "#ffffff", // no change to the blue backdrop the glass refracts
  },
  green: {
    base: ["#f3fbf7", "#f4fcf8", "#e9f7f0", "#fbfffd"],
    attenuation: "#8fdcb8",
    attenuationScale: 1.1,
    edge: "#c9f5e2",
    // Pulls the refracted blue backdrop toward a neutral grey-green, so the
    // glass reads as clear glass rather than blue.
    backdrop: "#b4d2c4",
  },
} as const;

export default function GlassShards({
  links,
  size = 1,
  tint = "blue",
}: GlassShardsProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const anchorRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const resumeLabelRef = useRef<HTMLSpanElement>(null);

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
    scene.environmentIntensity = 1.2;

    /* ---------- Backdrop (gives the glass something to refract) ---------- */
    const backdropTexture = createBackdropTexture();
    const backdropMaterial = new THREE.MeshBasicMaterial({
      map: backdropTexture,
      color: TINTS[tint].backdrop,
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

    const glassTint = TINTS[tint];
    const makeGlass = (opts: Partial<THREE.MeshPhysicalMaterialParameters>) =>
      new THREE.MeshPhysicalMaterial({
        color: glassTint.base[0],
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
        attenuationColor: new THREE.Color(glassTint.attenuation),
        bumpMap: scratchMap,
        bumpScale: 0.3,
        side: THREE.FrontSide,
        ...opts,
        // Shorter distance = stronger tint through thick glass.
        attenuationDistance:
          (opts.attenuationDistance ?? 4) * glassTint.attenuationScale,
      });

    // Thicker, slightly tinted glass for the logo shards. Kept fairly clear
    // so the logo stays readable.
    const socialMaterial = makeGlass({
      color: glassTint.base[1],
      thickness: 2.2,
      ior: 1.52,
      dispersion: 0.5,
      attenuationDistance: 3.5,
      roughness: 0.02,
    });

    const smallMaterials = [
      makeGlass({}),
      makeGlass({
        color: glassTint.base[2],
        thickness: 2,
        attenuationDistance: 3,
        roughness: 0.06,
      }),
      makeGlass({
        color: glassTint.base[3],
        thickness: 1,
        ior: 1.46,
        attenuationDistance: 5.5,
        dispersion: 0.15,
      }),
    ];

    const edgeMaterial = new THREE.LineBasicMaterial({
      color: glassTint.edge,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });

    /* ---------- Logo shards (one per link) ---------- */
    const socials: SocialShard[] = links.map((link, i) => {
      const outline = SOCIAL_OUTLINES[i % SOCIAL_OUTLINES.length];

      const geometry = extrudePolygon(
        outline.map(([x, y]) => new THREE.Vector2(x * SOCIAL_R, y * SOCIAL_R)),
        0.45,
        0.14,
        4
      );

      const mesh = new THREE.Mesh(geometry, socialMaterial);
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 25), edgeMaterial));

      // The logo sits just in front of the glass face and turns with it.
      geometry.computeBoundingBox();
      const front = geometry.boundingBox!.max.z;

      const logoTexture = createLogoTexture(link.kind);
      const logoMaterial = new THREE.MeshBasicMaterial({
        map: logoTexture,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        toneMapped: false,
      });

      const logo = new THREE.Mesh(
        new THREE.PlaneGeometry(SOCIAL_R * 1.15, SOCIAL_R * 1.15),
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
        target: new THREE.Vector3(),
        startOffset: new THREE.Vector3(rand(12), rand(10) - 3, -4 - Math.random() * 3),
        startRot: new THREE.Euler(rand(2.4), rand(2.4), rand(3)),
        baseRot: new THREE.Euler(rand(0.16), rand(0.16), rand(0.2)),
        swing: new THREE.Vector2(0.14 + Math.random() * 0.1, 0.18 + Math.random() * 0.12),
        swingSpeed: new THREE.Vector2(0.3 + Math.random() * 0.2, 0.25 + Math.random() * 0.2),
        floatAmp: 0.1 + Math.random() * 0.08,
        floatSpeed: 0.45 + Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2,
        delay: 0.05 + i * 0.12,
        parallax: 0.18 + i * 0.05,
        scale: 1,
        hover: 0,
        hoverTarget: 0,
      };
    });

    /* ---------- Small decorative shards ---------- */
    const smalls: SmallShard[] = [];

    for (let i = 0; i < DESKTOP_SMALL; i++) {
      const radius = 0.28 + Math.pow(Math.random(), 1.5) * 0.55;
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
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 25), edgeMaterial));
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
        // Phones and tablets: the logo shards sit close to the section top.
        const stackedHeight = cw < 768 ? 0.3 : 0.36;
        const boxH =
          Math.min(window.innerHeight * stackedHeight * size, cw) * unitsPerPx;
        const cy = viewH / 2 - STACKED_TOP_PX * unitsPerPx - boxH / 2;

        const scale = cw < 640 ? PHONE_SHARD_SCALE : ABOUT_SHARD_SCALE;
        radius = Math.min(viewW * 0.24, boxH * 0.32) * scale;
        centers = [
          [-viewW * 0.39, cy - boxH * 0.1],
          [-viewW * 0.13, cy + boxH * 0.26],
          [viewW * 0.13, cy - boxH * 0.1],
          [viewW * 0.39, cy + boxH * 0.26],
        ];
        region = {
          xMin: -viewW / 2 + 0.3,
          xMax: viewW / 2 - 0.3,
          yMin: cy - boxH * 0.6,
          yMax: Math.min(viewH / 2 - 0.3, cy + boxH * 0.55),
        };
        smallCount = STACKED_SMALL;
      } else {
        // Desktop: cluster on the right of the text.
        radius = SOCIAL_R * ABOUT_SHARD_SCALE * size;
        const cx = Math.min(viewW * 0.24, viewW / 2 - 1.7 * size - radius - 0.3);

        centers = (
          [
            [-1.4, 2.1],
            [1.4, 1.5],
            [-1.5, -1.6],
            [1.2, -2.0],
          ] as [number, number][]
        ).map(([x, y]) => [cx + x * size, y * size]);
        region = {
          xMin: cx - 4.6,
          xMax: viewW / 2 - 0.3,
          yMin: -viewH / 2 + 0.4,
          yMax: viewH / 2 - 0.4,
        };
        smallCount = DESKTOP_SMALL;
      }

      const socialScale = radius / SOCIAL_R;
      const placed: { x: number; y: number; r: number }[] = [];

      socials.forEach((s, i) => {
        const [x, y] = centers[i] ?? centers[0];
        s.target.set(x, y, 0);
        s.scale = socialScale;
        placed.push({ x, y, r: radius });
      });

      // Small shards take the first candidate spot that does not touch
      // anything already placed. Deterministic, so a resize doesn't shuffle.
      let activeCount = 0;
      const smallScale = socialScale;

      smalls.forEach((s) => {
        s.active = false;
        if (activeCount >= smallCount) return;

        const r = s.radius * smallScale;

        for (const [u, v] of s.cands) {
          const x = region.xMin + u * (region.xMax - region.xMin);
          const y = region.yMin + v * (region.yMax - region.yMin);

          if (placed.every((p) => Math.hypot(p.x - x, p.y - y) > p.r + r + 0.35)) {
            s.target.set(x, y, s.z);
            s.scale = smallScale;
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

    /* ---------- Links: hover and focus on the real <a> elements ---------- */
    const cleanups: (() => void)[] = [];

    socials.forEach((s, i) => {
      const anchor = anchorRefs.current[i];
      if (!anchor) return;

      const on = () => (s.hoverTarget = 1);
      const off = () => (s.hoverTarget = 0);

      anchor.addEventListener("pointerenter", on);
      anchor.addEventListener("pointerleave", off);
      anchor.addEventListener("focus", on);
      anchor.addEventListener("blur", off);

      cleanups.push(() => {
        anchor.removeEventListener("pointerenter", on);
        anchor.removeEventListener("pointerleave", off);
        anchor.removeEventListener("focus", on);
        anchor.removeEventListener("blur", off);
      });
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

      /* Logo shards */
      socials.forEach((s, i) => {
        const lp = reducedMotion
          ? 1
          : THREE.MathUtils.clamp((progress * 1.5 - s.delay) / 0.8, 0, 1);
        const e = ease(lp);
        const inv = 1 - e;

        s.hover += (s.hoverTarget - s.hover) * 0.12;
        const h = s.hover;

        const bob = Math.sin(t * s.floatSpeed + s.phase) * s.floatAmp * move;

        s.mesh.position.set(
          s.target.x + s.startOffset.x * inv + smoothMouse.x * s.parallax,
          s.target.y + s.startOffset.y * inv + bob + smoothMouse.y * s.parallax * 0.6,
          s.target.z + s.startOffset.z * inv + h * 0.8
        );

        // Gentle sway so reflections sweep across; on hover the shard calms
        // down and turns toward the pointer.
        const calm = 1 - 0.7 * h;
        s.mesh.rotation.set(
          s.baseRot.x +
            Math.sin(t * s.swingSpeed.x + s.phase) * s.swing.x * calm * move -
            smoothMouse.y * 0.25 * h +
            s.startRot.x * inv,
          s.baseRot.y +
            Math.sin(t * s.swingSpeed.y + s.phase * 1.3) * s.swing.y * calm * move +
            smoothMouse.x * 0.35 * h +
            s.startRot.y * inv,
          s.baseRot.z + s.startRot.z * inv
        );

        s.mesh.scale.setScalar(s.scale * (0.6 + 0.4 * e) * (1 + 0.08 * h));
        s.logoMaterial.opacity = 0.9 + 0.1 * h;

        // Keep the real <a> exactly over the shard.
        const anchor = anchorRefs.current[i];
        if (anchor) {
          const dist = CAMERA_Z - s.mesh.position.z;
          const pxPerUnit = ch / (2 * dist * tanHalfFov);
          const rPx = SOCIAL_R * s.mesh.scale.x * pxPerUnit * 0.85;

          projected.copy(s.mesh.position).project(camera);
          const x = (projected.x * 0.5 + 0.5) * cw;
          const y = (-projected.y * 0.5 + 0.5) * ch;

          anchor.style.width = `${rPx * 2}px`;
          anchor.style.height = `${rPx * 2}px`;
          anchor.style.transform = `translate3d(${x - rPx}px, ${y - rPx}px, 0)`;

          if (links[i]?.kind === "resume" && resumeLabelRef.current) {
            // Keep the label centered under the icon as the anchor follows
            // the shard's position and scale. Fade it in with the shard.
            resumeLabelRef.current.style.opacity = `${e}`;
          }
        }
      });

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

      socials.forEach((s) => {
        s.logo.geometry.dispose();
        s.logoMaterial.dispose();
        s.logoTexture.dispose();
        disposeMesh(s.mesh);
      });
      smalls.forEach((s) => disposeMesh(s.mesh));

      backdrop.geometry.dispose();
      backdropMaterial.dispose();
      backdropTexture.dispose();
      scratchMap.dispose();

      socialMaterial.dispose();
      smallMaterials.forEach((m) => m.dispose());
      edgeMaterial.dispose();

      envMap.dispose();
      pmrem.dispose();

      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [links, size, tint]);

  return (
    <div
      ref={mountRef}
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Real links, kept over each logo shard by the animation loop.
          They give the shards keyboard focus, a pointer cursor and proper
          screen-reader labels. Hidden until the section first appears. */}
      {links.map((link, i) => (
        <a
          key={link.kind}
          ref={(el) => {
            anchorRefs.current[i] = el;
          }}
          href={link.href}
          target={link.kind === "resume" ? undefined : "_blank"}
          rel={link.kind === "resume" ? undefined : "noreferrer"}
          download={link.kind === "resume" ? "resume.pdf" : undefined}
          aria-label={link.label}
          style={{ visibility: "hidden" }}
          className="pointer-events-auto absolute left-0 top-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#48B8FF]"
        >
          {link.kind === "resume" && (
            <span
              ref={resumeLabelRef}
              className="pointer-events-none absolute left-1/2 top-[82%] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-mono text-[8px] tracking-[0.2em] text-white/75 [text-shadow:0_1px_5px_rgba(7,20,38,0.9)]"
            >
              RESUME
            </span>
          )}
        </a>
      ))}
    </div>
  );
}
