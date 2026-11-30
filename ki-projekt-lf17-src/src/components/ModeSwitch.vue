<script setup lang="ts">
import { API_TARGETS } from '@/config'
import type { AppMode } from '@/types/chat'

const props = defineProps<{ mode: AppMode; disabled?: boolean }>()
const emit = defineEmits<{ change: [mode: AppMode] }>()

function toggle(): void {
  emit('change', props.mode === 'test' ? 'production' : 'test')
}
</script>

<template>
  <div class="mode-switch" :class="{ disabled }">
    <button
      type="button"
      class="label"
      :class="{ active: mode === 'test' }"
      :disabled="disabled"
      :title="`${API_TARGETS.test.label}: KI über ${API_TARGETS.test.provider}`"
      @click="emit('change', 'test')"
    >
      Test
    </button>
    <button
      type="button"
      role="switch"
      class="track"
      :class="mode"
      :aria-checked="mode === 'production'"
      aria-label="Produktive Anwendung verwenden"
      :disabled="disabled"
      @click="toggle"
    >
      <span class="thumb" aria-hidden="true" />
    </button>
    <button
      type="button"
      class="label"
      :class="{ active: mode === 'production' }"
      :disabled="disabled"
      :title="`${API_TARGETS.production.label}: eigene ${API_TARGETS.production.provider}`"
      @click="emit('change', 'production')"
    >
      Produktiv
    </button>
  </div>
</template>

<style scoped>
.mode-switch {
  display: inline-flex;
  flex-shrink: 0;
  gap: 6px;
  align-items: center;
  font-size: 12px;
}

.label {
  padding: 2px 0;
  border: 0;
  background: transparent;
  color: var(--text-muted);
  font: inherit;
  cursor: pointer;
}

.label.active {
  color: var(--text);
  font-weight: 600;
}

.track {
  position: relative;
  width: 36px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  cursor: pointer;
  transition: background 0.2s;
}

/* Test = Warnfarbe, damit klar ist, dass nicht die produktive KI antwortet */
.track.test {
  background: var(--warning);
}

.track.production {
  background: var(--accent);
}

.thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.3);
  transition: transform 0.2s;
}

.track.production .thumb {
  transform: translateX(16px);
}

.disabled {
  opacity: 0.5;
}

.disabled button {
  cursor: not-allowed;
}

@media (prefers-reduced-motion: reduce) {
  .track,
  .thumb {
    transition: none;
  }
}
</style>
