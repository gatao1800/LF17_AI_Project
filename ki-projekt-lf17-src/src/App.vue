<script setup lang="ts">
import AppSidebar from '@/components/AppSidebar.vue'
import ChatComposer from '@/components/ChatComposer.vue'
import ChatMessage from '@/components/ChatMessage.vue'
import ModeSwitch from '@/components/ModeSwitch.vue'
import SettingsDialog from '@/components/SettingsDialog.vue'
import { useChatView } from '@/composables/api-calls'

// Die gesamte Logik der Ansicht liegt in src/composables/api-calls.ts
const {
  prompt,
  sidebarOpen,
  settingsOpen,
  chatContainer,
  composer,
  messages,
  lastAssistantId,
  title,
  statusLabel,
  isGenerating,
  error,
  serverStatus,
  diagramType,
  diagramTypes,
  mode,
  statusTitle,
  setAppMode,
  examples,
  onScroll,
  send,
  clearError,
  regenerate,
  stopGeneration,
  checkServer,
} = useChatView()
</script>

<template>
  <div class="app">
    <AppSidebar
      :open="sidebarOpen"
      @close="sidebarOpen = false"
      @open-settings="settingsOpen = true"
    />
    <SettingsDialog v-model:open="settingsOpen" />

    <main class="main">
      <header class="header">
        <button
          type="button"
          class="menu"
          aria-label="Seitenleiste öffnen"
          @click="sidebarOpen = true"
        >
          ☰
        </button>
        <h2 class="title">{{ title }}</h2>
        <ModeSwitch :mode="mode" :disabled="isGenerating" @change="setAppMode" />
        <button
          type="button"
          class="status"
          :class="serverStatus"
          :title="statusTitle"
          @click="checkServer()"
        >
          <span class="dot" aria-hidden="true" />
          <span class="status-text">{{ statusLabel }}</span>
        </button>
      </header>

      <section ref="chatContainer" class="conversation" @scroll.passive="onScroll">
        <div v-if="messages.length === 0" class="welcome">
          <h1>Lass uns ein Diagramm erstellen!</h1>
          <p>Beschreibe dein Diagramm – die KI erzeugt PlantUML-Code und zeigt das Ergebnis direkt an.</p>
          <div class="examples">
            <button
              v-for="example in examples"
              :key="example.label"
              type="button"
              :disabled="isGenerating"
              @click="send(example.prompt, example.diagramType)"
            >
              {{ example.label }}
            </button>
          </div>
        </div>

        <div v-else class="messages">
          <ChatMessage
            v-for="message in messages"
            :key="message.id"
            :message="message"
            :can-regenerate="message.id === lastAssistantId && !isGenerating"
            @regenerate="regenerate()"
          />
        </div>
      </section>

      <div class="composer-area">
        <div v-if="error" class="error" role="alert">
          <span>{{ error }}</span>
          <button type="button" aria-label="Fehlermeldung schließen" @click="clearError()">✕</button>
        </div>

        <ChatComposer
          ref="composer"
          v-model="prompt"
          v-model:diagram-type="diagramType"
          :diagram-types="diagramTypes"
          :is-generating="isGenerating"
          @submit="send()"
          @stop="stopGeneration()"
        />

        <p class="hint">Enter zum Senden · Shift + Enter für eine neue Zeile</p>
      </div>
    </main>
  </div>
</template>

<style scoped>
.app {
  display: flex;
  height: 100dvh;
}

.main {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
}

.header {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 12px 20px;
  border-bottom: 1px solid var(--border);
}

.menu {
  display: none;
  padding: 4px 8px;
  border: 0;
  background: transparent;
  color: inherit;
  font-size: 20px;
  cursor: pointer;
}

.title {
  flex: 1;
  min-width: 0;
  margin: 0;
  overflow: hidden;
  font-size: 16px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status {
  display: inline-flex;
  flex-shrink: 0;
  gap: 6px;
  align-items: center;
  padding: 4px 10px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: transparent;
  color: var(--text-muted);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--text-muted);
}

.status.ok .dot {
  background: var(--ok);
}

.status.loading .dot {
  background: var(--warning);
}

.status.unconfigured .dot {
  background: var(--text-muted);
}

.status.offline .dot {
  background: var(--danger);
}

.conversation {
  flex: 1;
  overflow-y: auto;
  padding: 24px 20px;
}

.messages,
.composer-area,
.welcome {
  width: min(100%, 820px);
  margin: 0 auto;
}

.welcome {
  display: flex;
  min-height: 100%;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
}

.welcome h1 {
  margin: 0 0 8px;
  font-size: clamp(24px, 4vw, 32px);
}

.welcome p {
  max-width: 520px;
  margin: 0 0 24px;
  color: var(--text-muted);
  line-height: 1.5;
}

.examples {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 10px;
  width: 100%;
}

.examples button {
  padding: 14px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 14px;
  line-height: 1.4;
  text-align: left;
  cursor: pointer;
}

.examples button:hover:not(:disabled) {
  background: var(--hover);
}

.composer-area {
  padding: 0 20px 14px;
}

.error {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 10px;
  padding: 10px 14px;
  border: 1px solid var(--danger);
  border-radius: 10px;
  color: var(--danger);
  font-size: 14px;
  overflow-wrap: anywhere;
}

.error button {
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
}

.hint {
  margin: 8px 0 0;
  color: var(--text-muted);
  font-size: 12px;
  text-align: center;
}

@media (max-width: 600px) {
  .status {
    padding: 6px;
  }

  .status-text {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
}

@media (max-width: 768px) {
  .menu {
    display: block;
  }

  .header {
    padding: 10px 12px;
  }

  .conversation {
    padding: 16px;
  }

  .composer-area {
    padding: 0 12px 12px;
  }

  .hint {
    display: none;
  }
}
</style>
