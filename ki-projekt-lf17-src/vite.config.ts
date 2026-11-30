import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv, type Plugin, type ProxyOptions } from 'vite'
import type {} from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'

const GEMINI_HOST = 'https://generativelanguage.googleapis.com'

/** Pfad-Präfixe, unter denen die App die beiden Modi anspricht (siehe src/config.ts). */
const TEST_PREFIX = '/api/test'
const PROD_PREFIX = '/api/prod'

/**
 * Platzhalter-Schnittstelle: antwortet mit 501 und einer verständlichen Meldung,
 * solange für einen Modus noch keine echte API eingetragen ist.
 */
function apiPlaceholder(prefix: string, message: string): Plugin {
  return {
    name: `api-placeholder${prefix.replace(/\//g, '-')}`,
    configureServer(server) {
      server.middlewares.use(prefix, (_req, res) => {
        res.statusCode = 501
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify({ error: { message } }))
      })
    },
  }
}

/**
 * Dev-Proxy für beide Modi. Die App ruft `<präfix>/v1/...` und `<präfix>/health` auf.
 *
 * Testmodus (`/api/test`): Gemini über den OpenAI-kompatiblen Endpunkt. Der Key steht nur
 * in .env.local (`GEMINI_API_KEY`, ohne VITE_-Präfix) und wird hier im Node-Prozess als Header
 * gesetzt – er erreicht nie den Browser.
 *
 * Produktiv (`/api/prod`): PLATZHALTER für die spätere API-Schnittstelle (z. B. llama.cpp).
 * Sobald sie feststeht, `PRODUCTION_API_TARGET` in .env.local setzen, z. B. http://localhost:8080.
 */
function createApiRouting(env: Record<string, string>): {
  proxy: Record<string, ProxyOptions>
  plugins: Plugin[]
} {
  const proxy: Record<string, ProxyOptions> = {}
  const plugins: Plugin[] = []

  const geminiKey = env.GEMINI_API_KEY?.trim()
  if (geminiKey) {
    const gemini: ProxyOptions = {
      target: GEMINI_HOST,
      changeOrigin: true,
      headers: { Authorization: `Bearer ${geminiKey}` },
    }
    // Gemini hat kein /health – die Modellliste dient als Erreichbarkeits-Check
    proxy[`${TEST_PREFIX}/health`] = { ...gemini, rewrite: () => '/v1beta/openai/models' }
    proxy[`${TEST_PREFIX}/v1`] = {
      ...gemini,
      rewrite: (path) => path.replace(`${TEST_PREFIX}/v1`, '/v1beta/openai'),
    }
  } else {
    plugins.push(
      apiPlaceholder(
        TEST_PREFIX,
        'Testmodus nicht eingerichtet: GEMINI_API_KEY fehlt in .env.local (siehe .env.example).',
      ),
    )
  }

  const productionTarget = env.PRODUCTION_API_TARGET?.trim()
  if (productionTarget) {
    proxy[PROD_PREFIX] = {
      target: productionTarget,
      changeOrigin: true,
      rewrite: (path) => path.replace(PROD_PREFIX, ''),
    }
  } else {
    plugins.push(
      apiPlaceholder(
        PROD_PREFIX,
        'Die produktive API-Schnittstelle ist noch nicht angebunden (Platzhalter). ' +
          'Bitte den Testmodus verwenden.',
      ),
    )
  }

  return { proxy, plugins }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // .env-Dateien immer aus dem Projektordner laden, egal von wo Vite gestartet wird
  const env = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), '')
  const api = createApiRouting(env)

  return {
    plugins: [vue(), tailwindcss(), vueDevTools(), ...api.plugins],
    server: {
      host: true,
      port: 5173,
      // Testmodus → Gemini, Produktiv → Platzhalter bzw. spätere Schnittstelle
      proxy: api.proxy,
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
