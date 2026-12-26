import { useEffect, useMemo, useState } from "react";
import { captionSticker, suggestionsFor, LABEL_COLORS } from "./stickers";
import { GIPHY_KEY, loadGiphyStickers } from "./giphy";

const GIPHY_ERRORS = {
  "missing-key": "Trending stickers need a GIPHY key. Add VITE_GIPHY_API_KEY to the site's settings to turn them on.",
  "rate-limited": "GIPHY's hourly limit for this key is used up. Try again later.",
  failed: "GIPHY didn't answer. Check your connection and try again.",
};

function StickerButton({ sticker, onAdd, thumb }) {
  return (
    <button type="button" className="tray-item" onClick={() => onAdd(sticker)} title={`Add “${sticker.label}”`}>
      <img src={thumb || sticker.src} alt={sticker.label} loading="lazy" />
    </button>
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
        {captions.map((s) => (
          <StickerButton key={s.label + s.src.length} sticker={s} onAdd={onAdd} />
        ))}
      </div>
      <div className="tray-grid">
        {emoji.map((s) => (
          <StickerButton key={s.label} sticker={s} onAdd={onAdd} />
        ))}
      </div>
      <form className="caption-form" onSubmit={addCustom}>
        <label htmlFor="caption-text">Write your own caption</label>
        <div className="caption-row">
          <input
            id="caption-text"
            value={text}
            maxLength={32}
            placeholder="Monday, but make it fashion"
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" className="btn btn-quiet" disabled={!text.trim()}>
            Add
          </button>
        </div>
        <div className="swatches" role="radiogroup" aria-label="Caption style">
          <button
            type="button"
            role="radio"
            aria-checked={color === "classic"}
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

function TrendingTab({ moodData, onAdd }) {
  const [query, setQuery] = useState("");
  const [request, setRequest] = useState({ q: "", n: 0, fresh: false });
  const [state, setState] = useState({ loading: Boolean(GIPHY_KEY), items: [], error: GIPHY_KEY ? null : "missing-key" });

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

  const submitted = request.q;
  const suggestion = moodData ? `${moodData.mood} meme` : "";

  return (
    <div className="tray-body">
      <form
        className="search-row"
        onSubmit={(e) => {
          e.preventDefault();
          load(query);
        }}
      >
        <label htmlFor="giphy-search" className="visually-hidden">
          Search GIPHY stickers
        </label>
        <input
          id="giphy-search"
          type="search"
          value={query}
          placeholder="Search stickers"
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" className="btn btn-quiet">
          Search
        </button>
      </form>
      <div className="trend-meta">
        {submitted ? (
          <button type="button" className="link" onClick={() => { setQuery(""); load(""); }}>
            Back to trending
          </button>
        ) : (
          <span>Trending on GIPHY right now</span>
        )}
        {suggestion && !submitted && (
          <button type="button" className="link" onClick={() => { setQuery(suggestion); load(suggestion); }}>
            Try “{suggestion}”
          </button>
        )}
        <button type="button" className="link" onClick={() => load(submitted, true)}>
          Refresh
        </button>
      </div>

      {state.error && <p className="tray-error">{GIPHY_ERRORS[state.error] || GIPHY_ERRORS.failed}</p>}
      {state.loading && <p className="tray-note">Loading stickers…</p>}
      {!state.loading && !state.error && state.items.length === 0 && (
        <p className="tray-note">No stickers match that search. Try a shorter word.</p>
      )}
      {state.items.length > 0 && (
        <div className="tray-grid tray-grid-giphy">
          {state.items.map((s) => (
            <StickerButton key={s.id} sticker={s} thumb={s.preview} onAdd={onAdd} />
          ))}
        </div>
      )}
      <p className="giphy-credit">Powered by GIPHY</p>
    </div>
  );
}

export default function StickerTray({ moodData, onAdd }) {
  const [tab, setTab] = useState("mood");
  return (
    <section className="tray" aria-label="Stickers">
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "mood"} onClick={() => setTab("mood")}>
          For this mood
        </button>
        <button type="button" role="tab" aria-selected={tab === "trending"} onClick={() => setTab("trending")}>
          Trending
        </button>
      </div>
      {tab === "mood" ? <MoodTab moodData={moodData} onAdd={onAdd} /> : <TrendingTab moodData={moodData} onAdd={onAdd} />}
    </section>
  );
}
