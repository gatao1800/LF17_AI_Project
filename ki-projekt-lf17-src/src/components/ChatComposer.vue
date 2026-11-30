<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { MAX_SQL_LENGTH } from '@/config'
import { composerPlaceholder, getDiagramType } from '@/composables/api-calls'
import type { DiagramType } from '@/diagram-types'

const text = defineModel<string>({ required: true })
const diagramType = defineModel<string>('diagramType', { required: true })

defineProps<{ isGenerating: boolean; diagramTypes: DiagramType[] }>()

const emit = defineEmits<{ submit: []; stop: [] }>()

const textarea = ref<HTMLTextAreaElement | null>(null)
const placeholder = computed(() => composerPlaceholder(diagramType.value))
const description = computed(() => getDiagramType(diagramType.value).description)

function autoResize(): void {
  const element = textarea.value
  if (!element) return
  element.style.height = 'auto'
  element.style.height = `${Math.min(element.scrollHeight, 220)}px`
}

watch(text, () => nextTick(autoResize))

function focus(): void {
  textarea.value?.focus()
}

defineExpose({ focus })
</script>

<template>
  <form class="composer" @submit.prevent="emit('submit')">
    <textarea
      ref="textarea"
      v-model="text"
      rows="1"
      :placeholder="placeholder"
      aria-label="Nachricht"
      :maxlength="MAX_SQL_LENGTH"
      @keydown.enter.exact.prevent="emit('submit')"
    />

    <div class="toolbar">
      <label class="type-select" :title="description">
        <span class="sr-only">Diagrammtyp</span>
        <span class="icon" aria-hidden="true">◇</span>
        <select v-model="diagramType" :disabled="isGenerating">
          <option v-for="type in diagramTypes" :key="type.id" :value="type.id">
            {{ type.label }}
          </option>
        </select>
        <span class="chevron" aria-hidden="true">▾</span>
      </label>

      <button
        v-if="isGenerating"
        type="button"
        class="send stop"
        aria-label="Antwort stoppen"
        @click="emit('stop')"
      >
        ■ Stopp
      </button>
      <button v-else type="submit" class="send" :disabled="!text.trim()">Senden</button>
    </div>
  </form>
</template>

<style scoped>
.composer {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 10px 10px 16px;
  border: 1px solid var(--border);
  border-radius: 18px;
  background: var(--surface-2);
  transition: border-color 0.15s;
}

.composer:focus-within {
  border-color: var(--text-muted);
}

textarea {
  min-height: 24px;
  max-height: 220px;
  padding: 6px 0 0;
  resize: none;
  border: 0;
  outline: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: 1.5;
}

.toolbar {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
}

.type-select {
  position: relative;
  display: inline-flex;
  min-width: 0;
  align-items: center;
  margin-left: -6px;
}

.type-select select {
  max-width: 100%;
  padding: 7px 28px 7px 28px;
  overflow: hidden;
  appearance: none;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--bg);
  color: var(--text);
  font: inherit;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}

.type-select select:hover:not(:disabled) {
  border-color: var(--text-muted);
}

.type-select select:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.icon,
.chevron {
  position: absolute;
  color: var(--text-muted);
  font-size: 12px;
  pointer-events: none;
}

.icon {
  left: 11px;
}

.chevron {
  right: 11px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.send {
  flex-shrink: 0;
  padding: 9px 16px;
  border: 0;
  border-radius: 12px;
  background: var(--text);
  color: var(--bg);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.send.stop {
  background: var(--surface-3);
  color: var(--text);
}

.send:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
