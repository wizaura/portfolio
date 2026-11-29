import * as THREE from "three";
import type { CapabilityIcon } from "./capabilities-data";

/* ---------- Brand palette (from globals.css) ---------- */
export const BRAND = {
  background: "#071426",
  surface: "#142D4E",
  accent: "#48B8FF",
  ice: "#B7E5FF",
  foreground: "#F0F6FF",
};

export const rand = (range: number) => (Math.random() - 0.5) * range;

/* ---------- Textures ---------- */

/* Refraction backdrop for a TRANSPARENT canvas.
   The glass can only refract what is drawn in the 3D scene, so this plane
   gives it something to bend: soft brand-blue light and thin streaks. It is
   only drawn into the glass (see CapabilityScene), never onto the page, so
   the page background stays visible around and through the shards.
   The colors are premultiplied by alpha, which is what a transparent
   canvas expects. */
export function createRefractionBackdrop() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  // Faint overall tint, so the glass always has a little body.
  ctx.fillStyle = "rgba(72,184,255,0.10)";
  ctx.fillRect(0, 0, 1024, 512);

  const orbs: [number, number, number, string][] = [
    [780, 200, 320, "rgba(72,184,255,0.55)"],
    [930, 420, 230, "rgba(72,184,255,0.4)"],
    [640, 110, 210, "rgba(183,229,255,0.32)"],
    [520, 400, 200, "rgba(72,184,255,0.28)"],
    [300, 250, 240, "rgba(72,184,255,0.18)"],
  ];
  for (const [x, y, r, color] of orbs) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(72,184,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 512);
  }

  // Light streaks that bend visibly through the glass.
  ctx.lineCap = "round";
  for (let i = 0; i < 38; i++) {
    const x = 260 + Math.random() * 764;
    const y = Math.random() * 512;
    const len = 80 + Math.random() * 280;
    ctx.strokeStyle = `rgba(183,229,255,${0.1 + Math.random() * 0.4})`;
    ctx.lineWidth = 1 + Math.random() * 4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len * 0.85, y - len * 0.5);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.premultiplyAlpha = true;
  tex.needsUpdate = true;
  return tex;
}

// Tiny scratches / imperfections for glints.
export function createScratchTexture() {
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
export function createStudioEnvironment() {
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

/* Line icon drawn on a canvas, with a soft blue glow so it reads as light
   caught in the glass. 24px viewBox, same outlines as the usual line icons. */
export function createIconTexture(kind: CapabilityIcon) {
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

    if (kind === "frontend") {
      // Code brackets with a slash.
      ctx.beginPath();
      ctx.moveTo(16, 18);
      ctx.lineTo(22, 12);
      ctx.lineTo(16, 6);
      ctx.moveTo(8, 6);
      ctx.lineTo(2, 12);
      ctx.lineTo(8, 18);
      ctx.moveTo(13.5, 4.5);
      ctx.lineTo(10.5, 19.5);
      ctx.stroke();
    } else if (kind === "backend") {
      // Two stacked servers.
      ctx.stroke(
        new Path2D("M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z")
      );
      ctx.stroke(
        new Path2D("M4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2z")
      );
      ctx.beginPath();
      ctx.moveTo(6, 6);
      ctx.lineTo(6.01, 6);
      ctx.moveTo(6, 18);
      ctx.lineTo(6.01, 18);
      ctx.stroke();
    } else if (kind === "data") {
      // Database cylinder.
      ctx.beginPath();
      ctx.ellipse(12, 5, 9, 3, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.stroke(new Path2D("M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"));
      ctx.stroke(new Path2D("M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"));
    } else {
      // Cloud.
      ctx.stroke(new Path2D("M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"));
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

/* ---------- Geometry ---------- */

export function extrudePolygon(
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
export function randomPolygon(sides: number, radius: number) {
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