
"use client";

import { motion } from "motion/react";

const shards = [
  { left: "0%", top: "0%", width: "36%", height: "32%", x: -220, y: -170, r: -65, z: -160 },
  { left: "34%", top: "0%", width: "35%", height: "27%", x: 100, y: -240, r: 75, z: 180 },
  { left: "67%", top: "0%", width: "33%", height: "34%", x: 230, y: -140, r: -85, z: -100 },
  { left: "0%", top: "30%", width: "29%", height: "40%", x: -250, y: 20, r: 80, z: 190 },
  { left: "25%", top: "25%", width: "42%", height: "40%", x: -40, y: -190, r: -45, z: -200 },
  { left: "64%", top: "30%", width: "36%", height: "36%", x: 230, y: 30, r: 65, z: 150 },
  { left: "0%", top: "66%", width: "34%", height: "34%", x: -180, y: 180, r: -75, z: -170 },
  { left: "31%", top: "62%", width: "38%", height: "38%", x: 60, y: 210, r: 90, z: 200 },
  { left: "66%", top: "64%", width: "34%", height: "36%", x: 230, y: 180, r: -80, z: -180 },
  { left: "17%", top: "13%", width: "24%", height: "24%", x: -170, y: -90, r: 110, z: 240 },
  { left: "48%", top: "8%", width: "23%", height: "28%", x: 150, y: -200, r: -100, z: -240 },
  { left: "43%", top: "68%", width: "25%", height: "30%", x: 120, y: 180, r: 100, z: 180 },
];

const shapes = [
  "polygon(0 0, 100% 12%, 75% 100%, 12% 75%)",
  "polygon(15% 0, 100% 20%, 85% 100%, 0 65%)",
  "polygon(0 20%, 80% 0, 100% 85%, 25% 100%)",
  "polygon(20% 0, 100% 35%, 65% 100%, 0 75%)",
  "polygon(0 0, 75% 15%, 100% 100%, 25% 75%)",
];

export default function GlassShards({
  delay = 0,
}: {
  delay?: number;
}) {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-20"
      style={{
        perspective: "1200px",
        transformStyle: "preserve-3d",
      }}
      aria-hidden="true"
    >
      {shards.map((shard, index) => (
        <motion.div
          key={index}
          className="absolute"
          style={{
            left: shard.left,
            top: shard.top,
            width: shard.width,
            height: shard.height,
            clipPath: shapes[index % shapes.length],
            background: `
              linear-gradient(
                135deg,
                rgba(210,245,255,0.55),
                rgba(72,184,255,0.18) 45%,
                rgba(10,30,55,0.12)
              )
            `,
            border: "1px solid rgba(180,230,255,0.7)",
            boxShadow: "inset 0 0 20px rgba(72,184,255,0.25)",
            backdropFilter: "blur(3px)",
            transformStyle: "preserve-3d",
          }}
          initial={{
            x: shard.x,
            y: shard.y,
            z: shard.z,
            rotateX: shard.r,
            rotateY: -shard.r,
            rotateZ: shard.r * 0.7,
            opacity: 0,
            scale: 0.5,
          }}
          animate={{
            x: 0,
            y: 0,
            z: 0,
            rotateX: 0,
            rotateY: 0,
            rotateZ: 0,
            opacity: 0.13,
            scale: 1,
          }}
          transition={{
            duration: 2.1,
            delay: delay + index * 0.065,
            ease: [0.16, 1, 0.3, 1],
          }}
        />
      ))}
    </div>
  );
}
