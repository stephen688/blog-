<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { inBrowser, withBase } from 'vitepress'
import { MOMENTS_DATA, type MomentFrame, type SayItem, type TravelFolio } from '../data/moments'
import { useTheme } from '../composables/useTheme'

const { cmdOpen, showToast } = useTheme()

function resolveImg(src: string): string {
  if (!src) return ''
  if (/^https?:\/\//i.test(src)) return src
  return withBase('/' + src.replace(/^\/+/, ''))
}

/* ---- Primary State ---- */
const activeTab = ref<'folios' | 'says'>('folios')
const galleryMode = ref<'spread' | 'scroll'>('spread')
const activeScope = ref<'all' | 'journey' | 'walk'>('all')
const activeCity = ref('all')

const sayCat = ref<'all' | 'tech' | 'life'>('all')
const saySort = ref<'newest' | 'oldest'>('newest')
const likedIds = ref<number[]>([])

/* ---- Passphrase Whisper Vault ---- */
const vaultUnlocked = ref(false)
const vaultInput = ref('')
const vaultMsg = ref('')
const vaultMsgOk = ref(false)

/* ---- Horizontal Exhibition Track ---- */
const trackRef = ref<HTMLElement | null>(null)
const trackProgress = ref(0)

/* ---- Darkroom 3D Coverflow State ---- */
const drOpen = ref(false)
const drMatted = ref(true)
const drTitle = ref('')
const drSub = ref('')
const drNote = ref('')
const drFrames = ref<MomentFrame[]>([])
const drIndex = ref(0)
const drDragging = ref(false)
const filmstripRef = ref<HTMLElement | null>(null)
const cardTilts = ref<Record<number, { x: string; y: string }>>({})
const drCarouselRef = ref<HTMLElement | null>(null)
const drFlipAnimating = ref(false)
const flipGhost = ref<{
  visible: boolean
  src: string
  style: Record<string, string>
}>({ visible: false, src: '', style: {} })

let drSourceEl: HTMLElement | null = null
let flipTimer: ReturnType<typeof setTimeout> | null = null

/* ---- Derived Data ---- */
const cities = computed(() => ['all', ...Array.from(new Set(MOMENTS_DATA.folios.map((f) => f.city)))])

const filteredFolios = computed(() =>
  MOMENTS_DATA.folios.filter((f) => {
    if (activeScope.value !== 'all' && f.tier !== activeScope.value) return false
    if (activeCity.value !== 'all' && f.city !== activeCity.value) return false
    return true
  })
)

const journeyFolios = computed(() => filteredFolios.value.filter((f) => f.tier === 'journey'))
const walkFolios = computed(() => filteredFolios.value.filter((f) => f.tier === 'walk'))
const allJourneyFolios = MOMENTS_DATA.folios.filter((f) => f.tier === 'journey')
const allWalkFolios = MOMENTS_DATA.folios.filter((f) => f.tier === 'walk')
const journeyArchiveCount = allJourneyFolios.reduce((total, folio) => total + folio.totalArchiveCount, 0)
const walkFrameCount = allWalkFolios.reduce((total, folio) => total + folio.frames.length, 0)

const visibleSays = computed<SayItem[]>(() => {
  const base = MOMENTS_DATA.says
    .filter((s) => sayCat.value === 'all' || s.category === sayCat.value)
    .slice()
    .sort((a, b) =>
      saySort.value === 'newest'
        ? b.date.localeCompare(a.date) || b.id - a.id
        : a.date.localeCompare(b.date) || a.id - b.id
    )
  if (vaultUnlocked.value && (sayCat.value === 'all' || sayCat.value === 'life')) {
    return [...MOMENTS_DATA.secretSays, ...base]
  }
  return base
})

const cadenceMax = computed(() => Math.max(...MOMENTS_DATA.cadence.map((c) => c.count), 1))

const currentFrame = computed<MomentFrame | null>(() => drFrames.value[drIndex.value] || null)

const currentExif = computed(() => {
  const fr = currentFrame.value
  if (!fr) return ''
  return [fr.camera, fr.meta, fr.date].filter(Boolean).join(' · ')
})

const drLocLine = computed(() => {
  const total = String(drFrames.value.length).padStart(2, '0')
  const cur = String(drIndex.value + 1).padStart(2, '0')
  return `${drSub.value} · ${cur} / ${total}`
})

/* ---- Gallery & Track Helpers ---- */
function setGalleryMode(mode: 'spread' | 'scroll') {
  galleryMode.value = mode
  showToast(mode === 'spread' ? '已切换：叠片跨页' : '已切换：横向卷轴')
  if (mode === 'scroll') {
    nextTick(updateTrackBar)
  }
}

function updateTrackBar() {
  const track = trackRef.value
  if (!track) return
  const max = Math.max(track.scrollWidth - track.clientWidth, 1)
  trackProgress.value = (track.scrollLeft / max) * 316
}

function onTrackWheel(e: WheelEvent) {
  const track = trackRef.value
  if (!track) return
  if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
    const max = track.scrollWidth - track.clientWidth
    if (max > 10) {
      const atStart = track.scrollLeft <= 1 && e.deltaY < 0
      const atEnd = track.scrollLeft >= max - 1 && e.deltaY > 0
      if (!atStart && !atEnd) {
        e.preventDefault()
        track.scrollLeft += e.deltaY * 1.15
      }
    }
  }
}

function driftTrack(delta: number) {
  trackRef.value?.scrollBy({ left: delta, behavior: 'smooth' })
}

function folioMetaBits(f: TravelFolio): string {
  return [f.dateRange.replace(' — ', ' ~ '), f.days, f.camera].filter(Boolean).join(' · ')
}

/* ---- Says Helpers ---- */
function isLiked(id: number): boolean {
  return likedIds.value.includes(id)
}

function toggleLike(id: number) {
  if (likedIds.value.includes(id)) {
    likedIds.value = likedIds.value.filter((x) => x !== id)
  } else {
    likedIds.value = [...likedIds.value, id]
  }
}

function submitVault() {
  const val = vaultInput.value.trim().toLowerCase()
  if (['余白', 'steve0v0', 'yohaku', '1024'].includes(val)) {
    vaultUnlocked.value = true
    vaultInput.value = ''
    vaultMsg.value = `已解锁 ${MOMENTS_DATA.secretSays.length} 条留白私语。`
    vaultMsgOk.value = true
    showToast('暗号正确，已展开留白私语')
  } else {
    vaultMsg.value = '暗号不对。'
    vaultMsgOk.value = false
  }
}

function relockVault() {
  vaultUnlocked.value = false
  vaultMsg.value = '已重新收起。'
  vaultMsgOk.value = false
}

function findCoverImg(ev?: Event): HTMLElement | null {
  const cur = ev?.currentTarget as HTMLElement | null
  if (!cur) return null
  if (cur.tagName === 'IMG') return cur
  return (
    cur.querySelector<HTMLElement>('.stack-print.is-lead img') ||
    cur.querySelector<HTMLElement>('.walk-front img') ||
    cur.querySelector<HTMLElement>('.museum-mat img') ||
    cur.querySelector<HTMLElement>('img')
  )
}

function getTargetStageRect(srcRect: DOMRect): DOMRect {
  const activeImg = drCarouselRef.value?.querySelector<HTMLElement>('.dr-card.is-active .dr-card-img')
  if (activeImg) {
    const r = activeImg.getBoundingClientRect()
    if (r.width > 40 && r.height > 40) return r
  }
  const vw = window.innerWidth
  const vh = window.innerHeight
  const aspect = srcRect.width / Math.max(srcRect.height, 1)
  const maxH = Math.min(vh * 0.5, 480)
  const maxW = Math.min(vw * 0.78, 680)
  let w = maxH * aspect
  let h = maxH
  if (w > maxW) {
    w = maxW
    h = w / Math.max(aspect, 0.2)
  }
  return new DOMRect((vw - w) / 2, (vh - h) / 2 - 16, w, h)
}

function runFlipTransition(fromRect: DOMRect, toRect: DOMRect, src: string, durationMs: number, onDone: () => void) {
  if (flipTimer) clearTimeout(flipTimer)
  drFlipAnimating.value = true
  flipGhost.value = {
    visible: true,
    src,
    style: {
      left: `${fromRect.left}px`,
      top: `${fromRect.top}px`,
      width: `${fromRect.width}px`,
      height: `${fromRect.height}px`,
      borderRadius: '6px',
      opacity: '1',
      transition: 'none'
    }
  }
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      flipGhost.value = {
        visible: true,
        src,
        style: {
          left: `${toRect.left}px`,
          top: `${toRect.top}px`,
          width: `${toRect.width}px`,
          height: `${toRect.height}px`,
          borderRadius: '4px',
          opacity: '1',
          transition: `left ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1), top ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1), width ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1), height ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease-out`
        }
      }
      flipTimer = setTimeout(() => {
        flipGhost.value = { visible: false, src: '', style: {} }
        drFlipAnimating.value = false
        onDone()
      }, durationMs)
    })
  })
}

/* ---- Darkroom 3D Coverflow Actions ---- */
function openFolio(folio: TravelFolio, frameIdx = 0, ev?: Event) {
  if (!folio.frames.length) return
  openDarkroom({
    title: folio.title,
    sub: `${folio.city} · ${folio.dateRange.replace(' — ', ' ~ ')}`,
    note: folio.note,
    frames: folio.frames,
    index: frameIdx,
    sourceEl: findCoverImg(ev)
  })
}

function openSayImages(say: SayItem, idx = 0, ev?: Event) {
  if (!say.images.length) return
  openDarkroom({
    title: say.location || '碎念切片',
    sub: `${say.date} · ${say.time}`,
    note: say.content.replace(/\n/g, ' '),
    frames: say.images.map((u) => ({
      src: u,
      washRgb: '207, 162, 95',
      date: say.date,
      camera: '',
      meta: ''
    })),
    index: idx,
    sourceEl: findCoverImg(ev)
  })
}

function openDarkroom(opts: {
  title: string
  sub: string
  note: string
  frames: MomentFrame[]
  index?: number
  sourceEl?: HTMLElement | null
}) {
  drTitle.value = opts.title
  drSub.value = opts.sub
  drNote.value = opts.note
  drFrames.value = opts.frames
  drIndex.value = Math.max(0, Math.min(opts.index || 0, opts.frames.length - 1))
  cardTilts.value = {}
  drSourceEl = opts.sourceEl || null

  const reduced = inBrowser && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const srcRect = drSourceEl?.getBoundingClientRect()
  const canFlip = Boolean(
    inBrowser &&
      !reduced &&
      srcRect &&
      srcRect.width > 20 &&
      srcRect.height > 20 &&
      srcRect.bottom > 0 &&
      srcRect.top < window.innerHeight
  )

  drOpen.value = true
  if (inBrowser) {
    document.body.style.overflow = 'hidden'
  }

  if (canFlip && srcRect) {
    const coverSrc = resolveImg(opts.frames[drIndex.value]?.src || '')
    nextTick(() => {
      const targetRect = getTargetStageRect(srcRect)
      runFlipTransition(srcRect, targetRect, coverSrc, 340, () => {})
    })
  }
}

function closeDarkroom() {
  if (!drOpen.value) return
  const reduced = inBrowser && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const activeImg = drCarouselRef.value?.querySelector<HTMLElement>('.dr-card.is-active .dr-card-img')
  const fromRect = activeImg?.getBoundingClientRect()
  const toRect = drSourceEl && drSourceEl.isConnected ? drSourceEl.getBoundingClientRect() : null
  const coverSrc = resolveImg(drFrames.value[drIndex.value]?.src || '')
  const canFlipBack = Boolean(
    inBrowser &&
      !reduced &&
      fromRect &&
      fromRect.width > 20 &&
      toRect &&
      toRect.width > 20 &&
      toRect.bottom > 0 &&
      toRect.top < window.innerHeight &&
      coverSrc
  )

  drOpen.value = false
  if (inBrowser) {
    document.body.style.overflow = ''
  }

  if (canFlipBack && fromRect && toRect) {
    runFlipTransition(fromRect, toRect, coverSrc, 280, () => {
      drSourceEl = null
    })
  } else {
    drSourceEl = null
  }
}

function stepDarkroom(delta: number) {
  if (!drFrames.value.length) return
  drIndex.value = (drIndex.value + delta + drFrames.value.length) % drFrames.value.length
}

function cardPositionClass(i: number): string {
  const n = drFrames.value.length
  let diff = i - drIndex.value
  if (n >= 3) {
    if (diff > n / 2) diff -= n
    if (diff < -n / 2) diff += n
  }
  if (diff === 0) return 'is-active'
  if (diff === -1) return 'is-prev-1'
  if (diff === 1) return 'is-next-1'
  if (diff === -2) return 'is-prev-2'
  if (diff === 2) return 'is-next-2'
  return diff < -2 ? 'is-far-left' : 'is-far-right'
}

function onCardClick(i: number) {
  if (i !== drIndex.value) {
    drIndex.value = i
  }
}

function onCardPointerMove(i: number, e: PointerEvent) {
  if (i !== drIndex.value) return
  const card = e.currentTarget as HTMLElement | null
  if (!card) return
  const rect = card.getBoundingClientRect()
  const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2
  const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2
  cardTilts.value = {
    ...cardTilts.value,
    [i]: { x: `${(-ny * 3.5).toFixed(2)}deg`, y: `${(nx * 4.5).toFixed(2)}deg` }
  }
}

function onCardPointerLeave(i: number) {
  cardTilts.value = {
    ...cardTilts.value,
    [i]: { x: '0deg', y: '0deg' }
  }
}

let wheelLock = 0
function onStageWheel(e: WheelEvent) {
  if (!drOpen.value || drFrames.value.length <= 1) return
  e.preventDefault()
  const now = Date.now()
  if (now - wheelLock < 220) return
  const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
  if (Math.abs(delta) > 12) {
    wheelLock = now
    stepDarkroom(delta > 0 ? 1 : -1)
  }
}

let dragStartX: number | null = null
function onCarouselPointerDown(e: PointerEvent) {
  dragStartX = e.clientX
  drDragging.value = true
}

function onWindowPointerUp(e: PointerEvent) {
  if (dragStartX === null) return
  const dx = e.clientX - dragStartX
  dragStartX = null
  drDragging.value = false
  if (Math.abs(dx) > 48 && drOpen.value) {
    stepDarkroom(dx < 0 ? 1 : -1)
  }
}

function onWindowKeydown(e: KeyboardEvent) {
  if (!drOpen.value || cmdOpen.value) return
  if (e.key === 'Escape') {
    e.preventDefault()
    closeDarkroom()
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault()
    stepDarkroom(-1)
  } else if (e.key === 'ArrowRight') {
    e.preventDefault()
    stepDarkroom(1)
  }
}

watch(drIndex, () => {
  cardTilts.value = {}
  nextTick(() => {
    const activeCell = filmstripRef.value?.querySelector<HTMLElement>('.film-cell.is-active')
    activeCell?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
  })
})

onMounted(() => {
  if (!inBrowser) return
  window.addEventListener('pointerup', onWindowPointerUp)
  window.addEventListener('keydown', onWindowKeydown)
})

onUnmounted(() => {
  if (!inBrowser) return
  window.removeEventListener('pointerup', onWindowPointerUp)
  window.removeEventListener('keydown', onWindowKeydown)
  if (drOpen.value) {
    document.body.style.overflow = ''
  }
})
</script>

<template>
  <main id="top" class="page-main">
    <div class="container">
      <!-- EDITORIAL MASTHEAD -->
      <header class="masthead">
        <div>
          <h1 class="masthead-title">瞬间</h1>
          <p class="masthead-sub">把走过的远方装订成册，把日常的念头落回纸面。</p>
        </div>
        <div class="masthead-meta num">
          2024 ~ 2026 · 旅途与日常存档
        </div>
      </header>

      <!-- PRIMARY MODE TABS + GALLERY LAYOUT SWITCH -->
      <div class="mode-tabs-bar">
        <div class="mode-tabs" role="tablist" aria-label="瞬间视图切换">
          <button
            type="button"
            class="mode-tab"
            :class="{ 'is-active': activeTab === 'folios' }"
            role="tab"
            :aria-selected="activeTab === 'folios'"
            @click="activeTab = 'folios'"
          >
            <span>旅途图集</span>
            <span class="mode-tab-count num">{{ MOMENTS_DATA.folios.length }}</span>
            <svg class="tab-curve" viewBox="0 0 44 8" fill="none" aria-hidden="true">
              <path d="M2 5.6C12 1.8 29 1.6 42 4.8" stroke="currentColor" style="color: var(--accent)" stroke-width="1.6" stroke-linecap="round" />
            </svg>
          </button>

          <button
            type="button"
            class="mode-tab"
            :class="{ 'is-active': activeTab === 'says' }"
            role="tab"
            :aria-selected="activeTab === 'says'"
            @click="activeTab = 'says'"
          >
            <span>碎念</span>
            <span class="mode-tab-count num">{{ MOMENTS_DATA.totalRealMoments }}</span>
            <svg class="tab-curve" viewBox="0 0 44 8" fill="none" aria-hidden="true">
              <path d="M2 5.6C12 1.8 29 1.6 42 4.8" stroke="currentColor" style="color: var(--accent)" stroke-width="1.6" stroke-linecap="round" />
            </svg>
          </button>
        </div>

        <div v-if="activeTab === 'folios'" class="seg-control" role="group" aria-label="图集版式切换">
          <button
            type="button"
            class="seg-btn"
            :class="{ 'is-active': galleryMode === 'spread' }"
            @click="setGalleryMode('spread')"
          >
            叠片跨页
          </button>
          <button
            type="button"
            class="seg-btn"
            :class="{ 'is-active': galleryMode === 'scroll' }"
            @click="setGalleryMode('scroll')"
          >
            横向卷轴
          </button>
        </div>
      </div>

      <!-- VIEW 1: TRAVEL FOLIOS -->
      <div v-show="activeTab === 'folios'">
        <div class="gallery-toolbar">
          <div class="scope-filters" aria-label="旅程尺度筛选">
            <button
              type="button"
              class="filter-link"
              :class="{ 'is-active': activeScope === 'all' }"
              @click="activeScope = 'all'"
            >
              全部图集
            </button>
            <button
              type="button"
              class="filter-link"
              :class="{ 'is-active': activeScope === 'journey' }"
              @click="activeScope = 'journey'"
            >
              主题长册
            </button>
            <button
              type="button"
              class="filter-link"
              :class="{ 'is-active': activeScope === 'walk' }"
              @click="activeScope = 'walk'"
            >
              粤地近游
            </button>
          </div>

          <div class="city-filters" aria-label="城市足迹筛选">
            <button
              v-for="city in cities"
              :key="city"
              type="button"
              class="filter-link"
              :class="{ 'is-active': activeCity === city }"
              @click="activeCity = city"
            >
              {{ city === 'all' ? '全部城市' : city }}
            </button>
          </div>
        </div>

        <!-- MODE 1: SPREAD -->
        <template v-if="galleryMode === 'spread'">
          <section v-if="journeyFolios.length" aria-label="主题长册">
            <div class="section-head">
              <h2 class="section-h2">主题长册</h2>
              <span class="section-note num">远行与校园 · {{ journeyFolios.length }} 卷</span>
            </div>

            <div class="journeys-stack-list">
              <article
                v-for="(f, idx) in journeyFolios"
                :key="f.id"
                class="journey-spread"
                :class="{ 'is-reversed': idx % 2 === 1 }"
              >
                <div
                  class="spread-visual"
                  :style="{ '--wash-rgb': f.frames[0]?.washRgb || '207, 162, 95' }"
                  role="button"
                  tabindex="0"
                  :aria-label="`展开 ${f.title} 胶片册`"
                  @click="openFolio(f, 0, $event)"
                  @keydown.enter.prevent="openFolio(f, 0, $event)"
                  @keydown.space.prevent="openFolio(f, 0, $event)"
                >
                  <div class="spread-wash" aria-hidden="true" />
                  <div class="folio-stack">
                    <div class="stack-print is-back-2">
                      <img :src="resolveImg((f.frames[2] || f.frames[1] || f.frames[0]).src)" alt="" loading="lazy" />
                    </div>
                    <div class="stack-print is-back-1">
                      <img :src="resolveImg((f.frames[1] || f.frames[0]).src)" alt="" loading="lazy" />
                    </div>
                    <div class="stack-print is-lead">
                      <img :src="resolveImg(f.frames[0].src)" :alt="f.title" />
                    </div>
                  </div>
                </div>

                <div class="spread-placard">
                  <h3 class="placard-title">{{ f.title }}</h3>
                  <div class="placard-subtitle">{{ f.subtitle }}</div>
                  <div class="placard-meta num">
                    <span>{{ folioMetaBits(f) }}</span>
                    <span>精选 {{ f.frames.length }} 帧 / 原卷 {{ f.totalArchiveCount }} 帧</span>
                  </div>
                  <p class="placard-note">{{ f.note }}</p>

                  <div class="contact-strip" :aria-label="`${f.title} 缩略接触表`">
                    <button
                      v-for="(fr, fi) in f.frames.slice(0, 4)"
                      :key="fr.src"
                      type="button"
                      class="contact-thumb"
                      :aria-label="`查看第 ${fi + 1} 帧`"
                      @click="openFolio(f, fi, $event)"
                    >
                      <img :src="resolveImg(fr.src)" alt="" loading="lazy" />
                      <span v-if="fi === 3 && f.frames.length > 4" class="contact-more num">+{{ f.frames.length - 4 }}</span>
                    </button>
                  </div>

                  <button type="button" class="placard-action" @click="openFolio(f, 0)">
                    <span>进入暗房胶片册</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </article>
            </div>
          </section>

          <section v-if="walkFolios.length" aria-label="粤地近游">
            <div class="section-head">
              <h2 class="section-h2">粤地近游</h2>
              <span class="section-note num">城市散步与周末切片 · {{ walkFolios.length }} 卷</span>
            </div>

            <div class="walks-grid">
              <article
                v-for="f in walkFolios"
                :key="f.id"
                class="walk-plate"
                role="button"
                tabindex="0"
                :aria-label="`展开 ${f.title} 图集`"
                @click="openFolio(f, 0, $event)"
                @keydown.enter.prevent="openFolio(f, 0, $event)"
                @keydown.space.prevent="openFolio(f, 0, $event)"
              >
                <div class="walk-stack">
                  <div class="walk-back">
                    <img :src="resolveImg((f.frames[1] || f.frames[0]).src)" alt="" loading="lazy" />
                  </div>
                  <div class="walk-front">
                    <img :src="resolveImg(f.frames[0].src)" :alt="f.title" loading="lazy" />
                  </div>
                </div>
                <div class="walk-head">
                  <h3 class="walk-title">{{ f.title }}</h3>
                  <span class="walk-date num">{{ f.city }} · {{ f.dateRange }} · {{ f.frames.length }} 帧</span>
                </div>
                <p class="walk-desc">{{ f.subtitle }}</p>
              </article>
            </div>
          </section>

          <p v-if="!filteredFolios.length" class="section-note">当前筛选下暂无行迹卷。</p>
        </template>

        <!-- MODE 2: HORIZONTAL EXHIBITION SCROLL -->
        <section v-else class="exhibition-shell" aria-label="横向画廊展墙">
          <template v-if="filteredFolios.length">
            <div class="exhibition-bar">
              <span class="exhibition-hint num">横向卷轴 · {{ filteredFolios.length }} 卷</span>
              <div class="exhibition-nav">
                <button type="button" class="drift-btn" aria-label="向左移动" @click="driftTrack(-520)">←</button>
                <button type="button" class="drift-btn" aria-label="向右移动" @click="driftTrack(520)">→</button>
              </div>
            </div>

            <div
              ref="trackRef"
              class="exhibition-track"
              @scroll.passive="updateTrackBar"
              @wheel="onTrackWheel"
            >
              <article
                v-for="f in filteredFolios"
                :key="f.id"
                class="alcove"
                :class="f.tier === 'journey' ? 'is-journey' : 'is-walk'"
                role="button"
                tabindex="0"
                :aria-label="`进入 ${f.title} 展组`"
                @click="openFolio(f, 0, $event)"
                @keydown.enter.prevent="openFolio(f, 0, $event)"
                @keydown.space.prevent="openFolio(f, 0, $event)"
              >
                <div class="alcove-frames">
                  <div class="museum-mat">
                    <img :src="resolveImg(f.frames[0].src)" :alt="f.title" />
                  </div>
                  <div v-if="f.tier === 'journey'" class="alcove-side-pair">
                    <div class="museum-mat">
                      <img :src="resolveImg((f.frames[1] || f.frames[0]).src)" alt="" loading="lazy" />
                    </div>
                    <div class="museum-mat">
                      <img :src="resolveImg((f.frames[2] || f.frames[1] || f.frames[0]).src)" alt="" loading="lazy" />
                    </div>
                  </div>
                  <div v-else class="museum-mat">
                    <img :src="resolveImg((f.frames[1] || f.frames[0]).src)" alt="" loading="lazy" />
                  </div>
                </div>

                <div class="alcove-placard">
                  <div>
                    <h3 class="alcove-title">{{ f.title }}</h3>
                    <div class="alcove-sub">{{ f.subtitle }}</div>
                  </div>
                  <div class="alcove-right num">
                    <div>{{ f.city }} · {{ f.year || f.dateRange }}</div>
                    <div>{{ f.frames.length }} 帧<template v-if="f.tier === 'journey'"> / 共 {{ f.totalArchiveCount }}</template></div>
                  </div>
                </div>
              </article>
            </div>

            <div class="exhibition-progress" aria-hidden="true">
              <div class="exhibition-progress-fill" :style="{ transform: `translateX(${trackProgress.toFixed(1)}%)` }" />
            </div>
          </template>
          <p v-else class="section-note">当前筛选下暂无行迹卷。</p>
        </section>
      </div>

      <!-- VIEW 2: SAYS TIMELINE + PASSPHRASE VAULT -->
      <div v-show="activeTab === 'says'">
        <div class="says-layout">
          <div>
            <div class="says-controls">
              <div class="scope-filters" aria-label="碎念分类">
                <button
                  type="button"
                  class="filter-link"
                  :class="{ 'is-active': sayCat === 'all' }"
                  @click="sayCat = 'all'"
                >
                  全部
                </button>
                <button
                  type="button"
                  class="filter-link"
                  :class="{ 'is-active': sayCat === 'tech' }"
                  @click="sayCat = 'tech'"
                >
                  技术折腾
                </button>
                <button
                  type="button"
                  class="filter-link"
                  :class="{ 'is-active': sayCat === 'life' }"
                  @click="sayCat = 'life'"
                >
                  生活切片
                </button>
              </div>

              <button
                type="button"
                class="says-sort-btn"
                @click="saySort = saySort === 'newest' ? 'oldest' : 'newest'"
              >
                {{ saySort === 'newest' ? '最新优先 ↓' : '最早优先 ↑' }}
              </button>
            </div>

            <div class="says-timeline">
              <article
                v-for="item in visibleSays"
                :key="item.id"
                class="say-item"
                :class="{ 'is-secret': item.secret }"
              >
                <div class="say-date-col num">
                  <div class="say-md">{{ item.date.slice(5).replace('-', '.') }}</div>
                  <div class="say-yr">{{ item.date.slice(0, 4) }}</div>
                </div>
                <span class="say-dot" aria-hidden="true" />
                <div class="say-body">
                  <p class="say-text">{{ item.content }}</p>

                  <div
                    v-if="item.images && item.images.length"
                    class="say-media"
                    :class="`cols-${Math.min(item.images.length, 3)}`"
                  >
                    <button
                      v-for="(url, idx) in item.images"
                      :key="url + idx"
                      type="button"
                      class="say-photo-btn"
                      aria-label="查看大图"
                      @click="openSayImages(item, idx)"
                    >
                      <img :src="resolveImg(url)" alt="" loading="lazy" />
                    </button>
                  </div>

                  <div class="say-foot">
                    <div class="say-meta-left num">
                      <span>{{ item.secret ? '留白私语' : item.category === 'tech' ? '技术折腾' : '生活切片' }}</span>
                      <span v-if="item.location">· {{ item.location }}</span>
                      <span>· {{ item.time }}</span>
                    </div>
                    <button
                      type="button"
                      class="say-like-btn"
                      :class="{ 'is-liked': isLiked(item.id) }"
                      :aria-pressed="isLiked(item.id)"
                      @click="toggleLike(item.id)"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        :fill="isLiked(item.id) ? 'currentColor' : 'none'"
                        stroke="currentColor"
                        stroke-width="1.75"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                      </svg>
                      <span class="odo-win num">
                        <span class="odo-reel">
                          <span>{{ item.likes }}</span>
                          <span>{{ item.likes + 1 }}</span>
                        </span>
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            </div>
          </div>

          <aside class="says-rail" aria-label="碎念侧栏">
            <section class="vault-box" aria-label="留白私语">
              <h2 class="rail-title">留白私语</h2>
              <p class="rail-desc">输入暗号，展开隐藏随想。</p>

              <form v-if="!vaultUnlocked" class="vault-form" @submit.prevent="submitVault">
                <input
                  v-model="vaultInput"
                  type="password"
                  class="vault-input"
                  placeholder="输入暗号"
                  autocomplete="off"
                />
                <button type="submit" class="vault-submit">解锁</button>
              </form>

              <div v-else class="vault-unlocked-row">
                <span>已解锁 · {{ MOMENTS_DATA.secretSays.length }} 条私语</span>
                <button type="button" class="vault-relock" @click="relockVault">重新合上</button>
              </div>

              <div v-if="vaultMsg" class="vault-msg" :class="{ 'is-ok': vaultMsgOk }">{{ vaultMsg }}</div>
            </section>

            <section class="rail-block" aria-label="近期节律">
              <h2 class="rail-title">近期节律</h2>
              <div class="cadence-bars">
                <div
                  v-for="c in MOMENTS_DATA.cadence"
                  :key="c.ym"
                  class="cadence-col"
                  :title="`${c.ym} · ${c.count} 条动态`"
                >
                  <div class="cadence-bar" :style="{ height: `${Math.max(12, Math.round((c.count / cadenceMax) * 100))}%` }" />
                  <span class="cadence-lbl num">{{ c.ym.slice(5) }}</span>
                </div>
              </div>
            </section>

            <section class="rail-block" aria-label="行迹简报">
              <h2 class="rail-title">行迹简报</h2>
              <div class="footprint-stats num">
                <div class="footprint-row"><span>主题长册</span><strong>{{ allJourneyFolios.length }} 卷 · {{ journeyArchiveCount }} 帧原片</strong></div>
                <div class="footprint-row"><span>粤地近游</span><strong>{{ allWalkFolios.length }} 卷 · {{ walkFrameCount }} 帧</strong></div>
                <div class="footprint-row"><span>抵达足迹</span><strong>马来西亚 · 四川 · 宁沪 · 粤</strong></div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  </main>

  <!-- DARKROOM 3D LIGHT TABLE MODAL (Root sibling outside main stacking context) -->
  <div
    class="darkroom-overlay"
      :class="{ 'is-open': drOpen }"
      :style="{ '--dr-wash': currentFrame?.washRgb || '207, 162, 95' }"
      :aria-hidden="!drOpen"
      role="dialog"
      aria-modal="true"
      aria-label="暗房胶片观影台"
      @click.self="closeDarkroom"
    >
      <div class="darkroom-wash" aria-hidden="true" />
      <div class="dr-top">
        <div class="dr-title-group">
          <span class="dr-title">{{ drTitle }}</span>
          <span class="dr-loc num">{{ drLocLine }}</span>
        </div>
        <div class="dr-actions">
          <button
            type="button"
            class="dr-toggle-btn"
            :class="{ 'is-on': drMatted }"
            @click="drMatted = !drMatted"
          >
            {{ drMatted ? '装裱白边：开' : '装裱白边：关' }}
          </button>
          <button type="button" class="dr-close" @click="closeDarkroom">关闭 Esc</button>
        </div>
      </div>

      <div class="dr-stage" @click.self="closeDarkroom" @wheel="onStageWheel">
        <button type="button" class="dr-arrow is-prev" aria-label="上一帧" @click.stop="stepDarkroom(-1)">←</button>

        <div
          ref="drCarouselRef"
          class="dr-carousel"
          :class="{ 'is-dragging': drDragging, 'is-flipping': drFlipAnimating }"
          aria-label="立体暗房画廊"
          @pointerdown="onCarouselPointerDown"
        >
          <figure
            v-for="(item, i) in drFrames"
            :key="item.src + i"
            class="dr-card"
            :class="[cardPositionClass(i), { 'is-matted': drMatted }]"
            :style="{
              '--tilt-x': cardTilts[i]?.x || '0deg',
              '--tilt-y': cardTilts[i]?.y || '0deg'
            }"
            @click.stop="onCardClick(i)"
            @pointermove="onCardPointerMove(i, $event)"
            @pointerleave="onCardPointerLeave(i)"
          >
            <div class="dr-card-tilt">
              <img
                v-if="!cardPositionClass(i).startsWith('is-far-')"
                class="dr-card-img"
                :src="resolveImg(item.src)"
                :alt="`${drTitle} 第 ${i + 1} 帧`"
                draggable="false"
              />
            </div>
          </figure>
        </div>

        <button type="button" class="dr-arrow is-next" aria-label="下一帧" @click.stop="stepDarkroom(1)">→</button>

        <div class="dr-caption-bar">
          <div v-if="currentExif" class="dr-exif num">{{ currentExif }}</div>
          <div v-if="drNote" class="dr-note">{{ drNote }}</div>
        </div>
      </div>

      <div ref="filmstripRef" class="dr-filmstrip" aria-label="35mm 胶片接触表">
        <button
          v-for="(item, i) in drFrames"
          :key="`film-${item.src}-${i}`"
          type="button"
          class="film-cell"
          :class="{ 'is-active': i === drIndex }"
          :aria-label="`切换至第 ${i + 1} 帧`"
          @click="drIndex = i"
        >
          <img :src="resolveImg(item.src)" alt="" loading="lazy" />
          <span class="film-idx num">{{ String(i + 1).padStart(2, '0') }}A</span>
        </button>
      </div>
    </div>

    <div v-if="flipGhost.visible" class="dr-flip-ghost" :style="flipGhost.style" aria-hidden="true">
      <img :src="flipGhost.src" alt="" />
    </div>
</template>

<style scoped>
.num { font-variant-numeric: tabular-nums; }
img { display: block; max-width: 100%; }

.page-main {
  position: relative;
  z-index: 2;
  padding: 112px 0 72px;
  flex: 1;
}
.container {
  max-width: 1060px;
  margin: 0 auto;
  padding: 0 36px;
}

.masthead {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  padding-bottom: 28px;
  border-bottom: 1px solid var(--line-soft);
}
.masthead-title {
  font-family: var(--font-serif);
  font-size: clamp(2.1rem, 3.8vw, 2.9rem);
  font-weight: 500;
  letter-spacing: -0.025em;
  line-height: 1.15;
  color: var(--text);
}
.masthead-sub {
  margin-top: 10px;
  font-size: 0.94rem;
  color: var(--text-secondary);
  max-width: 52ch;
}
.masthead-meta {
  font-size: 0.86rem;
  color: var(--text-muted);
  white-space: nowrap;
}

/* Primary Mode Tabs */
.mode-tabs-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  padding: 22px 0 32px;
}
.mode-tabs {
  display: inline-flex;
  align-items: center;
  gap: 28px;
}
.mode-tab {
  position: relative;
  display: inline-flex;
  align-items: baseline;
  gap: 8px;
  padding: 6px 2px 12px;
  font-family: var(--font-serif);
  font-size: 1.12rem;
  font-weight: 500;
  color: var(--text-muted);
  transition: color 180ms var(--ease-out);
}
.mode-tab:hover { color: var(--text-secondary); }
.mode-tab.is-active { color: var(--text); }
.mode-tab-count {
  font-family: var(--font-sans);
  font-size: 0.82rem;
  color: var(--text-muted);
}
.mode-tab .tab-curve {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 44px;
  height: 8px;
  opacity: 0;
  transform: scaleX(0.5);
  transform-origin: left center;
  transition: opacity 220ms var(--ease-out), transform 240ms var(--ease-out);
}
.mode-tab.is-active .tab-curve { opacity: 1; transform: scaleX(1); }

/* Segmented Control */
.seg-control {
  display: inline-flex;
  align-items: center;
  padding: 3px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--bg-surface);
}
.seg-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 0.84rem;
  color: var(--text-secondary);
  transition: color 180ms var(--ease-out), background-color 180ms var(--ease-out);
}
.seg-btn:hover { color: var(--text); }
.seg-btn.is-active {
  background: var(--bg);
  color: var(--accent);
  box-shadow: var(--seg-active-shadow);
}

/* Gallery Filter Strip */
.gallery-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 44px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--line-soft);
}
.scope-filters,
.city-filters {
  display: flex;
  align-items: center;
  gap: 18px;
  flex-wrap: wrap;
}
.filter-link {
  font-size: 0.88rem;
  color: var(--text-muted);
  padding: 2px 0;
  border-bottom: 1px solid transparent;
  transition: color 160ms var(--ease-out), border-color 160ms var(--ease-out);
}
.filter-link:hover { color: var(--text-secondary); }
.filter-link.is-active {
  color: var(--accent);
  border-bottom-color: var(--line-accent-strong);
}

.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 36px;
}
.section-h2 {
  font-family: var(--font-serif);
  font-size: 1.38rem;
  font-weight: 500;
  letter-spacing: -0.015em;
  color: var(--text);
}
.section-note {
  font-size: 0.86rem;
  color: var(--text-muted);
}

/* MODE 1: SPREADS */
.journeys-stack-list {
  display: flex;
  flex-direction: column;
  gap: 76px;
  margin-bottom: 84px;
}
.journey-spread {
  position: relative;
  display: grid;
  grid-template-columns: 1.38fr 1fr;
  gap: 54px;
  align-items: center;
  padding-bottom: 64px;
  border-bottom: 1px solid var(--line-soft);
}
.journey-spread:last-child { padding-bottom: 0; border-bottom: none; }
.journey-spread.is-reversed { grid-template-columns: 1fr 1.38fr; }
.journey-spread.is-reversed .spread-visual { order: 2; }
.journey-spread.is-reversed .spread-placard { order: 1; }

.spread-visual {
  position: relative;
  padding: 22px 28px 26px;
  cursor: pointer;
}
.spread-wash {
  position: absolute;
  inset: -12px;
  border-radius: 24px;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(circle at 50% 50%, rgba(var(--wash-rgb, 207, 162, 95), 0.14), transparent 70%);
  transition: opacity 380ms var(--ease-out);
}
.spread-visual:hover .spread-wash { opacity: 1; }

.folio-stack {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
}
.stack-print {
  position: absolute;
  inset: 0;
  background: var(--mat-bg);
  padding: 9px;
  border: 1px solid var(--mat-line);
  box-shadow: var(--shadow-whisper);
  transition: transform 420ms var(--ease-out), box-shadow 360ms var(--ease-out), opacity 320ms var(--ease-out);
  will-change: transform;
}
.stack-print img { width: 100%; height: 100%; object-fit: cover; }

.stack-print.is-back-2 {
  z-index: 1;
  width: 78%;
  height: 82%;
  top: 10%;
  left: -4%;
  transform: rotate(-5.2deg) translate3d(-4px, 4px, 0);
  opacity: 0.72;
}
.stack-print.is-back-1 {
  z-index: 2;
  width: 78%;
  height: 84%;
  top: 8%;
  right: -4%;
  left: auto;
  transform: rotate(4.2deg) translate3d(4px, 2px, 0);
  opacity: 0.84;
}
.stack-print.is-lead {
  z-index: 3;
  transform: rotate(0deg) translate3d(0, 0, 0);
}

.spread-visual:hover .stack-print.is-back-2 {
  transform: rotate(-8.4deg) translate3d(-22px, 6px, 0);
  opacity: 0.92;
}
.spread-visual:hover .stack-print.is-back-1 {
  transform: rotate(7.4deg) translate3d(22px, -4px, 0);
  opacity: 0.95;
}
.spread-visual:hover .stack-print.is-lead {
  transform: translate3d(0, -4px, 0);
  box-shadow: var(--shadow-float);
}

.spread-placard {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.placard-title {
  font-family: var(--font-serif);
  font-size: 1.72rem;
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.25;
  color: var(--text);
}
.placard-subtitle {
  font-size: 0.94rem;
  color: var(--text-secondary);
  margin-top: -6px;
}
.placard-meta {
  font-size: 0.84rem;
  color: var(--text-muted);
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
}
.placard-note {
  font-size: 0.94rem;
  color: var(--text-prose);
  line-height: 1.8;
  max-width: 38ch;
}

.contact-strip {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-top: 6px;
}
.contact-thumb {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--mat-bg);
  padding: 3px;
  border: 1px solid var(--mat-line);
  transition: transform 200ms var(--ease-out), border-color 200ms var(--ease-out);
}
.contact-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: saturate(0.92);
  transition: transform 260ms var(--ease-out), filter 220ms var(--ease-out);
}
.contact-thumb:hover {
  transform: translateY(-2px);
  border-color: var(--line-accent);
}
.contact-thumb:hover img {
  transform: scale(1.04);
  filter: saturate(1.04);
}
.contact-more {
  position: absolute;
  inset: 3px;
  background: rgba(18, 18, 20, 0.58);
  color: #eeebe4;
  font-size: 0.82rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.placard-action {
  margin-top: 8px;
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  color: var(--accent);
  padding-bottom: 3px;
  border-bottom: 1px solid var(--line-accent);
  transition: gap 200ms var(--ease-out), border-color 200ms var(--ease-out);
}
.placard-action:hover {
  gap: 12px;
  border-bottom-color: var(--accent);
}

/* City Walks */
.walks-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 54px 44px;
}
.walk-plate { cursor: pointer; }
.walk-stack {
  position: relative;
  aspect-ratio: 16 / 10;
  margin-bottom: 18px;
  padding: 8px 10px 10px 4px;
}
.walk-back {
  position: absolute;
  top: 10px;
  left: 12px;
  right: 0;
  bottom: 0;
  background: var(--mat-bg);
  border: 1px solid var(--mat-line);
  padding: 6px;
  transform: rotate(2.3deg);
  opacity: 0.72;
  transition: transform 340ms var(--ease-out), opacity 280ms var(--ease-out);
}
.walk-back img { width: 100%; height: 100%; object-fit: cover; }
.walk-front {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 100%;
  background: var(--mat-bg);
  border: 1px solid var(--mat-line);
  padding: 7px;
  box-shadow: var(--shadow-whisper);
  transition: transform 340ms var(--ease-out), box-shadow 320ms var(--ease-out);
}
.walk-front img { width: 100%; height: 100%; object-fit: cover; }
.walk-plate:hover .walk-back {
  transform: rotate(4.4deg) translate3d(8px, -2px, 0);
  opacity: 0.92;
}
.walk-plate:hover .walk-front {
  transform: translate3d(0, -3px, 0);
  box-shadow: var(--shadow-float);
}
.walk-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}
.walk-title {
  font-family: var(--font-serif);
  font-size: 1.18rem;
  font-weight: 500;
  color: var(--text);
  transition: color 180ms var(--ease-out);
}
.walk-plate:hover .walk-title { color: var(--accent); }
.walk-date { font-size: 0.84rem; color: var(--text-muted); }
.walk-desc {
  margin-top: 6px;
  font-size: 0.88rem;
  color: var(--text-secondary);
}

/* MODE 2: HORIZONTAL EXHIBITION */
.exhibition-shell { position: relative; }
.exhibition-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}
.exhibition-hint { font-size: 0.86rem; color: var(--text-muted); }
.exhibition-nav { display: inline-flex; align-items: center; gap: 8px; }
.drift-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid var(--line);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  transition: color 160ms var(--ease-out), border-color 160ms var(--ease-out);
}
.drift-btn:hover { color: var(--accent); border-color: var(--line-accent); }

.exhibition-track {
  display: flex;
  align-items: flex-end;
  gap: 56px;
  overflow-x: auto;
  padding: 20px 6px 36px;
  scroll-snap-type: x proximity;
  scrollbar-width: none;
}
.exhibition-track::-webkit-scrollbar { display: none; }

.alcove {
  flex: 0 0 auto;
  scroll-snap-align: start;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.alcove.is-journey { width: 640px; }
.alcove.is-walk { width: 410px; }
.alcove-frames {
  display: grid;
  gap: 14px;
  align-items: stretch;
  padding-bottom: 22px;
  border-bottom: 1px solid var(--line);
}
.alcove.is-journey .alcove-frames {
  grid-template-columns: 1.75fr 1fr;
  height: 370px;
}
.alcove.is-walk .alcove-frames {
  grid-template-columns: 1.55fr 0.75fr;
  height: 290px;
}
.museum-mat {
  background: var(--mat-bg);
  padding: 10px;
  border: 1px solid var(--mat-line);
  box-shadow: var(--shadow-whisper);
  overflow: hidden;
  transition: transform 320ms var(--ease-out), box-shadow 300ms var(--ease-out), border-color 240ms var(--ease-out);
}
.museum-mat img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 420ms var(--ease-out);
}
.alcove:hover .museum-mat {
  border-color: var(--line-accent);
  box-shadow: var(--shadow-float);
}
.alcove:hover .museum-mat img { transform: scale(1.025); }
.alcove-side-pair {
  display: grid;
  grid-template-rows: 1fr 1fr;
  gap: 14px;
  min-height: 0;
}
.alcove-side-pair .museum-mat { padding: 7px; }
.alcove-placard {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}
.alcove-title {
  font-family: var(--font-serif);
  font-size: 1.24rem;
  font-weight: 500;
  color: var(--text);
  transition: color 180ms var(--ease-out);
}
.alcove:hover .alcove-title { color: var(--accent); }
.alcove-sub { margin-top: 4px; font-size: 0.86rem; color: var(--text-secondary); }
.alcove-right {
  text-align: right;
  font-size: 0.82rem;
  color: var(--text-muted);
  white-space: nowrap;
}
.exhibition-progress {
  margin-top: 8px;
  height: 2px;
  background: var(--line-soft);
  position: relative;
  overflow: hidden;
}
.exhibition-progress-fill {
  position: absolute;
  top: 0; left: 0; bottom: 0;
  width: 24%;
  background: var(--accent);
  transition: transform 140ms var(--ease-out);
}

/* SAYS TIMELINE */
.says-layout {
  display: grid;
  grid-template-columns: minmax(0, 680px) minmax(220px, 1fr);
  gap: 64px;
  align-items: start;
}
.says-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 32px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--line-soft);
}
.says-sort-btn {
  font-size: 0.84rem;
  color: var(--text-muted);
  transition: color 160ms var(--ease-out);
}
.says-sort-btn:hover { color: var(--accent); }

.says-timeline {
  position: relative;
  display: flex;
  flex-direction: column;
}
.says-timeline::before {
  content: "";
  position: absolute;
  top: 10px;
  bottom: 18px;
  left: 68px;
  width: 1px;
  background: var(--line-soft);
}
.say-item {
  position: relative;
  display: grid;
  grid-template-columns: 68px minmax(0, 1fr);
  gap: 24px;
  padding: 0 0 38px;
}
.say-item.is-secret .say-body {
  padding-left: 16px;
  border-left: 2px solid var(--accent);
}
.say-date-col { text-align: right; padding-right: 14px; padding-top: 2px; }
.say-md { font-size: 0.88rem; font-weight: 500; color: var(--text-secondary); }
.say-yr { font-size: 0.78rem; color: var(--text-muted); }
.say-dot {
  position: absolute;
  left: 65px;
  top: 9px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--bg);
  border: 1.5px solid var(--line-accent-strong);
}
.say-item.is-secret .say-dot { background: var(--accent); border-color: var(--accent); }
.say-body { min-width: 0; }
.say-text {
  font-size: 0.96rem;
  line-height: 1.82;
  color: var(--text-prose);
  white-space: pre-line;
  max-width: 58ch;
}

.say-media { margin-top: 14px; display: grid; gap: 10px; }
.say-media.cols-1 { max-width: 420px; grid-template-columns: 1fr; }
.say-media.cols-2 { max-width: 520px; grid-template-columns: 1fr 1fr; }
.say-media.cols-3 { max-width: 560px; grid-template-columns: repeat(3, 1fr); }
.say-photo-btn {
  background: var(--mat-bg);
  padding: 5px;
  border: 1px solid var(--mat-line);
  overflow: hidden;
  transition: transform 220ms var(--ease-out), border-color 200ms var(--ease-out);
}
.say-photo-btn:hover { transform: translateY(-2px); border-color: var(--line-accent); }
.say-media.cols-1 .say-photo-btn img { width: 100%; max-height: 280px; object-fit: cover; }
.say-media.cols-2 .say-photo-btn img,
.say-media.cols-3 .say-photo-btn img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; }

.say-foot {
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 0.82rem;
  color: var(--text-muted);
}
.say-meta-left { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.say-like-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--text-muted);
  padding: 2px 6px;
  border-radius: 6px;
  transition: color 160ms var(--ease-out);
}
.say-like-btn:hover,
.say-like-btn.is-liked { color: var(--accent); }

.odo-win {
  display: inline-block;
  height: 1.25em;
  line-height: 1.25em;
  overflow: hidden;
  vertical-align: bottom;
}
.odo-reel {
  display: flex;
  flex-direction: column;
  transition: transform 260ms var(--ease-out);
}
.say-like-btn.is-liked .odo-reel { transform: translateY(-1.25em); }

/* SAYS RIGHT RAIL */
.says-rail {
  position: sticky;
  top: 96px;
  display: flex;
  flex-direction: column;
  gap: 34px;
}
.rail-block { padding-top: 18px; border-top: 1px solid var(--line-soft); }
.rail-block:first-child { padding-top: 0; border-top: none; }
.rail-title {
  font-family: var(--font-serif);
  font-size: 1rem;
  font-weight: 500;
  color: var(--text);
  margin-bottom: 10px;
}
.rail-desc { font-size: 0.86rem; color: var(--text-secondary); line-height: 1.68; }

.vault-box {
  background: var(--bg-surface);
  border: 1px solid var(--line);
  padding: 18px 18px 16px;
}
.vault-form { margin-top: 14px; display: flex; align-items: center; gap: 10px; }
.vault-input {
  flex: 1;
  min-width: 0;
  background: transparent;
  border: none;
  border-bottom: 1px solid var(--line);
  padding: 6px 2px;
  font: inherit;
  font-size: 0.86rem;
  color: var(--text);
  outline: none;
  transition: border-color 180ms var(--ease-out);
}
.vault-input::placeholder { color: var(--text-muted); }
.vault-input:focus { border-bottom-color: var(--accent); }
.vault-submit {
  font-size: 0.84rem;
  color: var(--accent);
  padding: 5px 10px;
  border: 1px solid var(--line-accent);
  border-radius: 6px;
  white-space: nowrap;
  transition: background-color 180ms var(--ease-out);
}
.vault-submit:hover { background: var(--accent-soft); }
.vault-msg { margin-top: 10px; font-size: 0.8rem; color: var(--text-muted); }
.vault-msg.is-ok { color: var(--accent); }
.vault-unlocked-row {
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.82rem;
  color: var(--accent);
}
.vault-relock {
  font-size: 0.8rem;
  color: var(--text-muted);
  border-bottom: 1px solid var(--line);
}
.vault-relock:hover { color: var(--text); }

.cadence-bars {
  margin-top: 14px;
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 6px;
  align-items: end;
  height: 58px;
}
.cadence-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  height: 100%;
  justify-content: flex-end;
}
.cadence-bar {
  width: 100%;
  min-height: 4px;
  background: var(--cadence-bar-fill);
  border-radius: 2px 2px 0 0;
  transition: background-color 180ms var(--ease-out);
}
.cadence-col:hover .cadence-bar { background: var(--accent); }
.cadence-lbl { font-size: 0.72rem; color: var(--text-muted); }

.footprint-stats { margin-top: 10px; display: flex; flex-direction: column; gap: 8px; }
.footprint-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  font-size: 0.86rem;
  color: var(--text-secondary);
}
.footprint-row strong { font-weight: 500; color: var(--text); }

/* DARKROOM 3D LIGHT TABLE */
.darkroom-overlay {
  position: fixed;
  inset: 0;
  z-index: 120;
  background: rgba(12, 12, 14, 0.94);
  backdrop-filter: blur(22px);
  -webkit-backdrop-filter: blur(22px);
  color: #eeebe4;
  display: grid;
  grid-template-rows: auto 1fr auto;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 260ms var(--ease-out), visibility 260ms var(--ease-out);
  --spread-1: 315px;
  --spread-2: 535px;
  --spread-far: 680px;
}
.darkroom-overlay:not(.is-open) * {
  pointer-events: none !important;
}
.darkroom-overlay.is-open {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}
.darkroom-wash {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(circle at 50% 45%, rgba(var(--dr-wash, 207, 162, 95), 0.13), transparent 64%);
  transition: background 420ms var(--ease-out);
}
.dr-top {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 28px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.dr-title-group { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; }
.dr-title { font-family: var(--font-serif); font-size: 1.06rem; font-weight: 500; color: #eeebe4; }
.dr-loc { font-size: 0.84rem; color: rgba(238, 235, 228, 0.56); }
.dr-actions { display: flex; align-items: center; gap: 14px; }
.dr-toggle-btn {
  font-size: 0.82rem;
  color: rgba(238, 235, 228, 0.72);
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  white-space: nowrap;
  flex-shrink: 0;
  transition: color 160ms var(--ease-out), border-color 160ms var(--ease-out);
}
.dr-toggle-btn:hover,
.dr-toggle-btn.is-on { color: #cfa25f; border-color: rgba(207, 162, 95, 0.5); }
.dr-close {
  font-size: 0.84rem;
  color: rgba(238, 235, 228, 0.7);
  padding: 5px 10px;
  white-space: nowrap;
  flex-shrink: 0;
}
.dr-close:hover { color: #eeebe4; }

.dr-stage {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12px 24px 14px;
  min-height: 0;
  overflow: hidden;
  user-select: none;
}
.dr-arrow {
  position: absolute;
  top: 46%;
  transform: translateY(-50%);
  z-index: 30;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(18, 18, 20, 0.68);
  backdrop-filter: blur(8px);
  color: rgba(238, 235, 228, 0.86);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: border-color 160ms var(--ease-out), color 160ms var(--ease-out), transform 180ms var(--ease-out);
}
.dr-arrow:hover { border-color: #cfa25f; color: #cfa25f; transform: translateY(-50%) scale(1.05); }
.dr-arrow.is-prev { left: 22px; }
.dr-arrow.is-next { right: 22px; }

.dr-carousel {
  position: relative;
  width: 100%;
  height: 54vh;
  min-height: 310px;
  max-height: 520px;
  perspective: 1350px;
  perspective-origin: 50% 48%;
  cursor: grab;
}
.dr-carousel.is-dragging { cursor: grabbing; }
.dr-carousel.is-flipping .dr-card.is-active { opacity: 0; }
.dr-flip-ghost {
  position: fixed;
  z-index: 120;
  pointer-events: none;
  overflow: hidden;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55);
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: #141416;
}
.dr-flip-ghost img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.dr-card {
  position: absolute;
  top: 50%;
  left: 50%;
  margin: 0;
  transform-style: preserve-3d;
  transform: translate(-50%, -50%) translate3d(0, 0, -480px) scale(0.5);
  opacity: 0;
  pointer-events: none;
  will-change: transform, opacity, filter;
  transition: transform 520ms var(--ease-out), opacity 420ms var(--ease-out), filter 420ms var(--ease-out);
}
.dr-card.is-active {
  z-index: 20;
  opacity: 1;
  filter: brightness(1);
  pointer-events: auto;
  transform: translate(-50%, -50%) translate3d(0, 0, 0) rotateY(0deg) scale(1);
}
.dr-card.is-prev-1 {
  z-index: 12;
  opacity: 0.62;
  filter: brightness(0.72) saturate(0.86);
  pointer-events: auto;
  cursor: pointer;
  transform: translate(-50%, -50%) translate3d(calc(var(--spread-1) * -1), 8px, -175px) rotateY(28deg) scale(0.84);
}
.dr-card.is-next-1 {
  z-index: 12;
  opacity: 0.62;
  filter: brightness(0.72) saturate(0.86);
  pointer-events: auto;
  cursor: pointer;
  transform: translate(-50%, -50%) translate3d(var(--spread-1), 8px, -175px) rotateY(-28deg) scale(0.84);
}
.dr-card.is-prev-1:hover,
.dr-card.is-next-1:hover { opacity: 0.88; filter: brightness(0.92) saturate(0.98); }
.dr-card.is-prev-2 {
  z-index: 6;
  opacity: 0.24;
  filter: brightness(0.52) saturate(0.7);
  pointer-events: auto;
  cursor: pointer;
  transform: translate(-50%, -50%) translate3d(calc(var(--spread-2) * -1), 16px, -340px) rotateY(42deg) scale(0.68);
}
.dr-card.is-next-2 {
  z-index: 6;
  opacity: 0.24;
  filter: brightness(0.52) saturate(0.7);
  pointer-events: auto;
  cursor: pointer;
  transform: translate(-50%, -50%) translate3d(var(--spread-2), 16px, -340px) rotateY(-42deg) scale(0.68);
}
.dr-card.is-far-left {
  z-index: 1;
  opacity: 0;
  pointer-events: none;
  transform: translate(-50%, -50%) translate3d(calc(var(--spread-far) * -1), 22px, -480px) rotateY(50deg) scale(0.52);
}
.dr-card.is-far-right {
  z-index: 1;
  opacity: 0;
  pointer-events: none;
  transform: translate(-50%, -50%) translate3d(var(--spread-far), 22px, -480px) rotateY(-50deg) scale(0.52);
}

.dr-card-tilt {
  transform: rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg));
  transition: transform 220ms var(--ease-out), padding 240ms var(--ease-out), background-color 240ms var(--ease-out), box-shadow 260ms var(--ease-out);
  box-shadow: 0 22px 54px rgba(0, 0, 0, 0.56);
}
.dr-card.is-matted .dr-card-tilt {
  background: #f4f1ea;
  padding: 11px 11px 14px;
}
.dr-card-img {
  display: block;
  max-width: min(56vw, 620px);
  max-height: 48vh;
  width: auto;
  height: auto;
  object-fit: contain;
  pointer-events: none;
}

.dr-caption-bar {
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  text-align: center;
}
.dr-exif { font-size: 0.82rem; color: rgba(238, 235, 228, 0.62); }
.dr-note { font-size: 0.86rem; color: rgba(238, 235, 228, 0.82); max-width: 56ch; }

.dr-filmstrip {
  position: relative;
  z-index: 2;
  padding: 14px 24px 18px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  align-items: center;
  justify-content: safe center;
  gap: 10px;
  overflow-x: auto;
  scrollbar-width: none;
}
.dr-filmstrip::-webkit-scrollbar { display: none; }
.film-cell {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  opacity: 0.5;
  transition: opacity 180ms var(--ease-out), transform 180ms var(--ease-out);
}
.film-cell:hover { opacity: 0.85; }
.film-cell.is-active { opacity: 1; transform: translateY(-2px); }
.film-cell img {
  width: 66px;
  height: 46px;
  object-fit: cover;
  border: 1.5px solid transparent;
  transition: border-color 180ms var(--ease-out);
}
.film-cell.is-active img { border-color: #cfa25f; }
.film-idx { font-size: 0.7rem; color: rgba(238, 235, 228, 0.58); }
.film-cell.is-active .film-idx { color: #cfa25f; }

@media (max-width: 920px) {
  .journey-spread,
  .journey-spread.is-reversed {
    grid-template-columns: 1fr;
    gap: 32px;
  }
  .journey-spread.is-reversed .spread-visual,
  .journey-spread.is-reversed .spread-placard { order: initial; }
  .says-layout { grid-template-columns: 1fr; gap: 40px; }
  .says-rail { position: static; order: -1; }
  .walks-grid { grid-template-columns: 1fr; gap: 44px; }
}

@media (max-width: 680px) {
  .container { padding: 0 20px; }
  .page-main { padding: 92px 0 56px; }
  .masthead { flex-direction: column; align-items: flex-start; gap: 10px; }
  .mode-tabs-bar { padding: 18px 0 24px; }
  .spread-visual { padding: 12px 14px 16px; }
  .stack-print.is-back-2 { left: -2%; }
  .stack-print.is-back-1 { right: -2%; }
  .alcove.is-journey { width: 84vw; }
  .alcove.is-walk { width: 78vw; }
  .alcove.is-journey .alcove-frames { height: 240px; }
  .alcove.is-walk .alcove-frames { height: 210px; }
  .says-timeline::before { left: 52px; }
  .say-item { grid-template-columns: 52px minmax(0, 1fr); gap: 16px; }
  .say-dot { left: 49px; }
  .darkroom-overlay { --spread-1: 185px; --spread-2: 310px; --spread-far: 420px; }
  .dr-stage { padding: 10px 10px 12px; }
  .dr-carousel { height: 48vh; min-height: 260px; }
  .dr-card-img { max-width: 72vw; max-height: 42vh; }
  .dr-card.is-matted .dr-card-tilt { padding: 7px 7px 10px; }
  .dr-arrow { width: 34px; height: 34px; }
  .dr-arrow.is-prev { left: 8px; }
  .dr-arrow.is-next { right: 8px; }
  .dr-top { padding: 12px 14px; gap: 10px; }
  .dr-actions { gap: 8px; }
  .dr-toggle-btn { font-size: 0.76rem; padding: 4px 10px; }
  .dr-close { font-size: 0.78rem; padding: 4px 6px; }
  .dr-filmstrip { justify-content: flex-start; padding: 12px 16px 14px; }
}

@media (prefers-reduced-motion: reduce) {
  .stack-print, .walk-back, .walk-front, .dr-card, .dr-card-tilt, .odo-reel {
    transition: none !important;
  }
}
</style>
