import { useMemo } from "react";
import { MOOD_CAPTIONS, LABEL_COLORS, captionSticker, emojiSticker } from "./stickers";

const EMOJI = ["😂", "💀", "🫠", "👀", "😤", "🥺", "🤯", "😎"];

// A strip of meme captions and emoji that scrolls across the top of the page.
// Built from the app's own stickers, so it needs no outside images.
export default function MemeMarquee() {
  const items = useMemo(() => {
    const lines = Object.values(MOOD_CAPTIONS).flat();
    const out = [];
    lines.forEach((t, i) => {
      out.push(i % 3 === 0 ? captionSticker(t) : captionSticker(t, { style: "label", bg: LABEL_COLORS[i % LABEL_COLORS.length] }));
      if (i % 2 === 1) out.push(emojiSticker(EMOJI[(i >> 1) % EMOJI.length]));
    });
    return out;
  }, []);
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {[...items, ...items].map((s, i) => (
          <span className="marquee-item" key={i} style={{ transform: `rotate(${((i * 37) % 9) - 4}deg)` }}>
            <img src={s.src} alt="" />
          </span>
        ))}
      </div>
    </div>
  );
}
