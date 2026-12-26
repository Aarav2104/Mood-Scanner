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
export function captionSticker(text, { style = "classic", bg = "#D9B45B", fg } = {}) {
  const ink = fg || (DARK_LABELS.includes(bg) ? "#F6F0E2" : "#0E1F1B");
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
      : `<rect x="6" y="6" width="${width - 12}" height="${height - 12}" rx="22" fill="${bg}" stroke="#0E1F1B" stroke-width="6"/>
         <rect x="16" y="16" width="${width - 32}" height="${height - 32}" rx="14" fill="none" stroke="${ink}" stroke-opacity="0.35" stroke-width="2"/>
         <text x="${width / 2}" y="${y}" text-anchor="middle" textLength="${textWidth}" lengthAdjust="spacingAndGlyphs"
           font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-style="italic" font-size="${fontSize * 0.8}"
           fill="${ink}">${esc(label)}</text>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`;
  return { kind: "caption", label, src: svgUrl(svg), aspect: height / width };
}

// An emoji on a white die-cut sticker edge.
export function emojiSticker(emoji) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
    <circle cx="100" cy="100" r="94" fill="#D9B45B"/>
    <circle cx="100" cy="100" r="86" fill="#F6F0E2"/>
    <text x="100" y="134" text-anchor="middle" font-size="104"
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

// Jewel label colours from DESIGN.md: gold, ruby, jade, sapphire, ivory.
export const LABEL_COLORS = ["#D9B45B", "#E2445C", "#3FA58C", "#4C7BE0", "#F6F0E2"];
const DARK_LABELS = ["#E2445C", "#4C7BE0"];

export function suggestionsFor(moodData) {
  const mood = MOOD_CAPTIONS[moodData?.mood] ? moodData.mood : "neutral";
  const lines = [moodData?.moodLabel, VIBE_CAPTIONS[moodData?.recommendedMeme], ...MOOD_CAPTIONS[mood]].filter(Boolean);
  const unique = [...new Set(lines)].slice(0, 5);
  return {
    captions: unique.map((t, i) => (i % 2 === 0 ? captionSticker(t) : captionSticker(t, { style: "label", bg: LABEL_COLORS[i % LABEL_COLORS.length] }))),
    emoji: [moodData?.emoji, ...MOOD_EMOJI[mood]].filter(Boolean).filter((e, i, a) => a.indexOf(e) === i).slice(0, 6).map(emojiSticker),
  };
}
