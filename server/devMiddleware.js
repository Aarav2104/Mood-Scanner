// Lets `npm run dev` serve /api/analyze-mood with the same code Vercel runs.
import { handleAnalyzeMood, MAX_IMAGE_BASE64_LENGTH } from "./analyzeMood.js";

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_IMAGE_BASE64_LENGTH + 10_000) break;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export function analyzeMoodMiddleware(getApiKey) {
  return async (req, res, next) => {
    if (req.url !== "/api/analyze-mood") return next();
    try {
      const body = req.method === "POST" ? await readBody(req) : undefined;
      const request = new Request("http://localhost/api/analyze-mood", {
        method: req.method,
        headers: { "Content-Type": req.headers["content-type"] || "application/json" },
        body,
      });
      const response = await handleAnalyzeMood(request, { apiKey: getApiKey() });
      res.statusCode = response.status;
      res.setHeader("Content-Type", "application/json");
      res.end(await response.text());
    } catch (e) {
      next(e);
    }
  };
}
