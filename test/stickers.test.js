import { test } from "node:test";
import assert from "node:assert/strict";
import { captionSticker, emojiSticker, suggestionsFor } from "../src/stickers.js";

const svgOf = (s) => decodeURIComponent(s.src.replace("data:image/svg+xml;charset=utf-8,", ""));

test("caption stickers escape text and stay inside their box", () => {
  const s = captionSticker(`<b>"Tom & Jerry's"</b>`);
  const svg = svgOf(s);
  assert.ok(!svg.includes("<b>"));
  assert.ok(svg.includes("&lt;B&gt;"));
  assert.match(svg, /textLength="\d+(\.\d+)?"/);
  assert.ok(s.aspect > 0 && s.aspect < 1);
});

test("label captions and emoji stickers build", () => {
  const l = captionSticker("Locked in", { style: "label", bg: "#FFD447" });
  assert.ok(svgOf(l).includes("<rect"));
  assert.equal(emojiSticker("😄").aspect, 1);
  assert.equal(captionSticker("x".repeat(80)).label.length, 32);
});

test("suggestions follow the mood and include the AI caption", () => {
  const s = suggestionsFor({ mood: "sad", moodLabel: "Rainy Day Feels", emoji: "🥺", recommendedMeme: "crying-cat" });
  assert.equal(s.captions[0].label, "Rainy Day Feels");
  assert.ok(s.captions.some((c) => c.label === "Not okay rn"));
  assert.equal(new Set(s.captions.map((c) => c.label)).size, s.captions.length);
  assert.equal(s.emoji[0].label, "🥺");
  const unknown = suggestionsFor({ mood: "bored" });
  assert.ok(unknown.captions.length > 0);
});
