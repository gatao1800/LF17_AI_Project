import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv, type ProxyOptions } from 'vite'
import type {} from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'

const GEMINI_HOST = 'https://generativelanguage.googleapis.com'

/**
 * Dev-Proxy für die KI-Schnittstelle. Die App ruft immer `/v1/...` und `/health` auf:
 * - Standard: Weiterleitung an llama.cpp (`VITE_LLAMA_PROXY_TARGET`)
 * - Mit `GEMINI_API_KEY` (nur in .env.local): Weiterleitung an Gemini (OpenAI-kompatibel).
 *   Der Key wird hier im Node-Prozess als Header gesetzt und erreicht nie den Browser.
 */
function createApiProxy(env: Record<string, string>): Record<string, ProxyOptions> {
  const geminiKey = env.GEMINI_API_KEY?.trim()
  if (!geminiKey) {
    const target = env.VITE_LLAMA_PROXY_TARGET || 'http://localhost:8080'
    return {
      '/v1': { target, changeOrigin: true },
      '/health': { target, changeOrigin: true },
    }
  }

  const gemini: ProxyOptions = {
    target: GEMINI_HOST,
    changeOrigin: true,
    headers: { Authorization: `Bearer ${geminiKey}` },
  }
  return {
    '/v1': { ...gemini, rewrite: (path) => path.replace(/^\/v1/, '/v1beta/openai') },
    // Gemini hat kein /health – die Modellliste dient als Erreichbarkeits-Check
    '/health': { ...gemini, rewrite: () => '/v1beta/openai/models' },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // .env-Dateien immer aus dem Projektordner laden, egal von wo Vite gestartet wird
  const env = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), '')

  return {
    plugins: [vue(), tailwindcss(), vueDevTools()],
    server: {
      host: true,
      port: 5173,
      // Leitet API-Aufrufe an llama.cpp bzw. Gemini weiter (vermeidet CORS-Probleme)
      proxy: createApiProxy(env),
    },
    // @plantuml/core ist bereits ein fertiges ES-Modul (ca. 3 MB) – nicht vorbündeln
    optimizeDeps: {
      exclude: ['@plantuml/core'],
    },
    build: {
      // Die PlantUML-Engine wird als eigener Chunk erst bei Bedarf geladen
      chunkSizeWarningLimit: 4000,
    },
    test: {
      environment: 'node',
      env: { VITE_MOCK_LLM: 'true' },
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
})
