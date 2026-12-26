// Motion presets. See DESIGN.md, "Motion".
export const spring = {
  snappy: { type: "spring", stiffness: 520, damping: 34 },
  soft: { type: "spring", stiffness: 220, damping: 26 },
  pop: { type: "spring", stiffness: 420, damping: 17 },
};

export const ease = {
  out: [0.16, 1, 0.3, 1],
  inOut: [0.65, 0, 0.35, 1],
};

export const dur = { quick: 0.16, base: 0.28, slow: 0.52, sheen: 1.4 };

export const STAGGER = 0.025;
