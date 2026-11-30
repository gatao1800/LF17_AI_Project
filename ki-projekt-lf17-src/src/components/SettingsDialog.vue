<script setup lang="ts">
import { ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useChatStore } from '@/stores/chat'
import { deleteAllConversations, resetSettings } from '@/composables/api-calls'

const open = defineModel<boolean>('open', { required: true })

const { settings, conversations, isGenerating } = storeToRefs(useChatStore())
const dialog = ref<HTMLDialogElement | null>(null)

// Natives <dialog>: bringt Fokus-Falle, Esc-zum-Schließen und Hintergrund mit
watch(open, (isOpen) => {
  if (isOpen && !dialog.value?.open) dialog.value?.showModal()
  if (!isOpen && dialog.value?.open) dialog.value.close()
})

function close(): void {
  open.value = false
}

// Klick auf den abgedunkelten Hintergrund schließt das Popup
function onBackdropClick(event: MouseEvent): void {
  if (event.target === dialog.value) close()
}

function deleteAllChats(): void {
  if (confirm('Alle Chats unwiderruflich löschen?')) deleteAllConversations()
}
</script>

<template>
  <dialog
    ref="dialog"
    class="settings"
    aria-labelledby="settings-title"
    @close="close"
    @click="onBackdropClick"
  >
    <header>
      <h2 id="settings-title">Einstellungen</h2>
      <button type="button" class="close" aria-label="Einstellungen schließen" @click="close">
        ✕
      </button>
    </header>

    <div class="body">
      <label class="field">
        <span class="label">
          Temperatur <output>{{ settings.temperature.toFixed(1) }}</output>
        </span>
        <input v-model.number="settings.temperature" type="range" min="0" max="2" step="0.1" />
        <span class="scale"><span>präzise</span><span>kreativ</span></span>
        <small>
          Steuert, wie zufällig die KI formuliert. Niedrig (0–0,5) liefert verlässlichere, gleichbleibende
          Antworten und weniger PlantUML-Syntaxfehler, hoch (über 1) mehr Abwechslung.
        </small>
      </label>

      <label class="field">
        <span class="label">Max. Antwortlänge (Tokens)</span>
        <input v-model.number="settings.maxTokens" type="number" min="64" max="8192" step="64" />
        <small>Ein Token entspricht etwa ¾ Wort. Zu wenig schneidet große Diagramme ab.</small>
      </label>

      <label class="field checkbox">
        <input v-model="settings.stream" type="checkbox" />
        <span>
          <span class="label">Antwort live streamen</span>
          <small>Text erscheint Wort für Wort statt erst am Ende.</small>
        </span>
      </label>

      <div class="field">
        <span class="label">System-Prompt</span>
        <small>
          Fest im Programm hinterlegt und nicht änderbar. Er beschränkt die KI auf PlantUML-Diagramme
          und schützt vor Versuchen, ihre Anweisungen zu umgehen.
        </small>
      </div>

      <div class="field">
        <span class="label">Daten</span>
        <small>
          {{ conversations.length }} Chat(s) sind nur in diesem Browser gespeichert.
        </small>
        <button
          type="button"
          class="danger"
          :disabled="conversations.length === 0 || isGenerating"
          @click="deleteAllChats"
        >
          Alle Chats löschen
        </button>
      </div>
    </div>

    <footer>
      <button type="button" class="secondary" @click="resetSettings()">
        Standard wiederherstellen
      </button>
      <button type="button" class="primary" @click="close">Fertig</button>
    </footer>
  </dialog>
</template>

<style scoped>
.settings {
  width: min(520px, calc(100vw - 32px));
  max-height: calc(100dvh - 32px);
  padding: 0;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--bg);
  color: var(--text);
  box-shadow: 0 20px 60px rgb(0 0 0 / 0.4);
}

.settings[open] {
  display: flex;
  flex-direction: column;
}

.settings::backdrop {
  background: rgb(0 0 0 / 0.55);
}

header,
footer {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
}

header {
  border-bottom: 1px solid var(--border);
}

footer {
  border-top: 1px solid var(--border);
}

h2 {
  margin: 0;
  font-size: 18px;
}

.close {
  padding: 4px 8px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--text-muted);
  font-size: 16px;
  cursor: pointer;
}

.close:hover {
  background: var(--hover);
  color: var(--text);
}

.body {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
  overflow-y: auto;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field.checkbox {
  flex-direction: row;
  align-items: flex-start;
  gap: 10px;
}

.field.checkbox > span {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.field.checkbox input {
  margin-top: 3px;
}

.label {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  font-weight: 600;
}

output {
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

small {
  color: var(--text-muted);
  font-size: 12px;
  line-height: 1.45;
}

.scale {
  display: flex;
  justify-content: space-between;
  color: var(--text-muted);
  font-size: 11px;
}

input[type='range'] {
  width: 100%;
  accent-color: var(--accent);
}

input[type='number'] {
  padding: 8px 10px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface-2);
  color: var(--text);
  font: inherit;
}

footer button,
.danger {
  padding: 8px 14px;
  border-radius: 10px;
  font: inherit;
  font-size: 14px;
  cursor: pointer;
}

.primary {
  border: 0;
  background: var(--text);
  color: var(--bg);
  font-weight: 600;
}

.secondary {
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text-muted);
}

.danger {
  align-self: flex-start;
  border: 1px solid var(--danger);
  background: transparent;
  color: var(--danger);
}
</style>
