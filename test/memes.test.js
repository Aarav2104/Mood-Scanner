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
  assert.ok(top.every((m) => m.w.sad), top.map((m) => m.id).join());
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

test("famous animal memes are in the list", () => {
  for (const id of ["orange-cat-happy", "husky-scream", "doge", "cheems", "banana-cat", "walter-dog"]) {
    assert.ok(MEMES.some((m) => m.id === id), id);
  }
});

test("each scan's seed changes close picks but keeps a clear winner", () => {
  const md = { expressions: { happy: 8, laughing: 5, excited: 6 } };
  const lists = new Set([1, 2, 3, 4, 5, 6, 7, 8].map((seed) => matchMemes({ ...md, seed }, 4).map((m) => m.id).join()));
  assert.ok(lists.size >= 4, `only ${lists.size} different lists`);
  // The same seed gives the same list everywhere on the page.
  assert.equal(matchMemes({ ...md, seed: 7 }, 4).map((m) => m.id).join(), matchMemes({ ...md, seed: 7 }, 4).map((m) => m.id).join());
  for (const seed of [1, 2, 3, 4, 5]) {
    assert.equal(matchMemes({ expressions: { pointing: 10, excited: 7, happy: 6 }, seed }, 1)[0].id, "dicaprio-pointing");
  }
});

test("a list never has more than two from one family", () => {
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const groups = {};
    for (const m of matchMemes({ expressions: { sad: 9, crying: 8 }, seed }, 6)) {
      if (m.group) groups[m.group] = (groups[m.group] || 0) + 1;
    }
    assert.ok(Object.values(groups).every((n) => n <= 2), JSON.stringify(groups));
  }
});

test("memePick chooses one of GIPHY's top four results", async () => {
  const { memePick } = await import("../src/memes.js");
  const picks = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9].map((seed) => memePick(MEMES[0], { seed })));
  assert.ok([...picks].every((p) => p >= 0 && p <= 3));
  assert.ok(picks.size > 1);
  assert.equal(memePick(MEMES[0], {}), 0);
});
