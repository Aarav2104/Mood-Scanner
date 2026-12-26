import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { spring } from "./design/motion";

const MIN_W = 0.08;
const MAX_W = 0.9;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// The photo with stickers on top. Drag a sticker to move it; drag its round
// handle to resize and turn it. With a sticker focused, the arrow keys move
// it, + and - resize it, [ and ] turn it, and Delete removes it.
export default function StickerStage({ photo, stickers, selectedId, onSelect, onChange, onRemove }) {
  const stageRef = useRef(null);
  const drag = useRef(null);
  const [activeId, setActiveId] = useState(null);

  const rect = () => stageRef.current.getBoundingClientRect();

  const startMove = (e, s) => {
    e.stopPropagation();
    onSelect(s.id);
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { mode: "move", id: s.id, startX: e.clientX, startY: e.clientY, x: s.x, y: s.y };
    setActiveId(s.id);
  };

  const startTransform = (e, s) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = rect();
    const cx = r.left + s.x * r.width;
    const cy = r.top + s.y * r.height;
    drag.current = {
      mode: "transform",
      id: s.id,
      cx,
      cy,
      dist: Math.hypot(e.clientX - cx, e.clientY - cy) || 1,
      angle: Math.atan2(e.clientY - cy, e.clientX - cx),
      w: s.w,
      rot: s.rot,
    };
    setActiveId(s.id);
  };

  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const r = rect();
    if (d.mode === "move") {
      onChange(d.id, {
        x: clamp(d.x + (e.clientX - d.startX) / r.width, 0, 1),
        y: clamp(d.y + (e.clientY - d.startY) / r.height, 0, 1),
      });
    } else {
      const dist = Math.hypot(e.clientX - d.cx, e.clientY - d.cy);
      const angle = Math.atan2(e.clientY - d.cy, e.clientX - d.cx);
      onChange(d.id, {
        w: clamp((d.w * dist) / d.dist, MIN_W, MAX_W),
        rot: Math.round(d.rot + ((angle - d.angle) * 180) / Math.PI),
      });
    }
  };

  const endDrag = () => {
    drag.current = null;
    setActiveId(null);
  };

  const onKeyDown = (e, s) => {
    const step = e.shiftKey ? 0.05 : 0.01;
    const moves = {
      ArrowLeft: { x: clamp(s.x - step, 0, 1) },
      ArrowRight: { x: clamp(s.x + step, 0, 1) },
      ArrowUp: { y: clamp(s.y - step, 0, 1) },
      ArrowDown: { y: clamp(s.y + step, 0, 1) },
      "+": { w: clamp(s.w * 1.08, MIN_W, MAX_W) },
      "=": { w: clamp(s.w * 1.08, MIN_W, MAX_W) },
      "-": { w: clamp(s.w / 1.08, MIN_W, MAX_W) },
      "[": { rot: s.rot - 5 },
      "]": { rot: s.rot + 5 },
    };
    if (moves[e.key]) {
      e.preventDefault();
      onChange(s.id, moves[e.key]);
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      onRemove(s.id);
    } else if (e.key === "Escape") {
      onSelect(null);
    }
  };

  return (
    <div
      ref={stageRef}
      className="stage"
      onPointerDown={() => onSelect(null)}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <img className="stage-photo" src={photo} alt="Your photo" draggable={false} />
      <AnimatePresence>
        {stickers.map((s) => {
          const selected = s.id === selectedId;
          const active = s.id === activeId;
          return (
            <motion.div
              key={s.id}
              className={`sticker${selected ? " is-selected" : ""}`}
              style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%`, width: `${s.w * 100}%`, x: "-50%", y: "-50%" }}
              initial={{ opacity: 0, scale: 0.2, rotate: s.rot - 28 }}
              animate={{ opacity: 1, scale: active ? 1.06 : 1, rotate: s.rot }}
              exit={{ opacity: 0, scale: 0.3, rotate: s.rot + 20, transition: { duration: 0.18 } }}
              transition={active ? { rotate: { duration: 0 }, scale: spring.snappy } : spring.pop}
              tabIndex={0}
              role="button"
              aria-label={`Sticker: ${s.label}. Drag to move. Arrow keys move, plus and minus resize, Delete removes.`}
              aria-pressed={selected}
              onPointerDown={(e) => startMove(e, s)}
              onFocus={() => onSelect(s.id)}
              onKeyDown={(e) => onKeyDown(e, s)}
            >
              <img
                src={s.src}
                alt=""
                draggable={false}
                className={active ? "is-lifted" : ""}
                style={{ aspectRatio: `1 / ${s.aspect}` }}
              />
              {selected && (
                <>
                  <button
                    type="button"
                    className="sticker-remove"
                    aria-label="Remove sticker"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => onRemove(s.id)}
                  >
                    ×
                  </button>
                  <span className="sticker-handle" aria-hidden="true" onPointerDown={(e) => startTransform(e, s)} />
                </>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
