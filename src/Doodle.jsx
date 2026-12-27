import { motion } from "motion/react";

// Hand-drawn scribbles that draw themselves in (DESIGN.md, Doodles).
const PATHS = {
  circle: { vb: "0 0 220 90", d: "M30 52c-8-26 60-44 116-38 52 5 74 22 60 40-16 22-102 30-150 18C22 64 18 40 50 26c30-14 92-14 128-6" },
  underline: { vb: "0 0 220 30", d: "M6 20c40-10 90-14 140-10 24 2 46 4 68 0M30 26c50-6 110-8 160-4" },
  arrow: { vb: "0 0 120 90", d: "M8 12c30 4 66 22 82 58M90 70l-22-6M90 70l6-22" },
  squiggle: { vb: "0 0 160 40", d: "M6 22c12-16 22-16 30 0s20 16 30 0 20-16 30 0 20 16 30 0 16-14 26-4" },
  star: { vb: "0 0 80 80", d: "M40 6l8 24 26 2-20 16 8 26-22-15-22 15 8-26L6 32l26-2z" },
  flower: { vb: "0 0 90 90", d: "M45 45c-6-20 2-34 0-38s6 18 0 38c14-14 30-12 34-16S60 46 45 45c18 6 26 22 30 26S52 54 45 45c-2 20-14 28-16 34s8-18 16-34c-18 8-32 2-36 4s20-10 36-4c-16-10-20-26-24-30s16 14 24 30" },
  zigzag: { vb: "0 0 60 120", d: "M30 4l18 20-30 18 32 18-32 18 30 18-18 20" },
};

export default function Doodle({ kind = "circle", className = "", delay = 0, stroke = "currentColor", width = 6 }) {
  const p = PATHS[kind];
  return (
    <svg className={`doodle doodle-${kind} ${className}`} viewBox={p.vb} aria-hidden="true" fill="none">
      <motion.path
        d={p.d}
        stroke={stroke}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ pathLength: { duration: 0.9, ease: [0.65, 0, 0.35, 1], delay }, opacity: { duration: 0.01, delay } }}
      />
    </svg>
  );
}
