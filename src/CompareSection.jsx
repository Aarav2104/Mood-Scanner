import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { matchMemes, matchReasons, memePick } from "./memes";
import { GIPHY_KEY, loadMemeSticker } from "./giphy";
import { composeCompare, saveFile } from "./exportImage";
import Doodle from "./Doodle";
import { spring } from "./design/motion";

// You vs the meme: the photo on one side, the closest meme on the other,
// the match score in the middle and the reasons underneath.
export default function CompareSection({ moodData, photo, onAdd, onError }) {
  const top = useMemo(() => matchMemes(moodData, 4), [moodData]);
  const [index, setIndex] = useState(0);
  const meme = top[index] || top[0];
  const [media, setMedia] = useState({ id: null, item: null, failed: false });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!GIPHY_KEY || !meme) return undefined;
    const ctrl = new AbortController();
    loadMemeSticker(meme.giphy, { signal: ctrl.signal, pick: memePick(meme, moodData) })
      .then((item) => setMedia({ id: meme.id, item, failed: !item }))
      .catch((e) => {
        if (e.name !== "AbortError") setMedia({ id: meme.id, item: null, failed: true });
      });
    return () => ctrl.abort();
  }, [meme, moodData]);

  if (!meme) return null;
  const current = media.id === meme.id ? media : { item: null, failed: !GIPHY_KEY };
  const pct = Math.round(meme.score * 100);
  const reasons = matchReasons(meme, moodData);

  const download = async () => {
    setSaving(true);
    try {
      const { blob } = await composeCompare({
        photo,
        meme: current.item ? { src: current.item.src, label: meme.name } : { label: meme.name },
        pct,
        reasons,
      });
      if (blob) saveFile(blob, "mood-vs-meme.png");
      else onError?.("This meme can't be saved into a picture. Try another match.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="compare band band-sky" aria-labelledby="compare-title">
      <div className="compare-head">
        <h2 id="compare-title" className="collage-title">
          You <span className="vs">vs</span> meme
        </h2>
        <p className="hand">which meme has your face right now?</p>
        <Doodle kind="zigzag" className="compare-zig" delay={0.3} />
      </div>

      <div className="compare-stage">
        <figure className="polaroid tilt-left">
          <span className="tape" aria-hidden="true" />
          <img src={photo} alt="Your photo" />
          <figcaption>You</figcaption>
        </figure>

        <div className="compare-middle">
          <AnimatePresence mode="popLayout">
            <motion.div
              key={meme.id}
              className="match-badge"
              initial={{ scale: 0, rotate: -40 }}
              animate={{ scale: 1, rotate: -6 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={spring.pop}
            >
              <strong>{pct}%</strong>
              <span>match</span>
            </motion.div>
          </AnimatePresence>
          <Doodle kind="circle" className="badge-scribble" delay={0.5} />
        </div>

        <AnimatePresence mode="wait">
          <motion.figure
            key={meme.id}
            className="polaroid tilt-right"
            initial={{ opacity: 0, x: 40, rotate: 10 }}
            animate={{ opacity: 1, x: 0, rotate: 3 }}
            exit={{ opacity: 0, x: -20, rotate: -4 }}
            transition={spring.soft}
          >
            <span className="tape" aria-hidden="true" />
            <div className="polaroid-meme">
              {current.item ? (
                <img src={current.item.preview || current.item.src} alt={meme.name} />
              ) : current.failed ? (
                <span className="meme-missing">{GIPHY_KEY ? "GIPHY has nothing for this one right now" : "Add a GIPHY key to load this meme"}</span>
              ) : (
                <span className="tray-skeleton meme-skeleton" aria-hidden="true" />
              )}
            </div>
            <figcaption>{meme.name}</figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>

      <div className="compare-why">
        <h3>Why it matched</h3>
        {reasons.length ? (
          <ul>
            {reasons.map((r) => (
              <li key={r.key}>
                Both show <strong>{r.label}</strong>. Yours is {r.you} out of 10.
              </li>
            ))}
          </ul>
        ) : (
          <p>Your overall mood is closest to this one.</p>
        )}
        <p className="compare-note">Matched on expression and gesture, not on whose face it is.</p>
      </div>

      <div className="compare-controls">
        <div className="chips" role="group" aria-label="Other close matches">
          {top.map((m, i) => (
            <button
              key={m.id}
              type="button"
              className={`chip${i === index ? " is-on" : ""}`}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              {i === index && <motion.span layoutId="compare-chip" className="chip-highlight" transition={spring.snappy} />}
              <span className="chip-label">
                {m.name} <b>{Math.round(m.score * 100)}%</b>
              </span>
            </button>
          ))}
        </div>
        <div className="compare-actions">
          <button type="button" className="btn btn-ghost" disabled={!current.item} onClick={() => onAdd({ ...current.item, label: meme.name })}>
            Put this meme on my photo
          </button>
          <button type="button" className="btn btn-primary" onClick={download} disabled={saving}>
            {saving ? "Saving…" : "Download side-by-side"}
          </button>
        </div>
      </div>
    </section>
  );
}
