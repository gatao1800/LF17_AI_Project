/**
 * Zentrale Konfiguration. Werte können über eine `.env.local` überschrieben werden
 * (siehe `.env.example`). Der System-Prompt liegt bewusst fest in
 * `src/composables/api-calls.ts` und ist für Nutzer nicht änderbar.
 */

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, '')
}

/**
 * Basis-URL des llama.cpp-Servers (`llama-server`).
 * Leer = relative Pfade (`/v1/...`, `/health`), die im Dev-Modus über den Vite-Proxy laufen.
 */
export const LLAMA_API_BASE_URL = trimTrailingSlash(import.meta.env.VITE_LLAMA_API_URL ?? '')

/** PlantUML-Server, der den Diagramm-Code in SVG umwandelt. */
export const PLANTUML_SERVER_URL = trimTrailingSlash(
  import.meta.env.VITE_PLANTUML_SERVER_URL || 'https://www.plantuml.com/plantuml',
)

/**
 * Modellname, der im Request mitgeschickt wird. llama.cpp ignoriert ihn (leer lassen),
 * Gemini braucht ihn, z. B. `gemini-3.8-flash`.
 */
export const LLM_MODEL = (import.meta.env.VITE_LLM_MODEL ?? '').trim()

export const DEFAULT_TEMPERATURE = 0.3
export const DEFAULT_MAX_TOKENS = 1024
export const MAX_TOKENS_LIMIT = 4096

/** Maximale Länge einer Nutzernachricht in Zeichen. */
export const MAX_PROMPT_LENGTH = 4000

/** Maximale Länge eines SQL-/DDL-Skripts in Zeichen (Skripte sind meist länger als Text). */
export const MAX_SQL_LENGTH = 12000

/** Wie viele der letzten Nachrichten als Verlauf an die KI gehen. */
export const MAX_HISTORY_MESSAGES = 20

/**
 * Testmodus: Statt llama.cpp aufzurufen, liefert jede Anfrage eine feste PlantUML-Antwort
 * (`MOCK_AI_RESPONSE`); bei SQL-/DDL-Skripten wird das ERM lokal aus dem Skript erzeugt
 * (`createMockErmAnswer`). Beides in api-calls.ts. Start mit `npm run dev:mock`.
 */
export const MOCK_LLM = import.meta.env.VITE_MOCK_LLM === 'true'

/**
 * Wo PlantUML-Code in SVG umgewandelt wird:
 * - `local`: im Browser mit dem Paket @plantuml/core (kein Server, keine Daten nach außen)
 * - `server`: über den PlantUML-Server aus `PLANTUML_SERVER_URL`
 */
export const PLANTUML_RENDERER: 'local' | 'server' =
  import.meta.env.VITE_PLANTUML_RENDERER === 'server' ? 'server' : 'local'
