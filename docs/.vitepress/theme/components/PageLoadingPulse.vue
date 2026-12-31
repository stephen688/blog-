<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vitepress'

const route = useRoute()

const caption = computed(() => {
  const p = route.path
  if (p.includes('/shelf')) return '书页轻翻，余味将至。'
  if (p.includes('/moments')) return '光影显影，片刻即成。'
  if (p.includes('/map')) return '山海渐明，航线将启。'
  if (p.includes('/projects')) return '万籁俱寂，器物将成。'
  if (p.includes('/tools')) return '案台既净，百器待发。'
  if (p.includes('/about')) return '行迹初展，静候晤面。'
  return '万籁俱寂，万字将成。'
})
</script>

<template>
  <main class="pulse-stage" aria-busy="true" aria-live="polite">
    <div class="pulse-center">
      <div class="pulse-rings" aria-hidden="true">
        <span class="pulse-ring is-outer" />
        <span class="pulse-ring is-inner" />
        <span class="pulse-core" />
      </div>
      <p class="pulse-caption">{{ caption }}</p>
    </div>
  </main>
</template>

<style scoped>
.pulse-stage {
  position: relative;
  z-index: 2;
  min-height: 76vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 96px 24px 64px;
}
.pulse-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}
.pulse-rings {
  position: relative;
  width: 92px;
  height: 92px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.pulse-ring {
  position: absolute;
  border-radius: 50%;
  border: 1px solid var(--line);
}
.pulse-ring.is-outer {
  inset: 0;
  animation: yohakuBreath 2.6s var(--ease-out) infinite;
}
.pulse-ring.is-inner {
  inset: 15px;
  border-color: var(--line-accent);
  opacity: 0.72;
  animation: yohakuBreath 2.6s var(--ease-out) 0.45s infinite;
}
.pulse-core {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--text);
  box-shadow: 0 0 18px var(--accent-glow), 0 0 0 4px var(--accent-tint);
  animation: coreGlow 2.6s var(--ease-out) infinite;
}
.pulse-caption {
  font-family: var(--font-serif);
  font-size: 0.88rem;
  letter-spacing: 0.1em;
  color: var(--text-muted);
}

@keyframes yohakuBreath {
  0%, 100% { transform: scale(0.94); opacity: 0.42; }
  50% { transform: scale(1.06); opacity: 0.88; }
}
@keyframes coreGlow {
  0%, 100% { transform: scale(0.92); opacity: 0.78; }
  50% { transform: scale(1.08); opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .pulse-ring,
  .pulse-core {
    animation: none;
  }
}
</style>
