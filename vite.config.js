import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { analyzeMoodMiddleware } from './server/devMiddleware.js'
import { assertNoExposedSecrets } from './server/envGuard.js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // The '' prefix loads GEMINI_API_KEY for the dev server only. Variables
  // without the VITE_ prefix are never added to the browser bundle.
  const env = loadEnv(mode, process.cwd(), '')
  assertNoExposedSecrets(env)

  return {
    plugins: [
      react(),
      {
        name: 'mood-scanner-dev-api',
        configureServer(server) {
          server.middlewares.use(
            analyzeMoodMiddleware(() => env.GEMINI_API_KEY || process.env.GEMINI_API_KEY),
          )
        },
      },
    ],
  }
})
