/**
 * Tests für den Toggle-Switch Testmodus (Gemini) ↔ produktive Anwendung (Platzhalter).
 */
import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import {
  ApiError,
  appModeLabel,
  getEndpoints,
  getResponse,
  sendMessage,
  setAppMode,
  toggleAppMode,
} from '@/composables/api-calls'
import { API_TARGETS, DEFAULT_APP_MODE } from '@/config'
import { useChatStore } from '@/stores/chat'

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('Endpunkte je Modus', () => {
  it('Testmodus läuft über den Gemini-Proxy mit Modellname', () => {
    expect(getEndpoints('test')).toEqual({
      chatCompletions: '/api/test/v1/chat/completions',
      models: '/api/test/v1/models',
      health: '/api/test/health',
    })
    expect(API_TARGETS.test.provider).toBe('Gemini')
    expect(API_TARGETS.test.model).not.toBe('')
  })

  it('Produktiv nutzt den Platzhalter-Pfad der späteren Schnittstelle', () => {
    expect(getEndpoints('production').chatCompletions).toBe('/api/prod/v1/chat/completions')
    expect(getEndpoints('production').health).toBe('/api/prod/health')
  })

  it('startet im Testmodus, solange Produktiv nur ein Platzhalter ist', () => {
    expect(DEFAULT_APP_MODE).toBe('test')
  })
})

describe('Platzhalter-Schnittstelle', () => {
  it('zeigt die Meldung des Platzhalters (HTTP 501) direkt an', async () => {
    const message = 'Die produktive API-Schnittstelle ist noch nicht angebunden (Platzhalter).'
    const error = await getResponse(jsonResponse(501, { error: { message } })).catch((e) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(501)
    expect(error.message).toBe(message)
  })

  it('übersetzt eine Gemini-Überlastung (503) in einen verständlichen Hinweis', async () => {
    const body = [{ error: { code: 503, message: 'This model is currently experiencing high demand.' } }]
    const error = await getResponse(jsonResponse(503, body)).catch((e) => e)
    expect(error.message).toContain('gerade überlastet')
    expect(error.message).toContain('high demand')
  })
})

describe('Umschalten per Toggle', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('wechselt zwischen Test und Produktiv und setzt den Status zurück', () => {
    const store = useChatStore()
    store.error = 'alter Fehler'
    store.serverStatus = 'ok'

    setAppMode('production')
    expect(store.mode).toBe('production')
    expect(store.error).toBe('')
    expect(store.serverStatus).not.toBe('ok')

    toggleAppMode()
    expect(store.mode).toBe('test')
  })

  it('lässt sich während einer laufenden Antwort nicht umschalten', () => {
    const store = useChatStore()
    store.isGenerating = true
    setAppMode('production')
    expect(store.mode).toBe('test')
  })

  it('vermerkt an jeder KI-Antwort, in welchem Modus sie entstand', async () => {
    const store = useChatStore()
    await sendMessage('Hallo')
    setAppMode('production')
    await sendMessage('Nochmal')

    const replies = store.activeConversation!.messages.filter((m) => m.role === 'assistant')
    expect(replies.map((reply) => reply.mode)).toEqual(['test', 'production'])
    expect(appModeLabel('test')).toBe('Testmodus · Gemini')
  })
})
