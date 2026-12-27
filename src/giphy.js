// GIPHY stickers, loaded straight from GIPHY in the browser.
//
// Why the browser and not a server function like Gemini: GIPHY's API rules
// say apps must not proxy GIPHY API requests or cache GIPHY media without
// their written approval, and media must load from GIPHY's own URLs.
// A GIPHY key costs nothing and is meant for apps like this; the worst
// someone can do with it is use up its hourly request limit.
// See https://developers.giphy.com/docs/

const API = "https://api.giphy.com/v1";
export const GIPHY_KEY = import.meta.env.VITE_GIPHY_API_KEY || "";

// Stickers are still images, never moving GIFs. GIPHY gives every sticker and
// GIF a "still" copy: a single frame, transparent background kept for stickers.
function toSticker(item) {
  const im = item?.images || {};
  const r = [im.fixed_width_still, im.original_still].find((x) => x?.url && x.width && x.height);
  if (!r) return null;
  return {
    kind: "giphy",
    still: true,
    id: item.id,
    label: item.title || "GIPHY sticker",
    src: r.url,
    preview: im.fixed_width_small_still?.url || r.url,
    aspect: Number(r.height) / Number(r.width),
  };
}

// A new GIPHY key allows about 100 requests an hour for the whole site, so
// keep each list for a few minutes in this tab instead of asking again every
// time the tray opens. Refresh skips this.
const LIST_TTL_MS = 5 * 60 * 1000;
const lists = new Map();

export async function loadGiphyStickers({ query = "", limit = 24, offset = 0, signal, fresh = false, type = "stickers" } = {}) {
  if (!GIPHY_KEY) throw new Error("missing-key");
  const key = `${type}:${limit}:${offset}:${query.trim().toLowerCase()}`;
  const hit = lists.get(key);
  if (!fresh && hit && Date.now() - hit.at < LIST_TTL_MS) return hit.items;
  const params = new URLSearchParams({ api_key: GIPHY_KEY, limit: String(limit), rating: "pg" });
  if (offset > 0) params.set("offset", String(Math.min(offset, 50)));
  const q = query.trim().slice(0, 50);
  if (q) params.set("q", q);
  const res = await fetch(`${API}/${type}/${q ? "search" : "trending"}?${params}`, { signal });
  if (!res.ok) throw new Error(res.status === 429 ? "rate-limited" : "failed");
  const body = await res.json();
  const items = (body.data || []).map(toSticker).filter(Boolean);
  lists.set(key, { at: Date.now(), items });
  return items;
}

// One GIPHY result for a meme's search phrase, as a still image. Cut-out
// stickers first, since they sit on a photo best; if GIPHY has none, a GIF's
// still frame. `pick` (0-3) asks for a different one of GIPHY's top results,
// so the same meme doesn't always show the same picture.
export async function loadMemeSticker(query, { signal, pick = 0 } = {}) {
  for (const type of ["stickers", "gifs"]) {
    if (pick > 0) {
      const [other] = await loadGiphyStickers({ query, limit: 1, offset: pick, signal, type });
      if (other) return other;
    }
    const [first] = await loadGiphyStickers({ query, limit: 1, signal, type });
    if (first) return first;
  }
  return null;
}
