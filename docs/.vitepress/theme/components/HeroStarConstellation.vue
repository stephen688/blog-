<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { inBrowser, withBase } from 'vitepress'
import { useTheme } from '../composables/useTheme'

interface ConstellationNode {
  id: string
  label: string
  sub: string
  href: string
  x: number // percentage 0..100
  y: number // percentage 0..100
}

interface ConstellationPreset {
  nodes: ConstellationNode[]
  edges: Array<[number, number]>
}

const props = defineProps<{
  activeToken: string
  constellationOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'close-constellation'): void
}>()

const { theme, ambient } = useTheme()
const canvasRef = ref<HTMLCanvasElement | null>(null)
const containerRef = ref<HTMLElement | null>(null)
const hoveredNodeId = ref<string | null>(null)
const isHolding = ref(false)
const reducedMotion = ref(false)

/* Real curated nodes positioned on left/right flanks so center hero typography stays clear */
const CONSTELLATIONS: Record<string, ConstellationPreset> = {
  'AI Agents': {
    nodes: [
      { id: 'rag', label: 'RAG', sub: '问学 Agent · 多源知识检索', href: '/projects/', x: 14, y: 27 },
      { id: 'mcp', label: 'MCP / Skill', sub: '深度拆解 AI Skill 机制', href: '/posts/ai-skill-deep-dive', x: 22, y: 54 },
      { id: 'ctx', label: 'Workflow', sub: '我的 AI Coding 工作流', href: '/posts/my-ai-coding-workflow', x: 15, y: 74 },
      { id: 'era', label: 'Agent 时代', sub: '从古法编程到 Agent 思考', href: '/posts/from-hand-coding-to-agent-era', x: 84, y: 31 },
      { id: 'tools', label: '工具箱', sub: '日常模型与 Agent 分工', href: '/tools/', x: 82, y: 66 }
    ],
    edges: [
      [0, 1],
      [1, 2],
      [3, 4],
      [0, 3]
    ]
  },
  'Spring Boot': {
    nodes: [
      { id: 'quanta', label: 'QuantaCommunity', sub: '多端校园校友社区项目', href: '/projects/', x: 15, y: 30 },
      { id: 'fullstack', label: '全栈复盘', sub: 'VibeCoding 第一个全栈项目', href: '/posts/vibe-coding-first-fullstack', x: 19, y: 66 },
      { id: 'spring-ai', label: 'Spring AI', sub: '社区语义检索与辅助交互', href: '/projects/', x: 83, y: 32 },
      { id: 'skills', label: '后端能力', sub: 'Java / MySQL / Redis 图谱', href: '/about/#about-skills', x: 81, y: 67 }
    ],
    edges: [
      [0, 1],
      [2, 3],
      [0, 2]
    ]
  },
  'Vue 3': {
    nodes: [
      { id: 'blog', label: 'Yohaku 博客', sub: 'VitePress + Vue 3 纸面站', href: '/posts/', x: 15, y: 30 },
      { id: 'shelf', label: '书剧志', sub: '精装封面墙与手帐体验', href: '/shelf/', x: 19, y: 67 },
      { id: 'moments', label: '瞬间暗房', sub: '3D 立体暗房胶片画廊', href: '/moments/', x: 83, y: 31 },
      { id: 'admin', label: '管理后台', sub: 'QuantaCommunity Web 端', href: '/projects/', x: 82, y: 66 }
    ],
    edges: [
      [0, 1],
      [2, 3],
      [1, 3]
    ]
  },
  'RAG Systems': {
    nodes: [
      { id: 'wenxue', label: '问学 Agent', sub: 'B 站视频解析与智能笔记', href: '/projects/', x: 15, y: 29 },
      { id: 'frames', label: '字幕与关键帧', sub: '点击试跑真实样例流水线', href: '/projects/', x: 21, y: 66 },
      { id: 'skill', label: 'GDUFS Skill', sub: '纯本地 JSON 确定性检索', href: '/posts/ai-skill-deep-dive', x: 84, y: 31 },
      { id: 'wf', label: 'AI 工作流', sub: '上下文管理与工程实践', href: '/posts/my-ai-coding-workflow', x: 82, y: 66 }
    ],
    edges: [
      [0, 1],
      [2, 3],
      [0, 2]
    ]
  }
}

const currentPreset = computed<ConstellationPreset>(
  () => CONSTELLATIONS[props.activeToken] || CONSTELLATIONS['AI Agents']
)

/* Interactive Gravity Starfield Physics */
interface StarParticle {
  hx: number
  hy: number
  x: number
  y: number
  vx: number
  vy: number
  r: number
  phase: number
  warm: boolean
  alpha: number
}

interface Ripple {
  x: number
  y: number
  r: number
  maxR: number
  alpha: number
}

const INTERACTIVE_BLOCK = 'a, button, input, textarea, [role="button"], .nav-cluster'

let stars: StarParticle[] = []
let ripples: Ripple[] = []
let rafId = 0
let heroVisible = true
let heroIo: IntersectionObserver | null = null
let width = 0
let height = 0
let dpr = 1

let pointerActive = false
let pointerX = 0
let pointerY = 0
let prevPointerX = 0
let prevPointerY = 0
let pointerSpeed = 0
let holding = false
let holdDuration = 0

function initStars(w: number, h: number) {
  const count = w < 680 ? 52 : 98
  stars = Array.from({ length: count }, (_, i) => {
    const s1 = Math.sin(i * 12.9898 + 78.233) * 43758.5453
    const s2 = Math.sin(i * 93.9898 + 19.13) * 23421.631
    const s3 = Math.sin(i * 41.231 + 5.71) * 19384.21
    const fx = s1 - Math.floor(s1)
    const fy = s2 - Math.floor(s2)
    const fz = s3 - Math.floor(s3)
    const x = fx * w
    const y = fy * h
    return {
      hx: x,
      hy: y,
      x,
      y,
      vx: 0,
      vy: 0,
      r: 0.9 + fz * 1.75,
      phase: fz * Math.PI * 2,
      warm: fz > 0.56,
      alpha: 0.36 + fz * 0.54
    }
  })
}

function resizeCanvas() {
  const canvas = canvasRef.value
  const box = containerRef.value
  if (!canvas || !box) return
  const rect = box.getBoundingClientRect()
  width = Math.max(rect.width, 1)
  height = Math.max(rect.height, 1)
  dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  canvas.width = Math.floor(width * dpr)
  canvas.height = Math.floor(height * dpr)
  initStars(width, height)
}

function getLocalPoint(clientX: number, clientY: number) {
  const rect = containerRef.value?.getBoundingClientRect()
  if (!rect) return null
  const x = clientX - rect.left
  const y = clientY - rect.top
  if (x < 0 || y < 0 || x > rect.width || y > rect.height) return null
  return { x, y }
}

function onPointerMove(e: PointerEvent) {
  if (reducedMotion.value || ambient.value === 'off') return
  const pt = getLocalPoint(e.clientX, e.clientY)
  if (!pt) {
    pointerActive = false
    return
  }
  if (!pointerActive) {
    prevPointerX = pt.x
    prevPointerY = pt.y
  } else {
    prevPointerX = pointerX
    prevPointerY = pointerY
  }
  pointerX = pt.x
  pointerY = pt.y
  pointerSpeed = Math.hypot(pointerX - prevPointerX, pointerY - prevPointerY)
  pointerActive = true
}

function onPointerDown(e: PointerEvent) {
  if (reducedMotion.value || ambient.value === 'off') return
  if (e.pointerType === 'mouse' && e.button !== 0) return
  const target = e.target as HTMLElement | null
  if (target?.closest(INTERACTIVE_BLOCK)) return
  const pt = getLocalPoint(e.clientX, e.clientY)
  if (!pt) return
  pointerX = pt.x
  pointerY = pt.y
  prevPointerX = pt.x
  prevPointerY = pt.y
  pointerActive = true
  holding = true
  holdDuration = 0
  isHolding.value = true
}

function releaseHold() {
  if (!holding) return
  holding = false
  isHolding.value = false

  /* Burst gathered stars outward + emit warm-gold stardust ripple */
  const power = Math.min(holdDuration * 2.2, 1.4) + 0.55
  for (const s of stars) {
    const dx = s.x - pointerX
    const dy = s.y - pointerY
    const d = Math.hypot(dx, dy) || 1
    if (d < 270) {
      const f = ((270 - d) / 270) * 9.5 * power
      s.vx += (dx / d) * f
      s.vy += (dy / d) * f
    }
  }
  ripples.push({
    x: pointerX,
    y: pointerY,
    r: 12,
    maxR: 150 + holdDuration * 95,
    alpha: 0.62
  })
  holdDuration = 0
}

function onPointerLeave() {
  pointerActive = false
  if (holding) releaseHold()
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.constellationOpen) {
    emit('close-constellation')
  }
}

function drawFrame(now: number) {
  const canvas = canvasRef.value
  const ctx = canvas?.getContext('2d')
  if (canvas && ctx && ambient.value !== 'off' && !document.hidden) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)

    const isLight = theme.value === 'light'
    const t = now * 0.001
    if (holding) holdDuration = Math.min(holdDuration + 0.016, 2.2)

    /* Update gravity star particles */
    const fastSwipe = pointerSpeed > 18 && !holding
    for (const s of stars) {
      /* Subtle idle orbital drift around home position */
      const tx = s.hx + Math.cos(t * 0.45 + s.phase) * 5
      const ty = s.hy + Math.sin(t * 0.38 + s.phase) * 5
      s.vx += (tx - s.x) * 0.018
      s.vy += (ty - s.y) * 0.018

      if (pointerActive) {
        const dx = pointerX - s.x
        const dy = pointerY - s.y
        const dist = Math.hypot(dx, dy) || 1

        if (holding && dist < 260) {
          /* Swirl & gather inward while pressing & holding */
          const pull = ((260 - dist) / 260) * (0.48 + holdDuration * 0.25)
          const nx = dx / dist
          const ny = dy / dist
          const tangX = -ny
          const tangY = nx
          s.vx += (nx * pull * 1.45) + (tangX * pull * 0.85)
          s.vy += (ny * pull * 1.45) + (tangY * pull * 0.85)
        } else if (fastSwipe && dist < 155) {
          /* Fast cursor swipe parts stars aside gracefully */
          const push = ((155 - dist) / 155) * 1.9
          s.vx -= (dx / dist) * push
          s.vy -= (dy / dist) * push
        } else if (dist < 175) {
          /* Slow pointer gently attracts nearby stars */
          const attract = ((175 - dist) / 175) * 0.28
          s.vx += (dx / dist) * attract
          s.vy += (dy / dist) * attract
        }
      }

      s.vx *= 0.905
      s.vy *= 0.905
      s.x += s.vx
      s.y += s.vy

      /* Connect gentle filament between cursor and close attracted stars */
      if (pointerActive) {
        const cd = Math.hypot(pointerX - s.x, pointerY - s.y)
        if (cd < (holding ? 190 : 125)) {
          const lineAlpha = (1 - cd / (holding ? 190 : 125)) * (isLight ? 0.22 : 0.28)
          ctx.strokeStyle = isLight
            ? `rgba(156, 105, 0, ${lineAlpha.toFixed(3)})`
            : `rgba(207, 162, 95, ${lineAlpha.toFixed(3)})`
          ctx.lineWidth = 0.8
          ctx.beginPath()
          ctx.moveTo(s.x, s.y)
          ctx.lineTo(pointerX, pointerY)
          ctx.stroke()
        }
      }

      const twinkle = 0.72 + 0.28 * Math.sin(t * 1.4 + s.phase)
      const a = s.alpha * twinkle * (isLight ? 0.55 : 0.88)
      ctx.fillStyle = s.warm
        ? isLight
          ? `rgba(156, 105, 0, ${a.toFixed(3)})`
          : `rgba(218, 178, 112, ${a.toFixed(3)})`
        : isLight
          ? `rgba(60, 54, 46, ${(a * 0.55).toFixed(3)})`
          : `rgba(236, 232, 224, ${a.toFixed(3)})`

      ctx.beginPath()
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
      ctx.fill()
    }

    pointerSpeed *= 0.78

    /* Draw hold gathering halo */
    if (holding) {
      const haloR = 16 + Math.sin(t * 6) * 3 + holdDuration * 8
      ctx.strokeStyle = isLight ? 'rgba(156, 105, 0, 0.34)' : 'rgba(207, 162, 95, 0.45)'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.arc(pointerX, pointerY, haloR, 0, Math.PI * 2)
      ctx.stroke()
    }

    /* Draw expanding stardust ripples */
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i]
      rp.r += (rp.maxR - rp.r) * 0.085 + 1.4
      rp.alpha *= 0.94
      if (rp.alpha < 0.015 || rp.r >= rp.maxR) {
        ripples.splice(i, 1)
        continue
      }
      ctx.strokeStyle = isLight
        ? `rgba(156, 105, 0, ${rp.alpha.toFixed(3)})`
        : `rgba(207, 162, 95, ${rp.alpha.toFixed(3)})`
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2)
      ctx.stroke()
    }

    /* Draw Tech Constellation edges when active (desktop >= 768px) */
    if (props.constellationOpen && width >= 768) {
      const preset = currentPreset.value
      for (const [ai, bi] of preset.edges) {
        const na = preset.nodes[ai]
        const nb = preset.nodes[bi]
        if (!na || !nb) continue
        const x1 = (na.x / 100) * width
        const y1 = (na.y / 100) * height
        const x2 = (nb.x / 100) * width
        const y2 = (nb.y / 100) * height
        const lit = hoveredNodeId.value === na.id || hoveredNodeId.value === nb.id
        ctx.save()
        ctx.setLineDash([4, 5])
        ctx.strokeStyle = isLight
          ? lit
            ? 'rgba(156, 105, 0, 0.56)'
            : 'rgba(156, 105, 0, 0.24)'
          : lit
            ? 'rgba(207, 162, 95, 0.62)'
            : 'rgba(207, 162, 95, 0.26)'
        ctx.lineWidth = lit ? 1.4 : 1
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.stroke()
        ctx.restore()

        /* Subtle traveling starlight pulse along edge */
        const prog = (t * 0.28 + ai * 0.31) % 1
        const px = x1 + (x2 - x1) * prog
        const py = y1 + (y2 - y1) * prog
        ctx.fillStyle = isLight ? 'rgba(156, 105, 0, 0.55)' : 'rgba(224, 186, 122, 0.72)'
        ctx.beginPath()
        ctx.arc(px, py, 1.8, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  if (!reducedMotion.value && heroVisible) {
    rafId = requestAnimationFrame(drawFrame)
  } else {
    rafId = 0
  }
}

function wakeLoop() {
  if (reducedMotion.value || !heroVisible || rafId) return
  rafId = requestAnimationFrame(drawFrame)
}

watch(
  () => props.activeToken,
  () => {
    hoveredNodeId.value = null
  }
)

onMounted(() => {
  if (!inBrowser) return
  reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  resizeCanvas()
  window.addEventListener('resize', resizeCanvas)
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerdown', onPointerDown, { passive: true })
  window.addEventListener('pointerup', releaseHold)
  window.addEventListener('pointercancel', releaseHold)
  window.addEventListener('mouseleave', onPointerLeave)
  window.addEventListener('keydown', onKeydown)
  if (containerRef.value && 'IntersectionObserver' in window) {
    heroIo = new IntersectionObserver(
      (entries) => {
        heroVisible = Boolean(entries[0]?.isIntersecting)
        if (heroVisible) {
          wakeLoop()
        } else if (rafId) {
          cancelAnimationFrame(rafId)
          rafId = 0
        }
      },
      { threshold: 0.02 }
    )
    heroIo.observe(containerRef.value)
  }
  wakeLoop()
})

onUnmounted(() => {
  if (rafId) cancelAnimationFrame(rafId)
  heroIo?.disconnect()
  if (!inBrowser) return
  window.removeEventListener('resize', resizeCanvas)
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerdown', onPointerDown)
  window.removeEventListener('pointerup', releaseHold)
  window.removeEventListener('pointercancel', releaseHold)
  window.removeEventListener('mouseleave', onPointerLeave)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div ref="containerRef" class="star-constellation-layer" :class="{ 'is-holding': isHolding }">
    <canvas ref="canvasRef" class="gravity-canvas" aria-hidden="true" />

    <!-- Desktop Flank Tech Constellation Nodes -->
    <Transition name="const-fade">
      <div
        v-if="constellationOpen"
        class="constellation-nodes"
        role="region"
        :aria-label="`${activeToken} 技术星图`"
      >
        <a
          v-for="node in currentPreset.nodes"
          :key="`${activeToken}-${node.id}`"
          :href="withBase(node.href)"
          class="star-node"
          :class="{ 'is-right': node.x > 50, 'is-hovered': hoveredNodeId === node.id }"
          :style="{ left: `${node.x}%`, top: `${node.y}%` }"
          @mouseenter="hoveredNodeId = node.id"
          @mouseleave="hoveredNodeId = null"
          @focus="hoveredNodeId = node.id"
          @blur="hoveredNodeId = null"
        >
          <span class="star-node-dot" aria-hidden="true" />
          <span class="star-node-body">
            <span class="star-node-label">{{ node.label }}</span>
            <span class="star-node-sub">{{ node.sub }}</span>
          </span>
        </a>

        <button
          type="button"
          class="constellation-dismiss"
          title="散回星空 (ESC)"
          @click="emit('close-constellation')"
        >
          <span>✦ {{ activeToken }} 星图</span>
          <span class="dismiss-x">散回星空 ×</span>
        </button>
      </div>
    </Transition>

    <!-- Mobile Compact Constellation Strip -->
    <div v-if="constellationOpen" class="mobile-constellation-bar" :aria-label="`${activeToken} 技术星图`">
      <div class="mobile-const-head">
        <span>✦ {{ activeToken }} 星图</span>
        <button type="button" class="mobile-const-close" @click="emit('close-constellation')">散回星空</button>
      </div>
      <div class="mobile-const-chips">
        <a
          v-for="node in currentPreset.nodes"
          :key="`m-${activeToken}-${node.id}`"
          :href="withBase(node.href)"
          class="mobile-star-chip"
        >
          <span class="mobile-star-dot" aria-hidden="true" />
          <span>{{ node.label }}</span>
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.star-constellation-layer {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  overflow: hidden;
}
.gravity-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.constellation-nodes {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.star-node {
  position: absolute;
  transform: translate(-50%, -50%);
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 5px 10px 5px 7px;
  border-radius: 999px;
  border: 1px solid transparent;
  background: transparent;
  transition: background-color 180ms var(--ease-out), border-color 180ms var(--ease-out), transform 180ms var(--ease-out);
}
.star-node.is-right {
  flex-direction: row-reverse;
  padding: 5px 7px 5px 10px;
  text-align: right;
}
.star-node:hover,
.star-node:focus-visible {
  background: var(--bg-glass);
  border-color: var(--line-accent);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  transform: translate(-50%, -50%) scale(1.03);
}
.star-node-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft), 0 0 14px var(--accent-glow);
  flex-shrink: 0;
  transition: transform 180ms var(--ease-out);
}
.star-node:hover .star-node-dot {
  transform: scale(1.25);
}
.star-node-body {
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.star-node-label {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--text);
  white-space: nowrap;
}
.star-node:hover .star-node-label {
  color: var(--accent);
}
.star-node-sub {
  font-size: 0.72rem;
  color: var(--text-muted);
  white-space: nowrap;
  max-width: 170px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.constellation-dismiss {
  position: absolute;
  right: 28px;
  bottom: 24px;
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--line-accent);
  background: var(--bg-glass);
  backdrop-filter: blur(10px);
  font-size: 0.76rem;
  color: var(--text-secondary);
  transition: border-color 160ms var(--ease-out), color 160ms var(--ease-out);
}
.constellation-dismiss:hover {
  color: var(--accent);
}
.dismiss-x {
  color: var(--accent);
}

.mobile-constellation-bar {
  display: none;
}

.const-fade-enter-active,
.const-fade-leave-active {
  transition: opacity 280ms var(--ease-out);
}
.const-fade-enter-from,
.const-fade-leave-to {
  opacity: 0;
}

@media (max-width: 1020px) {
  .star-node-sub { display: none; }
}
@media (max-width: 767px) {
  .constellation-nodes { display: none; }
  .mobile-constellation-bar {
    display: flex;
    flex-direction: column;
    gap: 8px;
    position: absolute;
    left: 16px;
    right: 16px;
    bottom: 12px;
    z-index: 6;
    pointer-events: auto;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid var(--line-accent);
    background: var(--bg-glass);
    backdrop-filter: blur(12px);
  }
  .mobile-const-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 0.74rem;
    color: var(--accent);
  }
  .mobile-const-close {
    color: var(--text-muted);
    font-size: 0.72rem;
  }
  .mobile-const-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .mobile-star-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 9px;
    border-radius: 999px;
    border: 1px solid var(--line);
    background: var(--bg-surface);
    font-family: var(--font-mono);
    font-size: 0.74rem;
    color: var(--text);
  }
  .mobile-star-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--accent);
  }
}
@media (prefers-reduced-motion: reduce) {
  .gravity-canvas { display: none; }
  .const-fade-enter-active,
  .const-fade-leave-active { transition: none; }
}
</style>
