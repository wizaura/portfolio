import * as THREE from "three";

/*
 * Line icons for "what I do", drawn on canvases and used as glowing
 * emissive maps inside a few glass shards.
 *
 * Each icon is drawn in a -1..1 box and stays inside a circle of radius
 * about 0.8, so it fits the incircle of the triangle it sits in. The canvas
 * edge stays black: black emits no light, so the clamped edge pixels that
 * fill the rest of the shard leave it as plain glass.
 */

type Draw = (ctx: CanvasRenderingContext2D) => void;

const roundRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();
};

const line = (ctx: CanvasRenderingContext2D, points: [number, number][]) => {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
};

const circle = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill = false) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) ctx.fill();
  else ctx.stroke();
};

export const skillIcons: { name: string; draw: Draw }[] = [
  {
    // </>  web development
    name: "code",
    draw: (ctx) => {
      line(ctx, [[-0.28, -0.42], [-0.68, 0], [-0.28, 0.42]]);
      line(ctx, [[0.28, -0.42], [0.68, 0], [0.28, 0.42]]);
      line(ctx, [[0.14, -0.55], [-0.14, 0.55]]);
    },
  },
  {
    // Laptop: websites and platforms
    name: "laptop",
    draw: (ctx) => {
      roundRect(ctx, -0.52, -0.5, 1.04, 0.72, 0.06);
      line(ctx, [[-0.72, 0.34], [0.72, 0.34], [0.62, 0.48], [-0.62, 0.48], [-0.72, 0.34]]);
      line(ctx, [[-0.26, -0.24], [-0.38, -0.12], [-0.26, 0]]);
      line(ctx, [[0.26, -0.24], [0.38, -0.12], [0.26, 0]]);
    },
  },
  {
    // Phone with app tiles: mobile apps
    name: "app",
    draw: (ctx) => {
      roundRect(ctx, -0.36, -0.7, 0.72, 1.4, 0.14);
      line(ctx, [[-0.1, -0.56], [0.1, -0.56]]);
      for (const [x, y] of [[-0.14, -0.3], [0.14, -0.3], [-0.14, -0.02], [0.14, -0.02]]) {
        roundRect(ctx, x - 0.09, y - 0.09, 0.18, 0.18, 0.04);
      }
      circle(ctx, 0, 0.5, 0.06, true);
    },
  },
  {
    // Database: data and backends
    name: "database",
    draw: (ctx) => {
      const rx = 0.5;
      const ry = 0.16;
      ctx.beginPath();
      ctx.ellipse(0, -0.46, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (const y of [-0.08, 0.3]) {
        ctx.beginPath();
        ctx.ellipse(0, y, rx, ry, 0, 0, Math.PI);
        ctx.stroke();
      }
      line(ctx, [[-rx, -0.46], [-rx, 0.46]]);
      line(ctx, [[rx, -0.46], [rx, 0.46]]);
      ctx.beginPath();
      ctx.ellipse(0, 0.46, rx, ry, 0, 0, Math.PI);
      ctx.stroke();
    },
  },
  {
    // Cloud: deployment and infrastructure
    name: "cloud",
    draw: (ctx) => {
      ctx.beginPath();
      ctx.moveTo(-0.42, 0.32);
      ctx.arc(-0.42, 0.06, 0.26, Math.PI / 2, Math.PI * 1.5);
      ctx.arc(-0.08, -0.16, 0.34, Math.PI * 1.1, Math.PI * 1.85);
      ctx.arc(0.36, 0.04, 0.28, Math.PI * 1.45, Math.PI / 2);
      ctx.closePath();
      ctx.stroke();
      line(ctx, [[0, 0.55], [0, 0.12]]);
      line(ctx, [[-0.14, 0.26], [0, 0.12], [0.14, 0.26]]);
    },
  },
  {
    // Terminal window with a prompt
    name: "terminal",
    draw: (ctx) => {
      roundRect(ctx, -0.66, -0.5, 1.32, 1, 0.1);
      line(ctx, [[-0.66, -0.28], [0.66, -0.28]]);
      circle(ctx, -0.52, -0.39, 0.035, true);
      circle(ctx, -0.4, -0.39, 0.035, true);
      line(ctx, [[-0.42, -0.06], [-0.22, 0.1], [-0.42, 0.26]]);
      line(ctx, [[-0.08, 0.28], [0.3, 0.28]]);
    },
  },
  {
    // Git branch: version control and collaboration
    name: "git",
    draw: (ctx) => {
      circle(ctx, -0.3, -0.5, 0.13);
      circle(ctx, -0.3, 0.5, 0.13);
      circle(ctx, 0.32, -0.22, 0.13);
      line(ctx, [[-0.3, -0.37], [-0.3, 0.37]]);
      ctx.beginPath();
      ctx.moveTo(0.32, -0.09);
      ctx.bezierCurveTo(0.32, 0.18, -0.3, 0.08, -0.3, 0.32);
      ctx.stroke();
    },
  },
  {
    // Magnifier over a rising chart: SEO
    name: "seo",
    draw: (ctx) => {
      circle(ctx, -0.12, -0.12, 0.42);
      line(ctx, [[0.18, 0.18], [0.6, 0.6]]);
      line(ctx, [[-0.36, 0.04], [-0.18, -0.12], [-0.06, -0.02], [0.12, -0.26]]);
    },
  },
  {
    // { } APIs and logic
    name: "api",
    draw: (ctx) => {
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 0.24, -0.6);
        ctx.quadraticCurveTo(side * 0.48, -0.6, side * 0.46, -0.34);
        ctx.lineTo(side * 0.46, -0.12);
        ctx.quadraticCurveTo(side * 0.46, 0, side * 0.62, 0);
        ctx.quadraticCurveTo(side * 0.46, 0, side * 0.46, 0.12);
        ctx.lineTo(side * 0.46, 0.34);
        ctx.quadraticCurveTo(side * 0.48, 0.6, side * 0.24, 0.6);
        ctx.stroke();
      }
      circle(ctx, -0.14, 0, 0.05, true);
      circle(ctx, 0.04, 0, 0.05, true);
      circle(ctx, 0.22, 0, 0.05, true);
    },
  },
];

/** Draws one icon as a glowing line on black, ready to use as an emissiveMap. */
export function createSkillIconTexture(draw: Draw) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, size, size);

  ctx.translate(size / 2, size / 2);
  ctx.scale(size * 0.4, size * 0.4);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Soft cyan halo first, then a crisp near-white line on top.
  ctx.strokeStyle = ctx.fillStyle = "#48B8FF";
  ctx.lineWidth = 0.16;
  ctx.shadowColor = "#48B8FF";
  ctx.shadowBlur = 26;
  draw(ctx);

  ctx.shadowBlur = 0;
  ctx.strokeStyle = ctx.fillStyle = "#EAF8FF";
  ctx.lineWidth = 0.075;
  draw(ctx);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}
