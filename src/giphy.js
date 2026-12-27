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

function toSticker(item) {
  const r = item?.images?.fixed_width;
  if (!r?.url || !r.width || !r.height) return null;
  return {
    kind: "giphy",
    id: item.id,
    label: item.title || "GIPHY sticker",
    src: r.url,
    preview: item.images.fixed_width_small?.url || r.url,
    aspect: Number(r.height) / Number(r.width),
  };
}

// A new GIPHY key allows about 100 requests an hour for the whole site, so
// keep each list for a few minutes in this tab instead of asking again every
// time the tray opens. Refresh skips this.
const LIST_TTL_MS = 5 * 60 * 1000;
const lists = new Map();

export async function loadGiphyStickers({ query = "", limit = 24, signal, fresh = false, type = "stickers" } = {}) {
  if (!GIPHY_KEY) throw new Error("missing-key");
  const key = `${type}:${limit}:${query.trim().toLowerCase()}`;
  const hit = lists.get(key);
  if (!fresh && hit && Date.now() - hit.at < LIST_TTL_MS) return hit.items;
  const params = new URLSearchParams({ api_key: GIPHY_KEY, limit: String(limit), rating: "pg" });
  const q = query.trim().slice(0, 50);
  if (q) params.set("q", q);
  const res = await fetch(`${API}/${type}/${q ? "search" : "trending"}?${params}`, { signal });
  if (!res.ok) throw new Error(res.status === 429 ? "rate-limited" : "failed");
  const body = await res.json();
  const items = (body.data || []).map(toSticker).filter(Boolean);
  lists.set(key, { at: Date.now(), items });
  return items;
}

// The top GIPHY result for a meme's search phrase. Cut-out stickers first,
// since they sit on a photo best; if GIPHY has none, the first GIF.
export async function loadMemeSticker(query, { signal } = {}) {
  const [sticker] = await loadGiphyStickers({ query, limit: 1, signal });
  if (sticker) return sticker;
  const [gif] = await loadGiphyStickers({ query, limit: 1, signal, type: "gifs" });
  return gif || null;
}
