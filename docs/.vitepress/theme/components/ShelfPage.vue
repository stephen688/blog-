<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { inBrowser, withBase } from 'vitepress'
import { SHELF_DATA, type ShelfItem } from '../data/shelf'
import { useTheme } from '../composables/useTheme'
import { useReading } from '../composables/useReading'

const CHAPTER_SIZE = 20
const CHAPTER_NAMES = ['卷一', '卷二', '卷三', '卷四', '卷五']
const CHAPTER_RANGES = ['01–20', '21–40', '41–60', '61–80', '81–100']

const { copyText, showToast } = useTheme()
const { hasVisitedList, markVisitedList } = useReading()

const activeType = ref<'book' | 'series'>('book')
const activeChapter = ref(0)
const activeSort = ref<'rank' | 'rating' | 'hue'>('rank')
const activeLayout = ref<'desk' | 'chronicle'>('desk')
const leadId = ref<string | null>(null)
const randomSpotlightId = ref<string | null>(null)
const modalId = ref<string | null>(null)
const modalRef = ref<HTMLElement | null>(null)
const likedMap = ref<Record<string, boolean>>({})
const skipReveal = ref(false)
let lastFocusedEl: HTMLElement | null = null

const bookCount = computed(() => SHELF_DATA.filter((d) => d.type === 'book').length)
const seriesCount = computed(() => SHELF_DATA.filter((d) => d.type === 'series').length)

const sortedList = computed<ShelfItem[]>(() => {
  const list = SHELF_DATA.filter((d) => d.type === activeType.value)
  if (activeSort.value === 'rating') return [...list].sort((a, b) => b.rating - a.rating || a.rank - b.rank)
  if (activeSort.value === 'hue') return [...list].sort((a, b) => a.hue - b.hue || a.rank - b.rank)
  return [...list].sort((a, b) => a.rank - b.rank)
})

const chapterItems = computed<ShelfItem[]>(() => {
  const start = activeChapter.value * CHAPTER_SIZE
  return sortedList.value.slice(start, start + CHAPTER_SIZE)
})

const focusedLead = computed<ShelfItem | null>(() => {
  if (!chapterItems.value.length) return null
  if (leadId.value) {
    const found = chapterItems.value.find((x) => x.id === leadId.value)
    if (found) return found
  }
  return chapterItems.value[0]
})

const trioItems = computed<ShelfItem[]>(() => chapterItems.value.slice(0, 4))

const modalIndex = computed(() => (modalId.value ? sortedList.value.findIndex((x) => x.id === modalId.value) : -1))
const modalItem = computed<ShelfItem | null>(() => (modalIndex.value >= 0 ? sortedList.value[modalIndex.value] : null))

function loadLikes() {
  if (!inBrowser) return
  try {
    const raw = localStorage.getItem('steve0v0-shelf-likes')
    if (raw) likedMap.value = JSON.parse(raw)
  } catch {}
}

function toggleLike(item: ShelfItem) {
  const next = !likedMap.value[item.id]
  likedMap.value = { ...likedMap.value, [item.id]: next }
  if (inBrowser) {
    try {
      localStorage.setItem('steve0v0-shelf-likes', JSON.stringify(likedMap.value))
    } catch {}
  }
  showToast(next ? `已收藏《${item.title}》` : `已取消收藏《${item.title}》`)
}

function switchType(t: 'book' | 'series') {
  activeType.value = t
  activeChapter.value = 0
  leadId.value = null
  randomSpotlightId.value = null
}

function switchChapter(c: number) {
  if (c < 0 || c >= CHAPTER_NAMES.length) return
  activeChapter.value = c
  leadId.value = null
  randomSpotlightId.value = null
  if (inBrowser) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }
}

function openModal(item: ShelfItem) {
  if (inBrowser) {
    lastFocusedEl = document.activeElement as HTMLElement | null
  }
  randomSpotlightId.value = null
  modalId.value = item.id
  nextTick(() => {
    const focusTarget =
      modalRef.value?.querySelector<HTMLElement>('[data-modal-close]') ||
      modalRef.value?.querySelector<HTMLElement>('button, a, [tabindex="0"]')
    focusTarget?.focus()
  })
}

function closeModal() {
  modalId.value = null
  nextTick(() => {
    if (lastFocusedEl && lastFocusedEl.isConnected) {
      lastFocusedEl.focus()
    }
    lastFocusedEl = null
  })
}

function stepModal(delta: number) {
  if (!sortedList.value.length || modalIndex.value < 0) return
  const next = (modalIndex.value + delta + sortedList.value.length) % sortedList.value.length
  modalId.value = sortedList.value[next].id
}

function pickRandom() {
  const pool = sortedList.value
  if (!pool.length) return
  const idx = Math.floor(Math.random() * pool.length)
  const item = pool[idx]
  const targetChapter = Math.floor(idx / CHAPTER_SIZE)
  activeChapter.value = targetChapter
  leadId.value = item.id
  randomSpotlightId.value = item.id
  showToast(`随机停在：${item.title}（${CHAPTER_NAMES[targetChapter]}）· 点击封面进入手帐`)
  if (inBrowser) {
    nextTick(() => {
      const targetEl = document.querySelector<HTMLElement>(`[data-shelf-id="${item.id}"]`)
      if (targetEl) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        targetEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })
        targetEl.focus({ preventScroll: true })
      }
    })
  }
}

function pad2(n: number) {
  return String(n).padStart(2, '0')
}

function onKeydown(e: KeyboardEvent) {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  const tag = (document.activeElement as HTMLElement | null)?.tagName || ''
  if (['INPUT', 'TEXTAREA'].includes(tag)) return

  if (modalId.value) {
    if (e.key === 'Tab' && modalRef.value) {
      const focusables = Array.from(
        modalRef.value.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')
      )
      if (focusables.length) {
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && (document.activeElement === first || !modalRef.value.contains(document.activeElement))) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && (document.activeElement === last || !modalRef.value.contains(document.activeElement))) {
          e.preventDefault()
          first.focus()
        }
      }
      return
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      closeModal()
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      stepModal(-1)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      stepModal(1)
    }
    return
  }

  if (e.key === '1') {
    activeLayout.value = 'desk'
    showToast('已切换为「案台」陈列')
  } else if (e.key === '2') {
    activeLayout.value = 'chronicle'
    showToast('已切换为「编年」手帐流')
  } else if (e.key.toLowerCase() === 'r') {
    pickRandom()
  }
}

watch(modalId, (val) => {
  if (!inBrowser) return
  document.body.style.overflow = val ? 'hidden' : ''
})

onMounted(() => {
  loadLikes()
  if (hasVisitedList('shelf')) {
    skipReveal.value = true
  } else {
    markVisitedList('shelf')
  }
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  if (inBrowser) {
    document.body.style.overflow = ''
    window.removeEventListener('keydown', onKeydown)
  }
})
</script>

<template>
  <main class="stage-wrap" id="top">
    <!-- Quiet Editorial Masthead -->
    <header class="yohaku-head">
      <div class="head-left">
        <h1 class="page-title">书剧志</h1>
        <p class="page-sub">读过的纸页与看过的长剧，留白处记下余味。收录豆瓣高分书单与剧集各百部，分五卷陈列。</p>
      </div>

      <div class="type-switch" role="tablist" aria-label="档案类别">
        <button
          type="button"
          class="type-tab"
          :class="{ 'is-active': activeType === 'book' }"
          role="tab"
          :aria-selected="activeType === 'book'"
          @click="switchType('book')"
        >
          <span>书籍</span>
          <span class="type-tab-num">{{ bookCount }}</span>
          <svg class="type-tab-curve" viewBox="0 0 64 7" fill="none" preserveAspectRatio="none" aria-hidden="true">
            <path d="M2 5C18 1.5 46 1.5 62 4.5" stroke="#cfa25f" stroke-width="1.6" stroke-linecap="round" />
          </svg>
        </button>
        <button
          type="button"
          class="type-tab"
          :class="{ 'is-active': activeType === 'series' }"
          role="tab"
          :aria-selected="activeType === 'series'"
          @click="switchType('series')"
        >
          <span>剧集</span>
          <span class="type-tab-num">{{ seriesCount }}</span>
          <svg class="type-tab-curve" viewBox="0 0 64 7" fill="none" preserveAspectRatio="none" aria-hidden="true">
            <path d="M2 5C18 1.5 46 1.5 62 4.5" stroke="#cfa25f" stroke-width="1.6" stroke-linecap="round" />
          </svg>
        </button>
      </div>
    </header>

    <!-- Single Quiet Hairline Chapter & Index Strip -->
    <nav class="index-strip" aria-label="卷册与版式索引">
      <div class="chapter-nav" role="tablist" aria-label="按卷翻阅">
        <button
          v-for="(name, idx) in CHAPTER_NAMES"
          :key="name"
          type="button"
          class="chapter-btn"
          :class="{ 'is-active': activeChapter === idx }"
          role="tab"
          :aria-selected="activeChapter === idx"
          @click="switchChapter(idx)"
        >
          {{ name }}<span class="chapter-range">{{ CHAPTER_RANGES[idx] }}</span>
        </button>
      </div>

      <div class="index-tools">
        <div class="tool-group" role="group" aria-label="排序方式">
          <button type="button" class="text-opt" :class="{ 'is-active': activeSort === 'rank' }" @click="activeSort = 'rank'">榜单</button>
          <span>·</span>
          <button type="button" class="text-opt" :class="{ 'is-active': activeSort === 'rating' }" @click="activeSort = 'rating'">评分</button>
          <span>·</span>
          <button type="button" class="text-opt" :class="{ 'is-active': activeSort === 'hue' }" @click="activeSort = 'hue'">色相</button>
        </div>

        <span class="tool-sep" aria-hidden="true" />

        <div class="tool-group" role="group" aria-label="陈列版式">
          <button type="button" class="text-opt" :class="{ 'is-active': activeLayout === 'desk' }" @click="activeLayout = 'desk'">案台</button>
          <span>·</span>
          <button type="button" class="text-opt" :class="{ 'is-active': activeLayout === 'chronicle' }" @click="activeLayout = 'chronicle'">编年</button>
        </div>

        <span class="tool-sep" aria-hidden="true" />

        <button type="button" class="random-link" title="随机翻阅一册 (R)" @click="pickRandom">
          <span>随机翻一册</span>
        </button>
      </div>
    </nav>

    <!-- VIEW A: YOHAKU ASYMMETRIC SPREAD + COMPACT 6-COL JEWEL SHELF -->
    <section v-if="activeLayout === 'desk' && focusedLead" class="yohaku-stage" aria-live="polite">
      <div class="spread-grid">
        <article class="lead-feature" :style="{ '--wash-rgb': focusedLead.washRgb }">
          <div class="lead-wash" aria-hidden="true" />
          <div class="lead-cover-wrap" role="button" tabindex="0" @click="openModal(focusedLead)" @keydown.enter="openModal(focusedLead)">
            <div v-if="focusedLead.type === 'book'" class="y-book">
              <div class="y-book-front">
                <img v-if="focusedLead.cover" :src="withBase(focusedLead.cover)" :alt="focusedLead.title" class="cover-img" loading="eager" />
              </div>
              <div class="y-book-pages" aria-hidden="true" />
            </div>
            <div v-else class="y-poster">
              <img v-if="focusedLead.cover" :src="withBase(focusedLead.cover)" :alt="focusedLead.title" class="cover-img" loading="eager" />
            </div>
          </div>

          <div class="lead-info">
            <div class="lead-meta-row">
              <span class="lead-rank">No.{{ pad2(focusedLead.rank) }}</span>
              <span>豆瓣 {{ focusedLead.rating.toFixed(1) }}</span>
              <span v-if="focusedLead.year">{{ focusedLead.year }}</span>
            </div>
            <h2 class="lead-title" @click="openModal(focusedLead)">{{ focusedLead.title }}</h2>
            <div class="lead-creator">{{ focusedLead.creator }}</div>
            <blockquote v-if="focusedLead.quote" class="lead-quote">{{ focusedLead.quote }}</blockquote>
            <p v-if="focusedLead.spec" class="lead-spec">{{ focusedLead.spec }}</p>

            <div class="lead-actions">
              <button type="button" class="lead-action-primary" @click="openModal(focusedLead)">翻阅手帐 →</button>
              <button
                type="button"
                class="odo-like-btn"
                :class="{ 'is-liked': likedMap[focusedLead.id] }"
                :aria-pressed="Boolean(likedMap[focusedLead.id])"
                @click="toggleLike(focusedLead)"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" :fill="likedMap[focusedLead.id] ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                </svg>
                <span class="odo-window">
                  <span class="odo-reel" :style="{ transform: `translateY(${likedMap[focusedLead.id] ? '-1.25em' : '0em'})` }">
                    <span>{{ focusedLead.likes }}</span>
                    <span>{{ focusedLead.likes + 1 }}</span>
                  </span>
                </span>
              </button>
            </div>
          </div>
        </article>

        <div class="spread-divider" aria-hidden="true" />

        <div class="trio-col">
          <div class="trio-head">
            <span>{{ CHAPTER_NAMES[activeChapter] }} · 案头精选</span>
            <span>点击切换左侧展台</span>
          </div>
          <button
            v-for="item in trioItems"
            :key="item.id"
            type="button"
            class="trio-row"
            :class="{ 'is-focused': focusedLead.id === item.id }"
            @click="leadId = item.id"
          >
            <div class="trio-thumb">
              <img v-if="item.cover" :src="withBase(item.cover)" :alt="item.title" loading="eager" />
            </div>
            <div class="trio-text">
              <div class="trio-top">
                <span class="trio-title">{{ item.title }}</span>
                <span class="trio-score">{{ item.rating.toFixed(1) }}</span>
              </div>
              <div class="trio-sub">{{ item.creator }}</div>
            </div>
          </button>
        </div>
      </div>

      <!-- Compact 6-Col Jewel Shelf -->
      <div class="shelf-band">
        <div class="shelf-band-head">
          <h2 class="shelf-band-title">{{ CHAPTER_NAMES[activeChapter] }} · 全部 {{ chapterItems.length }} 册</h2>
          <span class="shelf-band-note">点击封面展开手帐详情</span>
        </div>

        <div class="compact-grid">
          <button
            v-for="item in chapterItems"
            :key="item.id"
            type="button"
            class="jewel-item"
            :class="{
              'is-selected': focusedLead.id === item.id,
              'is-random-picked': randomSpotlightId === item.id
            }"
            :data-shelf-id="item.id"
            :style="{ '--wash-rgb': item.washRgb }"
            @click="openModal(item)"
          >
            <span v-if="randomSpotlightId === item.id" class="random-pill">随机停驻 · 点此翻阅</span>
            <span class="jewel-wash" aria-hidden="true" />
            <div class="jewel-object">
              <div v-if="item.type === 'book'" class="y-book">
                <div class="y-book-front">
                  <img v-if="item.cover" :src="withBase(item.cover)" :alt="item.title" class="cover-img" loading="lazy" />
                </div>
                <div class="y-book-pages" aria-hidden="true" />
              </div>
              <div v-else class="y-poster">
                <img v-if="item.cover" :src="withBase(item.cover)" :alt="item.title" class="cover-img" loading="lazy" />
              </div>
            </div>
            <div class="jewel-meta">
              <div class="jewel-title-row">
                <span class="jewel-title">{{ item.title }}</span>
              </div>
              <div class="jewel-sub">
                <span class="jewel-author">{{ item.creator }}</span>
                <span class="jewel-score">{{ item.rating.toFixed(1) }}</span>
              </div>
            </div>
          </button>
        </div>

        <nav class="chapter-pager" aria-label="卷册翻页">
          <button type="button" class="chapter-turn-btn" :disabled="activeChapter <= 0" @click="switchChapter(activeChapter - 1)">← 上一卷</button>
          <span class="chapter-indicator">{{ CHAPTER_NAMES[activeChapter] }} / 卷五</span>
          <button type="button" class="chapter-turn-btn" :disabled="activeChapter >= CHAPTER_NAMES.length - 1" @click="switchChapter(activeChapter + 1)">下一卷 →</button>
        </nav>
      </div>
    </section>

    <!-- VIEW B: YOHAKU CHRONICLE STREAM (720px Narrow Literary Column) -->
    <section v-else class="yohaku-stage" :class="{ 'is-revisit': skipReveal }" aria-live="polite">
      <div class="chronicle-wrap">
        <article
          v-for="item in chapterItems"
          :key="item.id"
          class="chronicle-row"
          :class="{ 'is-random-picked': randomSpotlightId === item.id }"
          :data-shelf-id="item.id"
          :style="{ '--wash-rgb': item.washRgb }"
        >
          <div class="ch-cover" role="button" tabindex="0" @click="openModal(item)" @keydown.enter="openModal(item)">
            <div v-if="item.type === 'book'" class="y-book">
              <div class="y-book-front">
                <img v-if="item.cover" :src="withBase(item.cover)" :alt="item.title" class="cover-img" loading="lazy" />
              </div>
              <div class="y-book-pages" aria-hidden="true" />
            </div>
            <div v-else class="y-poster">
              <img v-if="item.cover" :src="withBase(item.cover)" :alt="item.title" class="cover-img" loading="lazy" />
            </div>
          </div>

          <div class="ch-body">
            <div class="ch-head" role="button" tabindex="0" @click="openModal(item)" @keydown.enter="openModal(item)">
              <div class="ch-title-wrap">
                <span class="ch-num">No.{{ pad2(item.rank) }}</span>
                <span class="ch-title">{{ item.title }}</span>
              </div>
              <span class="ch-score">{{ item.rating.toFixed(1) }}</span>
            </div>
            <div class="ch-creator">{{ item.creator }}<template v-if="item.year"> · {{ item.year }}</template></div>
            <p v-if="item.quote" class="ch-quote">{{ item.quote }}</p>
            <div class="ch-foot">
              <button
                type="button"
                class="odo-like-btn"
                :class="{ 'is-liked': likedMap[item.id] }"
                :aria-pressed="Boolean(likedMap[item.id])"
                @click="toggleLike(item)"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" :fill="likedMap[item.id] ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                </svg>
                <span class="odo-window">
                  <span class="odo-reel" :style="{ transform: `translateY(${likedMap[item.id] ? '-1.25em' : '0em'})` }">
                    <span>{{ item.likes }}</span>
                    <span>{{ item.likes + 1 }}</span>
                  </span>
                </span>
              </button>
              <button type="button" class="ch-more" @click="openModal(item)">手帐详情 →</button>
            </div>
          </div>
        </article>

        <nav class="chapter-pager" aria-label="卷册翻页">
          <button type="button" class="chapter-turn-btn" :disabled="activeChapter <= 0" @click="switchChapter(activeChapter - 1)">← 上一卷</button>
          <span class="chapter-indicator">{{ CHAPTER_NAMES[activeChapter] }} / 卷五</span>
          <button type="button" class="chapter-turn-btn" :disabled="activeChapter >= CHAPTER_NAMES.length - 1" @click="switchChapter(activeChapter + 1)">下一卷 →</button>
        </nav>
      </div>
    </section>
  </main>

  <!-- YOHAKU DETAIL MODAL (Desktop Centered Modal / Mobile Bottom Sheet) -->
  <div v-if="modalItem" class="modal-backdrop is-open" @click.self="closeModal">
    <div ref="modalRef" class="yohaku-modal" role="dialog" aria-modal="true" aria-label="作品手帐详情" :style="{ '--modal-wash': modalItem.washRgb }">
      <div class="modal-wash" aria-hidden="true" />
      <div class="modal-bar">
        <div class="modal-nav-pair">
          <button type="button" class="modal-text-btn" title="上一册 (←)" @click="stepModal(-1)">← 上一册</button>
          <button type="button" class="modal-text-btn" title="下一册 (→)" @click="stepModal(1)">下一册 →</button>
          <span class="modal-pos">{{ pad2(modalIndex + 1) }} / {{ sortedList.length }}</span>
        </div>
        <button type="button" class="modal-text-btn" data-modal-close title="关闭 (ESC)" @click="closeModal">关闭</button>
      </div>

      <div class="modal-body">
        <div class="modal-hero">
          <div class="modal-cover-col">
            <div v-if="modalItem.type === 'book'" class="y-book">
              <div class="y-book-front">
                <img v-if="modalItem.cover" :src="withBase(modalItem.cover)" :alt="modalItem.title" class="cover-img" />
              </div>
              <div class="y-book-pages" aria-hidden="true" />
            </div>
            <div v-else class="y-poster">
              <img v-if="modalItem.cover" :src="withBase(modalItem.cover)" :alt="modalItem.title" class="cover-img" />
            </div>
          </div>

          <div class="modal-meta-col">
            <h2 class="modal-title">{{ modalItem.title }}</h2>
            <div v-if="modalItem.origTitle" class="modal-orig">{{ modalItem.origTitle }}</div>
            <div class="modal-score-line">
              <span>豆瓣 {{ modalItem.rating.toFixed(1) }} / 10</span>
              <span v-if="modalItem.votes">· {{ modalItem.votes.toLocaleString('zh-CN') }} 人评价</span>
            </div>
          </div>
        </div>

        <div class="modal-kv">
          <div>
            <span class="mkv-k">{{ modalItem.type === 'book' ? '作者' : '主创' }}</span>
            <span class="mkv-v">{{ modalItem.creator || '未知' }}</span>
          </div>
          <div>
            <span class="mkv-k">年份与榜单</span>
            <span class="mkv-v">{{ modalItem.year || '-' }} · Top {{ modalItem.rank }}</span>
          </div>
        </div>

        <div v-if="modalItem.quote" class="modal-quote">
          <p class="modal-quote-text">{{ modalItem.quote }}</p>
          <div class="modal-quote-foot">
            <span>{{ modalItem.quoteSource }}</span>
            <button type="button" class="modal-text-btn" @click="copyText(`${modalItem.quote} ——《${modalItem.title}》`, '已复制摘录')">复制摘录</button>
          </div>
        </div>

        <p v-if="modalItem.synopsis" class="modal-synopsis">{{ modalItem.synopsis }}</p>
      </div>

      <div class="modal-foot">
        <div class="modal-links">
          <a v-for="lk in modalItem.links" :key="lk.url" :href="lk.url" target="_blank" rel="noreferrer">{{ lk.label }} ↗</a>
        </div>
        <button
          type="button"
          class="odo-like-btn"
          :class="{ 'is-liked': likedMap[modalItem.id] }"
          :aria-pressed="Boolean(likedMap[modalItem.id])"
          @click="toggleLike(modalItem)"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" :fill="likedMap[modalItem.id] ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
          <span class="odo-window">
            <span class="odo-reel" :style="{ transform: `translateY(${likedMap[modalItem.id] ? '-1.25em' : '0em'})` }">
              <span>{{ modalItem.likes }}</span>
              <span>{{ modalItem.likes + 1 }}</span>
            </span>
          </span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.stage-wrap {
  position: relative;
  z-index: 2;
  max-width: 1060px;
  width: 100%;
  margin: 0 auto;
  padding: 112px 36px 72px;
  flex: 1;
}

.yohaku-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 28px;
  padding-bottom: 26px;
  border-bottom: 1px solid var(--line);
  flex-wrap: wrap;
}
.head-left { display: flex; flex-direction: column; gap: 8px; }
.page-title {
  font-family: var(--font-serif);
  font-size: clamp(2rem, 3.2vw, 2.55rem);
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.2;
  color: var(--text);
}
.page-sub { font-size: 0.94rem; color: var(--text-secondary); }

.type-switch { display: inline-flex; align-items: baseline; gap: 28px; }
.type-tab {
  position: relative;
  display: inline-flex;
  align-items: baseline;
  gap: 7px;
  padding: 4px 0 9px;
  font-family: var(--font-serif);
  font-size: 1.12rem;
  font-weight: 400;
  color: var(--text-muted);
  transition: color 180ms var(--ease-out);
}
.type-tab:hover { color: var(--text-secondary); }
.type-tab.is-active { color: var(--text); font-weight: 500; }
.type-tab-num { font-family: var(--font-mono); font-size: 0.8rem; color: var(--text-muted); font-variant-numeric: tabular-nums; }
.type-tab.is-active .type-tab-num { color: var(--accent); }
.type-tab-curve { position: absolute; bottom: 0; left: 0; right: 0; height: 6px; opacity: 0; transition: opacity 220ms var(--ease-out); pointer-events: none; }
.type-tab.is-active .type-tab-curve { opacity: 1; }

.index-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 16px 0 18px;
  border-bottom: 1px solid var(--line-soft);
  flex-wrap: wrap;
}
.chapter-nav { display: inline-flex; align-items: center; gap: 20px; overflow-x: auto; scrollbar-width: none; max-width: 100%; }
.chapter-nav::-webkit-scrollbar { display: none; }
.chapter-btn {
  position: relative;
  padding: 4px 0;
  font-size: 0.9rem;
  color: var(--text-muted);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  transition: color 180ms var(--ease-out);
}
.chapter-btn:hover { color: var(--text-secondary); }
.chapter-btn.is-active { color: var(--text); font-weight: 500; }
.chapter-btn.is-active::after { content: ""; position: absolute; left: 0; right: 0; bottom: -2px; height: 1.5px; background: var(--accent); }
.chapter-range { font-family: var(--font-mono); font-size: 0.76rem; margin-left: 4px; opacity: 0.65; }

.index-tools { display: inline-flex; align-items: center; gap: 18px; flex-wrap: wrap; font-size: 0.86rem; color: var(--text-muted); }
.tool-group { display: inline-flex; align-items: center; gap: 8px; }
.tool-sep { width: 1px; height: 12px; background: var(--line); }
.text-opt { color: var(--text-muted); padding: 2px 0; transition: color 160ms var(--ease-out); }
.text-opt:hover { color: var(--text); }
.text-opt.is-active { color: var(--accent); font-weight: 500; }
.random-link { color: var(--text-secondary); transition: color 160ms var(--ease-out); }
.random-link:hover { color: var(--accent); }

.yohaku-stage { padding-top: 44px; animation: gentleReveal 240ms var(--ease-out); }
.yohaku-stage.is-revisit { animation: none; }
@keyframes gentleReveal {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

.spread-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.38fr) 1px minmax(0, 0.94fr);
  gap: 44px;
  align-items: start;
  padding-bottom: 52px;
}
.spread-divider { width: 1px; align-self: stretch; background: linear-gradient(180deg, transparent, var(--line) 12%, var(--line) 88%, transparent); }

.lead-feature { position: relative; display: flex; gap: 28px; align-items: flex-start; padding: 8px 0 8px 22px; }
.lead-feature::before { content: ""; position: absolute; left: 0; top: 10px; bottom: 10px; width: 2px; background: var(--accent); }
.lead-wash {
  position: absolute; left: -18px; top: -16px; width: 260px; height: 260px; border-radius: 50%;
  background: radial-gradient(circle, rgba(var(--wash-rgb, 207, 162, 95), 0.16), transparent 68%);
  pointer-events: none; z-index: 0;
}
.lead-cover-wrap { position: relative; z-index: 1; width: 146px; flex-shrink: 0; cursor: pointer; }
.lead-info { position: relative; z-index: 1; flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 10px; }
.lead-meta-row { display: flex; align-items: baseline; gap: 12px; font-size: 0.84rem; color: var(--text-muted); font-variant-numeric: tabular-nums; }
.lead-rank { font-family: var(--font-mono); color: var(--accent); }
.lead-title { font-family: var(--font-serif); font-size: 1.48rem; font-weight: 500; line-height: 1.32; color: var(--text); cursor: pointer; transition: color 180ms var(--ease-out); }
.lead-title:hover { color: var(--accent); }
.lead-creator { font-size: 0.9rem; color: var(--text-secondary); }
.lead-quote { margin-top: 4px; padding: 8px 0 8px 14px; border-left: 1.5px solid var(--line-accent); font-family: var(--font-serif); font-size: 0.96rem; line-height: 1.72; color: var(--text); }
.lead-spec { font-size: 0.85rem; color: var(--text-muted); line-height: 1.65; }
.lead-actions { margin-top: 8px; display: flex; align-items: center; gap: 18px; flex-wrap: wrap; font-size: 0.86rem; }
.lead-action-primary { color: var(--accent); font-weight: 500; transition: opacity 160ms var(--ease-out); }
.lead-action-primary:hover { opacity: 0.78; }

.trio-col { display: flex; flex-direction: column; gap: 6px; }
.trio-head { font-size: 0.84rem; color: var(--text-muted); margin-bottom: 10px; display: flex; align-items: baseline; justify-content: space-between; }
.trio-row {
  position: relative; display: flex; align-items: center; gap: 14px;
  padding: 10px 10px 10px 16px; text-align: left; border-radius: 8px;
  transition: padding-left 180ms var(--ease-out), background-color 180ms var(--ease-out);
}
.trio-row::before { content: ""; position: absolute; left: 0; top: 12px; bottom: 12px; width: 1px; background: var(--line); transition: width 180ms var(--ease-out), background-color 180ms var(--ease-out); }
.trio-row:hover, .trio-row.is-focused { padding-left: 20px; background: var(--trio-hover); }
.trio-row:hover::before, .trio-row.is-focused::before { width: 2px; background: var(--accent); }
.trio-thumb { width: 44px; height: 62px; border-radius: 3px; overflow: hidden; flex-shrink: 0; background: var(--bg-surface); box-shadow: 0 0 0 1px var(--line-soft); }
.trio-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.trio-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.trio-top { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.trio-title { font-family: var(--font-serif); font-size: 0.98rem; font-weight: 400; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: color 160ms var(--ease-out); }
.trio-row:hover .trio-title, .trio-row.is-focused .trio-title { color: var(--accent); }
.trio-score { font-family: var(--font-mono); font-size: 0.8rem; color: var(--text-muted); font-variant-numeric: tabular-nums; flex-shrink: 0; }
.trio-sub { font-size: 0.84rem; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

/* Compact 6-Col Jewel Shelf */
.shelf-band { padding-top: 36px; border-top: 1px solid var(--line); }
.shelf-band-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; margin-bottom: 28px; }
.shelf-band-title { font-family: var(--font-serif); font-size: 1.18rem; font-weight: 500; color: var(--text); }
.shelf-band-note { font-size: 0.84rem; color: var(--text-muted); }

.compact-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 32px 26px; align-items: end; }
.jewel-item { position: relative; display: flex; flex-direction: column; cursor: pointer; text-align: left; min-width: 0; }
.jewel-wash {
  position: absolute; inset: -10px -10px 36px -10px; border-radius: 12px;
  background: radial-gradient(circle at 50% 45%, rgba(var(--wash-rgb, 207, 162, 95), 0.2), transparent 68%);
  opacity: 0; pointer-events: none; transition: opacity 240ms var(--ease-out); z-index: 0;
}
.jewel-item:hover .jewel-wash, .jewel-item.is-selected .jewel-wash { opacity: 1; }
.jewel-object { position: relative; z-index: 1; width: 100%; perspective: 720px; }

.y-book { position: relative; width: 92%; aspect-ratio: 1 / 1.42; transform: rotateY(-5deg); transform-origin: left center; transition: transform 240ms var(--ease-out); }
.jewel-item:hover .y-book, .lead-cover-wrap:hover .y-book { transform: rotateY(-12deg) translateY(-4px); }
.jewel-item.is-random-picked .y-book { transform: rotateY(-14deg) translateY(-8px); }
.jewel-item.is-random-picked .y-book-front { box-shadow: 0 0 0 1.5px var(--accent), var(--shadow-float); }
.jewel-item.is-random-picked .y-poster { transform: translateY(-8px); box-shadow: 0 0 0 1.5px var(--accent), var(--shadow-float); }
.jewel-item:active .y-book { transform: rotateY(-8deg) translateY(1px) scale(0.985); }
.jewel-item:active .y-poster { transform: translateY(1px) scale(0.985); }
.random-pill {
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 6;
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid var(--line-accent);
  background: var(--bg-surface);
  color: var(--accent);
  font-size: 0.7rem;
  white-space: nowrap;
  box-shadow: var(--shadow-whisper);
}
.chronicle-row.is-random-picked {
  border-left: 2px solid var(--accent);
  background: var(--accent-soft);
}
.y-book-front {
  position: relative; z-index: 2; width: 100%; height: 100%;
  border-radius: 2px 5px 5px 2px; overflow: hidden; background: var(--bg-surface);
  box-shadow: 0 0 0 1px var(--line-soft), var(--shadow-whisper);
}
.y-book-front::before {
  content: ""; position: absolute; top: 0; bottom: 0; left: 0; width: 11px;
  background: linear-gradient(90deg, rgba(0, 0, 0, 0.34) 0%, rgba(255, 255, 255, 0.2) 22%, rgba(0, 0, 0, 0.16) 40%, transparent 100%);
  z-index: 3; pointer-events: none;
}
.y-book-pages {
  position: absolute; top: 4px; bottom: 4px; right: -6px; width: 7px; border-radius: 0 2px 2px 0;
  background: repeating-linear-gradient(90deg, #ece6d9 0px, #ece6d9 1px, #cfc7b6 1px, #cfc7b6 2px);
  border-right: 1.5px solid rgba(30, 28, 25, 0.58);
  box-shadow: inset 2px 0 3px rgba(0, 0, 0, 0.2); z-index: 1;
  transition: right 220ms var(--ease-out), width 220ms var(--ease-out);
}
.jewel-item:hover .y-book-pages, .lead-cover-wrap:hover .y-book-pages { right: -8px; width: 9px; }

.y-poster {
  position: relative; width: 100%; aspect-ratio: 2 / 3; border-radius: 5px; overflow: hidden;
  background: var(--bg-surface); box-shadow: 0 0 0 1px var(--line-soft), var(--shadow-whisper);
  transition: transform 240ms var(--ease-out), box-shadow 240ms var(--ease-out);
}
.jewel-item:hover .y-poster, .lead-cover-wrap:hover .y-poster { transform: translateY(-4px); box-shadow: 0 0 0 1px var(--line-accent), var(--shadow-whisper); }

.cover-img { width: 100%; height: 100%; object-fit: cover; display: block; }

.jewel-meta { position: relative; z-index: 1; margin-top: 11px; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.jewel-title-row { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; min-width: 0; }
.jewel-title { font-family: var(--font-serif); font-size: 0.92rem; font-weight: 400; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: color 160ms var(--ease-out); }
.jewel-item:hover .jewel-title, .jewel-item.is-selected .jewel-title { color: var(--accent); }
.jewel-sub { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; font-size: 0.8rem; color: var(--text-muted); font-variant-numeric: tabular-nums; }
.jewel-author { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.jewel-score { font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-muted); flex-shrink: 0; }
.jewel-item:hover .jewel-score, .jewel-item.is-selected .jewel-score { color: var(--accent); }

/* Chronicle Stream */
.chronicle-wrap { max-width: 720px; margin: 0 auto; display: flex; flex-direction: column; }
.chronicle-row {
  position: relative; display: flex; gap: 20px; padding: 22px 14px;
  border-bottom: 1px solid var(--line-soft); border-radius: 8px;
  transition: background-color 200ms var(--ease-out);
}
.chronicle-row:hover {
  background: radial-gradient(420px circle at 10% 50%, rgba(var(--wash-rgb, 207, 162, 95), 0.1), transparent 72%), var(--chronicle-hover);
}
.ch-cover { width: 68px; flex-shrink: 0; cursor: pointer; }
.ch-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
.ch-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; cursor: pointer; }
.ch-title-wrap { display: flex; align-items: baseline; gap: 10px; min-width: 0; }
.ch-num { font-family: var(--font-mono); font-size: 0.8rem; color: var(--text-muted); font-variant-numeric: tabular-nums; }
.ch-title { font-family: var(--font-serif); font-size: 1.08rem; font-weight: 500; color: var(--text); transition: color 160ms var(--ease-out); }
.chronicle-row:hover .ch-title { color: var(--accent); }
.ch-score { font-family: var(--font-mono); font-size: 0.84rem; color: var(--accent); font-variant-numeric: tabular-nums; flex-shrink: 0; }
.ch-creator { font-size: 0.86rem; color: var(--text-muted); }
.ch-quote { font-size: 0.92rem; color: var(--text-secondary); line-height: 1.7; }
.ch-foot { margin-top: 4px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.ch-more { font-size: 0.84rem; color: var(--text-muted); transition: color 160ms var(--ease-out); }
.chronicle-row:hover .ch-more { color: var(--accent); }

.chapter-pager { margin-top: 44px; padding-top: 22px; border-top: 1px solid var(--line-soft); display: flex; align-items: center; justify-content: space-between; gap: 16px; font-size: 0.9rem; }
.chapter-turn-btn { color: var(--text-secondary); padding: 4px 0; transition: color 160ms var(--ease-out); }
.chapter-turn-btn:hover:not(:disabled) { color: var(--accent); }
.chapter-turn-btn:disabled { opacity: 0.3; cursor: default; }
.chapter-indicator { font-family: var(--font-serif); font-size: 0.9rem; color: var(--text-muted); font-variant-numeric: tabular-nums; }

/* Odometer Like Button */
.odo-like-btn {
  display: inline-flex; align-items: center; gap: 6px; padding: 3px 9px 3px 8px; border-radius: 6px;
  border: 1px solid var(--line); color: var(--text-muted); font-size: 0.82rem; font-variant-numeric: tabular-nums;
  transition: border-color 160ms var(--ease-out), color 160ms var(--ease-out), background-color 160ms var(--ease-out);
}
.odo-like-btn:hover { border-color: var(--line-accent); color: var(--text); }
.odo-like-btn.is-liked { border-color: var(--line-accent-strong); background: var(--accent-tint); color: var(--accent); }
.odo-window { display: inline-block; height: 1.25em; overflow: hidden; line-height: 1.25em; min-width: 1.4em; text-align: center; }
.odo-reel { display: flex; flex-direction: column; transition: transform 280ms var(--ease-out); }

/* Detail Modal / Mobile Bottom Sheet */
.modal-backdrop {
  position: fixed; inset: 0; z-index: 80;
  background: var(--backdrop-veil); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
  display: flex; align-items: center; justify-content: center; padding: 24px;
}
.yohaku-modal {
  position: relative; width: 100%; max-width: 650px; max-height: min(84vh, 720px);
  border-radius: 14px; border: 1px solid var(--line); background: var(--bg);
  box-shadow: var(--shadow-float); overflow: hidden; display: flex; flex-direction: column;
  animation: modalIn 220ms var(--ease-out);
}
@keyframes modalIn {
  from { opacity: 0; transform: translateY(10px) scale(0.985); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
.modal-wash {
  position: absolute; top: 0; left: 0; right: 0; height: 220px;
  background: radial-gradient(460px circle at 24% 0%, rgba(var(--modal-wash, 207, 162, 95), 0.18), transparent 72%);
  pointer-events: none; z-index: 0;
}
.modal-bar { position: relative; z-index: 2; padding: 14px 22px; border-bottom: 1px solid var(--line-soft); display: flex; align-items: center; justify-content: space-between; font-size: 0.84rem; color: var(--text-muted); }
.modal-nav-pair { display: inline-flex; align-items: center; gap: 14px; }
.modal-pos { font-variant-numeric: tabular-nums; }
.modal-text-btn { color: var(--text-secondary); transition: color 150ms var(--ease-out); }
.modal-text-btn:hover { color: var(--accent); }
.modal-body { position: relative; z-index: 1; flex: 1; overflow-y: auto; padding: 26px 28px 28px; display: flex; flex-direction: column; gap: 22px; }
.modal-hero { display: flex; gap: 24px; align-items: flex-start; }
.modal-cover-col { width: 132px; flex-shrink: 0; }
.modal-meta-col { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 7px; }
.modal-title { font-family: var(--font-serif); font-size: 1.48rem; font-weight: 500; line-height: 1.28; color: var(--text); }
.modal-orig { font-size: 0.86rem; color: var(--text-muted); }
.modal-score-line { display: flex; align-items: center; gap: 8px; margin-top: 2px; font-size: 0.88rem; color: var(--accent); font-variant-numeric: tabular-nums; }
.modal-kv { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 18px; padding: 14px 0; border-top: 1px solid var(--line-soft); border-bottom: 1px solid var(--line-soft); font-size: 0.86rem; }
.mkv-k { color: var(--text-muted); display: block; font-size: 0.8rem; }
.mkv-v { color: var(--text); }
.modal-quote { padding: 12px 16px; border-left: 2px solid var(--accent); background: var(--accent-tint); border-radius: 0 8px 8px 0; display: flex; flex-direction: column; gap: 8px; }
.modal-quote-text { font-family: var(--font-serif); font-size: 0.96rem; line-height: 1.74; color: var(--text); }
.modal-quote-foot { display: flex; align-items: center; justify-content: space-between; font-size: 0.82rem; color: var(--text-muted); }
.modal-synopsis { font-size: 0.88rem; line-height: 1.74; color: var(--text-secondary); }
.modal-foot { position: relative; z-index: 2; padding: 14px 22px; border-top: 1px solid var(--line-soft); background: var(--bg-surface); display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 0.86rem; }
.modal-links { display: inline-flex; align-items: center; gap: 16px; color: var(--text-secondary); }
.modal-links a:hover { color: var(--accent); }

@media (prefers-reduced-motion: reduce) {
  .y-book, .y-poster, .yohaku-stage, .yohaku-modal, .odo-reel { transition: none !important; animation: none !important; }
}

@media (max-width: 960px) {
  .spread-grid { grid-template-columns: 1fr; gap: 32px; }
  .spread-divider { display: none; }
  .compact-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px 20px; }
}

@media (max-width: 680px) {
  .stage-wrap { padding: 86px 20px 52px; }
  .yohaku-head { gap: 18px; }
  .index-strip { gap: 12px; }
  .chapter-nav { gap: 14px; }
  .chapter-range { display: none; }
  .lead-feature { flex-direction: column; padding-left: 16px; gap: 18px; }
  .lead-cover-wrap { width: 124px; }
  .compact-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px 14px; }
  .jewel-title { font-size: 0.86rem; }
  /* Mobile Bottom Sheet per Yohaku anti-patterns.md */
  .modal-backdrop { align-items: flex-end; padding: 0; }
  .yohaku-modal {
    max-width: 100%; max-height: 86vh;
    border-radius: 16px 16px 0 0;
    border-left: none; border-right: none; border-bottom: none;
  }
  .modal-hero { flex-direction: column; gap: 16px; }
  .modal-cover-col { width: 112px; }
  .modal-body { padding: 20px 18px; }
}
</style>
