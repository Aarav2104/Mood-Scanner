import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { captionSticker, suggestionsFor, LABEL_COLORS } from "./stickers";
import { GIPHY_KEY, loadGiphyStickers } from "./giphy";
import { STAGGER, spring } from "./design/motion";

const GIPHY_ERRORS = {
  "missing-key": "Reaction stickers need a GIPHY key. Add VITE_GIPHY_API_KEY to the site's settings to turn them on.",
  "rate-limited": "GIPHY's hourly limit for this key is used up. Try again later.",
  failed: "GIPHY didn't answer. Check your connection and try again.",
};

// Quick picks run a GIPHY sticker search. "" is GIPHY's trending list.
const QUICK_PICKS = [
  { id: "trending", label: "Trending", q: "" },
  { id: "mood", label: "For your mood", q: null },
  { id: "reactions", label: "Reactions", q: "reaction" },
  { id: "bollywood", label: "Bollywood", q: "bollywood" },
  { id: "friends", label: "Friends", q: "friends tv show" },
  { id: "heroes", label: "Superheroes", q: "superhero" },
  { id: "faces", label: "Weird faces", q: "funny face" },
  { id: "flork", label: "Flork", q: "flork" },
  { id: "cats", label: "Meme cats", q: "cat meme" },
  { id: "orange", label: "Orange cat", q: "orange cat" },
  { id: "dogs", label: "Meme dogs", q: "dog meme" },
  { id: "husky", label: "Husky", q: "husky" },
  { id: "doge", label: "Doge", q: "doge" },
];

const tile = {
  hidden: { opacity: 0, y: 10, scale: 0.92 },
  show: (i) => ({ opacity: 1, y: 0, scale: 1, transition: { ...spring.snappy, delay: i * STAGGER } }),
};

function StickerButton({ sticker, onAdd, thumb, index }) {
  return (
    <motion.button
      type="button"
      className="tray-item"
      onClick={() => onAdd(sticker)}
      title={`Add “${sticker.label}”`}
      variants={tile}
      initial="hidden"
      animate="show"
      custom={index}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.94 }}
    >
      <img src={thumb || sticker.src} alt={sticker.label} loading="lazy" />
    </motion.button>
  );
}

function MoodTab({ moodData, onAdd }) {
  const { captions, emoji } = useMemo(() => suggestionsFor(moodData), [moodData]);
  const [text, setText] = useState("");
  const [color, setColor] = useState("classic");

  const addCustom = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAdd(color === "classic" ? captionSticker(text) : captionSticker(text, { style: "label", bg: color }));
    setText("");
  };

  return (
    <div className="tray-body">
      <p className="tray-note">Picked for “{moodData.moodLabel}”. Tap one to put it on your photo.</p>
      <div className="tray-grid tray-grid-wide">
        {captions.map((s, i) => (
          <StickerButton key={s.label + s.src.length} sticker={s} onAdd={onAdd} index={i} />
        ))}
      </div>
      <div className="tray-grid">
        {emoji.map((s, i) => (
          <StickerButton key={s.label} sticker={s} onAdd={onAdd} index={i + captions.length} />
        ))}
      </div>
      <form className="caption-form" onSubmit={addCustom}>
        <label htmlFor="caption-text">Write your own caption</label>
        <div className="field-row">
          <input
            id="caption-text"
            value={text}
            maxLength={32}
            placeholder="Monday, but make it a meme"
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" className="btn btn-ghost" disabled={!text.trim()}>
            Add
          </button>
        </div>
        <div className="swatches" role="radiogroup" aria-label="Caption style">
          <button
            type="button"
            role="radio"
            aria-checked={color === "classic"}
            aria-label="Classic meme letters"
            className="swatch swatch-classic"
            onClick={() => setColor("classic")}
          >
            Aa
          </button>
          {LABEL_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={color === c}
              aria-label={`Label colour ${c}`}
              className="swatch"
              style={{ background: c }}
              onClick={() => setColor(c)}
            />
          ))}
        </div>
      </form>
    </div>
  );
}

function ReactionsTab({ moodData, onAdd }) {
  const moodQuery = moodData ? `${moodData.mood} reaction` : "reaction";
  const [query, setQuery] = useState("");
  const [pick, setPick] = useState("trending");
  const [request, setRequest] = useState({ q: "", n: 0, fresh: false });
  const [state, setState] = useState({
    loading: Boolean(GIPHY_KEY),
    items: [],
    error: GIPHY_KEY ? null : "missing-key",
  });

  const load = (q, fresh = false) => {
    if (!GIPHY_KEY) return;
    setState((s) => ({ ...s, loading: true, error: null }));
    setRequest((r) => ({ q, n: r.n + 1, fresh }));
  };

  useEffect(() => {
    if (!GIPHY_KEY) return undefined;
    const ctrl = new AbortController();
    loadGiphyStickers({ query: request.q, signal: ctrl.signal, fresh: request.fresh })
      .then((items) => setState({ loading: false, items, error: null }))
      .catch((e) => {
        if (e.name !== "AbortError") setState({ loading: false, items: [], error: e.message });
      });
    return () => ctrl.abort();
  }, [request]);

  const choose = (p) => {
    setPick(p.id);
    setQuery("");
    load(p.q === null ? moodQuery : p.q);
  };

  return (
    <div className="tray-body">
      <form
        className="field-row"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          setPick(null);
          load(query);
        }}
      >
        <label htmlFor="giphy-search" className="visually-hidden">
          Search reaction stickers
        </label>
        <input
          id="giphy-search"
          type="search"
          value={query}
          placeholder="Search reactions, shows, faces"
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" className="btn btn-ghost">
          Search
        </button>
      </form>

      <div className="chips" role="group" aria-label="Quick picks">
        {QUICK_PICKS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`chip${pick === p.id ? " is-on" : ""}`}
            aria-pressed={pick === p.id}
            onClick={() => choose(p)}
          >
            {pick === p.id && <motion.span layoutId="chip-highlight" className="chip-highlight" transition={spring.snappy} />}
            <span className="chip-label">{p.label}</span>
          </button>
        ))}
      </div>

      {state.error && <p className="tray-error">{GIPHY_ERRORS[state.error] || GIPHY_ERRORS.failed}</p>}
      {!state.loading && !state.error && state.items.length === 0 && (
        <p className="tray-note">No stickers match that search. Try a shorter word.</p>
      )}
      <div className={`tray-grid tray-grid-giphy${state.loading ? " is-loading" : ""}`} aria-busy={state.loading}>
        {state.loading && state.items.length === 0
          ? Array.from({ length: 8 }, (_, i) => <span key={i} className="tray-skeleton" aria-hidden="true" />)
          : state.items.map((s, i) => (
              <StickerButton key={`${request.n}-${s.id}`} sticker={s} thumb={s.preview} onAdd={onAdd} index={i} />
            ))}
      </div>
      <div className="tray-foot">
        <span className="giphy-credit">Powered by GIPHY</span>
        <button type="button" className="link" onClick={() => load(request.q, true)}>
          Refresh
        </button>
      </div>
    </div>
  );
}

const TABS = [
  { id: "mood", label: "For this mood" },
  { id: "reactions", label: "Reactions" },
];

export default function StickerTray({ moodData, onAdd }) {
  const [tab, setTab] = useState("mood");
  return (
    <section className="tray" aria-label="Stickers">
      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>
            {t.label}
            {tab === t.id && <motion.span layoutId="tab-underline" className="tab-underline" transition={spring.snappy} />}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
        >
          {tab === "mood" ? <MoodTab moodData={moodData} onAdd={onAdd} /> : <ReactionsTab moodData={moodData} onAdd={onAdd} />}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
