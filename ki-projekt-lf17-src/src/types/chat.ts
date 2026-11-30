export type ChatRole = 'system' | 'user' | 'assistant'

export type MessageStatus = 'streaming' | 'done' | 'stopped' | 'error' | 'blocked'

export interface ChatMessage {
  id: string
  role: Exclude<ChatRole, 'system'>
  content: string
  createdAt: number
  status: MessageStatus
  /** Im Dropdown gewählter Diagrammtyp (nur bei Nutzernachrichten), siehe src/diagram-types.ts */
  diagramType?: string
  /** Modus, in dem eine KI-Antwort erzeugt wurde (nur bei KI-Nachrichten) */
  mode?: AppMode
}

export interface Conversation {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: number
  updatedAt: number
}

/** Vom Nutzer änderbare Einstellungen. Der System-Prompt gehört bewusst nicht dazu. */
export interface ChatSettings {
  temperature: number
  maxTokens: number
  stream: boolean
}

/** `unconfigured` = Schnittstelle ist noch ein Platzhalter (HTTP 501). */
export type ServerStatus = 'unknown' | 'ok' | 'loading' | 'offline' | 'unconfigured'

/** Testmodus (Gemini) oder produktive Anwendung (eigene API-Schnittstelle). */
export type AppMode = 'test' | 'production'
