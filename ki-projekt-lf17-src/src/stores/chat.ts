/**
 * Reiner Zustand des Chats (Pinia) inkl. Speicherung im localStorage.
 * Alle Funktionen, die diesen Zustand verändern, liegen in `src/composables/api-calls.ts`.
 */
import { computed, reactive, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { DEFAULT_APP_MODE, DEFAULT_MAX_TOKENS, DEFAULT_TEMPERATURE, MAX_TOKENS_LIMIT } from '@/config'
import { AUTO_DIAGRAM_TYPE, DIAGRAM_TYPES } from '@/diagram-types'
import type { AppMode, ChatSettings, Conversation, ServerStatus } from '@/types/chat'

const STORAGE_KEY = 'llama-verdichter:v1'

export function defaultSettings(): ChatSettings {
  return {
    temperature: DEFAULT_TEMPERATURE,
    maxTokens: DEFAULT_MAX_TOKENS,
    stream: true,
  }
}

interface PersistedState {
  conversations: Conversation[]
  activeId: string | null
  settings: Partial<ChatSettings>
  diagramType?: string
  mode?: AppMode
}

function loadState(): PersistedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as PersistedState) : null
  } catch {
    return null
  }
}

/** Übernimmt nur bekannte, gültige Einstellungen (alte Felder wie `systemPrompt` fallen weg). */
function restoreSettings(saved: Partial<ChatSettings> | undefined): ChatSettings {
  const settings = defaultSettings()
  if (typeof saved?.temperature === 'number') {
    settings.temperature = Math.min(Math.max(saved.temperature, 0), 2)
  }
  if (typeof saved?.maxTokens === 'number') {
    settings.maxTokens = Math.min(Math.max(Math.round(saved.maxTokens), 64), MAX_TOKENS_LIMIT)
  }
  if (typeof saved?.stream === 'boolean') settings.stream = saved.stream
  return settings
}

export const useChatStore = defineStore('chat', () => {
  const saved = loadState()

  const conversations = ref<Conversation[]>(
    // Unterbrochene Antworten aus einer vorherigen Sitzung als gestoppt markieren
    (saved?.conversations ?? []).map((conversation) => ({
      ...conversation,
      messages: conversation.messages.map((message) =>
        message.status === 'streaming' ? { ...message, status: 'stopped' as const } : message,
      ),
    })),
  )
  const activeId = ref<string | null>(saved?.activeId ?? null)
  const settings = reactive<ChatSettings>(restoreSettings(saved?.settings))
  /** Im Dropdown der Chateingabe gewählter Diagrammtyp (nur bekannte Typen übernehmen) */
  const diagramType = ref<string>(
    DIAGRAM_TYPES.some((type) => type.id === saved?.diagramType)
      ? saved!.diagramType!
      : AUTO_DIAGRAM_TYPE,
  )
  /** Toggle-Switch im Header: Testmodus (Gemini) oder produktive Anwendung */
  const mode = ref<AppMode>(
    saved?.mode === 'test' || saved?.mode === 'production' ? saved.mode : DEFAULT_APP_MODE,
  )
  const isGenerating = ref(false)
  const error = ref('')
  const serverStatus = ref<ServerStatus>('unknown')

  const activeConversation = computed(
    () => conversations.value.find((conversation) => conversation.id === activeId.value) ?? null,
  )

  const sortedConversations = computed(() =>
    [...conversations.value].sort((a, b) => b.updatedAt - a.updatedAt),
  )

  watch(
    [conversations, activeId, settings, diagramType, mode],
    () => {
      try {
        const state: PersistedState = {
          conversations: conversations.value,
          activeId: activeId.value,
          settings: { ...settings },
          diagramType: diagramType.value,
          mode: mode.value,
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      } catch {
        // Speicher nicht verfügbar (z. B. privater Modus) – Chat funktioniert trotzdem
      }
    },
    { deep: true },
  )

  return {
    conversations,
    sortedConversations,
    activeId,
    activeConversation,
    settings,
    diagramType,
    mode,
    isGenerating,
    error,
    serverStatus,
  }
})
