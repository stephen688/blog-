<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { inBrowser } from 'vitepress'
import { useTheme } from '../composables/useTheme'

export type TerminalFxMode = 'matrix' | 'snow' | 'meteor' | null

const props = defineProps<{
  mode: TerminalFxMode
}>()

const emit = defineEmits<{
  (e: 'exit'): void
}>()

const { theme } = useTheme()
const canvasRef = ref<HTMLCanvasElement | null>(null)
const reducedMotion = ref(false)

let rafId = 0
let width = 0
let height = 0
let dpr = 1

const MATRIX_GLYPHS = '01λ✦∇∑{}[]<>/\\;:=+-*AIAGENT'
let matrixCols: number[] = []
let matrixColW = 18

interface SnowFlake {
  x: number
  y: number
  r: number
  vy: number
  vx: number
  phase: number
  alpha: number
}
let flakes: SnowFlake[] = []

interface MeteorBolt {
  x: number
  y: number
  vx: number
  vy: number
  len: number
  life: number
  maxLife: number
}
let meteors: MeteorBolt[] = []

const MODE_LABELS: Record<Exclude<TerminalFxMode, null>, string> = {
  matrix: 'matrix · 字符雨',
  snow: 'snow · 冬日轻雪',
  meteor: 'meteor · 暖金流星雨'
}

function setupScene() {
  const canvas = canvasRef.value
  if (!canvas || !inBrowser) return
  width = window.innerWidth
  height = window.innerHeight
  dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  canvas.width = Math.floor(width * dpr)
  canvas.height = Math.floor(height * dpr)

  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)
  }

  matrixColW = width < 680 ? 18 : 20
  const colCount = Math.ceil(width / matrixColW)
  matrixCols = Array.from({ length: colCount }, () => -Math.random() * 28)

  const snowCount = width < 680 ? 55 : 110
  flakes = Array.from({ length: snowCount }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: 1 + Math.random() * 2.4,
    vy: 0.55 + Math.random() * 1.15,
    vx: -0.25 + Math.random() * 0.5,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.25 + Math.random() * 0.58
  }))

  meteors = []
}

function spawnMeteor() {
  const fromTop = Math.random() > 0.35
  const x = fromTop ? Math.random() * width * 1.15 : width + 20
  const y = fromTop ? -20 : Math.random() * height * 0.55
  const speed = 9 + Math.random() * 8
  const angle = Math.PI * (0.72 + Math.random() * 0.08)
  meteors.push({
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    len: 75 + Math.random() * 95,
    life: 0,
    maxLife: 42 + Math.random() * 34
  })
}

let lastMatrixTick = 0
function draw(now: number) {
  const mode = props.mode
  if (!mode) {
    rafId = 0
    return
  }
  const canvas = canvasRef.value
  const ctx = canvas?.getContext('2d')
  if (canvas && ctx && !document.hidden) {
    const isLight = theme.value === 'light'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    if (mode === 'matrix') {
      if (now - lastMatrixTick >= 42) {
        lastMatrixTick = now
        ctx.fillStyle = isLight ? 'rgba(254, 253, 250, 0.14)' : 'rgba(20, 20, 22, 0.14)'
        ctx.fillRect(0, 0, width, height)
        ctx.font = '13px "JetBrains Mono", monospace'
        for (let i = 0; i < matrixCols.length; i++) {
          const y = matrixCols[i] * 18
          if (y >= 0 && y < height + 20) {
            const ch = MATRIX_GLYPHS[Math.floor(Math.random() * MATRIX_GLYPHS.length)]
            const goldLead = Math.random() > 0.72
            ctx.fillStyle = goldLead
              ? isLight
                ? 'rgba(156, 105, 0, 0.82)'
                : 'rgba(218, 178, 112, 0.92)'
              : isLight
                ? 'rgba(56, 98, 72, 0.55)'
                : 'rgba(146, 196, 160, 0.62)'
            ctx.fillText(ch, i * matrixColW, y)
          }
          if (y > height + 30 && Math.random() > 0.95) {
            matrixCols[i] = -Math.random() * 14
          } else {
            matrixCols[i] += 1
          }
        }
      }
    } else if (mode === 'snow') {
      ctx.clearRect(0, 0, width, height)
      const t = now * 0.001
      for (const f of flakes) {
        f.y += f.vy
        f.x += f.vx + Math.sin(t * 0.9 + f.phase) * 0.45
        if (f.y > height + 8) {
          f.y = -8
          f.x = Math.random() * width
        }
        if (f.x < -8) f.x = width + 8
        if (f.x > width + 8) f.x = -8
        ctx.fillStyle = isLight
          ? `rgba(156, 105, 0, ${(f.alpha * 0.55).toFixed(3)})`
          : `rgba(242, 238, 230, ${f.alpha.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fill()
      }
    } else if (mode === 'meteor') {
      ctx.clearRect(0, 0, width, height)
      if (meteors.length < 14 && Math.random() > 0.72) {
        spawnMeteor()
      }
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i]
        m.x += m.vx
        m.y += m.vy
        m.life += 1
        const prog = m.life / m.maxLife
        if (prog >= 1 || m.x < -180 || m.y > height + 180) {
          meteors.splice(i, 1)
          continue
        }
        const fade = Math.sin(prog * Math.PI)
        const speed = Math.hypot(m.vx, m.vy) || 1
        const tx = m.x - (m.vx / speed) * m.len
        const ty = m.y - (m.vy / speed) * m.len
        const grad = ctx.createLinearGradient(m.x, m.y, tx, ty)
        if (isLight) {
          grad.addColorStop(0, `rgba(156, 105, 0, ${(0.88 * fade).toFixed(3)})`)
          grad.addColorStop(1, 'rgba(156, 105, 0, 0)')
        } else {
          grad.addColorStop(0, `rgba(245, 224, 182, ${(0.95 * fade).toFixed(3)})`)
          grad.addColorStop(0.35, `rgba(207, 162, 95, ${(0.55 * fade).toFixed(3)})`)
          grad.addColorStop(1, 'rgba(207, 162, 95, 0)')
        }
        ctx.strokeStyle = grad
        ctx.lineWidth = 1.65
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(m.x, m.y)
        ctx.lineTo(tx, ty)
        ctx.stroke()

        ctx.fillStyle = isLight ? `rgba(156, 105, 0, ${(0.9 * fade).toFixed(3)})` : `rgba(255, 245, 222, ${(0.95 * fade).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(m.x, m.y, 1.9, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  rafId = requestAnimationFrame(draw)
}

function stopLoop() {
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.mode) {
    emit('exit')
  }
}

watch(
  () => props.mode,
  (next) => {
    stopLoop()
    if (!inBrowser || !next) return
    reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion.value) return
    requestAnimationFrame(() => {
      setupScene()
      lastMatrixTick = 0
      rafId = requestAnimationFrame(draw)
    })
  }
)

onMounted(() => {
  if (!inBrowser) return
  window.addEventListener('resize', setupScene)
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  stopLoop()
  if (!inBrowser) return
  window.removeEventListener('resize', setupScene)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <div v-if="mode" class="term-fx-root" aria-live="polite">
      <canvas v-if="!reducedMotion" ref="canvasRef" class="term-fx-canvas" aria-hidden="true" />
      <div class="term-fx-pill">
        <span class="term-fx-dot" aria-hidden="true" />
        <span>{{ MODE_LABELS[mode] }}</span>
        <button type="button" class="term-fx-exit" @click="emit('exit')">退出 ESC</button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.term-fx-root {
  position: fixed;
  inset: 0;
  z-index: 65;
  pointer-events: none;
}
.term-fx-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.term-fx-pill {
  position: fixed;
  right: 22px;
  bottom: 22px;
  z-index: 68;
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid var(--line-accent);
  background: var(--bg-glass);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: var(--shadow-float);
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--text-secondary);
}
.term-fx-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
}
.term-fx-exit {
  color: var(--accent);
  font-size: 0.76rem;
  padding-left: 8px;
  border-left: 1px solid var(--line);
  transition: opacity 150ms var(--ease-out);
}
.term-fx-exit:hover { opacity: 0.78; }
</style>
