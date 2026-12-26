// Vite copies every VITE_ variable that the page uses into the public
// JavaScript. A Gemini key must never be one of them, so stop the build if
// someone names it with that prefix again.
export function findExposedSecrets(env) {
  return Object.keys(env).filter((name) => /^VITE_.*GEMINI/i.test(name));
}

export function assertNoExposedSecrets(env) {
  const bad = findExposedSecrets(env);
  if (bad.length) {
    throw new Error(
      `${bad.join(", ")} would be visible to anyone who opens the site. ` +
        "Rename it to GEMINI_API_KEY (no VITE_ prefix) in .env or in Vercel's environment variables, then build again.",
    );
  }
}
