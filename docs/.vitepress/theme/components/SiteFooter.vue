<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { inBrowser, withBase } from 'vitepress'
import { SITE_DATA } from '../data/site'
import { useTheme } from '../composables/useTheme'

const { theme, ambient, setTheme, setAmbient, copyText, openCmdPalette } = useTheme()

const footerWrapRef = ref<HTMLElement | null>(null)
const frostCanvasRef = ref<HTMLCanvasElement | null>(null)

const cornerFrosted = ref(false)
const frostOpen = ref(false)
const reducedMotion = ref(false)
const wipedCount = ref(0)

const isStaticFrost = computed(() => reducedMotion.value || ambient.value === 'off')

const warmStars = [
  { x: 14, y: 26, s: 4, o: 0.78 },
  { x: 24, y: 68, s: 3, o: 0.62 },
  { x: 35, y: 38, s: 5, o: 0.85 },
  { x: 47, y: 72, s: 3, o: 0.56 },
  { x: 58, y: 28, s: 4, o: 0.8 },
  { x: 69, y: 58, s: 5, o: 0.88 },
  { x: 78, y: 24, s: 3, o: 0.66 },
  { x: 87, y: 66, s: 4, o: 0.76 },
  { x: 42, y: 20, s: 2.5, o: 0.58 },
  { x: 63, y: 80, s: 3, o: 0.64 },
  { x: 19, y: 48, s: 2.5, o: 0.52 },
  { x: 83, y: 42, s: 3.5, o: 0.7 }
]

let observer: IntersectionObserver | null = null
let cornerTimer: ReturnType<typeof setTimeout> | null = null
let isDrawing = false

function paintFrostLayer() {
  if (!inBrowser || isStaticFrost.value) return
  const canvas = frostCanvasRef.value
  const wrap = footerWrapRef.value
  if (!canvas || !wrap) return
  const rect = wrap.getBoundingClientRect()
  if (!rect.width || !rect.height) return

  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.floor(rect.width * dpr)
  canvas.height = Math.floor(rect.height * dpr)

  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.globalCompositeOperation = 'source-over'
  ctx.clearRect(0, 0, rect.width, rect.height)

  const isLight = theme.value === 'light'
  /* Base frosty glass veil */
  const bgGrad = ctx.createLinearGradient(0, 0, rect.width, rect.height)
  if (isLight) {
    bgGrad.addColorStop(0, 'rgba(244, 241, 234, 0.94)')
    bgGrad.addColorStop(0.5, 'rgba(250, 248, 243, 0.91)')
    bgGrad.addColorStop(1, 'rgba(240, 236, 227, 0.95)')
  } else {
    bgGrad.addColorStop(0, 'rgba(38, 41, 48, 0.93)')
    bgGrad.addColorStop(0.5, 'rgba(30, 32, 37, 0.90)')
    bgGrad.addColorStop(1, 'rgba(40, 42, 48, 0.94)')
  }
  ctx.fillStyle = bgGrad
  ctx.fillRect(0, 0, rect.width, rect.height)

  /* Corner frost crystallizations growing inward from crop marks */
  const corners = [
    [0, 0],
    [rect.width, 0],
    [0, rect.height],
    [rect.width, rect.height]
  ]
  for (const [cx, cy] of corners) {
    const r = Math.min(rect.width, rect.height) * 0.72
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r)
    g.addColorStop(0, isLight ? 'rgba(255, 255, 255, 0.85)' : 'rgba(218, 226, 240, 0.24)')
    g.addColorStop(0.55, isLight ? 'rgba(247, 244, 238, 0.35)' : 'rgba(207, 162, 95, 0.06)')
    g.addColorStop(1, 'rgba(255, 255, 255, 0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, rect.width, rect.height)
  }

  /* Subtle crystalline frost speckles */
  const count = Math.min(260, Math.floor((rect.width * rect.height) / 950))
  for (let i = 0; i < count; i++) {
    const px = ((i * 97.31) % 1) * rect.width
    const py = ((i * 53.17) % 1) * rect.height
    const radius = 0.6 + ((i * 19.7) % 1.4)
    ctx.fillStyle = isLight ? 'rgba(255, 255, 255, 0.55)' : 'rgba(232, 238, 248, 0.14)'
    ctx.beginPath()
    ctx.arc(px, py, radius, 0, Math.PI * 2)
    ctx.fill()
  }

  wipedCount.value = 0
}

function wipeAt(clientX: number, clientY: number, radius = 38) {
  const canvas = frostCanvasRef.value
  if (!canvas || isStaticFrost.value) return
  const rect = canvas.getBoundingClientRect()
  const x = clientX - rect.left
  const y = clientY - rect.top
  if (x < -radius || y < -radius || x > rect.width + radius || y > rect.height + radius) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.save()
  ctx.globalCompositeOperation = 'destination-out'
  const g = ctx.createRadialGradient(x, y, radius * 0.18, x, y, radius)
  g.addColorStop(0, 'rgba(0, 0, 0, 0.88)')
  g.addColorStop(0.6, 'rgba(0, 0, 0, 0.42)')
  g.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  wipedCount.value += 1
}

function onFrostPointerDown(e: PointerEvent) {
  isDrawing = true
  wipeAt(e.clientX, e.clientY, 44)
}

function onFrostPointerMove(e: PointerEvent) {
  if (e.pointerType === 'mouse' || isDrawing) {
    wipeAt(e.clientX, e.clientY, e.pointerType === 'touch' ? 46 : 36)
  }
}

function onFrostPointerUp() {
  isDrawing = false
}

function openFrostWindow() {
  frostOpen.value = true
  nextTick(() => paintFrostLayer())
}

function closeFrostWindow() {
  frostOpen.value = false
  isDrawing = false
}

function backToTop() {
  closeFrostWindow()
  if (!inBrowser) return
  window.scrollTo({ top: 0, behavior: reducedMotion.value ? 'auto' : 'smooth' })
}

watch([theme, ambient], () => {
  if (frostOpen.value && !isStaticFrost.value) {
    nextTick(() => paintFrostLayer())
  }
})

onMounted(() => {
  if (!inBrowser) return
  reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (footerWrapRef.value && typeof IntersectionObserver !== 'undefined') {
    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry?.isIntersecting) {
          if (cornerTimer) clearTimeout(cornerTimer)
          cornerTimer = setTimeout(() => {
            cornerFrosted.value = true
          }, reducedMotion.value ? 0 : 900)
        }
      },
      { threshold: 0.3 }
    )
    observer.observe(footerWrapRef.value)
  }
})

onUnmounted(() => {
  if (observer) observer.disconnect()
  if (cornerTimer) clearTimeout(cornerTimer)
})
</script>

<template>
  <footer class="footer-section" id="footer">
    <div class="footer-frame">
      <div
        ref="footerWrapRef"
        class="footer-wrap"
        :class="{
          'is-corner-frosted': cornerFrosted && ambient !== 'off',
          'is-frost-open': frostOpen
        }"
      >
        <span class="crop crop-tl" aria-hidden="true" />
        <span class="crop crop-tr" aria-hidden="true" />
        <span class="crop crop-bl" aria-hidden="true" />
        <span class="crop crop-br" aria-hidden="true" />
        <span class="frost-corner frost-corner-tl" aria-hidden="true" />
        <span class="frost-corner frost-corner-tr" aria-hidden="true" />
        <span class="frost-corner frost-corner-bl" aria-hidden="true" />
        <span class="frost-corner frost-corner-br" aria-hidden="true" />

        <div class="footer-sheet">
          <div class="footer-grid">
            <div>
              <div class="footer-brand">{{ SITE_DATA.name }}</div>
              <p class="footer-motto">{{ SITE_DATA.motto }}</p>
              <button type="button" class="copy-link" @click="copyText(SITE_DATA.email)">
                {{ SITE_DATA.email }}
              </button>
            </div>

            <div>
              <div class="footer-heading">文稿</div>
              <ul class="footer-list">
                <li><a :href="withBase('/posts/')">全部博客</a></li>
                <li><a :href="withBase('/projects/')">代表项目</a></li>
                <li><a :href="withBase('/tools/')">AI Coding 工具箱</a></li>
                <li><a :href="withBase('/about/')">关于与行迹</a></li>
                <li><a :href="withBase('/rss.xml')" target="_blank" rel="noreferrer">RSS 订阅</a></li>
              </ul>
            </div>

            <div>
              <div class="footer-heading">生活</div>
              <ul class="footer-list">
                <li><a :href="withBase('/moments/')">瞬间与碎念</a></li>
                <li><a :href="withBase('/map/')">足迹地图</a></li>
                <li><a :href="withBase('/shelf/')">书剧志</a></li>
                <li><a :href="SITE_DATA.githubUrl" target="_blank" rel="noreferrer">GitHub</a></li>
                <li>
                  <button type="button" @click="copyText(SITE_DATA.wechatOfficial, `已复制公众号：${SITE_DATA.wechatOfficial}`)">
                    公众号 {{ SITE_DATA.wechatOfficial }}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <div class="footer-heading">版式</div>
              <div class="pref-row">
                <span>主题</span>
                <div class="pref-seg">
                  <button type="button" class="pref-opt" :class="{ 'is-on': theme === 'light' }" @click="setTheme('light', $event)">浅色</button>
                  <span>·</span>
                  <button type="button" class="pref-opt" :class="{ 'is-on': theme === 'dark' }" @click="setTheme('dark', $event)">深色</button>
                </div>
              </div>
              <div class="pref-row">
                <span>微粒</span>
                <div class="pref-seg">
                  <button type="button" class="pref-opt" :class="{ 'is-on': ambient === 'on' }" @click="setAmbient('on')">开</button>
                  <span>·</span>
                  <button type="button" class="pref-opt" :class="{ 'is-on': ambient === 'off' }" @click="setAmbient('off')">关</button>
                </div>
              </div>
              <div class="pref-row">
                <span>快捷</span>
                <button type="button" class="pref-opt" @click="openCmdPalette">命令面板 ⌘K</button>
              </div>
              <div class="pref-row">
                <span>冰窗</span>
                <button type="button" class="pref-opt" :class="{ 'is-on': frostOpen }" @click="frostOpen ? closeFrostWindow() : openFrostWindow()">
                  {{ frostOpen ? '收起冰窗' : '凝霜试擦' }}
                </button>
              </div>
            </div>
          </div>

          <div v-if="cornerFrosted && !frostOpen" class="frost-invite-row">
            <button type="button" class="frost-invite-btn" @click="openFrostWindow">
              <span class="frost-dot" aria-hidden="true" />
              <span>裁切角结了薄霜 · 轻点开启冬日冰窗</span>
            </button>
          </div>
        </div>

        <!-- Winter Frost Window Overlay (user-activated, wipe to reveal warm-gold stars) -->
        <div v-if="frostOpen" class="frost-overlay" role="region" aria-label="冬日冰窗彩蛋">
          <div class="frost-stars" aria-hidden="true">
            <span
              v-for="(star, idx) in warmStars"
              :key="idx"
              class="frost-star"
              :style="{
                left: `${star.x}%`,
                top: `${star.y}%`,
                width: `${star.s}px`,
                height: `${star.s}px`,
                opacity: star.o
              }"
            />
          </div>

          <canvas
            v-if="!isStaticFrost"
            ref="frostCanvasRef"
            class="frost-canvas"
            @pointerdown="onFrostPointerDown"
            @pointermove="onFrostPointerMove"
            @pointerup="onFrostPointerUp"
            @pointerleave="onFrostPointerUp"
          />

          <div v-else class="frost-static-pane">
            <p class="frost-static-note">冬日静态冰窗 · 当前为减少动效或微粒关闭状态，暖金星点静静停留在纸面后。</p>
          </div>

          <div class="frost-hud">
            <span class="frost-hint">
              {{ isStaticFrost ? '静态冰窗版本' : wipedCount > 4 ? '暖金星点正在透出' : '划过或擦拭霜层，透出暖金星点' }}
            </span>
            <div class="frost-hud-actions">
              <button v-if="!isStaticFrost" type="button" class="frost-hud-btn" @click="paintFrostLayer">重新结霜</button>
              <button type="button" class="frost-hud-btn" @click="backToTop">回到正文 ↑</button>
              <button type="button" class="frost-hud-btn is-primary" @click="closeFrostWindow">收起</button>
            </div>
          </div>
        </div>
      </div>

      <div class="footer-colophon">
        <span>© 2026 {{ SITE_DATA.name }} · Built with VitePress &amp; GitHub Pages</span>
        <span>{{ SITE_DATA.location }} · 公众号 {{ SITE_DATA.wechatOfficial }} · 小红书 {{ SITE_DATA.rednote }}</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer-section { padding: 48px 0 54px; position: relative; z-index: 2; }
.footer-frame { max-width: 1060px; margin: 0 auto; padding: 0 36px; }
.footer-wrap { position: relative; }
.crop { position: absolute; width: 12px; height: 12px; pointer-events: none; }
.crop-tl { top: -10px; left: -10px; border-top: 1px solid var(--crop-mark); border-left: 1px solid var(--crop-mark); }
.crop-tr { top: -10px; right: -10px; border-top: 1px solid var(--crop-mark); border-right: 1px solid var(--crop-mark); }
.crop-bl { bottom: -10px; left: -10px; border-bottom: 1px solid var(--crop-mark); border-left: 1px solid var(--crop-mark); }
.crop-br { bottom: -10px; right: -10px; border-bottom: 1px solid var(--crop-mark); border-right: 1px solid var(--crop-mark); }
.footer-sheet { position: relative; background: var(--bg-surface); border: 1px solid var(--line-soft); padding: 38px 42px 34px; overflow: hidden; }
.frost-corner {
  position: absolute;
  width: 96px;
  height: 76px;
  pointer-events: none;
  z-index: 2;
  opacity: 0;
  transition: opacity 900ms var(--ease-out);
}
.footer-wrap.is-corner-frosted .frost-corner { opacity: 1; }
.frost-corner-tl { top: 0; left: 0; background: radial-gradient(circle at 0 0, rgba(214, 224, 238, 0.16), rgba(207, 162, 95, 0.04) 48%, transparent 74%); }
.frost-corner-tr { top: 0; right: 0; background: radial-gradient(circle at 100% 0, rgba(214, 224, 238, 0.16), rgba(207, 162, 95, 0.04) 48%, transparent 74%); }
.frost-corner-bl { bottom: 0; left: 0; background: radial-gradient(circle at 0 100%, rgba(214, 224, 238, 0.16), rgba(207, 162, 95, 0.04) 48%, transparent 74%); }
.frost-corner-br { bottom: 0; right: 0; background: radial-gradient(circle at 100% 100%, rgba(214, 224, 238, 0.16), rgba(207, 162, 95, 0.04) 48%, transparent 74%); }
.frost-invite-row {
  margin-top: 22px;
  padding-top: 14px;
  border-top: 1px dashed var(--line-soft);
  display: flex;
  justify-content: flex-end;
}
.frost-invite-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8rem;
  color: var(--text-muted);
  transition: color 180ms var(--ease-out);
}
.frost-invite-btn:hover { color: var(--accent); }
.frost-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  opacity: 0.7;
}
.frost-overlay {
  position: absolute;
  inset: 0;
  z-index: 5;
  overflow: hidden;
  border: 1px solid var(--line-accent);
  background: rgba(18, 19, 22, 0.32);
}
.frost-stars {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.frost-star {
  position: absolute;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 12px var(--accent-glow), 0 0 4px var(--accent);
}
.frost-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  touch-action: none;
  cursor: crosshair;
}
.frost-static-pane {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 28px 54px;
  background: var(--bg-glass);
  backdrop-filter: blur(8px);
}
.frost-static-note {
  font-family: var(--font-serif);
  font-size: 0.92rem;
  color: var(--text-secondary);
  text-align: center;
  max-width: 40ch;
}
.frost-hud {
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: 12px;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--bg-glass);
  backdrop-filter: blur(12px);
  pointer-events: auto;
}
.frost-hint {
  font-size: 0.8rem;
  color: var(--text-secondary);
}
.frost-hud-actions {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}
.frost-hud-btn {
  font-size: 0.8rem;
  color: var(--text-secondary);
  transition: color 150ms var(--ease-out);
}
.frost-hud-btn:hover,
.frost-hud-btn.is-primary {
  color: var(--accent);
}
.footer-grid { display: grid; grid-template-columns: 1.45fr 0.85fr 0.85fr 1.05fr; gap: 36px; }
.footer-brand { font-family: var(--font-serif); font-size: 1.2rem; font-weight: 500; color: var(--text); margin-bottom: 6px; }
.footer-motto { font-size: 0.88rem; color: var(--text-muted); margin-bottom: 14px; }
.copy-link { font-size: 0.84rem; color: var(--accent); transition: opacity 160ms var(--ease-out); }
.copy-link:hover { opacity: 0.78; }
.footer-heading { font-size: 0.82rem; color: var(--text-muted); margin-bottom: 14px; }
.footer-list { list-style: none; display: flex; flex-direction: column; gap: 9px; }
.footer-list a, .footer-list button { font-size: 0.88rem; color: var(--text-secondary); text-align: left; transition: color 160ms var(--ease-out); }
.footer-list a:hover, .footer-list button:hover { color: var(--accent); }
.pref-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 0.84rem; color: var(--text-muted); padding: 4px 0; }
.pref-seg { display: inline-flex; align-items: center; gap: 8px; }
.pref-opt { font-size: 0.84rem; color: var(--text-muted); transition: color 150ms var(--ease-out); }
.pref-opt.is-on, .pref-opt:hover { color: var(--accent); }
.footer-colophon {
  margin-top: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 0.82rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  opacity: 0.84;
}

@media (max-width: 900px) {
  .footer-grid { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 680px) {
  .footer-frame { padding: 0 20px; }
  .footer-sheet { padding: 28px 20px 24px; }
  .footer-grid { grid-template-columns: 1fr; gap: 24px; }
  .crop { display: none; }
  .frost-hud { border-radius: 12px; padding: 10px 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .frost-corner { transition: none; }
}
</style>
