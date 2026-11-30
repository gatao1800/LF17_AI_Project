import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import type {} from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const llamaTarget = env.VITE_LLAMA_PROXY_TARGET || 'http://localhost:8080'

  return {
    plugins: [vue(), tailwindcss(), vueDevTools()],
    server: {
      host: true,
      port: 5173,
      // Leitet API-Aufrufe an llama.cpp weiter (vermeidet CORS-Probleme im Dev-Modus)
      proxy: {
        '/v1': { target: llamaTarget, changeOrigin: true },
        '/health': { target: llamaTarget, changeOrigin: true },
      },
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
