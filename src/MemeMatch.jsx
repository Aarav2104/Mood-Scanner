import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { matchMemes } from "./memes";
import { GIPHY_KEY, loadMemeSticker } from "./giphy";
import { captionSticker } from "./stickers";
import { ease, spring } from "./design/motion";

function MemeCard({ meme, rank, onAdd }) {
  const [media, setMedia] = useState({ loading: Boolean(GIPHY_KEY), item: null, failed: !GIPHY_KEY });

  useEffect(() => {
    if (!GIPHY_KEY) return undefined;
    const ctrl = new AbortController();
    loadMemeSticker(meme.giphy, { signal: ctrl.signal })
      .then((item) => setMedia({ loading: false, item, failed: !item }))
      .catch((e) => {
        if (e.name !== "AbortError") setMedia({ loading: false, item: null, failed: true });
      });
    return () => ctrl.abort();
  }, [meme.giphy]);

  const pct = Math.round(meme.score * 100);
  const add = () => media.item && onAdd({ ...media.item, label: meme.name });

  return (
    <motion.article
      className={`meme-card glass${rank === 0 ? " is-best" : ""}`}
      initial={{ opacity: 0, y: 24, rotateX: 12 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ ...spring.soft, delay: 0.25 + rank * 0.08 }}
      whileHover={{ y: -4 }}
    >
      {rank === 0 && (
        <motion.span
          className="best-ribbon"
          initial={{ scale: 0, rotate: -12 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ ...spring.pop, delay: 0.6 }}
        >
          Best match
        </motion.span>
      )}
      <button type="button" className="meme-media" onClick={add} disabled={!media.item} aria-label={`Put ${meme.name} on the photo`}>
        {media.loading && <span className="tray-skeleton meme-skeleton" aria-hidden="true" />}
        {media.item && <img src={media.item.preview || media.item.src} alt={meme.name} loading="lazy" />}
        {media.failed && <span className="meme-missing">GIPHY has nothing for this one right now</span>}
      </button>
      <div className="meme-text">
        <h3>{meme.name}</h3>
        <p>“{meme.caption}”</p>
      </div>
      <div className="match" aria-label={`${pct}% match`}>
        <div className="match-track">
          <motion.span
            className="match-fill"
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.9, ease: ease.out, delay: 0.4 + rank * 0.08 }}
          />
        </div>
        <span className="match-pct">{pct}%</span>
      </div>
      <div className="meme-actions">
        <motion.button type="button" className="btn btn-primary btn-small" onClick={add} disabled={!media.item} whileTap={{ scale: 0.95 }}>
          Put on photo
        </motion.button>
        <button type="button" className="link" onClick={() => onAdd(captionSticker(meme.caption))}>
          Add caption
        </button>
      </div>
    </motion.article>
  );
}

// Ranks reaction memes by how closely their expression matches the one
// Gemini read from the photo, then loads each meme live from GIPHY.
export default function MemeMatch({ moodData, onAdd }) {
  const top = useMemo(() => matchMemes(moodData, 4), [moodData]);
  return (
    <section className="meme-match" aria-labelledby="meme-match-title">
      <div className="meme-head">
        <h2 id="meme-match-title">Closest memes to your expression</h2>
        <p>
          Matched on what your face and hands are doing, like shock, a smug grin or a pointing finger. Tap one to put it on
          your photo.
        </p>
      </div>
      <div className="meme-grid">
        {top.map((m, i) => (
          <MemeCard key={m.id} meme={m} rank={i} onAdd={onAdd} />
        ))}
      </div>
      <p className="giphy-credit">Memes powered by GIPHY</p>
    </section>
  );
}
