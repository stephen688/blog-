<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { data as allPosts, type PostItem } from '../data/posts.data'
import { CATEGORY_LABELS, SERIES_LIST } from '../data/site'
import { useTheme } from '../composables/useTheme'
import { useReading, type ReadingBookmark } from '../composables/useReading'

const { showToast } = useTheme()
const { bookmarksMap, loadReadingBookmarks, hasVisitedList, markVisitedList } = useReading()
const skipReveal = ref(false)

function getBookmark(slug: string): ReadingBookmark | null {
  return bookmarksMap.value[slug] || null
}

function truncateSection(text: string): string {
  return text.length > 14 ? `${text.slice(0, 14)}…` : text
}

function isEssay(p: PostItem): boolean {
  return p.category === 'life' || p.category === 'essay'
}

const PAGE_SIZE = 8
const LONG_MIN_THRESHOLD = 5

const activeCat = ref<string>('all')
const activeSort = ref<'newest' | 'hot' | 'oldest'>('newest')
const activeView = ref<'excerpt' | 'chronicle'>('excerpt')
const longOnly = ref(false)
const filtersOpen = ref(false)
const activeSeries = ref<string | null>(null)
const activeTag = ref<string | null>(null)
const activeMonth = ref<string | null>(null)
const query = ref('')
const currentPage = ref(1)
const tagsExpanded = ref(false)
const hoveredMonth = ref<string | null>(null)
const openSummaries = ref<Record<string, boolean>>({})
const searchInputRef = ref<HTMLInputElement | null>(null)

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function highlight(text: string): string {
  const safe = escapeHtml(text)
  const q = query.value.trim()
  if (!q) return safe
  const escapedQ = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  try {
    return safe.replace(new RegExp(`(${escapedQ})`, 'gi'), '<mark>$1</mark>')
  } catch {
    return safe
  }
}

function formatWords(n: number): string {
  if (n >= 10000) return `${(n / 10000).toFixed(1)} 万字`
  return `${n.toLocaleString('zh-CN')} 字`
}

/* Dynamic categories derived from Markdown Frontmatter */
const categories = computed(() => {
  const seen = new Map<string, number>()
  allPosts.forEach((p) => {
    seen.set(p.category, (seen.get(p.category) || 0) + 1)
  })
  const ordered = ['tech', 'life', ...Array.from(seen.keys()).filter((k) => k !== 'tech' && k !== 'life')]
  const list = [{ id: 'all', label: '全部', count: allPosts.length }]
  for (const id of ordered) {
    const count = seen.get(id)
    if (count) list.push({ id, label: CATEGORY_LABELS[id] || id, count })
  }
  return list
})

/* Filtered & sorted posts */
const filteredPosts = computed<PostItem[]>(() => {
  const q = query.value.trim().toLowerCase()
  const list = allPosts.filter((p) => {
    if (activeCat.value !== 'all' && p.category !== activeCat.value) return false
    if (longOnly.value && p.readMin < LONG_MIN_THRESHOLD) return false
    if (activeSeries.value && p.series !== activeSeries.value) return false
    if (activeTag.value && !p.tags.includes(activeTag.value)) return false
    if (activeMonth.value && !p.date.startsWith(activeMonth.value)) return false
    if (q) {
      const hay = `${p.title} ${p.excerpt} ${p.summary} ${p.tags.join(' ')}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  return [...list].sort((a, b) => {
    if (activeSort.value === 'hot') return b.views - a.views || b.date.localeCompare(a.date)
    if (activeSort.value === 'oldest') return a.date.localeCompare(b.date)
    return b.date.localeCompare(a.date) || b.views - a.views
  })
})

const hasSecondaryFilter = computed(() =>
  Boolean(activeSeries.value || activeTag.value || activeMonth.value || longOnly.value || query.value.trim())
)

const activeFilterSummary = computed(() => {
  const parts: string[] = []
  if (activeSeries.value) {
    const s = SERIES_LIST.find((x) => x.id === activeSeries.value)
    if (s) parts.push(`专栏「${s.name}」`)
  }
  if (activeTag.value) parts.push(`标签 #${activeTag.value}`)
  if (activeMonth.value) parts.push(`${activeMonth.value.replace('-', ' 年 ')} 月`)
  if (longOnly.value) parts.push(`深度长文（${LONG_MIN_THRESHOLD} 分钟以上）`)
  if (query.value.trim()) parts.push(`关键词「${query.value.trim()}」`)
  return `筛选：${parts.join(' · ')} · 共 ${filteredPosts.value.length} 篇`
})

/* Excerpt mode slicing */
const activePinned = computed<PostItem | null>(() => {
  if (activeSort.value !== 'newest' || query.value.trim()) return null
  return filteredPosts.value.find((p) => p.pinned) || null
})

const pinnedPost = computed<PostItem | null>(() =>
  currentPage.value === 1 ? activePinned.value : null
)

const regularPosts = computed<PostItem[]>(() => {
  const pinSlug = activePinned.value?.slug
  return pinSlug ? filteredPosts.value.filter((p) => p.slug !== pinSlug) : filteredPosts.value
})

const totalPages = computed(() => Math.max(1, Math.ceil(regularPosts.value.length / PAGE_SIZE)))

const pagedPosts = computed(() => {
  const page = Math.min(currentPage.value, totalPages.value)
  const start = (page - 1) * PAGE_SIZE
  return regularPosts.value.slice(start, start + PAGE_SIZE)
})

/* Chronicle mode grouping */
const yearGroups = computed(() => {
  const map = new Map<string, PostItem[]>()
  filteredPosts.value.forEach((p) => {
    const y = p.date.slice(0, 4) || '2026'
    if (!map.has(y)) map.set(y, [])
    map.get(y)!.push(p)
  })
  const years = Array.from(map.keys()).sort((a, b) =>
    activeSort.value === 'oldest' ? a.localeCompare(b) : b.localeCompare(a)
  )
  return years.map((year) => ({ year, items: map.get(year)! }))
})

/* Right sidebar: series counts, monochrome tag index, annual cadence */
const seriesWithCounts = computed(() =>
  SERIES_LIST.map((s) => ({
    ...s,
    count: allPosts.filter((p) => p.series === s.id).length
  })).filter((s) => s.count > 0)
)

const allTags = computed(() => {
  const map = new Map<string, number>()
  allPosts.forEach((p) => p.tags.forEach((t) => map.set(t, (map.get(t) || 0) + 1)))
  return Array.from(map.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-CN'))
})

const TAG_LIMIT = 10
const visibleTags = computed(() => (tagsExpanded.value ? allTags.value : allTags.value.slice(0, TAG_LIMIT)))
const hiddenTagCount = computed(() => Math.max(0, allTags.value.length - TAG_LIMIT))

const cadenceYear = computed(() => {
  const latest = allPosts[0]?.date.slice(0, 4)
  return latest || '2026'
})

const cadenceMonths = computed(() => {
  const y = cadenceYear.value
  const months = Array.from({ length: 12 }, (_, i) => ({
    m: i + 1,
    key: `${y}-${String(i + 1).padStart(2, '0')}`,
    count: 0,
    words: 0
  }))
  allPosts.forEach((p) => {
    if (p.date.startsWith(`${y}-`)) {
      const idx = parseInt(p.date.slice(5, 7), 10) - 1
      if (idx >= 0 && idx < 12) {
        months[idx].count += 1
        months[idx].words += p.words
      }
    }
  })
  const maxWords = Math.max(...months.map((x) => x.words), 1)
  return months.map((x) => ({
    ...x,
    pct: x.count > 0 ? Math.max(26, Math.round((x.words / maxWords) * 100)) : 10
  }))
})

const cadenceSummary = computed(() => {
  const targetKey = hoveredMonth.value || activeMonth.value
  if (targetKey) {
    const found = cadenceMonths.value.find((x) => x.key === targetKey)
    if (found) {
      return {
        primary: `${cadenceYear.value} 年 ${found.m} 月`,
        detail: found.count > 0 ? `${found.count} 篇 · ${formatWords(found.words)}` : '留白休整',
        secondary: ''
      }
    }
  }
  const yearPosts = cadenceMonths.value.reduce((acc, x) => acc + x.count, 0)
  const yearWords = cadenceMonths.value.reduce((acc, x) => acc + x.words, 0)
  const totalWords = allPosts.reduce((acc, p) => acc + p.words, 0)
  return {
    primary: `${cadenceYear.value} 已写 ${yearPosts} 篇`,
    detail: formatWords(yearWords),
    secondary: `累计归档 ${allPosts.length} 篇 · ${formatWords(totalWords)}`
  }
})

/* Actions */
function selectCat(id: string) {
  activeCat.value = id
  currentPage.value = 1
}

function selectSort(s: 'newest' | 'hot' | 'oldest') {
  activeSort.value = s
  currentPage.value = 1
}

function toggleSeries(id: string) {
  activeSeries.value = activeSeries.value === id ? null : id
  currentPage.value = 1
}

function toggleTag(t: string) {
  activeTag.value = activeTag.value === t ? null : t
  currentPage.value = 1
}

function toggleMonth(key: string) {
  activeMonth.value = activeMonth.value === key ? null : key
  currentPage.value = 1
}

function toggleSummary(slug: string) {
  openSummaries.value = { ...openSummaries.value, [slug]: !openSummaries.value[slug] }
}

function clearSearch() {
  query.value = ''
  currentPage.value = 1
  searchInputRef.value?.focus()
}

function resetAllFilters() {
  activeCat.value = 'all'
  activeSeries.value = null
  activeTag.value = null
  activeMonth.value = null
  longOnly.value = false
  query.value = ''
  currentPage.value = 1
}

function goPage(n: number) {
  if (n < 1 || n > totalPages.value) return
  currentPage.value = n
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
}

function onKeydown(e: KeyboardEvent) {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  const activeEl = document.activeElement as HTMLElement | null
  const inField = activeEl === searchInputRef.value || ['INPUT', 'TEXTAREA'].includes(activeEl?.tagName || '')

  if (e.key === 'Escape' && activeEl === searchInputRef.value) {
    if (query.value) {
      query.value = ''
      currentPage.value = 1
    }
    searchInputRef.value?.blur()
    return
  }

  if (inField) return

  if (e.key === '/') {
    e.preventDefault()
    searchInputRef.value?.focus()
  } else if (e.key === '1') {
    activeView.value = 'excerpt'
    showToast('已切换为「摘录」流')
  } else if (e.key === '2') {
    activeView.value = 'chronicle'
    showToast('已切换为「编年」归档')
  }
}

onMounted(() => {
  loadReadingBookmarks()
  if (hasVisitedList('posts')) {
    skipReveal.value = true
  } else {
    markVisitedList('posts')
  }
  window.addEventListener('keydown', onKeydown)
})
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <main class="stage-wrap" id="top">
    <!-- Quiet Editorial Masthead -->
    <header class="yohaku-head">
      <div class="head-left">
        <h1 class="page-title">文稿</h1>
        <p class="page-sub">全栈实战、AI Coding 工作流与校园成长随笔，留白处记下可复用的思考。</p>
      </div>

      <div class="cat-switch" role="tablist" aria-label="文稿分类">
        <button
          v-for="cat in categories"
          :key="cat.id"
          type="button"
          class="cat-tab"
          :class="{ 'is-active': activeCat === cat.id }"
          role="tab"
          :aria-selected="activeCat === cat.id"
          @click="selectCat(cat.id)"
        >
          <span>{{ cat.label }}</span>
          <span class="cat-tab-num">{{ cat.count }}</span>
          <svg class="cat-tab-curve" viewBox="0 0 64 7" fill="none" preserveAspectRatio="none" aria-hidden="true">
            <path d="M2 5C18 1.5 46 1.5 62 4.5" stroke="#cfa25f" stroke-width="1.6" stroke-linecap="round" />
          </svg>
        </button>
      </div>
    </header>

    <!-- Single 1px Hairline Utility Strip -->
    <nav class="utility-strip" aria-label="排序、版式与站内检索">
      <button
        type="button"
        class="mobile-filters"
        :class="{ 'is-active': longOnly || activeSort !== 'newest' }"
        :aria-expanded="filtersOpen"
        aria-controls="posts-filters"
        @click="filtersOpen = !filtersOpen"
      >
        {{ filtersOpen ? '收起' : '筛选' }}
        <span aria-hidden="true">{{ filtersOpen ? '−' : '+' }}</span>
      </button>
      <div id="posts-filters" class="utility-left" :class="{ 'is-open': filtersOpen }">
        <div class="tool-group" role="group" aria-label="排序方式">
          <button type="button" class="text-opt" :class="{ 'is-active': activeSort === 'newest' }" :aria-pressed="activeSort === 'newest'" @click="selectSort('newest')">最新</button>
          <span class="tool-dot" aria-hidden="true">·</span>
          <button type="button" class="text-opt" :class="{ 'is-active': activeSort === 'hot' }" :aria-pressed="activeSort === 'hot'" @click="selectSort('hot')">最热</button>
          <span class="tool-dot" aria-hidden="true">·</span>
          <button type="button" class="text-opt" :class="{ 'is-active': activeSort === 'oldest' }" :aria-pressed="activeSort === 'oldest'" @click="selectSort('oldest')">最早</button>
        </div>

        <span class="tool-sep" aria-hidden="true" />

        <button
          type="button"
          class="long-toggle"
          :class="{ 'is-active': longOnly }"
          :aria-pressed="longOnly"
          :title="`筛选 ${LONG_MIN_THRESHOLD} 分钟以上的深度长文`"
          @click="longOnly = !longOnly; currentPage = 1"
        >
          <span class="long-dot" aria-hidden="true" />
          <span>仅看长文</span>
        </button>
      </div>

      <div class="utility-right">
        <div class="tool-group" role="group" aria-label="排版视图">
          <button type="button" class="text-opt" :class="{ 'is-active': activeView === 'excerpt' }" :aria-pressed="activeView === 'excerpt'" title="摘录流 (快捷键 1)" @click="activeView = 'excerpt'">摘录</button>
          <span class="tool-dot" aria-hidden="true">·</span>
          <button type="button" class="text-opt" :class="{ 'is-active': activeView === 'chronicle' }" :aria-pressed="activeView === 'chronicle'" title="年度编年表 (快捷键 2)" @click="activeView = 'chronicle'">编年</button>
        </div>

        <span class="tool-sep" aria-hidden="true" />

        <label class="inline-search" for="posts-search-input">
          <svg class="search-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            id="posts-search-input"
            ref="searchInputRef"
            v-model="query"
            type="text"
            class="search-input"
            placeholder="检索标题、标签或摘要..."
            autocomplete="off"
            aria-label="检索文稿"
            @input="currentPage = 1"
          />
          <kbd v-if="!query.trim()" class="search-kbd">/</kbd>
          <button v-else type="button" class="search-clear" aria-label="清除搜索" @click="clearSearch">×</button>
        </label>
      </div>
    </nav>

    <!-- Asymmetric Two-Column Body: Writing Stream | 1px Hairline | 248px Index Rail -->
    <div class="blog-layout">
      <section class="stream-col" aria-live="polite">
        <div v-if="hasSecondaryFilter" class="active-filter-bar">
          <span>{{ activeFilterSummary }}</span>
          <button type="button" class="clear-filter-btn" @click="resetAllFilters">清除筛选</button>
        </div>

        <!-- Empty State -->
        <div v-if="!filteredPosts.length" class="empty-state">
          <div class="empty-state-title">没有找到符合条件的文稿</div>
          <p>试试换个关键词，或者回到全部目录翻阅。</p>
          <button type="button" class="empty-reset" @click="resetAllFilters">清除全部筛选</button>
        </div>

        <!-- MODE 1: EXCERPT STREAM -->
        <div v-else-if="activeView === 'excerpt'" class="stream-view" :class="{ 'is-revisit': skipReveal }">
          <article v-if="pinnedPost" class="pinned-post">
            <div class="post-meta-line">
              <div class="meta-facts">
                <span class="pin-mark">置顶</span>
                <span>{{ CATEGORY_LABELS[pinnedPost.category] || pinnedPost.category }}</span>
                <span>{{ pinnedPost.date }}</span>
                <span>{{ pinnedPost.readMin }} 分钟阅读</span>
                <span class="meta-words">{{ formatWords(pinnedPost.words) }}</span>
              </div>
            </div>
            <a :href="withBase(pinnedPost.url)" class="pinned-title" v-html="highlight(pinnedPost.title)" />
            <p class="pinned-excerpt" v-html="highlight(pinnedPost.excerpt)" />
            <div class="pinned-foot">
              <div class="inline-tags">
                <button
                  v-for="t in pinnedPost.tags"
                  :key="t"
                  type="button"
                  class="inline-tag"
                  :class="{ 'is-active': activeTag === t }"
                  @click="toggleTag(t)"
                >
                  #{{ t }}
                </button>
              </div>
              <div class="post-actions">
                <a
                  v-if="getBookmark(pinnedPost.slug)"
                  :href="`${withBase(pinnedPost.url)}#${encodeURIComponent(getBookmark(pinnedPost.slug)!.sectionId)}`"
                  class="resume-link"
                  :title="`从「${getBookmark(pinnedPost.slug)!.sectionTitle}」继续阅读`"
                >
                  续读 · {{ truncateSection(getBookmark(pinnedPost.slug)!.sectionTitle) }}
                </a>
                <button
                  type="button"
                  class="summary-btn"
                  :aria-expanded="Boolean(openSummaries[pinnedPost.slug])"
                  @click="toggleSummary(pinnedPost.slug)"
                >
                  <span>✦ {{ openSummaries[pinnedPost.slug] ? '收起摘要' : '速览摘要' }}</span>
                </button>
                <a :href="withBase(pinnedPost.url)" class="read-more-link">阅读全文 →</a>
              </div>
            </div>
            <div class="summary-drawer" :class="{ 'is-open': openSummaries[pinnedPost.slug] }">
              <span class="summary-drawer-label">要点速览</span>
              <span v-html="highlight(pinnedPost.summary)" />
            </div>
          </article>

          <div class="post-list">
            <article v-for="p in pagedPosts" :key="p.slug" class="post-item" :class="{ 'is-essay': isEssay(p) }">
              <div v-if="isEssay(p)" class="essay-dateline">
                <time :datetime="p.date">{{ p.date.replace(/-/g, ' · ') }}</time>
                <span aria-hidden="true">/</span>
                <span>{{ CATEGORY_LABELS[p.category] || p.category }}</span>
                <span aria-hidden="true">·</span>
                <span>{{ p.readMin }} 分钟</span>
              </div>
              <div class="post-head">
                <a :href="withBase(p.url)" class="post-title-link" v-html="highlight(p.title)" />
                <time v-if="!isEssay(p)" class="post-date-col" :datetime="p.date">{{ p.date }}</time>
              </div>
              <p class="post-excerpt" :class="{ 'is-essay-quote': isEssay(p) }" v-html="highlight(p.excerpt)" />
              <div class="post-foot">
                <div class="post-foot-left">
                  <template v-if="!isEssay(p)">
                    <span>{{ CATEGORY_LABELS[p.category] || p.category }}</span>
                    <span>·</span>
                    <span>{{ p.readMin }} 分钟</span>
                    <span>·</span>
                    <div class="inline-tags">
                      <button
                        v-for="t in p.tags"
                        :key="t"
                        type="button"
                        class="inline-tag"
                        :class="{ 'is-active': activeTag === t }"
                        @click="toggleTag(t)"
                      >
                        #{{ t }}
                      </button>
                    </div>
                  </template>
                  <template v-else>
                    <span class="essay-words">{{ formatWords(p.words) }}</span>
                  </template>
                </div>
                <div class="post-actions">
                  <a
                    v-if="getBookmark(p.slug)"
                    :href="`${withBase(p.url)}#${encodeURIComponent(getBookmark(p.slug)!.sectionId)}`"
                    class="resume-link"
                    :title="`从「${getBookmark(p.slug)!.sectionTitle}」继续阅读`"
                  >
                    续读 · {{ truncateSection(getBookmark(p.slug)!.sectionTitle) }}
                  </a>
                  <button
                    v-if="!isEssay(p)"
                    type="button"
                    class="summary-btn"
                    :aria-expanded="Boolean(openSummaries[p.slug])"
                    @click="toggleSummary(p.slug)"
                  >
                    <span>✦ {{ openSummaries[p.slug] ? '收起摘要' : '速览摘要' }}</span>
                  </button>
                  <a :href="withBase(p.url)" class="read-more-link">{{ isEssay(p) ? '翻阅 →' : '全文 →' }}</a>
                </div>
              </div>
              <div v-if="!isEssay(p)" class="summary-drawer" :class="{ 'is-open': openSummaries[p.slug] }">
                <span class="summary-drawer-label">要点速览</span>
                <span v-html="highlight(p.summary)" />
              </div>
            </article>
          </div>

          <nav v-if="totalPages > 1" class="pager-bar" aria-label="文稿分页">
            <button type="button" class="pager-btn" :disabled="currentPage <= 1" @click="goPage(currentPage - 1)">← 上一页</button>
            <div class="pager-pages">
              <button
                v-for="n in totalPages"
                :key="n"
                type="button"
                class="pager-num"
                :class="{ 'is-current': n === currentPage }"
                @click="goPage(n)"
              >
                {{ String(n).padStart(2, '0') }}
              </button>
            </div>
            <button type="button" class="pager-btn" :disabled="currentPage >= totalPages" @click="goPage(currentPage + 1)">下一页 →</button>
          </nav>
        </div>

        <!-- MODE 2: YEAR-GROUPED CHRONICLE -->
        <div v-else class="stream-view" :class="{ 'is-revisit': skipReveal }">
          <section v-for="group in yearGroups" :key="group.year" class="chronicle-year-group" :aria-label="`${group.year} 年归档`">
            <div class="chronicle-year-head">
              <h2 class="chronicle-year-title">{{ group.year }}</h2>
              <span class="chronicle-year-count">{{ group.items.length }} 篇</span>
            </div>
            <ul class="chronicle-list">
              <li v-for="p in group.items" :key="p.slug" class="chronicle-item">
                <a :href="withBase(p.url)" class="chronicle-row">
                  <span class="chronicle-left">
                    <span v-if="p.pinned" class="chronicle-pin" title="置顶主荐">✦</span>
                    <span class="chronicle-title" v-html="highlight(p.title)" />
                  </span>
                  <span class="chronicle-meta">
                    <span class="chronicle-cat">{{ CATEGORY_LABELS[p.category] || p.category }}</span>
                    <span class="chronicle-date">{{ p.date.slice(5) }}</span>
                    <span class="chronicle-time">{{ p.readMin }} min</span>
                  </span>
                </a>
                <a
                  v-if="getBookmark(p.slug)"
                  :href="`${withBase(p.url)}#${encodeURIComponent(getBookmark(p.slug)!.sectionId)}`"
                  class="chronicle-resume"
                >
                  续读 · {{ truncateSection(getBookmark(p.slug)!.sectionTitle) }} →
                </a>
              </li>
            </ul>
          </section>
        </div>
      </section>

      <div class="layout-divider" aria-hidden="true" />

      <!-- RIGHT INDEX SIDEBAR -->
      <aside class="index-aside" aria-label="专栏、标签与写作节律">
        <section class="aside-block">
          <h2 class="aside-title">专栏系列</h2>
          <ul class="series-list">
            <li v-for="s in seriesWithCounts" :key="s.id">
              <button
                type="button"
                class="series-btn"
                :class="{ 'is-active': activeSeries === s.id }"
                :aria-pressed="activeSeries === s.id"
                @click="toggleSeries(s.id)"
              >
                <span class="series-top">
                  <span class="series-name">{{ s.name }}</span>
                  <span class="series-count">{{ s.count }}</span>
                </span>
                <span class="series-desc">{{ s.desc }}</span>
              </button>
            </li>
          </ul>
        </section>

        <section class="aside-block">
          <div class="aside-head-row">
            <h2 class="aside-title">标签索引</h2>
            <span class="aside-meta">{{ allTags.length }} 个</span>
          </div>
          <div class="tag-index">
            <button
              v-for="[tag, count] in visibleTags"
              :key="tag"
              type="button"
              class="tag-link"
              :class="{ 'is-active': activeTag === tag }"
              :aria-pressed="activeTag === tag"
              @click="toggleTag(tag)"
            >
              <span>{{ tag }}</span>
              <span class="tag-cnt">{{ count }}</span>
            </button>
            <button
              v-if="hiddenTagCount > 0"
              type="button"
              class="tag-expand-btn"
              @click="tagsExpanded = !tagsExpanded"
            >
              {{ tagsExpanded ? '收起标签' : `展开全部 (+${hiddenTagCount})` }}
            </button>
          </div>
        </section>

        <section class="aside-block">
          <div class="aside-head-row">
            <h2 class="aside-title">年度写作节律</h2>
            <span class="aside-meta">{{ cadenceYear }}</span>
          </div>
          <div class="cadence-bars" role="group" :aria-label="`${cadenceYear} 年逐月发文节律`" @mouseleave="hoveredMonth = null">
            <button
              v-for="m in cadenceMonths"
              :key="m.key"
              type="button"
              class="cadence-col"
              :class="{ 'has-posts': m.count > 0, 'is-active': activeMonth === m.key }"
              :aria-label="`${cadenceYear} 年 ${m.m} 月：${m.count} 篇`"
              :aria-pressed="activeMonth === m.key"
              :title="`${cadenceYear} 年 ${m.m} 月：${m.count} 篇`"
              @mouseenter="hoveredMonth = m.key"
              @click="toggleMonth(m.key)"
            >
              <span class="cadence-bar" :style="{ height: `${m.pct}%` }" />
              <span class="cadence-month">{{ m.m }}</span>
            </button>
          </div>
          <div class="cadence-readout">
            <strong>{{ cadenceSummary.primary }}</strong> · {{ cadenceSummary.detail }}
            <template v-if="cadenceSummary.secondary">
              <br />{{ cadenceSummary.secondary }}
            </template>
          </div>
        </section>
      </aside>
    </div>
  </main>
</template>

<style scoped>
.stage-wrap {
  position: relative;
  z-index: 2;
  max-width: 1060px;
  width: 100%;
  margin: 0 auto;
  padding: 112px 36px 68px;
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

.cat-switch { display: inline-flex; align-items: baseline; gap: 26px; flex-wrap: wrap; }
.cat-tab {
  position: relative;
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  padding: 4px 0 9px;
  font-family: var(--font-serif);
  font-size: 1.06rem;
  font-weight: 400;
  color: var(--text-muted);
  white-space: nowrap;
  transition: color 180ms var(--ease-out);
}
.cat-tab:hover { color: var(--text-secondary); }
.cat-tab.is-active { color: var(--text); font-weight: 500; }
.cat-tab-num { font-family: var(--font-mono); font-size: 0.8rem; color: var(--text-muted); font-variant-numeric: tabular-nums; }
.cat-tab.is-active .cat-tab-num { color: var(--accent); }
.cat-tab-curve { position: absolute; bottom: 0; left: 0; right: 0; height: 6px; opacity: 0; transition: opacity 220ms var(--ease-out); pointer-events: none; }
.cat-tab.is-active .cat-tab-curve { opacity: 1; }

.mobile-filters { display: none; }
.utility-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 15px 0 16px;
  border-bottom: 1px solid var(--line-soft);
  flex-wrap: wrap;
  font-size: 0.88rem;
  color: var(--text-muted);
}
.utility-left, .utility-right { display: inline-flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.tool-group { display: inline-flex; align-items: center; gap: 8px; }
.tool-dot { opacity: 0.5; user-select: none; }
.tool-sep { width: 1px; height: 12px; background: var(--line); }
.text-opt { color: var(--text-muted); padding: 2px 0; transition: color 160ms var(--ease-out); }
.text-opt:hover { color: var(--text); }
.text-opt.is-active { color: var(--accent); font-weight: 500; }

.long-toggle { display: inline-flex; align-items: center; gap: 7px; color: var(--text-muted); transition: color 160ms var(--ease-out); }
.long-toggle:hover { color: var(--text); }
.long-dot {
  width: 7px; height: 7px; border-radius: 50%;
  border: 1.5px solid var(--text-muted);
  transition: background-color 160ms var(--ease-out), border-color 160ms var(--ease-out);
}
.long-toggle.is-active { color: var(--accent); font-weight: 500; }
.long-toggle.is-active .long-dot { background: var(--accent); border-color: var(--accent); }

.inline-search {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  width: 224px;
  padding: 3px 0 4px;
  border-bottom: 1px solid var(--line);
  transition: border-color 180ms var(--ease-out);
}
.inline-search:focus-within { border-bottom-color: var(--accent); }
.search-ico { color: var(--text-muted); flex-shrink: 0; transition: color 160ms var(--ease-out); }
.inline-search:focus-within .search-ico { color: var(--accent); }
.search-input { flex: 1; min-width: 0; background: transparent; border: none; outline: none; color: var(--text); font-family: var(--font-sans); font-size: 0.87rem; }
.search-input::placeholder { color: var(--text-muted); }
.search-kbd { font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-muted); padding: 0 5px; border: 1px solid var(--line); border-radius: 4px; line-height: 1.45; flex-shrink: 0; }
.inline-search:focus-within .search-kbd { opacity: 0.35; }
.search-clear { color: var(--text-muted); font-size: 1rem; line-height: 1; padding: 0 3px; transition: color 140ms var(--ease-out); }
.search-clear:hover { color: var(--text); }

/* Asymmetric Two-Column Body */
.blog-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 1px 248px;
  gap: 44px;
  align-items: start;
  padding-top: 40px;
}
.layout-divider {
  width: 1px;
  align-self: stretch;
  background: linear-gradient(180deg, transparent, var(--line) 8%, var(--line) 92%, transparent);
}
.stream-col { min-width: 0; }

.active-filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 9px 14px;
  margin-bottom: 26px;
  border-left: 2px solid var(--accent);
  background: var(--bg-surface);
  font-size: 0.87rem;
  color: var(--text-secondary);
}
.clear-filter-btn { color: var(--accent); font-size: 0.86rem; white-space: nowrap; transition: opacity 150ms var(--ease-out); }
.clear-filter-btn:hover { opacity: 0.78; }

.stream-view { animation: gentleReveal 220ms var(--ease-out); }
.stream-view.is-revisit { animation: none; }
@keyframes gentleReveal {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}

.stream-col :deep(mark) {
  background: var(--accent-soft);
  color: var(--accent);
  padding: 0 2px;
  border-radius: 3px;
}

/* Pinned Lead Entry */
.pinned-post {
  position: relative;
  padding: 4px 0 28px 22px;
  margin-bottom: 10px;
  border-bottom: 1px solid var(--line);
}
.pinned-post::before {
  content: "";
  position: absolute;
  top: 4px; bottom: 28px; left: 0;
  width: 2px;
  background: var(--accent);
}
.post-meta-line {
  display: flex; align-items: center; justify-content: space-between;
  gap: 12px; flex-wrap: wrap;
  font-size: 0.86rem; color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}
.meta-facts { display: inline-flex; align-items: center; flex-wrap: wrap; row-gap: 4px; }
.meta-facts > span + span::before { content: "·"; margin: 0 7px; opacity: 0.55; }
.pin-mark { color: var(--accent); font-weight: 500; }

.pinned-title {
  display: block;
  margin-top: 10px;
  font-family: var(--font-serif);
  font-size: 1.48rem;
  font-weight: 500;
  line-height: 1.36;
  letter-spacing: -0.015em;
  color: var(--text);
  transition: color 180ms var(--ease-out);
}
.pinned-title:hover { color: var(--accent); }
.pinned-excerpt { margin-top: 10px; font-size: 0.96rem; line-height: 1.78; color: var(--text-secondary); max-width: 62ch; }
.pinned-foot {
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px dashed var(--line-soft);
  display: flex; align-items: center; justify-content: space-between;
  gap: 16px; flex-wrap: wrap;
  font-size: 0.86rem;
}

/* Standard Rows */
.post-list { display: flex; flex-direction: column; }
.post-item { position: relative; padding: 24px 0 24px 16px; border-bottom: 1px solid var(--line-soft); }
.post-item::before {
  content: "";
  position: absolute;
  top: 26px; bottom: 26px; left: 0;
  width: 2px;
  background: transparent;
  transition: background-color 180ms var(--ease-out);
}
.post-item:hover::before { background: var(--line-accent-strong); }
.post-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; }
.post-title-link {
  font-family: var(--font-serif);
  font-size: 1.18rem;
  font-weight: 500;
  line-height: 1.42;
  letter-spacing: -0.01em;
  color: var(--text);
  display: inline-block;
  transition: color 180ms var(--ease-out), transform 180ms var(--ease-out);
}
.post-item:hover .post-title-link { color: var(--accent); transform: translateX(3px); }
.post-date-col { font-family: var(--font-mono); font-size: 0.84rem; color: var(--text-muted); white-space: nowrap; flex-shrink: 0; font-variant-numeric: tabular-nums; }
.post-excerpt { margin-top: 7px; font-size: 0.94rem; line-height: 1.74; color: var(--text-secondary); max-width: 62ch; }
.post-foot { margin-top: 13px; display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; font-size: 0.85rem; color: var(--text-muted); }
.post-foot-left { display: inline-flex; align-items: center; gap: 10px; flex-wrap: wrap; font-variant-numeric: tabular-nums; }
.inline-tags { display: inline-flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.inline-tag { color: var(--text-muted); transition: color 150ms var(--ease-out); }
.inline-tag:hover, .inline-tag.is-active { color: var(--accent); }
.post-item.is-essay {
  padding-top: 22px;
  padding-bottom: 22px;
}
.essay-dateline {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  letter-spacing: 0.04em;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}
.post-excerpt.is-essay-quote {
  font-family: var(--font-serif);
  font-size: 0.96rem;
  line-height: 1.84;
  color: var(--text-secondary);
  padding-left: 12px;
  border-left: 1px solid var(--line);
  margin-top: 10px;
}
.essay-words {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--text-muted);
}
.post-actions { display: inline-flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.resume-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.82rem;
  color: var(--accent);
  border-bottom: 1px dashed var(--line-accent);
  padding-bottom: 1px;
  transition: opacity 150ms var(--ease-out);
}
.resume-link:hover { opacity: 0.78; }
.chronicle-item { position: relative; }
.chronicle-resume {
  display: inline-block;
  margin: -4px 0 10px 18px;
  font-size: 0.8rem;
  color: var(--accent);
  transition: opacity 150ms var(--ease-out);
}
.chronicle-resume:hover { opacity: 0.78; }
.summary-btn { display: inline-flex; align-items: center; gap: 4px; color: var(--text-muted); font-size: 0.85rem; transition: color 160ms var(--ease-out); }
.summary-btn:hover, .summary-btn[aria-expanded="true"] { color: var(--accent); }
.read-more-link { color: var(--text-secondary); transition: color 160ms var(--ease-out); }
.read-more-link:hover { color: var(--accent); }

.summary-drawer {
  display: none;
  margin-top: 14px;
  padding: 13px 16px;
  border-left: 2px solid var(--line-accent-strong);
  background: var(--bg-surface);
  font-size: 0.89rem;
  line-height: 1.72;
  color: var(--text-secondary);
  animation: gentleReveal 180ms var(--ease-out);
}
.summary-drawer.is-open { display: block; }
.summary-drawer-label { color: var(--accent); font-weight: 500; margin-right: 6px; }

.pager-bar { margin-top: 32px; display: flex; align-items: center; justify-content: space-between; gap: 16px; font-size: 0.88rem; color: var(--text-muted); font-variant-numeric: tabular-nums; }
.pager-btn { color: var(--text-secondary); padding: 4px 0; transition: color 160ms var(--ease-out), opacity 160ms var(--ease-out); }
.pager-btn:hover:not(:disabled) { color: var(--accent); }
.pager-btn:disabled { opacity: 0.32; cursor: default; }
.pager-pages { display: inline-flex; align-items: center; gap: 14px; font-family: var(--font-mono); font-size: 0.85rem; }
.pager-num { color: var(--text-muted); padding: 2px 4px; transition: color 150ms var(--ease-out); }
.pager-num:hover { color: var(--text); }
.pager-num.is-current { color: var(--accent); border-bottom: 1.5px solid var(--accent); }

/* Chronicle Mode */
.chronicle-year-group { margin-bottom: 42px; }
.chronicle-year-group:last-child { margin-bottom: 0; }
.chronicle-year-head { display: flex; align-items: baseline; justify-content: space-between; padding-bottom: 10px; margin-bottom: 6px; border-bottom: 1px solid var(--line); }
.chronicle-year-title { font-family: var(--font-serif); font-size: 1.32rem; font-weight: 500; letter-spacing: -0.01em; color: var(--text); font-variant-numeric: tabular-nums; }
.chronicle-year-count { font-family: var(--font-mono); font-size: 0.82rem; color: var(--text-muted); font-variant-numeric: tabular-nums; }
.chronicle-list { list-style: none; display: flex; flex-direction: column; }
.chronicle-row {
  display: flex; align-items: baseline; justify-content: space-between; gap: 18px;
  padding: 12px 10px; margin: 0 -10px; border-radius: 6px;
  border-bottom: 1px solid var(--line-soft);
  transition: opacity 180ms var(--ease-out), background-color 160ms var(--ease-out), color 160ms var(--ease-out);
}
.chronicle-row:last-child { border-bottom: none; }
.chronicle-left { display: flex; align-items: baseline; gap: 10px; min-width: 0; }
.chronicle-title { font-size: 0.98rem; font-weight: 400; color: var(--text); transition: color 160ms var(--ease-out); }
.chronicle-pin { color: var(--accent); font-size: 0.82rem; flex-shrink: 0; }
.chronicle-meta { display: inline-flex; align-items: center; gap: 14px; flex-shrink: 0; font-size: 0.84rem; color: var(--text-muted); font-variant-numeric: tabular-nums; }
.chronicle-cat { color: var(--text-muted); white-space: nowrap; }
.chronicle-date, .chronicle-time { font-family: var(--font-mono); font-size: 0.82rem; white-space: nowrap; }
.chronicle-time { min-width: 46px; text-align: right; }

@media (hover: hover) {
  .chronicle-list:hover .chronicle-row { opacity: 0.42; }
  .chronicle-list .chronicle-row:hover { opacity: 1; background: var(--bg-surface); }
  .chronicle-list .chronicle-row:hover .chronicle-title { color: var(--accent); }
}

.empty-state { padding: 64px 20px; text-align: center; color: var(--text-muted); font-size: 0.94rem; }
.empty-state-title { font-family: var(--font-serif); font-size: 1.16rem; font-weight: 500; color: var(--text); margin-bottom: 8px; }
.empty-reset { margin-top: 16px; color: var(--accent); border-bottom: 1px solid var(--line-accent); padding-bottom: 2px; font-size: 0.88rem; }

/* Right Index Sidebar */
.index-aside { position: sticky; top: 86px; display: flex; flex-direction: column; gap: 34px; }
.aside-block { display: flex; flex-direction: column; gap: 12px; }
.aside-head-row { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.aside-title { font-family: var(--font-serif); font-size: 1rem; font-weight: 500; color: var(--text); letter-spacing: -0.01em; }
.aside-meta { font-family: var(--font-mono); font-size: 0.8rem; color: var(--text-muted); font-variant-numeric: tabular-nums; }

.series-list { list-style: none; display: flex; flex-direction: column; gap: 4px; }
.series-btn {
  width: 100%; text-align: left; padding: 9px 0 9px 12px;
  border-left: 2px solid transparent; display: flex; flex-direction: column; gap: 3px;
  transition: border-color 160ms var(--ease-out), background-color 160ms var(--ease-out);
}
.series-btn:hover { border-left-color: var(--line-accent); }
.series-btn.is-active { border-left-color: var(--accent); background: var(--accent-tint); padding-right: 10px; }
.series-top { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.series-name { font-size: 0.9rem; font-weight: 500; color: var(--text-secondary); transition: color 160ms var(--ease-out); }
.series-btn:hover .series-name, .series-btn.is-active .series-name { color: var(--accent); }
.series-count { font-family: var(--font-mono); font-size: 0.8rem; color: var(--text-muted); font-variant-numeric: tabular-nums; }
.series-desc { font-size: 0.82rem; line-height: 1.5; color: var(--text-muted); }

.tag-index { display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: baseline; }
.tag-link {
  display: inline-flex; align-items: baseline; gap: 4px;
  font-size: 0.86rem; color: var(--text-secondary);
  padding-bottom: 1px; border-bottom: 1px solid transparent;
  transition: color 150ms var(--ease-out), border-color 150ms var(--ease-out);
}
.tag-link:hover { color: var(--text); border-bottom-color: var(--line); }
.tag-link.is-active { color: var(--accent); border-bottom-color: var(--accent); font-weight: 500; }
.tag-cnt { font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-muted); font-variant-numeric: tabular-nums; }
.tag-link.is-active .tag-cnt { color: var(--accent); }
.tag-expand-btn { font-size: 0.82rem; color: var(--text-muted); padding-bottom: 1px; border-bottom: 1px dashed var(--line); transition: color 150ms var(--ease-out), border-color 150ms var(--ease-out); }
.tag-expand-btn:hover { color: var(--accent); border-bottom-color: var(--line-accent); }

.cadence-bars {
  display: grid; grid-template-columns: repeat(12, 1fr); gap: 6px; align-items: end;
  height: 54px; padding: 6px 0 4px; border-bottom: 1px solid var(--line-soft);
}
.cadence-col { height: 100%; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 5px; padding: 0; }
.cadence-bar {
  width: 100%; min-height: 4px; border-radius: 2px 2px 0 0;
  background: var(--line);
  transition: background-color 160ms var(--ease-out);
}
.cadence-col.has-posts .cadence-bar { background: var(--cadence-bar-fill); }
.cadence-col:hover .cadence-bar, .cadence-col.is-active .cadence-bar { background: var(--accent); }
.cadence-month { font-family: var(--font-mono); font-size: 0.74rem; color: var(--text-muted); line-height: 1; }
.cadence-col.is-active .cadence-month { color: var(--accent); }
.cadence-readout { font-size: 0.83rem; color: var(--text-muted); font-variant-numeric: tabular-nums; line-height: 1.55; }
.cadence-readout strong { color: var(--text-secondary); font-weight: 500; }

@media (prefers-reduced-motion: reduce) {
  .stream-view, .summary-drawer, .post-title-link, .chronicle-row { transition: none !important; animation: none !important; }
}

@media (max-width: 960px) {
  .blog-layout { grid-template-columns: 1fr; gap: 36px; }
  .layout-divider { display: none; }
  .index-aside {
    position: static; padding-top: 28px; border-top: 1px solid var(--line);
    display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px 32px;
  }
}

@media (max-width: 680px) {
  .stage-wrap { padding: 86px 20px 52px; }
  .yohaku-head { gap: 18px; padding-bottom: 20px; }
  .cat-switch { gap: 18px; width: 100%; }
  .cat-tab { font-size: 0.98rem; }
  .utility-strip {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 4px 12px;
    padding: 8px 0;
  }
  .utility-right { grid-area: 1 / 1; gap: 10px; }
  .utility-right .tool-sep { display: none; }
  .mobile-filters { display: inline-flex; gap: 5px; align-items: center; grid-area: 1 / 2; }
  .mobile-filters.is-active, .mobile-filters[aria-expanded="true"] { color: var(--accent); }
  .utility-left { display: none; grid-column: 1 / -1; }
  .utility-left.is-open { display: flex; }
  .utility-strip button { min-height: 38px; }
  .text-opt:not(.is-active), .long-toggle:not(.is-active), .mobile-filters,
  .search-input::placeholder, .search-ico, .cat-tab:not(.is-active), .summary-btn { color: var(--text-secondary); }
  .inline-search { flex: 1; min-width: 120px; width: auto; padding: 0 8px; background: var(--bg-surface); border-radius: 6px; }
  .search-input { min-height: 38px; font-size: 16px; }
  .search-kbd { display: none; }
  .blog-layout { padding-top: 28px; }
  .pinned-post { padding: 2px 0 22px 16px; }
  .pinned-title { font-size: 1.28rem; }
  .meta-words { display: none; }
  .post-item { padding: 20px 0 20px 12px; }
  .post-head { flex-direction: column; gap: 4px; }
  .post-title-link { font-size: 1.08rem; }
  .chronicle-row { flex-direction: column; gap: 4px; padding: 12px 6px; margin: 0 -6px; }
  .chronicle-meta { gap: 10px; }
  .index-aside { grid-template-columns: 1fr; gap: 26px; }
}
</style>
