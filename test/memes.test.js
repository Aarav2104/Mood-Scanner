import { test } from "node:test";
import assert from "node:assert/strict";
import { MEMES, matchMemes, matchScore } from "../src/memes.js";
import { EXPRESSIONS } from "../server/analyzeMood.js";

test("every meme uses only expression keys Gemini scores", () => {
  for (const m of MEMES) {
    for (const k of Object.keys(m.w)) assert.ok(EXPRESSIONS.includes(k), `${m.id}: ${k}`);
    assert.ok(m.giphy && m.caption && m.name);
  }
  assert.equal(new Set(MEMES.map((m) => m.id)).size, MEMES.length);
});

test("a shocked face ranks shocked memes first", () => {
  const top = matchMemes({ mood: "surprised", expressions: { shocked: 10, eyebrow_raise: 6 } }, 3);
  assert.ok(top.every((m) => m.w.shocked), top.map((m) => m.id).join());
  assert.ok(top[0].score > 0.8);
});

test("a pointing gesture finds DiCaprio pointing, an ok gesture finds the ok memes", () => {
  assert.equal(matchMemes({ expressions: { pointing: 10, excited: 7, happy: 6 } }, 1)[0].id, "dicaprio-pointing");
  const ok = matchMemes({ expressions: { ok_gesture: 9, happy: 6 } }, 2).map((m) => m.id);
  assert.deepEqual(ok.sort(), ["jethalal-ok", "joey-ok"]);
});

test("no expression scores falls back to the mood", () => {
  const top = matchMemes({ mood: "sad", expressions: {} }, 2);
  assert.ok(top.some((m) => m.id === "sad-pablo" || m.id === "crying-jordan"));
  assert.equal(matchScore(MEMES[0], {}), 0);
});

test("match reasons name the cues that drove the match", async () => {
  const { matchReasons, CUE_LABELS } = await import("../src/memes.js");
  const meme = MEMES.find((m) => m.id === "deadpool-mouth");
  const r = matchReasons(meme, { expressions: { hand_over_mouth: 9, shocked: 7, happy: 3 } });
  assert.deepEqual(r.map((x) => x.key), ["hand_over_mouth", "shocked"]);
  assert.equal(r[0].label, "a hand over the mouth");
  assert.equal(r[0].you, 9);
  for (const k of Object.keys(CUE_LABELS)) assert.ok(typeof CUE_LABELS[k] === "string");
});
