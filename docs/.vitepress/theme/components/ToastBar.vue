<script setup lang="ts">
import { useTheme } from '../composables/useTheme'

const { toastMessage, toastVisible } = useTheme()
</script>

<template>
  <div class="toast" :class="{ 'is-visible': toastVisible }" role="status" aria-live="polite">
    {{ toastMessage }}
  </div>
</template>

<style scoped>
.toast {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%) translateY(12px);
  opacity: 0;
  pointer-events: none;
  z-index: 98;
  padding: 7px 15px;
  border-radius: 999px;
  border: 1px solid var(--line-accent);
  background: var(--bg-surface);
  color: var(--text);
  font-size: 0.85rem;
  box-shadow: var(--shadow-float);
  transition: opacity 180ms var(--ease-out), transform 180ms var(--ease-out);
}
.toast.is-visible {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}
</style>
