/**
 * Zentrale Konfiguration. Werte können über eine `.env.local` überschrieben werden
 * (siehe `.env.example`). Der System-Prompt liegt bewusst fest in
 * `src/composables/api-calls.ts` und ist für Nutzer nicht änderbar.
 */

import type { AppMode } from '@/types/chat'

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, '')
}

export interface ApiTarget {
  /** Name im Toggle-Switch */
  label: string
  /** Wer antwortet – für Statusanzeige und Badges */
  provider: string
  /** Basis-URL; die App hängt `/v1/chat/completions`, `/v1/models` bzw. `/health` an */
  baseUrl: string
  /** Modellname im Request (leer = nicht mitsenden) */
  model: string
}

/**
 * Die beiden Modi der Anwendung (umschaltbar per Toggle-Switch im Header):
 *
 * - `test`: KI über den kostenlosen Gemini-API-Key. Läuft über den Vite-Dev-Proxy
 *   (`/api/test`), der den Key aus .env.local serverseitig einsetzt.
 * - `production`: PLATZHALTER für die spätere API-Schnittstelle (z. B. llama.cpp).
 *   Anbinden über `PRODUCTION_API_TARGET` (Dev-Proxy) oder `VITE_PRODUCTION_API_URL` (direkt).
 */
export const API_TARGETS: Record<AppMode, ApiTarget> = {
  test: {
    label: 'Testmodus',
    provider: 'Gemini',
    baseUrl: '/api/test',
    model: import.meta.env.VITE_GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite',
  },
  production: {
    label: 'Produktiv',
    provider: 'API-Schnittstelle',
    baseUrl: trimTrailingSlash(import.meta.env.VITE_PRODUCTION_API_URL?.trim() || '/api/prod'),
    model: import.meta.env.VITE_PRODUCTION_MODEL?.trim() ?? '',
  },
}

/** Modus beim ersten Start (der Produktivmodus ist vorerst nur ein Platzhalter). */
export const DEFAULT_APP_MODE: AppMode = 'test'

/** PlantUML-Server, der den Diagramm-Code in SVG umwandelt. */
export const PLANTUML_SERVER_URL = trimTrailingSlash(
  import.meta.env.VITE_PLANTUML_SERVER_URL || 'https://www.plantuml.com/plantuml',
)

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
 * Offline-Testdaten (für automatische Tests und `npm run dev:mock`): Statt einer KI
 * liefert jede Anfrage eine feste PlantUML-Antwort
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
