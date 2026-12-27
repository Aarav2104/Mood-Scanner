// Built-in stickers. Each one is an SVG drawn in code, so it looks the same on
// screen and in the downloaded image, and needs no outside files.

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function svgUrl(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// Classic meme caption: white Impact letters with a black outline.
// textLength squeezes the line to fit, so long captions never spill out.
export function captionSticker(text, { style = "classic", bg = "#FFD23F", fg } = {}) {
  const ink = fg || (DARK_LABELS.includes(bg) ? "#FFFFFF" : "#000000");
  const label = String(text).trim().slice(0, 32) || "Mood";
  const fontSize = 64;
  const textWidth = Math.max(140, Math.min(900, label.length * fontSize * 0.52));
  const padX = style === "classic" ? 16 : 40;
  const width = Math.round(textWidth + padX * 2);
  const height = style === "classic" ? 92 : 112;
  const y = style === "classic" ? 70 : 78;
  const body =
    style === "classic"
      ? `<text x="${width / 2}" y="${y}" text-anchor="middle" textLength="${textWidth}" lengthAdjust="spacingAndGlyphs"
           font-family="Impact, 'Anton', 'Arial Narrow Bold', 'Arial Black', sans-serif" font-size="${fontSize}"
           fill="#fff" stroke="#000" stroke-width="10" stroke-linejoin="round" paint-order="stroke">${esc(label.toUpperCase())}</text>`
      : `<rect x="14" y="14" width="${width - 20}" height="${height - 20}" rx="26" fill="#000"/>
         <rect x="5" y="5" width="${width - 20}" height="${height - 20}" rx="26" fill="${bg}" stroke="#000" stroke-width="6"/>
         <text x="${width / 2 - 4}" y="${y - 4}" text-anchor="middle" textLength="${textWidth}" lengthAdjust="spacingAndGlyphs"
           font-family="'Arial Black', 'Helvetica Neue', Arial, sans-serif" font-weight="900" font-size="${fontSize * 0.74}"
           fill="${ink}">${esc(label)}</text>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`;
  return { kind: "caption", label, src: svgUrl(svg), aspect: height / width };
}

// An emoji on a white die-cut sticker edge.
export function emojiSticker(emoji) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
    <circle cx="106" cy="106" r="88" fill="#000"/>
    <circle cx="98" cy="98" r="88" fill="#fff" stroke="#000" stroke-width="6"/>
    <text x="98" y="132" text-anchor="middle" font-size="104"
      font-family="'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif">${esc(emoji)}</text>
  </svg>`;
  return { kind: "emoji", label: emoji, src: svgUrl(svg), aspect: 1 };
}

// Short caption lines for each mood. Plain phrases, no outside images.
export const MOOD_CAPTIONS = {
  happy: ["Main character energy", "Vibes: immaculate", "Living my best life"],
  sad: ["Not okay rn", "Need a hug", "Sad but cute"],
  angry: ["Do not test me", "Rage mode", "I have notes"],
  surprised: ["Wait, what?", "Plot twist", "Did not see that coming"],
  neutral: ["NPC mode: on", "No thoughts, head empty", "Just here"],
  fearful: ["Nervous laughing", "This is fine", "Send help"],
  disgusted: ["Absolutely not", "Ew, no", "Hard pass"],
};

// Gemini suggests one of these vibes. Each becomes a caption suggestion.
export const VIBE_CAPTIONS = {
  drake: "Approved",
  npc: "NPC mode: on",
  sigma: "Locked in",
  "this-is-fine": "This is fine",
  distracted: "Wait, what's that?",
  gigachad: "Built different",
  "crying-cat": "Not okay rn",
  stonks: "Only up from here",
};

export const MOOD_EMOJI = {
  happy: ["😄", "🥳", "✨", "🌈", "😎", "💛"],
  sad: ["😢", "🥺", "💧", "🌧️", "🫂", "💙"],
  angry: ["😤", "🔥", "💢", "😠", "⚡", "🧨"],
  surprised: ["😲", "🤯", "❗", "👀", "🎉", "⁉️"],
  neutral: ["😐", "🤖", "☕", "🫠", "📎", "💤"],
  fearful: ["😬", "😱", "👻", "🫣", "🕯️", "🙏"],
  disgusted: ["🤢", "🙅", "🧂", "🚫", "😒", "🤮"],
};

// Sticker-book label colours from DESIGN.md: sun, pink, mint, blue, tomato.
export const LABEL_COLORS = ["#FFD23F", "#FF8AD8", "#5EE6B0", "#3A5BFF", "#FF5A36"];
const DARK_LABELS = ["#3A5BFF"];

export function suggestionsFor(moodData) {
  const mood = MOOD_CAPTIONS[moodData?.mood] ? moodData.mood : "neutral";
  const lines = [moodData?.moodLabel, VIBE_CAPTIONS[moodData?.recommendedMeme], ...MOOD_CAPTIONS[mood]].filter(Boolean);
  const unique = [...new Set(lines)].slice(0, 5);
  return {
    captions: unique.map((t, i) => (i % 2 === 0 ? captionSticker(t) : captionSticker(t, { style: "label", bg: LABEL_COLORS[i % LABEL_COLORS.length] }))),
    emoji: [moodData?.emoji, ...MOOD_EMOJI[mood]].filter(Boolean).filter((e, i, a) => a.indexOf(e) === i).slice(0, 6).map(emojiSticker),
  };
}
