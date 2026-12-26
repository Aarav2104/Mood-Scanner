import { motion, useReducedMotion } from "motion/react";

// Mood buddy: a small stick figure that acts out what the app is doing.
// Limbs are lines that turn around the shoulder or hip. Motion turns SVG
// parts around their own bounding box, so origins are fractions of it:
// a limb turns at its top (0.5, 0), the head at its neck (0.5, 1).
const LOOP = { repeat: Infinity, ease: "easeInOut" };

const POSES = {
  idle: {
    body: { y: [0, -2, 0], transition: { duration: 2.4, ...LOOP } },
    head: { rotate: [0, -4, 0], transition: { duration: 2.4, ...LOOP } },
    armL: { rotate: 18 },
    armR: { rotate: [-150, -115, -150], transition: { duration: 0.7, ...LOOP } },
    legL: { rotate: 14 },
    legR: { rotate: -14 },
    face: "smile",
    line: "Hi! Turn on the camera and I'll read your mood.",
  },
  live: {
    body: { x: [-2, 2, -2], transition: { duration: 1.8, ...LOOP } },
    head: { rotate: 0 },
    armL: { rotate: [115, 125, 115], transition: { duration: 1.2, ...LOOP } },
    armR: { rotate: [-115, -125, -115], transition: { duration: 1.2, ...LOOP } },
    legL: { rotate: 18 },
    legR: { rotate: -18 },
    face: "grin",
    line: "Say cheese!",
  },
  scanning: {
    body: { y: [0, -3, 0], transition: { duration: 0.9, ...LOOP } },
    head: { rotate: [8, -8, 8], transition: { duration: 1.6, ...LOOP } },
    armL: { rotate: 25 },
    armR: { rotate: [-95, -70, -95], transition: { duration: 1.6, ...LOOP } },
    legL: { rotate: 10 },
    legR: { rotate: -10 },
    face: "think",
    lens: true,
    line: "Reading your expression…",
  },
  happy: {
    body: { y: [0, -16, 0], transition: { duration: 0.55, ...LOOP } },
    head: { rotate: [0, 6, -6, 0], transition: { duration: 1.1, ...LOOP } },
    armL: { rotate: [150, 165, 150], transition: { duration: 0.55, ...LOOP } },
    armR: { rotate: [-150, -165, -150], transition: { duration: 0.55, ...LOOP } },
    legL: { rotate: [10, 30, 10], transition: { duration: 0.55, ...LOOP } },
    legR: { rotate: [-10, -30, -10], transition: { duration: 0.55, ...LOOP } },
    face: "grin",
  },
  sad: {
    body: { y: 4 },
    head: { rotate: 14, y: 3 },
    armL: { rotate: [6, 10, 6], transition: { duration: 3, ...LOOP } },
    armR: { rotate: [-6, -10, -6], transition: { duration: 3, ...LOOP } },
    legL: { rotate: 6 },
    legR: { rotate: -6 },
    face: "sad",
  },
  angry: {
    body: { x: [-2, 2, -2], transition: { duration: 0.18, ...LOOP } },
    head: { rotate: 0 },
    armL: { rotate: 65 },
    armR: { rotate: -65 },
    legL: { rotate: [12, 22, 12], transition: { duration: 0.4, ...LOOP } },
    legR: { rotate: -18 },
    face: "angry",
  },
  surprised: {
    body: { y: [0, -10, -6], transition: { duration: 0.5 } },
    head: { rotate: -6 },
    armL: { rotate: [150, 165, 150], transition: { duration: 0.4, ...LOOP } },
    armR: { rotate: [-150, -165, -150], transition: { duration: 0.4, ...LOOP } },
    legL: { rotate: 22 },
    legR: { rotate: -22 },
    face: "wow",
  },
  neutral: {
    body: { y: [0, -3, 0], transition: { duration: 1.4, ...LOOP } },
    head: { rotate: [-5, 5, -5], transition: { duration: 2.8, ...LOOP } },
    armL: { rotate: [55, 75, 55], transition: { duration: 1.4, ...LOOP } },
    armR: { rotate: [-55, -75, -55], transition: { duration: 1.4, ...LOOP } },
    legL: { rotate: 12 },
    legR: { rotate: -12 },
    face: "flat",
  },
  fearful: {
    body: { x: [-1.5, 1.5, -1.5], transition: { duration: 0.12, ...LOOP } },
    head: { rotate: -4 },
    armL: { rotate: 160 },
    armR: { rotate: -160 },
    legL: { rotate: 4 },
    legR: { rotate: -4 },
    face: "wow",
  },
  disgusted: {
    body: { rotate: -8 },
    head: { rotate: -10 },
    armL: { rotate: 20 },
    armR: { rotate: [-75, -90, -75], transition: { duration: 0.8, ...LOOP } },
    legL: { rotate: 16 },
    legR: { rotate: -8 },
    face: "yuck",
  },
};

const FACES = {
  smile: <path d="M54 34q6 5 12 0" />,
  grin: <path d="M52 33q8 9 16 0z" fill="currentColor" />,
  think: <path d="M55 36h10" />,
  sad: <path d="M54 37q6-5 12 0" />,
  angry: <path d="M54 36q6-3 12 0" />,
  wow: <circle cx="60" cy="36" r="3.2" />,
  flat: <path d="M55 35h10" />,
  yuck: <path d="M53 35q3-3 5 0t5 0 5 0" />,
};

const limb = (x1, y1, length) => ({ x1, y1, x2: x1, y2: y1 + length });

export default function Mascot({ pose = "idle", line }) {
  const reduce = useReducedMotion();
  const p = POSES[pose] || POSES.neutral;
  const still = (v) => (reduce && v ? { ...v, transition: { duration: 0 } } : v);
  const angry = pose === "angry";
  return (
    <div className="mascot">
      <motion.p
        key={line || p.line}
        className="mascot-bubble glass"
        initial={{ opacity: 0, y: 6, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 420, damping: 26 }}
      >
        {line || p.line}
      </motion.p>
      <svg className="mascot-figure" viewBox="0 0 120 160" role="img" aria-label="Mood buddy">
        <ellipse cx="60" cy="152" rx="26" ry="4" className="mascot-shadow" />
        <motion.g animate={still({ x: 0, y: 0, rotate: 0, ...p.body })} style={{ originX: 0.5, originY: 1 }}>
          <g className="mascot-lines">
            <motion.line {...limb(60, 95, 44)} animate={still({ rotate: 0, ...p.legL })} style={{ originX: 0.5, originY: 0 }} />
            <motion.line {...limb(60, 95, 44)} animate={still({ rotate: 0, ...p.legR })} style={{ originX: 0.5, originY: 0 }} />
            <line x1="60" y1="44" x2="60" y2="95" />
            <motion.line {...limb(60, 55, 32)} animate={still({ rotate: 0, ...p.armL })} style={{ originX: 0.5, originY: 0 }} />
            <motion.g animate={still({ rotate: 0, ...p.armR })} style={{ originX: 0.5, originY: 0 }}>
              <line {...limb(60, 55, 32)} />
              {p.lens && (
                <g className="mascot-lens">
                  <circle cx="60" cy="95" r="8" />
                  <line x1="60" y1="87" x2="60" y2="84" />
                </g>
              )}
            </motion.g>
            <motion.g animate={still({ rotate: 0, y: 0, ...p.head })} style={{ originX: 0.5, originY: 1 }}>
              <circle cx="60" cy="30" r="14" className="mascot-head" />
              <circle cx="55" cy="27" r="1.8" fill="currentColor" stroke="none" />
              <circle cx="65" cy="27" r="1.8" fill="currentColor" stroke="none" />
              {angry && <path d="M51 22l7 3M69 22l-7 3" />}
              {FACES[p.face]}
            </motion.g>
          </g>
        </motion.g>
      </svg>
    </div>
  );
}
