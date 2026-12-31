<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import { MOMENTS_DATA, type MomentFrame, type TravelFolio } from '../data/moments'

import land from '../data/land.json'
import { useTheme } from '../composables/useTheme'

const { theme } = useTheme()
const canvas = ref<HTMLCanvasElement>()
const longitude = ref(109)
const rad = Math.PI / 180
const tilt = 17 * rad
const radius = 228

// Orthographic projection. The globe, pins and route endpoints use the same camera.
function project(lon: number, lat: number) {
  if (viewScope.value === 'gba') {
    return { x: 270 + (lon - 112.58) * 112, y: 250 - (lat - 22.42) * 121, z: 1 }
  }
  const angle = (lon - longitude.value) * rad
  const y = Math.sin(lat * rad)
  const z = Math.cos(lat * rad) * Math.cos(angle)
  return {
    x: 270 + radius * Math.cos(lat * rad) * Math.sin(angle),
    y: 250 - radius * (y * Math.cos(tilt) - z * Math.sin(tilt)),
    z: y * Math.sin(tilt) + z * Math.cos(tilt)
  }
}

// Run-length encoded land samples, from Natural Earth 1:10m land (public domain).
// https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/
function drawLand() {
  const el = canvas.value
  const ctx = el?.getContext('2d')
  if (!ctx || !el) return
  const scale = Math.min(2, window.devicePixelRatio || 1)
  el.width = 540 * scale
  el.height = 500 * scale
  ctx.scale(scale, scale)
  const local = viewScope.value === 'gba'
  const ink = theme.value === 'dark' ? '#ece6d9' : '#3b362e'
  ctx.strokeStyle = ink
  ctx.fillStyle = ink
  ctx.globalAlpha = 0.16
  ctx.lineWidth = 0.65
  ctx.beginPath()
  if (local) {
    for (let x = 0; x < 540; x += 56) { ctx.moveTo(x, 0); ctx.lineTo(x, 500) }
    for (let y = 0; y < 500; y += 60.5) { ctx.moveTo(0, y); ctx.lineTo(540, y) }
  } else {
    for (let i = -180; i < 180; i += 20) {
      for (const meridian of [true, false]) {
        if (!meridian && Math.abs(i) > 80) continue
        let penDown = false
        const end = meridian ? 90 : 180
        for (let j = -end; j <= end; j += 2) {
          const p = meridian ? project(i, j) : project(j, i)
          if (p.z > 0) {
            if (penDown) ctx.lineTo(p.x, p.y)
            else ctx.moveTo(p.x, p.y)
          }
          penDown = p.z > 0
        }
      }
    }
  }
  ctx.stroke()
  const data = local ? land.guangdong : land.earth
  ctx.globalAlpha = local ? .26 : .56
  ctx.beginPath()
  data.rows.forEach((runs, row) => {
    const lat = data.lat + row * data.step
    const stride = local ? 1 : Math.max(1, Math.round(1 / Math.cos(lat * rad)))
    for (let i = 0; i < runs.length; i += 2) {
      for (let col = runs[i]; col < runs[i + 1]; col += stride) {
        const { x, y, z } = project(data.lon + col * data.step, lat)
        if (z <= 0 || x < 0 || y < 0 || x > 540 || y > 500) continue
        const size = local ? .98 : .45 + z * .83
        ctx.moveTo(x + size, y)
        ctx.arc(x, y, size, 0, 2 * Math.PI)
      }
    }
  })
  ctx.fill()
}

let drag: { x: number; angle: number; scale: number } | null = null
function startDrag(e: PointerEvent) {
  if (viewScope.value !== 'asia' || e.button !== 0 || !e.isPrimary) return
  const el = e.currentTarget as HTMLElement
  el.setPointerCapture(e.pointerId)
  drag = { x: e.clientX, angle: longitude.value, scale: 180 / el.clientWidth }
}
function rotateGlobe(e: PointerEvent) {
  if (drag && e.isPrimary) longitude.value = drag.angle - (e.clientX - drag.x) * drag.scale
}

interface MapStop {
  id: string
  name: string
  en: string
  lon: number
  lat: number
  region: string
  years: string[]
  folioIds: string[]
  isHub?: boolean
  gbaOnly?: boolean
  offset: [number, number]
}

interface MapRoute {
  id: string
  year: 'origin' | '2024' | '2025' | '2026'
  from: string
  to: string
  label: string
  curve: number
  gbaDetail?: boolean
}

const ALL_STOPS: MapStop[] = [
  {
    id: 'maoming',
    name: '茂名',
    en: 'MAOMING',
    lon: 110.92,
    lat: 21.66,
    region: '粤西 · 起点',
    years: ['origin'],
    folioIds: ['maoyi'],
    offset: [-70, 21]
  },
  {
    id: 'guangzhou',
    name: '广州',
    en: 'GUANGZHOU',
    lon: 113.26,
    lat: 23.18,
    region: '大湾区 · 常驻',
    years: ['origin', '2024', '2025', '2026'],
    folioIds: ['xiaozhou', 'shengwudao', 'whampoa'],
    isHub: true,
    offset: [71, -6]
  },
  {
    id: 'nanjing-shanghai',
    name: '南京 · 上海',
    en: 'NANJING / SHANGHAI',
    lon: 120.15,
    lat: 31.65,
    region: '华东远行',
    years: ['2024'],
    folioIds: ['nanjing-shanghai'],
    offset: [50, -56]
  },
  {
    id: 'sichuan',
    name: '四川',
    en: 'SICHUAN',
    lon: 104.07,
    lat: 30.57,
    region: '西南远行',
    years: ['2025'],
    folioIds: ['sichuan'],
    offset: [-59, -49]
  },
  {
    id: 'malaysia',
    name: '马来西亚',
    en: 'MALAYSIA',
    lon: 101.69,
    lat: 3.14,
    region: '南洋出境',
    years: ['2026'],
    folioIds: ['malaysia'],
    offset: [38, 57]
  },
  {
    id: 'foshan',
    name: '顺德',
    en: 'SHUNDE',
    lon: 112.92,
    lat: 22.84,
    region: '粤地近游',
    years: ['2026'],
    folioIds: ['shunde'],
    gbaOnly: true,
    offset: [-52, -7]
  },
  {
    id: 'zhongshan',
    name: '中山',
    en: 'ZHONGSHAN',
    lon: 113.38,
    lat: 22.44,
    region: '粤地近游',
    years: ['2026'],
    folioIds: ['zhongshan'],
    gbaOnly: true,
    offset: [-12, 52]
  },
  {
    id: 'shenzhen',
    name: '深圳',
    en: 'SHENZHEN',
    lon: 114.12,
    lat: 22.56,
    region: '粤地近游',
    years: ['2026'],
    folioIds: ['shenzhen'],
    gbaOnly: true,
    offset: [0, 53]
  }
]

const ALL_ROUTES: MapRoute[] = [
  { id: 'r-origin', year: 'origin', from: 'maoming', to: 'guangzhou', label: '茂名 → 广州 · 赴粤求学', curve: -9 },
  { id: 'r-2024', year: '2024', from: 'guangzhou', to: 'nanjing-shanghai', label: '广州 → 南京 · 上海（2024.07）', curve: -18 },
  { id: 'r-2025', year: '2025', from: 'guangzhou', to: 'sichuan', label: '广州 → 四川（2025.06）', curve: 19 },
  { id: 'r-2026-my', year: '2026', from: 'guangzhou', to: 'malaysia', label: '广州 → 马来西亚（2026.08）', curve: 34 },
  { id: 'r-2026-sz', year: '2026', from: 'guangzhou', to: 'shenzhen', label: '广州 → 深圳（2026.04）', curve: -12, gbaDetail: true },
  { id: 'r-2026-zs', year: '2026', from: 'guangzhou', to: 'zhongshan', label: '广州 → 中山（2026.06）', curve: 10, gbaDetail: true },
  { id: 'r-2026-sd', year: '2026', from: 'guangzhou', to: 'foshan', label: '广州 → 顺德（2026.09）', curve: -10, gbaDetail: true }
]

const YEAR_OPTIONS = [
  { id: 'all', label: '全部行迹', sub: '2024 — 2026' },
  { id: 'origin', label: '起点', sub: '茂名 → 广州' },
  { id: '2024', label: '2024', sub: '南京 · 上海' },
  { id: '2025', label: '2025', sub: '四川 · 黄埔' },
  { id: '2026', label: '2026', sub: '南洋与粤地' }
] as const

type YearKey = (typeof YEAR_OPTIONS)[number]['id']
type ViewScope = 'asia' | 'gba'

const folioMap = new Map<string, TravelFolio>(MOMENTS_DATA.folios.map((f) => [f.id, f]))
const stopMap = new Map<string, MapStop>(ALL_STOPS.map((s) => [s.id, s]))

function resolveImg(src: string): string {
  if (!src) return ''
  if (/^https?:\/\//i.test(src)) return src
  return withBase('/' + src.replace(/^\/+/, ''))
}

function stopFolios(stop: MapStop): TravelFolio[] {
  const folios = stop.folioIds.map((id) => folioMap.get(id)).filter((x): x is TravelFolio => Boolean(x))
  return folios.sort((a, b) => Number(b.year === activeYear.value) - Number(a.year === activeYear.value))
}

const viewScope = ref<ViewScope>('asia')
const activeYear = ref<YearKey>('all')
const hoveredStopId = ref<string | null>(null)
const reducedMotion = ref(false)

function setScope(next: ViewScope) {
  viewScope.value = next
  longitude.value = 109
  hoveredStopId.value = null
  if (next === 'gba' && !['all', 'origin', '2026'].includes(activeYear.value)) activeYear.value = 'all'
  selectedStopId.value = null
  stopFlight()
}

function routeGeometry(r: MapRoute) {
  const from = stopMap.get(r.from)!
  const to = stopMap.get(r.to)!
  const a = project(from.lon, from.lat)
  const b = project(to.lon, to.lat)
  if (a.z < 0 || b.z < 0) return null
  const mx = (a.x + b.x) / 2
  const my = (a.y + b.y) / 2
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len = Math.hypot(dx, dy) || 1
  const nx = -dy / len
  const ny = dx / len
  const cx = mx + nx * r.curve
  const cy = my + ny * r.curve
  return {
    ax: a.x,
    ay: a.y,
    cx,
    cy,
    bx: b.x,
    by: b.y,
    d: `M ${a.x} ${a.y} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x} ${b.y}`
  }
}

function evalQuad(g: NonNullable<ReturnType<typeof routeGeometry>>, t: number) {
  const u = 1 - t
  const x = u * u * g.ax + 2 * u * t * g.cx + t * t * g.bx
  const y = u * u * g.ay + 2 * u * t * g.cy + t * t * g.by
  const tx = 2 * u * (g.cx - g.ax) + 2 * t * (g.bx - g.cx)
  const ty = 2 * u * (g.cy - g.ay) + 2 * t * (g.by - g.cy)
  const deg = (Math.atan2(ty, tx) * 180) / Math.PI
  return { x, y, deg }
}

const visibleStops = computed(() =>
  ALL_STOPS.filter((s) => (viewScope.value === 'gba' ? s.id === 'maoming' || s.id === 'guangzhou' || s.gbaOnly : !s.gbaOnly))
)

const visibleRoutes = computed(() =>
  ALL_ROUTES.filter((r) => (viewScope.value === 'gba' ? r.gbaDetail || r.id === 'r-origin' : !r.gbaDetail))
)

function isRouteActive(r: MapRoute): boolean {
  return activeYear.value === 'all' || r.year === activeYear.value
}

function isStopActive(s: MapStop): boolean {
  if (activeYear.value === 'all') return true
  return s.years.includes(activeYear.value)
}

const pins = computed(() => visibleStops.value.map(stop => {
  const p = project(stop.lon, stop.lat)
  let [dx, dy] = stop.offset
  if (viewScope.value === 'gba' && stop.id === 'maoming') [dx, dy] = [0, 50]
  // Move the group of labels inward together near either limb of the globe.
  if (viewScope.value === 'asia') {
    const center = project(112, 22).x
    const shift = Math.max(145 - center, 0) + Math.min(395 - center, 0)
    dx = Math.max(72, Math.min(468, p.x + dx + shift)) - p.x
  }
  return { stop, ...p, dx, dy }
}).filter(p => p.z > 0))

const routes = computed(() => visibleRoutes.value.map(route => ({ route, geo: routeGeometry(route) })))
const flightIndex = ref(-1)
const flightT = ref(0)
const activeRoutes = computed(() => routes.value.filter(r => isRouteActive(r.route)))
const flight = computed(() => activeRoutes.value[flightIndex.value])
const plane = computed(() => flight.value?.geo && evalQuad(flight.value.geo, flightT.value))
let planeRaf = 0

function stopFlight() {
  if (planeRaf) cancelAnimationFrame(planeRaf)
  planeRaf = 0
  flightIndex.value = -1
}

function launchPaperPlane() {
  stopFlight()
  longitude.value = 109
  if (reducedMotion.value || !activeRoutes.value.length) return
  const start = performance.now()
  function fly(now: number) {
    const t = Math.max(0, now - start) / 1950
    if (t >= activeRoutes.value.length) return stopFlight()
    flightIndex.value = Math.floor(t)
    flightT.value = (1 - Math.cos((t % 1) * Math.PI)) / 2
    planeRaf = requestAnimationFrame(fly)
  }
  planeRaf = requestAnimationFrame(fly)
}

const yearSliderIndex = computed({
  get: () => YEAR_OPTIONS.findIndex((o) => o.id === activeYear.value),
  set: (idx: number) => {
    const opt = YEAR_OPTIONS[idx]
    if (opt) selectYear(opt.id)
  }
})

function selectYear(y: YearKey) {
  if (viewScope.value === 'gba' && (y === '2024' || y === '2025')) setScope('asia')
  selectedStopId.value = null
  activeYear.value = y
  hoveredStopId.value = null
  launchPaperPlane()
}

const selectedStopId = ref<string | null>(null)
const featuredStop = computed(() => {
  const id = hoveredStopId.value || flight.value?.route.to || selectedStopId.value
  return visibleStops.value.find(s => s.id === id) || stopMap.get(activeRoutes.value[0]?.route.to || 'guangzhou')!
})
const featuredFolio = computed(() => stopFolios(featuredStop.value)[0])
function browseStop(delta: number) {
  stopFlight()
  const list = visibleStops.value.filter(isStopActive)
  const idx = list.indexOf(featuredStop.value)
  selectedStopId.value = list[(idx + delta + list.length) % list.length].id
  longitude.value = 109
}

const album = ref<HTMLDialogElement>()
const albumOpen = ref(false)
const albumFolios = ref<TravelFolio[]>([])
const albumFolioIdx = ref(0)
const albumFrameIdx = ref(0)

const currentAlbumFolio = computed(() => albumFolios.value[albumFolioIdx.value] || null)
const currentAlbumFrame = computed<MomentFrame | null>(() => {
  const f = currentAlbumFolio.value
  if (!f) return null
  return f.frames[albumFrameIdx.value] || f.frames[0] || null
})

function openStopAlbum(stop: MapStop) {
  const folios = stopFolios(stop)
  if (!folios.length) return
  selectedStopId.value = stop.id
  hoveredStopId.value = null
  albumFolios.value = folios
  albumFolioIdx.value = 0
  albumFrameIdx.value = 0
  albumOpen.value = true

  stopFlight()
  nextTick(() => album.value?.showModal())
  document.body.style.overflow = 'hidden'
}

function closeStopAlbum() {
  album.value?.close()
  albumOpen.value = false
  document.body.style.overflow = ''
}

function switchAlbumFolio(idx: number) {
  albumFolioIdx.value = idx
  albumFrameIdx.value = 0
}

function stepAlbumFrame(delta: number) {
  const f = currentAlbumFolio.value
  if (!f || !f.frames.length) return
  albumFrameIdx.value = (albumFrameIdx.value + delta + f.frames.length) % f.frames.length
}

function onKeydown(e: KeyboardEvent) {
  if (!albumOpen.value) return
  if (e.key === 'Escape') {
    e.preventDefault()
    closeStopAlbum()
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault()
    stepAlbumFrame(-1)
  } else if (e.key === 'ArrowRight') {
    e.preventDefault()
    stepAlbumFrame(1)
  }
}

const totalFramesCount = computed(() =>
  MOMENTS_DATA.folios.reduce((acc, f) => acc + f.frames.length, 0)
)

watch([viewScope, longitude, theme], drawLand)
watch(albumFrameIdx, () => {
  album.value?.querySelector('.strip-cell.is-active')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}, { flush: 'post' })

function syncMotion() {
  reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reducedMotion.value) stopFlight()
}
onMounted(() => {
  syncMotion()
  drawLand()
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', syncMotion)
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  stopFlight()
  if (albumOpen.value) document.body.style.overflow = ''
  window.matchMedia('(prefers-reduced-motion: reduce)').removeEventListener('change', syncMotion)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <main id="top" class="map-main">
    <div class="container">
      <header class="map-head">
        <div>
          <h1 class="map-title">足迹</h1>
          <p class="map-sub">从茂名出发，在地图上翻看沿途的胶片。</p>
        </div>
        <div class="map-meta num">
          <span>{{ ALL_STOPS.length }} 站</span>
          <span>·</span>
          <span>{{ MOMENTS_DATA.folios.length }} 卷胶片</span>
          <span>·</span>
          <span>{{ totalFramesCount }} 帧</span>
        </div>
      </header>

      <section class="atlas-frame" aria-label="交互式旅行地图">
        <div class="map-toolbar">
          <div class="scope-seg" role="group" aria-label="地图视角">
            <button type="button" class="scope-btn" :aria-pressed="viewScope === 'asia'" @click="setScope('asia')">远行全览</button>
            <button type="button" class="scope-btn" :aria-pressed="viewScope === 'gba'" @click="setScope('gba')">粤地近游</button>
          </div>
          <button v-if="!reducedMotion" class="replay-btn" type="button" @click="flight ? stopFlight() : launchPaperPlane()">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
              <path d="M21 3 3 10l8 3 3 8zM11 13 21 3"/>
            </svg>
            {{ flight ? '停止回放' : '回放航线' }}
          </button>
        </div>
        <div class="atlas-spread">
          <div class="atlas-canvas-wrap" :class="{ local: viewScope === 'gba' }">
            <div class="sphere" aria-hidden="true" />
            <canvas ref="canvas" class="land" aria-hidden="true" />
            <svg viewBox="0 0 540 500" class="atlas-svg" aria-hidden="true">
              <template v-for="{ route, geo } in routes" :key="route.id">
                <path v-if="geo" :d="geo.d" class="route-arc" :class="{ 'is-active': isRouteActive(route) }" />
              </template>
              <g v-for="p in pins" :key="p.stop.id" :transform="'translate(' + p.x + ' ' + p.y + ')'"
                :class="{ dim: !isStopActive(p.stop) }">
                <path :d="'M0 0 l' + p.dx + ' ' + p.dy" class="leader" />
                <circle v-if="featuredStop.id === p.stop.id" r="11" class="pin-focus"/>
                <circle r="4.3" class="pin-core"/>
              </g>
              <g v-if="plane" :transform="'translate(' + plane.x + ' ' + plane.y + ') rotate(' + plane.deg + ')'">
                <path d="M 12 0 L -9 -7 L -5 0 L -9 7 Z" fill="var(--accent)" stroke="var(--bg)" />
                <path d="M 12 0 L -5 0 L -7 4 Z" fill="var(--bg)" opacity=".6" />
              </g>
            </svg>
            <div v-if="viewScope === 'asia'" class="drag-zone" role="slider" tabindex="0" aria-label="左右转动地球"
              aria-valuemin="-180" aria-valuemax="180" :aria-valuenow="Math.round(((longitude % 360 + 540) % 360) - 180)"
              @pointerdown="startDrag" @pointermove="rotateGlobe" @lostpointercapture="drag = null"
              @keydown.left.prevent="longitude -= 10" @keydown.right.prevent="longitude += 10" @keydown.home.prevent="longitude = 109" />
            <button v-for="p in pins" :key="p.stop.id" type="button" class="city-pin"
              :style="{ left: (p.x+p.dx)/5.4 + '%', top: (p.y+p.dy)/5 + '%' }"
              :class="{ dim: !isStopActive(p.stop), current: featuredStop.id === p.stop.id }"
              :aria-label="'查看' + p.stop.name + '相册'"
              @pointerenter="hoveredStopId = p.stop.id" @pointerleave="hoveredStopId = null"
              @focus="hoveredStopId = p.stop.id" @blur="hoveredStopId = null" @click="openStopAlbum(p.stop)">
              <span>{{ p.stop.name }}</span>
            </button>
            <button v-if="viewScope === 'asia'" type="button" class="recenter" @click="longitude = 109">
              {{ longitude === 109 ? '↔ 左右拖动地球' : '↺ 回到广州' }}
            </button>
          </div>

          <aside class="print-desk" v-if="featuredFolio">
            <button class="print" type="button" @click="openStopAlbum(featuredStop)" :aria-label="'翻看' + featuredFolio.title">
              <img :key="featuredFolio.id" :src="resolveImg(featuredFolio.frames[0].src)" :alt="featuredFolio.title" />
              <span class="print-label">{{ featuredFolio.roll }}　/　{{ featuredFolio.dateRange }}</span>
            </button>
            <div class="print-details">
              <div class="print-controls">
                <h2>{{ featuredFolio.title }}</h2>
                <div>
                  <button type="button" aria-label="上一站" @click="browseStop(-1)">←</button>
                  <button type="button" aria-label="下一站" @click="browseStop(1)">→</button>
                </div>
              </div>
              <p>{{ flight && !hoveredStopId ? flight.route.label : featuredFolio.subtitle }}</p>
              <button type="button" class="album-link" @click="openStopAlbum(featuredStop)">翻看{{ featuredStop.name }}相册 ↗</button>
            </div>
          </aside>
        </div>

        <div class="timeline-dock" aria-label="按年份点亮航线">
          <div class="timeline-head">
            <span class="timeline-label">按年份查看航线</span>
            <span class="timeline-cur num">{{ YEAR_OPTIONS[yearSliderIndex]?.label }} · {{ YEAR_OPTIONS[yearSliderIndex]?.sub }}</span>
          </div>
          <input v-model.number="yearSliderIndex" type="range" min="0" :max="YEAR_OPTIONS.length - 1" step="1" class="year-slider" aria-label="选择年份路线" />
          <div class="year-ticks" role="group" aria-label="年份快速切换">
            <button v-for="opt in YEAR_OPTIONS" :key="opt.id" type="button" class="year-tick" :aria-pressed="activeYear === opt.id" :class="{ 'is-active': activeYear === opt.id }" @click="selectYear(opt.id)">
              <span class="tick-main num">{{ opt.label }}</span>
              <span class="tick-sub">{{ opt.sub }}</span>
            </button>
          </div>
        </div>
      </section>

      <section class="stops-ledger" aria-label="全部已记录城市列表">
        <div class="ledger-head">
          <h2 class="ledger-title">沿途相册</h2>
          <span class="ledger-note">选一站，翻看沿途照片</span>
        </div>
        <div class="ledger-grid">
          <button
            v-for="stop in ALL_STOPS"
            :key="`card-${stop.id}`"
            type="button"
            class="stop-card"
            :class="{ 'is-lit': isStopActive(stop) }"
            @mouseenter="hoveredStopId = stop.gbaOnly && viewScope === 'asia' ? null : stop.id"
            @mouseleave="hoveredStopId = null"
            @click="openStopAlbum(stop)"
          >
            <div class="stop-thumb">
              <img v-if="stopFolios(stop)[0]?.frames[0]?.src" :src="resolveImg(stopFolios(stop)[0].frames[0].src)" :alt="stop.name" loading="lazy" />
            </div>
            <div class="stop-body">
              <div class="stop-top">
                <span class="stop-name">{{ stop.name }}</span>
                <span class="stop-coords num">{{ stop.lat.toFixed(1) }}°N, {{ stop.lon.toFixed(1) }}°E</span>
              </div>
              <div class="stop-sub">{{ stop.region }} · {{ stopFolios(stop).length }} 卷</div>
              <div class="stop-folios">{{ stopFolios(stop).map((f) => f.title).join(' / ') }}</div>
            </div>
          </button>
        </div>
      </section>
    </div>
  </main>

  <dialog ref="album" @cancel.prevent="closeStopAlbum" v-if="albumOpen && currentAlbumFolio && currentAlbumFrame" class="album-backdrop" role="dialog" aria-modal="true" :aria-label="`${currentAlbumFolio.title} 旅途相册`" @click.self="closeStopAlbum">
    <div class="album-sheet">
      <div class="album-top">
        <div class="album-titles">
          <span class="album-title">{{ currentAlbumFolio.title }}</span>
          <span class="album-meta num">{{ currentAlbumFolio.city }} · {{ currentAlbumFolio.dateRange }} · {{ albumFrameIdx + 1 }} / {{ currentAlbumFolio.frames.length }}</span>
        </div>
        <button type="button" class="album-close" @click="closeStopAlbum">返回地图 Esc</button>
      </div>
      <div v-if="albumFolios.length > 1" class="album-folio-tabs" role="group" aria-label="同城胶片册">
        <button v-for="(f, fi) in albumFolios" :key="f.id" type="button" class="folio-tab" :aria-pressed="fi === albumFolioIdx" :class="{ 'is-active': fi === albumFolioIdx }" @click="switchAlbumFolio(fi)">
          {{ f.title }}（{{ f.frames.length }}）
        </button>
      </div>
      <div class="album-stage">
        <button type="button" class="album-arrow is-prev" aria-label="上一张" @click="stepAlbumFrame(-1)">←</button>
        <figure class="album-frame-box">
          <img :src="resolveImg(currentAlbumFrame.src)" :alt="`${currentAlbumFolio.title} 第 ${albumFrameIdx + 1} 帧`" class="album-main-img" />
          <figcaption class="album-caption">
            <span>{{ currentAlbumFolio.note }}</span>
            <span v-if="currentAlbumFrame.date" class="num">{{ currentAlbumFrame.date }}</span>
          </figcaption>
        </figure>
        <button type="button" class="album-arrow is-next" aria-label="下一张" @click="stepAlbumFrame(1)">→</button>
      </div>
      <div class="album-strip" aria-label="相册底片缩略条">
        <button v-for="(fr, idx) in currentAlbumFolio.frames" :key="fr.src + idx" type="button" class="strip-cell" :aria-label="'第 ' + (idx+1) + ' 张'" :aria-pressed="idx === albumFrameIdx" :class="{ 'is-active': idx === albumFrameIdx }" @click="albumFrameIdx = idx">
          <img :src="resolveImg(fr.src)" alt="" loading="lazy" />
        </button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.num { font-variant-numeric: tabular-nums; }
.map-main { position: relative; z-index: 2; padding: 108px 0 64px; }
.map-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 20px; flex-wrap: wrap; padding-bottom: 24px; border-bottom: 1px solid var(--line); }
.map-title { font-family: var(--font-serif); font-size: clamp(2rem, 3.6vw, 2.65rem); font-weight: 500; letter-spacing: -0.02em; line-height: 1.15; color: var(--text); }
.map-sub { margin-top: 8px; font-size: 0.93rem; color: var(--text-secondary); max-width: 58ch; }
.map-meta { display: inline-flex; align-items: center; gap: 8px; font-family: var(--font-mono); font-size: 0.8rem; color: var(--text-muted); }
.map-toolbar, .print-controls, .timeline-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.map-toolbar { padding: 15px 0 0; }
.scope-seg { display: flex; gap: 22px; }
.scope-btn, .replay-btn, .album-link, .print-controls button { font-size: .9rem; color: var(--text-secondary); min-height: 36px; }
.scope-btn[aria-pressed="true"], .scope-btn:hover, .replay-btn:hover, .album-link, .print-controls button:hover { color: var(--accent); }
.scope-btn[aria-pressed="true"] { box-shadow: inset 0 -1px var(--accent); }
.replay-btn { display: inline-flex; align-items: center; gap: 7px; }
.atlas-spread { display: grid; grid-template-columns: minmax(0, 57%) minmax(0, 1fr); align-items: center; gap: 8%; padding: 0 0 18px; }
.atlas-canvas-wrap { aspect-ratio: 540 / 500; position: relative; isolation: isolate; }
.sphere {
  position: absolute;
  inset: 4.4% 7.78%;
  border-radius: 50%;
  border: 1px solid var(--line);
  background: radial-gradient(circle at 34% 26%, var(--bg-surface-hover), var(--bg-surface) 43%, var(--bg-code) 78%);
  box-shadow: inset -16px -14px 32px #100e0a12, var(--shadow-whisper);
}
.sphere::before { content: ""; position: absolute; inset: -2.2%; border-radius: inherit; border: 1px dashed var(--line); }
.local .sphere { display: none; }
.land, .atlas-svg, .drag-zone { position: absolute; inset: 0; width: 100%; height: 100%; }
.local .land { mask-image: radial-gradient(ellipse, black 48%, transparent 72%); }
.drag-zone { cursor: grab; touch-action: pan-y pinch-zoom; border-radius: 50%; }
.drag-zone:active { cursor: grabbing; }
.route-arc { fill: none; stroke: var(--text-muted); stroke-width: 1.7; stroke-dasharray: 3 4; opacity: .5; }
.route-arc.is-active { stroke: var(--accent); stroke-width: 2.3; stroke-dasharray: none; opacity: 1; }
.pin-core { fill: var(--accent); stroke: var(--bg); stroke-width: 1.6; }
.leader, .pin-focus { stroke: var(--accent); fill: var(--accent-soft); stroke-width: 1; }
.dim { opacity: .54; }
.city-pin {
  position: absolute;
  transform: translate(-50%, -50%);
  min-height: 38px;
  min-width: 42px;
  white-space: nowrap;
  font: 500 .94rem/1.5 var(--font-serif);
}
.city-pin span { background: var(--bg); border-radius: 3px; padding: 3px 7px; box-shadow: var(--seg-active-shadow); }
.city-pin.current, .city-pin:hover, .city-pin:focus-visible { opacity: 1; color: var(--accent); z-index: 1; }
.city-pin.current span { outline: 1px solid var(--line-accent-strong); }
.recenter { position: absolute; bottom: 0; left: 0; padding-block: 6px; font-size: .78rem; color: var(--text-secondary); }
.recenter:hover { color: var(--accent); }
.print-desk { width: min(100%, 288px); perspective: 850px; }
.print {
  position: relative;
  display: block;
  width: 100%;
  padding: 11px;
  transform: rotateY(-8deg) rotateZ(4deg);
  transform-style: preserve-3d;
  transition: transform 380ms var(--ease-out);
  margin-bottom: 32px;
}
.print, .print::before { background: var(--mat-bg); box-shadow: var(--shadow-whisper); border: 1px solid var(--mat-line); }
.print::before { position: absolute; content: ""; inset: 0; transform: translateZ(-9px) rotate(-10deg); }
.print:is(:hover,:focus-visible) { transform: translateZ(22px) rotate(-1deg); }
.print img { width: 100%; aspect-ratio: 1.25; display: block; object-fit: cover; }
.print-label { display: block; margin: 13px 0 3px; font: .75rem/1.5 var(--font-mono); color: var(--text-secondary); }
.print-controls h2 { font: 500 1.42rem/1.35 var(--font-serif); }
.print-controls div { display: flex; }
.print-controls button { width: 36px; font-size: 1.1rem; }
.print-details p { margin: 5px 0 7px; font-size: .89rem; color: var(--text-secondary); }
.album-link:hover { text-decoration: underline; text-underline-offset: 4px; }
.timeline-dock { border-block: 1px solid var(--line); padding-block: 14px; }
.timeline-head { font-size: .82rem; color: var(--text-secondary); }
.timeline-cur { color: var(--accent); }
.year-slider { width: 100%; accent-color: var(--accent); cursor: pointer; display: block; margin: 10px 0 4px; }
.year-ticks { display: flex; justify-content: space-between; gap: 6px; }
.year-tick { display: grid; min-height: 36px; text-align: center; color: var(--text-secondary); font-size: .9rem; }
.year-tick.is-active, .year-tick:hover { color: var(--accent); }
.tick-sub { font-size: .77rem; color: var(--text-muted); }
.stops-ledger { margin-top: 48px; }
.ledger-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 18px; }
.ledger-title { font-family: var(--font-serif); font-size: 1.24rem; font-weight: 500; color: var(--text); }
.ledger-note { font-size: 0.82rem; color: var(--text-muted); }
.ledger-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.stop-card { display: flex; flex-direction: column; border: 1px solid var(--line); border-radius: 10px; background: var(--bg-surface); overflow: hidden; text-align: left; opacity: 0.62; transition: opacity 180ms var(--ease-out), border-color 180ms var(--ease-out), transform 180ms var(--ease-out); }
.stop-card.is-lit, .stop-card:hover { opacity: 1; }
.stop-card:hover { border-color: var(--line-accent); transform: translateY(-2px); }
.stop-thumb { width: 100%; aspect-ratio: 16 / 10; background: var(--bg-code); overflow: hidden; }
.stop-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.stop-body { padding: 11px 12px 13px; display: flex; flex-direction: column; gap: 4px; }
.stop-top { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.stop-name { font-family: var(--font-serif); font-size: 0.96rem; font-weight: 500; color: var(--text); }
.stop-card:hover .stop-name { color: var(--accent); }
.stop-coords { font-family: var(--font-mono); font-size: 0.68rem; color: var(--text-muted); }
.stop-sub { font-size: 0.76rem; color: var(--accent); }
.stop-folios { font-size: 0.78rem; color: var(--text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.album-backdrop { border: 0; width: 100%; height: 100%; max-width: none; max-height: none; position: fixed; inset: 0; z-index: 95; background: rgba(12, 12, 14, 0.88); backdrop-filter: blur(12px); display: flex; align-items: center; justify-content: center; padding: 20px; }
.album-sheet { overflow-y: auto; overscroll-behavior: contain; width: 100%; max-width: 960px; max-height: 92vh; display: flex; flex-direction: column; gap: 14px; padding: 18px 20px; border-radius: 14px; border: 1px solid rgba(255, 255, 255, 0.12); background: #18181b; color: #eeebe4; }
.album-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.album-titles { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; }
.album-title { font-family: var(--font-serif); font-size: 1.12rem; font-weight: 500; color: #eeebe4; }
.album-meta { font-family: var(--font-mono); font-size: 0.78rem; color: rgba(238, 235, 228, 0.56); }
.album-close { padding: 5px 12px; border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.16); font-size: 0.8rem; color: rgba(238, 235, 228, 0.82); transition: border-color 160ms var(--ease-out), color 160ms var(--ease-out); }
.album-close:hover { border-color: #cfa25f; color: #cfa25f; }
.album-folio-tabs { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.folio-tab { padding: 4px 11px; border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.12); font-size: 0.78rem; color: rgba(238, 235, 228, 0.68); }
.folio-tab.is-active { border-color: #cfa25f; color: #cfa25f; background: rgba(207, 162, 95, 0.12); }
.album-stage { position: relative; display: flex; align-items: center; justify-content: center; min-height: 0; flex: 1; }
.album-frame-box { display: flex; flex-direction: column; align-items: center; gap: 10px; max-width: 100%; }
.album-main-img { max-width: 100%; max-height: 54vh; object-fit: contain; border-radius: 6px; border: 6px solid #f7f4ed; box-shadow: 0 20px 56px rgba(0, 0, 0, 0.5); }
.album-caption { display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap; font-size: 0.84rem; color: rgba(238, 235, 228, 0.76); text-align: center; }
.album-arrow { position: absolute; top: 46%; transform: translateY(-50%); width: 38px; height: 38px; border-radius: 50%; border: 1px solid rgba(255, 255, 255, 0.18); background: rgba(20, 20, 22, 0.72); color: #eeebe4; display: inline-flex; align-items: center; justify-content: center; }
.album-arrow:hover { border-color: #cfa25f; color: #cfa25f; }
.album-arrow.is-prev { left: 6px; }
.album-arrow.is-next { right: 6px; }
.album-strip { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px; }
.strip-cell { width: 56px; height: 42px; flex-shrink: 0; border-radius: 4px; overflow: hidden; border: 1.5px solid transparent; opacity: 0.52; transition: opacity 150ms var(--ease-out), border-color 150ms var(--ease-out); }
.strip-cell.is-active, .strip-cell:hover { opacity: 1; border-color: #cfa25f; }
.strip-cell img { width: 100%; height: 100%; object-fit: cover; display: block; }
@media (max-width: 960px) { .ledger-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 680px) {
  .map-main { padding: 88px 0 48px; }
  .map-head { gap: 10px; padding-bottom: 14px; }
  .map-toolbar { padding-top: 7px; }
  .atlas-spread { grid-template-columns: minmax(0, 1fr); gap: 18px; padding-top: 6px; }
  .atlas-canvas-wrap { width: min(100%, 440px); justify-self: center; }
  .city-pin { font-size: .8rem; }
  .city-pin span { padding: 2px 4px; }
  .print-desk { width: 100%; display: grid; grid-template-columns: 30% 1fr; align-items: center; gap: 6%; }
  .print { padding: 5px; margin-bottom: 0; }
  .print img { aspect-ratio: 1; }
  .print-label, .tick-sub { display: none; }
  .print-controls h2 { font-size: 1.1rem; }
  .print-details p { font-size: .82rem; margin: 0; }
  .print-controls { gap: 4px; }
  .year-tick { display: block; font-size: .82rem; }
  .album-backdrop { align-items: flex-end; padding: 0; }
  .album-sheet { border-radius: 14px 14px 0 0; }
  .ledger-grid { grid-template-columns: 1fr; }
  .album-sheet { padding: 14px; }
  .album-main-img { max-height: 44vh; border-width: 4px; }
}
@media (prefers-reduced-motion: reduce) { .stop-card, .route-arc, .print { transition: none !important; } .print:is(:hover,:focus-visible) { transform: rotateY(-8deg) rotateZ(4deg); } }
</style>
