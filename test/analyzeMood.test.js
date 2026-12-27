import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { handleAnalyzeMood, cleanMoodResult, MAX_IMAGE_BASE64_LENGTH } from "../server/analyzeMood.js";
import { analyzeMoodMiddleware } from "../server/devMiddleware.js";
import { POST } from "../api/analyze-mood.js";

const IMG = "/9j/4AAQSkZJRgABAQAAAQABAAD="; // tiny base64 stand-in

function post(body) {
  return new Request("http://x/api/analyze-mood", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function geminiReply(obj, wrap = false) {
  const t = wrap ? "```json\n" + JSON.stringify(obj) + "\n```" : JSON.stringify(obj);
  return async () => Response.json({ candidates: [{ content: { parts: [{ text: t }] } }] });
}

test("sends the key in a header, not the URL, and returns cleaned mood data", async () => {
  let seen;
  const fetchImpl = async (url, init) => {
    seen = { url, init };
    return geminiReply({ mood: "happy", emoji: "😄", moodLabel: "Sunny Side", intensity: 8, description: "d", recommendedMeme: "stonks", memeReason: "r" }, true)();
  };
  const res = await handleAnalyzeMood(post({ image: IMG }), { apiKey: "secret-key", fetchImpl });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.mood, "happy");
  assert.equal(data.recommendedMeme, "stonks");
  assert.ok(!seen.url.includes("secret-key"));
  assert.equal(seen.init.headers["x-goog-api-key"], "secret-key");
  assert.equal(JSON.parse(seen.init.body).contents[0].parts[0].inline_data.data, IMG);
  assert.ok(!JSON.stringify(data).includes("secret-key"));
});

test("missing key gives a 500 without calling Gemini", async () => {
  let called = false;
  const res = await handleAnalyzeMood(post({ image: IMG }), { apiKey: "", fetchImpl: async () => { called = true; } });
  assert.equal(res.status, 500);
  assert.equal(called, false);
});

test("rejects bad requests", async () => {
  const opts = { apiKey: "k", fetchImpl: async () => { throw new Error("should not be called"); } };
  assert.equal((await handleAnalyzeMood(new Request("http://x", { method: "GET" }), opts)).status, 405);
  assert.equal((await handleAnalyzeMood(post("not json"), opts)).status, 400);
  assert.equal((await handleAnalyzeMood(post({}), opts)).status, 400);
  assert.equal((await handleAnalyzeMood(post({ image: "<script>" }), opts)).status, 400);
  assert.equal((await handleAnalyzeMood(post({ image: "A".repeat(MAX_IMAGE_BASE64_LENGTH + 1) }), opts)).status, 413);
});

test("upstream errors become 502 and do not leak details", async () => {
  const bad = await handleAnalyzeMood(post({ image: IMG }), { apiKey: "k", fetchImpl: async () => new Response("API key not valid k", { status: 400 }) });
  assert.equal(bad.status, 502);
  assert.ok(!(await bad.text()).includes("API key"));
  const garbled = await handleAnalyzeMood(post({ image: IMG }), { apiKey: "k", fetchImpl: async () => Response.json({ candidates: [{ content: { parts: [{ text: "not json" }] } }] }) });
  assert.equal(garbled.status, 502);
  const down = await handleAnalyzeMood(post({ image: IMG }), { apiKey: "k", fetchImpl: async () => { throw new Error("offline"); } });
  assert.equal(down.status, 502);
});

test("cleanMoodResult keeps values in range", () => {
  const c = cleanMoodResult({ mood: "ecstatic", intensity: 42, recommendedMeme: "unknown", moodLabel: 5, expressions: { shocked: 14, smug: "7", pointing: -3, hacked: 9 } });
  assert.equal(c.expressions.shocked, 10);
  assert.equal(c.expressions.smug, 7);
  assert.equal(c.expressions.pointing, 0);
  assert.equal(c.expressions.laughing, 0);
  assert.ok(!("hacked" in c.expressions));
  assert.equal(c.mood, "neutral");
  assert.equal(c.intensity, 10);
  assert.equal(c.recommendedMeme, "drake");
  assert.equal(c.moodLabel, "Mystery Mood");
});

test("Vercel entry reads GEMINI_API_KEY from the environment", async () => {
  delete process.env.GEMINI_API_KEY;
  const res = await POST(post({ image: IMG }));
  assert.equal(res.status, 500);
});

test("dev middleware serves the endpoint through a real HTTP server", async () => {
  const realFetch = globalThis.fetch;
  const mw = analyzeMoodMiddleware(() => "");
  const server = http.createServer((req, res) => mw(req, res, () => { res.statusCode = 404; res.end("next"); }));
  await new Promise((r) => server.listen(0, r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const r1 = await realFetch(`${base}/api/analyze-mood`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: IMG }) });
    assert.equal(r1.status, 500); // no key configured in this test
    const r2 = await realFetch(`${base}/other`);
    assert.equal(r2.status, 404);
  } finally {
    server.close();
  }
});

test("build stops if a Gemini key has the public VITE_ prefix", async () => {
  const { assertNoExposedSecrets, findExposedSecrets } = await import("../server/envGuard.js");
  assert.deepEqual(findExposedSecrets({ VITE_GEMINI_API_KEY: "x", GEMINI_API_KEY: "y", VITE_GIPHY_API_KEY: "z" }), ["VITE_GEMINI_API_KEY"]);
  assert.throws(() => assertNoExposedSecrets({ VITE_GEMINI_API_KEY: "x" }), /GEMINI_API_KEY \(no VITE_ prefix\)/);
  assert.doesNotThrow(() => assertNoExposedSecrets({ GEMINI_API_KEY: "y", VITE_GIPHY_API_KEY: "z" }));
});

test("explains a Google 403 without leaking the key", async () => {
  const logs = [];
  const orig = console.error;
  console.error = (...a) => logs.push(a.join(" "));
  try {
    const fetchImpl = async () =>
      new Response(
        JSON.stringify({ error: { code: 403, status: "PERMISSION_DENIED", details: [{ reason: "API_KEY_HTTP_REFERRER_BLOCKED" }] } }),
        { status: 403 },
      );
    const res = await handleAnalyzeMood(
      new Request("http://x/api/analyze-mood", { method: "POST", body: JSON.stringify({ image: "QUJD" }) }),
      { apiKey: "secret-test-key", fetchImpl },
    );
    assert.equal(res.status, 502);
    const body = await res.json();
    assert.equal(body.kind, "key");
    assert.match(body.error, /key on the server needs checking/);
    assert.ok(logs.some((l) => l.includes("API_KEY_HTTP_REFERRER_BLOCKED")));
    assert.ok(!logs.some((l) => l.includes("secret-test-key")));
  } finally {
    console.error = orig;
  }
});

test("asks Gemini for JSON and uses GEMINI_MODEL when set", async () => {
  let url, sent;
  const fetchImpl = async (u, init) => {
    url = u;
    sent = JSON.parse(init.body);
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: '{"mood":"happy"}' }] } }] }));
  };
  const res = await handleAnalyzeMood(
    new Request("http://x/api/analyze-mood", { method: "POST", body: JSON.stringify({ image: "QUJD" }) }),
    { apiKey: "k", model: "gemini-flash-latest", fetchImpl },
  );
  assert.equal(res.status, 200);
  assert.match(url, /models\/gemini-flash-latest:generateContent$/);
  assert.equal(sent.generationConfig.responseMimeType, "application/json");
  assert.match(sent.contents[0].parts[1].text, /any angle/);
});

test("moves to the next model when Google says a model is not found", async () => {
  const urls = [];
  const fetchImpl = async (u) => {
    urls.push(u);
    if (urls.length === 1) return new Response(JSON.stringify({ error: { code: 404, status: "NOT_FOUND" } }), { status: 404 });
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: "x", thought: true }, { text: '{"mood":"sad"}' }] } }] }));
  };
  const orig = console.error;
  console.error = () => {};
  try {
    const res = await handleAnalyzeMood(
      new Request("http://x/api/analyze-mood", { method: "POST", body: JSON.stringify({ image: "QUJD" }) }),
      { apiKey: "k", fetchImpl },
    );
    assert.equal(res.status, 200);
    assert.equal((await res.json()).mood, "sad");
    assert.match(urls[0], /gemini-flash-latest/);
    assert.match(urls[1], /gemini-3\.8-flash/);
  } finally {
    console.error = orig;
  }
});

const quiet = async (fn) => {
  const e = console.error, l = console.log;
  console.error = () => {};
  console.log = () => {};
  try { return await fn(); } finally { console.error = e; console.log = l; }
};
const postImage = () => new Request("http://x/api/analyze-mood", { method: "POST", body: JSON.stringify({ image: "QUJD" }) });
const ok = () => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: '{"mood":"happy"}' }] } }] }));
const busy = () => new Response(JSON.stringify({ error: { code: 503, status: "UNAVAILABLE" } }), { status: 503 });

test("retries once when Google is busy, then moves to the next model", async () => {
  const urls = [];
  const fetchImpl = async (u, init) => {
    urls.push(u);
    assert.equal(JSON.parse(init.body).generationConfig.thinkingConfig.thinkingLevel, "low");
    return urls.length <= 2 ? busy() : ok();
  };
  const res = await quiet(() => handleAnalyzeMood(postImage(), { apiKey: "k", fetchImpl, retryDelayMs: 1 }));
  assert.equal(res.status, 200);
  assert.equal(urls.length, 3);
  assert.match(urls[0], /gemini-flash-latest/);
  assert.match(urls[1], /gemini-flash-latest/);
  assert.match(urls[2], /gemini-3\.8-flash/);
});

test("stops waiting and says so when Google is too slow", async () => {
  const fetchImpl = (u, init) =>
    new Promise((_, reject) => init.signal.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" }))));
  const started = Date.now();
  const res = await quiet(() => handleAnalyzeMood(postImage(), { apiKey: "k", fetchImpl, attemptTimeoutMs: 30, totalTimeoutMs: 120 }));
  assert.equal(res.status, 504);
  assert.match((await res.json()).error, /took too long/);
  assert.ok(Date.now() - started < 1000);
});

test("asks again without the thinking setting if a model rejects it", async () => {
  const bodies = [];
  const fetchImpl = async (u, init) => {
    bodies.push(JSON.parse(init.body));
    return bodies.length === 1
      ? new Response(JSON.stringify({ error: { code: 400, message: "thinking_level is not supported" } }), { status: 400 })
      : ok();
  };
  const res = await quiet(() => handleAnalyzeMood(postImage(), { apiKey: "k", fetchImpl }));
  assert.equal(res.status, 200);
  assert.equal(bodies[1].generationConfig.thinkingConfig, undefined);
});
