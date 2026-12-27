import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { matchMemes, memePick } from "./memes";
import { GIPHY_KEY, loadMemeSticker } from "./giphy";
import { captionSticker } from "./stickers";
import { ease, spring } from "./design/motion";

function MatchRow({ meme, rank, moodData, onAdd }) {
  const [media, setMedia] = useState({ item: null, failed: !GIPHY_KEY });

  useEffect(() => {
    if (!GIPHY_KEY) return undefined;
    const ctrl = new AbortController();
    loadMemeSticker(meme.giphy, { signal: ctrl.signal, pick: memePick(meme, moodData) })
      .then((item) => setMedia({ item, failed: !item }))
      .catch((e) => {
        if (e.name !== "AbortError") setMedia({ item: null, failed: true });
      });
    return () => ctrl.abort();
  }, [meme.giphy, moodData]);

  const pct = Math.round(meme.score * 100);
  return (
    <motion.li
      className="match-row"
      initial={{ opacity: 0, x: 30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ ...spring.soft, delay: rank * 0.06 }}
    >
      <span className="row-rank">0{rank + 1}</span>
      <span className="row-thumb">
        {media.item ? <img src={media.item.preview || media.item.src} alt={meme.name} loading="lazy" /> : <span className="thumb-blank" aria-hidden="true" />}
      </span>
      <span className="row-name">
        <strong>{meme.name}</strong>
        <em>“{meme.caption}”</em>
      </span>
      <span className="row-bar" aria-label={`${pct}% match`}>
        <motion.i initial={{ width: 0 }} whileInView={{ width: `${pct}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: ease.out }} />
      </span>
      <span className="row-pct">{pct}%</span>
      <span className="row-actions">
        <button type="button" className="btn btn-dark btn-small" disabled={!media.item} onClick={() => onAdd({ ...media.item, label: meme.name })}>
          Add meme
        </button>
        <button type="button" className="link" onClick={() => onAdd(captionSticker(meme.caption))}>
          Caption
        </button>
      </span>
    </motion.li>
  );
}

// "Just matched": the next closest memes after the one in the compare section.
export default function MatchList({ moodData, onAdd }) {
  const list = useMemo(() => matchMemes(moodData, 6), [moodData]);
  return (
    <section className="band band-pink matches" aria-labelledby="matches-title">
      <div className="matches-title">
        <p className="hand">just</p>
        <h2 id="matches-title">
          Mat
          <br />
          ched
        </h2>
        <p className="matches-sub">Your closest memes, ranked by how well each one's expression matches yours.</p>
      </div>
      <ol className="match-rows">
        {list.map((m, i) => (
          <MatchRow key={m.id} meme={m} rank={i} moodData={moodData} onAdd={onAdd} />
        ))}
      </ol>
    </section>
  );
}
