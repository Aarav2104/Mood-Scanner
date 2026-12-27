// Server-side mood analysis. This file runs only on the server (a Vercel
// Function in production, the Vite dev server locally), so the Gemini API key
// never reaches the browser.

// gemini-flash-latest always points at Google's newest Flash model, so the app
// keeps working when Google retires a version (gemini-2.5-flash is deprecated
// and new projects get 404 for it). GEMINI_MODEL can pin a model instead.
export const DEFAULT_MODELS = ["gemini-flash-latest", "gemini-3.8-flash", "gemini-flash-lite-latest"];

export function modelsToTry(model) {
  const pinned = /^[a-z0-9.-]+$/.test(model || "") ? [model] : [];
  return [...new Set([...pinned, ...DEFAULT_MODELS])];
}

function geminiUrl(name) {
  return `https://generativelanguage.googleapis.com/v1beta/models/${name}:generateContent`;
}

// A 640x480 JPEG at quality 0.85 is usually well under 200 KB of base64.
// The cap stops the endpoint being used to send large files through the key.
export const MAX_IMAGE_BASE64_LENGTH = 1_500_000;

const MOODS = ["happy", "sad", "angry", "surprised", "neutral", "fearful", "disgusted"];
const MEMES = ["drake", "npc", "sigma", "this-is-fine", "distracted", "gigachad", "crying-cat", "stonks"];

// Expression and gesture cues, each scored 0-10. The page matches these
// against reaction-meme templates (src/memes.js). They describe what the face
// and hands are doing, never who the person looks like.
export const EXPRESSIONS = [
  "happy", "laughing", "sad", "crying", "angry", "shocked", "smug", "side_eye",
  "unimpressed", "disgusted", "confused", "nervous", "excited", "squint",
  "eyebrow_raise", "thinking", "hand_over_mouth", "pointing", "ok_gesture", "fist_bite",
];

const PROMPT = `Analyze this person's facial expression, mood and any hand gesture. The photo may be taken at any angle, off-centre, tilted, in profile, partly covered or in poor light: always give your best reading and never refuse. If no face is visible, read the mood from posture and gesture and keep the scores low. Describe only what the face and hands are doing. Do not identify the person or say who they resemble. Respond ONLY with valid JSON, no markdown or extra text:
{
  "mood": "happy|sad|angry|surprised|neutral|fearful|disgusted",
  "emoji": "single most fitting emoji",
  "moodLabel": "catchy 2-3 word mood description",
  "intensity": 1-10,
  "description": "one playful sentence about their vibe",
  "recommendedMeme": "one of: drake|npc|sigma|this-is-fine|distracted|gigachad|crying-cat|stonks",
  "memeReason": "one witty sentence why this meme fits",
  "expressions": { ${EXPRESSIONS.map((k) => `"${k}": 0-10`).join(", ")} }
}
Score every expression key from 0 (not present) to 10 (very strong). Gesture keys (hand_over_mouth, pointing, ok_gesture, fist_bite) are 0 unless a hand is clearly doing that.`;

function json(status, body) {
  return Response.json(body, { status });
}

function text(value, max) {
  return typeof value === "string" ? value.slice(0, max) : "";
}

// Keep only the fields the page uses, in the shapes it expects.
export function cleanMoodResult(raw) {
  const intensity = Math.round(Number(raw?.intensity));
  return {
    mood: MOODS.includes(raw?.mood) ? raw.mood : "neutral",
    emoji: text(raw?.emoji, 16) || "🙂",
    moodLabel: text(raw?.moodLabel, 60) || "Mystery Mood",
    intensity: Number.isFinite(intensity) ? Math.min(10, Math.max(1, intensity)) : 5,
    description: text(raw?.description, 300),
    recommendedMeme: MEMES.includes(raw?.recommendedMeme) ? raw.recommendedMeme : MEMES[0],
    memeReason: text(raw?.memeReason, 300),
    expressions: Object.fromEntries(
      EXPRESSIONS.map((k) => {
        const v = Number(raw?.expressions?.[k]);
        return [k, Number.isFinite(v) ? Math.min(10, Math.max(0, Math.round(v))) : 0];
      }),
    ),
  };
}

// Turn Google's error into a short reason for the logs and a plain message
// for the page. Only Google's status and reason code are logged, never the key.
export async function describeGeminiError(upstream) {
  let status = "";
  let reason = "";
  try {
    const data = await upstream.json();
    status = text(data?.error?.status, 60);
    const details = Array.isArray(data?.error?.details) ? data.error.details : [];
    reason = text(details.find((d) => typeof d?.reason === "string")?.reason, 60);
  } catch {
    // Body was not JSON; the HTTP status is still logged.
  }
  const code = upstream.status;
  let message = "The mood AI could not read this photo.";
  let kind = "upstream";
  if (code === 400 && /API_KEY_INVALID/.test(reason)) {
    kind = "key";
    message = "Google says the Gemini key on the server is not valid.";
  } else if (code === 401 || code === 403) {
    kind = "key";
    message = "Google turned down the request, so the Gemini key on the server needs checking.";
  } else if (code === 404) {
    kind = "model";
    message = "The Gemini model this app asks for is not available.";
  } else if (code === 429) {
    kind = "limit";
    message = "The Gemini key has hit its usage limit. Wait a minute and try again.";
  } else if (code >= 500) {
    kind = "busy";
    message = "Google's mood AI is having trouble right now. Try again in a moment.";
  }
  return { code, status, reason, kind, message };
}

const BUSY = [429, 500, 503];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function handleAnalyzeMood(
  request,
  { apiKey, model, fetchImpl = fetch, attemptTimeoutMs = 20_000, totalTimeoutMs = 40_000, retryDelayMs = 800 } = {},
) {
  if (request.method !== "POST") {
    return json(405, { error: "Use POST." });
  }
  if (!apiKey) {
    console.error("GEMINI_API_KEY is not set on the server.");
    return json(500, { error: "The server is missing its Gemini API key." });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json(400, { error: "Send JSON with an image field." });
  }

  const image = body?.image;
  if (typeof image !== "string" || image.length === 0) {
    return json(400, { error: "Missing image." });
  }
  if (image.length > MAX_IMAGE_BASE64_LENGTH) {
    return json(413, { error: "Image is too large." });
  }
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(image)) {
    return json(400, { error: "Image must be base64 JPEG data." });
  }

  const makeBody = (thinking) =>
    JSON.stringify({
      contents: [
        {
          parts: [
            { inline_data: { mime_type: "image/jpeg", data: image } },
            { text: PROMPT },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
        // Low thinking keeps the answer quick; reading a face doesn't need more.
        ...(thinking ? { thinkingConfig: { thinkingLevel: "low" } } : {}),
      },
    });

  const deadline = Date.now() + totalTimeoutMs;
  let upstream = null;
  let timedOut = false;
  let thinking = true;
  const models = modelsToTry(model);

  for (let i = 0; i < models.length && Date.now() < deadline; i++) {
    const name = models[i];
    // Each model gets one quick retry when Google is busy.
    for (let attempt = 0; attempt < 2 && Date.now() < deadline; attempt++) {
      const started = Date.now();
      const controller = new AbortController();
      const limit = Math.min(attemptTimeoutMs, deadline - started);
      const timer = setTimeout(() => controller.abort(), limit);
      try {
        upstream = await fetchImpl(geminiUrl(name), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            // Sent as a header, not in the URL, so it stays out of request logs.
            "x-goog-api-key": apiKey,
          },
          body: makeBody(thinking),
          signal: controller.signal,
        });
      } catch (e) {
        upstream = null;
        if (e?.name === "AbortError") {
          timedOut = true;
          console.error("Gemini timed out:", name, `${Date.now() - started}ms`);
          break; // try the next model
        }
        console.error("Gemini request failed:", e?.message);
        return json(502, { error: "Could not reach the mood AI." });
      } finally {
        clearTimeout(timer);
      }
      console.log("Gemini answered", name, upstream.status, `${Date.now() - started}ms`);

      // A model that doesn't take the thinking setting: ask again without it.
      if (upstream.status === 400 && thinking) {
        const peek = await upstream.clone().text().catch(() => "");
        if (/thinking/i.test(peek)) {
          thinking = false;
          attempt -= 1;
          continue;
        }
      }
      if (!BUSY.includes(upstream.status)) break;
      if (attempt === 0) await sleep(Math.min(retryDelayMs, Math.max(0, deadline - Date.now())));
    }
    if (upstream && upstream.ok) break;
    // Move on only when the model is missing, busy or too slow.
    if (upstream && !(upstream.status === 404 || BUSY.includes(upstream.status))) break;
  }

  if (!upstream) {
    return json(504, {
      error: timedOut
        ? "The mood AI took too long to answer. Try again."
        : "Could not reach the mood AI.",
      kind: "timeout",
    });
  }
  if (!upstream.ok) {
    const info = await describeGeminiError(upstream);
    console.error("Gemini returned status", info.code, info.status || "-", info.reason || "-");
    return json(502, { error: info.message, kind: info.kind });
  }

  try {
    const data = await upstream.json();
    // Newer models can split the answer into several parts; skip any
    // "thought" parts and join the rest.
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const reply = parts
      .filter((p) => typeof p?.text === "string" && !p.thought)
      .map((p) => p.text)
      .join("");
    const clean = reply.replace(/```json|```/g, "").trim();
    return json(200, cleanMoodResult(JSON.parse(clean)));
  } catch {
    return json(502, { error: "The mood AI gave an answer we could not read." });
  }
}
