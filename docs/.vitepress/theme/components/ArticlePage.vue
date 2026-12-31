<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { inBrowser, useData, useRoute, withBase } from 'vitepress'
import { data as allPosts } from '../data/posts.data'
import { CATEGORY_LABELS, SITE_DATA } from '../data/site'
import { useTheme } from '../composables/useTheme'
import { useReading } from '../composables/useReading'
import GiscusComments from './GiscusComments.vue'

interface TocHeading {
  id: string
  text: string
  level: number
}

const { frontmatter, site } = useData()
const route = useRoute()
const { cmdOpen, copyText, showToast } = useTheme()
const { setArticleChrome, resetArticleChrome, saveReadingBookmark, clearReadingBookmark } = useReading()

const proseRef = ref<HTMLElement | null>(null)
const titleRef = ref<HTMLElement | null>(null)
const headings = ref<TocHeading[]>([])
const activeHeadingId = ref('')
const mobileTocOpen = ref(false)
let bookmarkSaveTimer: ReturnType<typeof setTimeout> | null = null
let bookmarkClearTimer: ReturnType<typeof setTimeout> | null = null
let pendingBookmark: { slug: string; sectionId: string; sectionTitle: string; progress: number } | null = null
let hasScrolledInPost = false

/* Reading progress ring */
const scrollPct = ref(0)
const RING_CIRCUMFERENCE = 2 * Math.PI * 15
const ringOffset = computed(() => RING_CIRCUMFERENCE * (1 - scrollPct.value / 100))

/* Font size, Focus Mode, Companion Split-Screen */
type FontScale = 'sm' | 'md' | 'lg'
const fontSize = ref<FontScale>('md')
const focusMode = ref(false)
const companionOpen = ref(false)
const companionNote = ref('')

/* Current post metadata + Prev/Next derived from posts.data.ts */
const currentPost = computed(() => {
  const basePrefix = site.value.base.replace(/\/$/, '')
  const stripped = basePrefix && route.path.startsWith(basePrefix) ? route.path.slice(basePrefix.length) : route.path
  const cleanRoute = stripped.replace(/\.html$/, '').replace(/\/$/, '')
  return (
    allPosts.find((p) => p.url.replace(/\.html$/, '').replace(/\/$/, '') === cleanRoute) ||
    allPosts.find((p) => p.title === frontmatter.value.title) ||
    null
  )
})

const currentIndex = computed(() => {
  if (!currentPost.value) return -1
  return allPosts.findIndex((p) => p.slug === currentPost.value!.slug)
})

const prevPost = computed(() => (currentIndex.value > 0 ? allPosts[currentIndex.value - 1] : null))
const nextPost = computed(() =>
  currentIndex.value >= 0 && currentIndex.value < allPosts.length - 1 ? allPosts[currentIndex.value + 1] : null
)

const displayTitle = computed(() => currentPost.value?.title || String(frontmatter.value.title || '无题'))
const displayDate = computed(() => currentPost.value?.date || String(frontmatter.value.date || '').slice(0, 10))
const displayCat = computed(() => {
  const c = currentPost.value?.category || String(frontmatter.value.category || 'tech')
  return CATEGORY_LABELS[c] || c
})
const displayReadMin = computed(() => currentPost.value?.readMin || Number(frontmatter.value.readMin) || 5)
const displayWords = computed(() => currentPost.value?.words || Number(frontmatter.value.words) || 0)
const displayTags = computed<string[]>(() => currentPost.value?.tags || (Array.isArray(frontmatter.value.tags) ? frontmatter.value.tags : []))
const displaySummary = computed(() => currentPost.value?.summary || String(frontmatter.value.summary || frontmatter.value.excerpt || ''))
const permalink = computed(() => `https://stephen688.github.io/blog-${currentPost.value?.url || '/posts/'}`)

/* Odometer Like Counter persisted per slug */
const liked = ref(false)
const baseLikes = computed(() => Math.max(12, Math.round((currentPost.value?.views || 24) * 0.4) + 12))

function loadPostPrefs() {
  if (!inBrowser) return
  try {
    const savedSize = localStorage.getItem('steve0v0-prose-size') as FontScale | null
    if (savedSize === 'sm' || savedSize === 'md' || savedSize === 'lg') fontSize.value = savedSize
    const slug = currentPost.value?.slug || 'default'
    liked.value = localStorage.getItem(`steve0v0-like-${slug}`) === '1'
    companionNote.value = localStorage.getItem(`steve0v0-note-${slug}`) || ''
  } catch {}
}

function toggleLike() {
  liked.value = !liked.value
  if (inBrowser) {
    try {
      const slug = currentPost.value?.slug || 'default'
      localStorage.setItem(`steve0v0-like-${slug}`, liked.value ? '1' : '0')
    } catch {}
  }
  showToast(liked.value ? '谢谢你的喜欢' : '已取消喜欢')
}

function setFontSize(size: FontScale) {
  fontSize.value = size
  if (inBrowser) {
    try {
      localStorage.setItem('steve0v0-prose-size', size)
    } catch {}
  }
}

function saveCompanionNote() {
  if (!inBrowser) return
  try {
    const slug = currentPost.value?.slug || 'default'
    localStorage.setItem(`steve0v0-note-${slug}`, companionNote.value)
  } catch {}
}

function toggleCompanion() {
  if (!companionOpen.value && focusMode.value) focusMode.value = false
  companionOpen.value = !companionOpen.value
}

function toggleFocus(on?: boolean) {
  const next = typeof on === 'boolean' ? on : !focusMode.value
  if (next) companionOpen.value = false
  focusMode.value = next
  if (inBrowser) {
    document.documentElement.setAttribute('data-focus', next ? 'on' : 'off')
  }
  showToast(next ? '已开启专注阅读模式（按 ESC 退出）' : '已退出专注阅读模式')
}

/* Extract TOC headings from rendered Markdown content */
function extractHeadings() {
  if (!inBrowser || !proseRef.value) return
  const nodes = Array.from(proseRef.value.querySelectorAll<HTMLElement>('h2, h3'))
  const list: TocHeading[] = []
  nodes.forEach((el, idx) => {
    if (!el.id) el.id = `sec-${idx + 1}`
    const text = (el.textContent || '').replace(/[\u200B#]+/g, '').trim()
    if (!text) return
    list.push({
      id: el.id,
      text,
      level: el.tagName === 'H2' ? 2 : 3
    })
  })
  headings.value = list
  if (list.length) activeHeadingId.value = list[0].id
}

function cancelBookmarkClear() {
  if (bookmarkClearTimer) {
    clearTimeout(bookmarkClearTimer)
    bookmarkClearTimer = null
  }
}

function flushPendingBookmark() {
  cancelBookmarkClear()
  if (bookmarkSaveTimer) {
    clearTimeout(bookmarkSaveTimer)
    bookmarkSaveTimer = null
  }
  if (pendingBookmark) {
    saveReadingBookmark(pendingBookmark)
    pendingBookmark = null
  }
}

function updateScroll(fromScrollEvent = false) {
  if (!inBrowser) return
  const y = window.scrollY
  const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
  scrollPct.value = Math.round(Math.min(Math.max(y / maxScroll, 0), 1) * 100)

  let activeSectionText = ''
  if (headings.value.length) {
    let cur = headings.value[0]
    for (const h of headings.value) {
      const el = document.getElementById(h.id)
      if (el && el.getBoundingClientRect().top <= 130) cur = h
    }
    activeHeadingId.value = cur.id
    activeSectionText = cur.text
  }

  /* Hand off title + current section to top header once H1 leaves viewport */
  const titleBottom = titleRef.value ? titleRef.value.getBoundingClientRect().bottom : -1
  const revealed = y > 96 && titleBottom < 68
  setArticleChrome({
    active: true,
    revealed,
    title: displayTitle.value,
    section: activeSectionText,
    progress: scrollPct.value
  })

  /* Persist local reading bookmark for mid-article resume (guard against SPA route-exit scroll/height jump) */
  if (fromScrollEvent && y > 120) {
    hasScrolledInPost = true
  }
  const slug = currentPost.value?.slug
  const proseHeight = proseRef.value?.getBoundingClientRect().height || 0
  if (slug && hasScrolledInPost && proseHeight > 240) {
    if (scrollPct.value >= 94) {
      if (bookmarkSaveTimer) {
        clearTimeout(bookmarkSaveTimer)
        bookmarkSaveTimer = null
      }
      pendingBookmark = null
      cancelBookmarkClear()
      bookmarkClearTimer = setTimeout(() => {
        bookmarkClearTimer = null
        clearReadingBookmark(slug)
      }, 360)
    } else if (scrollPct.value >= 8 && activeHeadingId.value && activeSectionText) {
      cancelBookmarkClear()
      pendingBookmark = {
        slug,
        sectionId: activeHeadingId.value,
        sectionTitle: activeSectionText,
        progress: scrollPct.value
      }
      if (bookmarkSaveTimer) clearTimeout(bookmarkSaveTimer)
      bookmarkSaveTimer = setTimeout(() => {
        flushPendingBookmark()
      }, 160)
    }
  }
}

function onWindowScroll() {
  updateScroll(true)
}

async function scrollToId(id: string) {
  if (!inBrowser) return
  const el = document.getElementById(id)
  if (!el) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (mobileTocOpen.value) {
    mobileTocOpen.value = false
    const hash = '#' + encodeURIComponent(id)
    if (location.hash !== hash) history.pushState({}, '', hash)
  }
  if (window.matchMedia('(max-width: 680px)').matches) companionOpen.value = false
  await nextTick()
  el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
}

function scrollTop() {
  if (!inBrowser) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
}

/* Text Selection Quote Popover + Deep-Link Quote Anchor */
const quoteBar = ref({ open: false, x: 0, y: 0, text: '', blockIdx: -1 })
const anchorBanner = ref<{ active: boolean; fallback: boolean; snippet: string }>({
  active: false,
  fallback: false,
  snippet: ''
})

function getAnchorBlocks(): HTMLElement[] {
  if (!proseRef.value) return []
  return Array.from(proseRef.value.querySelectorAll<HTMLElement>('p, li, blockquote, pre'))
}

function normalizeAnchorText(s: string): string {
  return s.replace(/\s+/g, ' ').trim()
}

function handleSelection() {
  if (!inBrowser || !proseRef.value) return
  const sel = window.getSelection()
  const raw = sel ? sel.toString().trim() : ''
  if (!raw || raw.length < 4 || !sel?.rangeCount) {
    quoteBar.value.open = false
    return
  }
  const range = sel.getRangeAt(0)
  if (!proseRef.value.contains(range.commonAncestorContainer)) {
    quoteBar.value.open = false
    return
  }
  const rect = range.getBoundingClientRect()
  if (!rect.width && !rect.height) {
    quoteBar.value.open = false
    return
  }
  const startEl =
    range.startContainer.nodeType === Node.ELEMENT_NODE
      ? (range.startContainer as HTMLElement)
      : range.startContainer.parentElement
  const nearestBlock = startEl?.closest<HTMLElement>('p, li, blockquote, pre') || null
  const blocks = getAnchorBlocks()
  const blockIdx = nearestBlock ? blocks.indexOf(nearestBlock) : -1
  quoteBar.value = {
    open: true,
    x: Math.min(Math.max(rect.left + rect.width / 2, 148), window.innerWidth - 148),
    y: Math.max(rect.top - 46, 68),
    text: raw.slice(0, 180),
    blockIdx
  }
}

function copySelectedQuote() {
  const q = `> ${quoteBar.value.text}\n\n—— 摘自《${displayTitle.value}》`
  copyText(q, '已复制引文，可直接粘贴到评论区或笔记')
  quoteBar.value.open = false
  window.getSelection()?.removeAllRanges()
}

function copySelectedAnchorLink() {
  if (!inBrowser) return
  const snippet = normalizeAnchorText(quoteBar.value.text).slice(0, 48)
  const prefix = quoteBar.value.blockIdx >= 0 ? `p${quoteBar.value.blockIdx}` : ''
  const hash = `#q=${prefix}:${encodeURIComponent(snippet)}`
  const url = `${window.location.origin}${window.location.pathname}${hash}`
  copyText(url, '已复制此处定位链接')
  quoteBar.value.open = false
  window.getSelection()?.removeAllRanges()
}

function jumpQuoteToComments() {
  const q = `> ${quoteBar.value.text}\n\n`
  copyText(q, '已复制引用片段，已定位到评论区')
  quoteBar.value.open = false
  window.getSelection()?.removeAllRanges()
  scrollToId('comments')
}

function clearQuoteHighlight() {
  if (!inBrowser || !proseRef.value) return
  proseRef.value.querySelectorAll<HTMLElement>('mark.quote-anchor-mark').forEach((mark) => {
    const parent = mark.parentNode
    if (!parent) return
    while (mark.firstChild) parent.insertBefore(mark.firstChild, mark)
    parent.removeChild(mark)
    parent.normalize()
  })
  proseRef.value.querySelectorAll<HTMLElement>('.is-anchor-fallback').forEach((el) => {
    el.classList.remove('is-anchor-fallback')
  })
  anchorBanner.value = { active: false, fallback: false, snippet: '' }
}

function highlightTextInContainer(container: HTMLElement, snippet: string): HTMLElement | null {
  const needle = normalizeAnchorText(snippet)
  if (!needle) return null
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT)
  const nodes: Text[] = []
  let node: Node | null
  while ((node = walker.nextNode())) {
    if ((node.nodeValue || '').length) nodes.push(node as Text)
  }
  if (!nodes.length) return null

  /* Build normalized string with character -> (node, offset) map */
  const map: Array<{ node: Text; offset: number }> = []
  let norm = ''
  let prevSpace = true
  for (const n of nodes) {
    const val = n.nodeValue || ''
    for (let i = 0; i < val.length; i++) {
      const ch = val[i]
      const isWs = /\s/.test(ch)
      if (isWs) {
        if (!prevSpace) {
          norm += ' '
          map.push({ node: n, offset: i })
          prevSpace = true
        }
      } else {
        norm += ch
        map.push({ node: n, offset: i })
        prevSpace = false
      }
    }
  }

  let matchIdx = norm.indexOf(needle)
  let matchLen = needle.length
  if (matchIdx === -1 && needle.length > 14) {
    const shorter = needle.slice(0, Math.min(20, Math.floor(needle.length * 0.65)))
    matchIdx = norm.indexOf(shorter)
    matchLen = shorter.length
  }
  if (matchIdx === -1) return null

  const startPos = map[matchIdx]
  const endPos = map[Math.min(matchIdx + matchLen - 1, map.length - 1)]
  if (!startPos || !endPos) return null

  try {
    const range = document.createRange()
    range.setStart(startPos.node, startPos.offset)
    range.setEnd(endPos.node, Math.min(endPos.offset + 1, (endPos.node.nodeValue || '').length))
    const mark = document.createElement('mark')
    mark.className = 'quote-anchor-mark'
    const frag = range.extractContents()
    mark.appendChild(frag)
    range.insertNode(mark)
    return mark
  } catch {
    return null
  }
}

function resolveRouteHash() {
  if (!inBrowser || !proseRef.value) return
  const rawHash = window.location.hash || ''
  if (!rawHash || rawHash === '#') return

  clearQuoteHighlight()

  if (rawHash.startsWith('#q=')) {
    const payload = rawHash.slice(3)
    const colon = payload.indexOf(':')
    const prefix = colon >= 0 ? payload.slice(0, colon) : ''
    const encoded = colon >= 0 ? payload.slice(colon + 1) : payload
    let snippet = ''
    try {
      snippet = decodeURIComponent(encoded)
    } catch {
      snippet = encoded
    }
    const blockIdx = /^p(\d+)$/.test(prefix) ? Number(prefix.slice(1)) : -1
    const blocks = getAnchorBlocks()
    const targetBlock = blockIdx >= 0 && blockIdx < blocks.length ? blocks[blockIdx] : null

    let mark: HTMLElement | null = null
    if (targetBlock && snippet) {
      mark = highlightTextInContainer(targetBlock, snippet)
    }
    if (!mark && snippet) {
      mark = highlightTextInContainer(proseRef.value, snippet)
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (mark) {
      anchorBanner.value = { active: true, fallback: false, snippet }
      mark.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })
      return
    }
    if (targetBlock) {
      targetBlock.classList.add('is-anchor-fallback')
      anchorBanner.value = { active: true, fallback: true, snippet }
      targetBlock.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })
    }
    return
  }

  /* Standard section hash (e.g. from Resume Bookmark link) */
  let sectionId = rawHash.slice(1)
  try {
    sectionId = decodeURIComponent(sectionId)
  } catch {}
  const el = document.getElementById(sectionId)
  if (el) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }
}

/* Image Lightbox for real Markdown images */
const lightbox = ref({ open: false, src: '', alt: '' })

function onProseClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null
  if (!target) return
  if (target.tagName === 'IMG') {
    const img = target as HTMLImageElement
    if (img.src) {
      lightbox.value = { open: true, src: img.src, alt: img.alt || displayTitle.value }
    }
    return
  }
  const copyBtn = target.closest<HTMLButtonElement>('button.copy')
  if (copyBtn) {
    const code = copyBtn.parentElement?.querySelector('pre code')?.textContent || ''
    if (code) copyText(code, '已复制代码块')
  }
}

function onKeydown(e: KeyboardEvent) {
  if (cmdOpen.value) return
  if (e.key === 'Escape') {
    if (lightbox.value.open) {
      lightbox.value.open = false
      return
    }
    if (companionOpen.value) {
      companionOpen.value = false
      return
    }
    if (focusMode.value) {
      toggleFocus(false)
    }
  }
}

onMounted(() => {
  hasScrolledInPost = false
  loadPostPrefs()
  nextTick(() => {
    extractHeadings()
    updateScroll(false)
    resolveRouteHash()
  })
  window.addEventListener('scroll', onWindowScroll, { passive: true })
  window.addEventListener('hashchange', resolveRouteHash)
  document.addEventListener('mouseup', handleSelection)
  window.addEventListener('keydown', onKeydown)
})

watch(
  () => route.path,
  () => {
    flushPendingBookmark()
    hasScrolledInPost = false
    loadPostPrefs()
    companionOpen.value = false
    quoteBar.value.open = false
    clearQuoteHighlight()
    nextTick(() => {
      extractHeadings()
      updateScroll(false)
      resolveRouteHash()
    })
  }
)

onUnmounted(() => {
  flushPendingBookmark()
  resetArticleChrome()
  if (inBrowser) {
    document.documentElement.removeAttribute('data-focus')
    window.removeEventListener('scroll', onWindowScroll)
    window.removeEventListener('hashchange', resolveRouteHash)
    document.removeEventListener('mouseup', handleSelection)
    window.removeEventListener('keydown', onKeydown)
  }
})
</script>

<template>
  <button v-if="focusMode" type="button" class="focus-exit-bar" @click="toggleFocus(false)">
    <span>退出专注阅读</span>
    <span class="focus-esc">ESC</span>
  </button>

  <main
    id="top"
    class="article-stage"
    :class="[`is-size-${fontSize}`, { 'is-companion': companionOpen, 'is-focus': focusMode }]"
  >
    <!-- Centered Editorial Header -->
    <header class="article-hero">
      <nav class="article-crumb" aria-label="文章路径">
        <a :href="withBase('/posts/')">文稿</a>
        <span aria-hidden="true">/</span>
        <span>{{ displayCat }}</span>
      </nav>

      <h1 ref="titleRef" class="article-title">{{ displayTitle }}</h1>

      <div class="article-meta-bar">
        <span>{{ displayDate }}</span>
        <span>{{ displayReadMin }} 分钟阅读</span>
        <span v-if="displayWords">{{ displayWords.toLocaleString('zh-CN') }} 字</span>
        <span v-if="displayTags.length" class="meta-tags">
          <a v-for="t in displayTags" :key="t" :href="withBase('/posts/')" class="meta-tag-link">#{{ t }}</a>
        </span>
      </div>
    </header>

    <!-- Calm Yohaku Key Insight Card (Neutral paper + 2px warm-gold left bar) -->
    <section v-if="displaySummary" class="insight-card" aria-label="文章速览">
      <div class="insight-inner">
        <div class="insight-text">
          <div class="insight-label">关键洞察 · 速览</div>
          <p class="insight-summary">{{ displaySummary }}</p>
        </div>
        <button
          type="button"
          class="companion-btn"
          :class="{ 'is-on': companionOpen }"
          :aria-expanded="companionOpen"
          @click="toggleCompanion"
        >
          <span>{{ companionOpen ? '关闭伴读' : '开启伴读' }}</span>
        </button>
      </div>
    </section>

    <!-- Wide Reading Grid: Main 850px Editorial Column + 200px Sticky Rail -->
    <div class="reading-grid">
      <div class="article-col">
        <!-- Mobile Reading Controls Bar (visible when right rail collapses <= 1120px) -->
        <div class="mobile-reading-bar" role="toolbar" aria-label="移动端阅读控制">
          <button
            v-if="headings.length"
            type="button"
            class="mobile-bar-btn"
            :aria-expanded="mobileTocOpen"
            @click="mobileTocOpen = !mobileTocOpen"
          >
            目录 {{ mobileTocOpen ? '−' : '+' }}
          </button>
          <button
            type="button"
            class="mobile-bar-btn"
            :class="{ 'is-liked': liked }"
            :aria-pressed="liked"
            @click="toggleLike"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" :fill="liked ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
            <span class="odo-window">
              <span class="odo-reel" :style="{ transform: `translateY(${liked ? '-1.25em' : '0em'})` }">
                <span>{{ baseLikes }}</span>
                <span>{{ baseLikes + 1 }}</span>
              </span>
            </span>
          </button>

          <button type="button" class="mobile-bar-btn" @click="toggleFocus()">
            <span>{{ focusMode ? '退出专注' : '专注阅读' }}</span>
          </button>

          <div class="mobile-font-seg" role="group" aria-label="正文字号">
            <button type="button" class="font-seg-btn" :class="{ 'is-on': fontSize === 'sm' }" @click="setFontSize('sm')">小</button>
            <button type="button" class="font-seg-btn" :class="{ 'is-on': fontSize === 'md' }" @click="setFontSize('md')">中</button>
            <button type="button" class="font-seg-btn" :class="{ 'is-on': fontSize === 'lg' }" @click="setFontSize('lg')">大</button>
          </div>
        </div>

        <div v-if="headings.length && mobileTocOpen" class="mobile-toc-wrap">
          <!-- Skip VitePress's capture-phase scroll until the inline list collapses. -->
          <div class="mobile-toc-list vp-raw">
            <a
              v-for="h in headings"
              :key="h.id"
              :href="`#${h.id}`"
              :class="{ 'is-sub': h.level === 3 }"
              @click.exact.prevent="scrollToId(h.id)"
            >
              {{ h.text }}
            </a>
          </div>
        </div>

        <div v-if="anchorBanner.active" class="anchor-banner" role="status">
          <span>
            {{ anchorBanner.fallback ? '原文已微调，已回退定位到对应段落' : '已定位到分享的引文片段' }}
          </span>
          <button type="button" class="anchor-banner-close" @click="clearQuoteHighlight">清除高亮</button>
        </div>

        <!-- Rendered Markdown Prose (720px text measure + 850px wide figures/code) -->
        <article ref="proseRef" class="prose vp-doc" @click="onProseClick">
          <Content />
        </article>

        <!-- Ceremonial Ending: Copyright + Handwritten SVG Signature -->
        <section class="copyright-block" aria-label="版权声明与署名">
          <div class="copy-meta-lines">
            <div class="copy-meta-title">{{ displayTitle }}</div>
            <div>作者：{{ SITE_DATA.name }} · 发布于 {{ displayDate.replace(/-/g, '/') }} · 知识共享署名-非商业性使用-相同方式共享 4.0（CC BY-NC-SA 4.0）</div>
            <div class="copy-permalink">
              <span class="permalink-url">{{ permalink }}</span>
              <button type="button" class="copy-permalink-btn" @click="copyText(permalink, '已复制本文永久链接')">复制链接</button>
            </div>
          </div>

          <svg class="hand-signature" viewBox="0 0 180 68" fill="none" aria-label="steve0v0 手写签名">
            <path d="M18 42 C14 34, 24 22, 34 26 C40 29, 26 44, 34 48 C42 52, 50 38, 54 22 L48 48 M44 34 C52 32, 60 32, 66 36 C60 44, 70 48, 76 42 C80 38, 82 32, 86 34 L90 45 L97 33 C102 32, 108 38, 102 44 C96 49, 108 50, 116 41 C122 33, 130 35, 128 43 C126 48, 118 48, 120 40 C123 33, 136 33, 141 44 L147 33 C153 33, 160 36, 158 44 C156 49, 148 48, 150 41" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M22 57 C66 53, 118 51, 162 55" stroke="var(--accent)" stroke-width="1.2" stroke-linecap="round" opacity="0.65" />
          </svg>
        </section>

        <!-- Editorial Diamond Divider -->
        <div class="diamond-divider" aria-hidden="true">
          <span class="diamond-line" />
          <span class="diamond-gem" />
          <span class="diamond-line" />
        </div>

        <!-- Real Prev/Next Pager -->
        <nav class="pager-row" aria-label="相邻文章">
          <a v-if="prevPost" :href="withBase(prevPost.url)" class="pager-text-link">
            <span class="pager-dir">← 上一篇</span>
            <span class="pager-title">{{ prevPost.title }}</span>
          </a>
          <a v-else :href="withBase('/posts/')" class="pager-text-link">
            <span class="pager-dir">← 返回目录</span>
            <span class="pager-title">查看全部文稿</span>
          </a>

          <a v-if="nextPost" :href="withBase(nextPost.url)" class="pager-text-link is-next">
            <span class="pager-dir">下一篇 →</span>
            <span class="pager-title">{{ nextPost.title }}</span>
          </a>
          <a v-else :href="withBase('/posts/')" class="pager-text-link is-next">
            <span class="pager-dir">回到目录 →</span>
            <span class="pager-title">浏览全部 {{ allPosts.length }} 篇文稿</span>
          </a>
        </nav>

        <!-- Real Giscus Discussions -->
        <GiscusComments />
      </div>

      <!-- RIGHT STICKY RAIL (Progress Ring + Dynamic TOC + Odometer Like + Focus + Font Size) -->
      <aside class="reading-rail" aria-label="目录与阅读控制">
        <div class="rail-progress">
          <svg class="ring-svg" width="38" height="38" viewBox="0 0 38 38" aria-hidden="true">
            <circle cx="19" cy="19" r="15" fill="none" stroke="var(--line)" stroke-width="1.5" />
            <circle
              cx="19"
              cy="19"
              r="15"
              fill="none"
              stroke="var(--accent)"
              stroke-width="1.6"
              stroke-linecap="round"
              :stroke-dasharray="RING_CIRCUMFERENCE"
              :stroke-dashoffset="ringOffset"
              transform="rotate(-90 19 19)"
            />
          </svg>
          <div class="ring-meta">
            <span class="ring-pct">{{ scrollPct }}%</span>
            <button type="button" class="ring-top-link" @click="scrollTop">回到顶部 ↑</button>
          </div>
        </div>

        <nav v-if="headings.length" class="toc-block" aria-label="文章目录">
          <div class="rail-label">目录</div>
          <ul class="toc-list">
            <li v-for="h in headings" :key="h.id">
              <a
                :href="`#${h.id}`"
                class="toc-link"
                :class="{ 'is-active': activeHeadingId === h.id, 'is-sub': h.level === 3 }"
                @click.prevent="scrollToId(h.id)"
              >
                {{ h.text }}
              </a>
            </li>
          </ul>
        </nav>

        <div class="rail-action-stack">
          <!-- Innei-Style Odometer Rolling Like Button -->
          <button
            type="button"
            class="rail-action-btn"
            :class="{ 'is-liked': liked }"
            :aria-pressed="liked"
            @click="toggleLike"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" :fill="liked ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
            <span class="odo-window">
              <span class="odo-reel" :style="{ transform: `translateY(${liked ? '-1.25em' : '0em'})` }">
                <span>{{ baseLikes }}</span>
                <span>{{ baseLikes + 1 }}</span>
              </span>
            </span>
          </button>

          <button type="button" class="rail-action-btn" @click="scrollToId('comments')">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span>讨论区</span>
          </button>

          <button type="button" class="rail-action-btn" @click="toggleFocus(true)">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
            </svg>
            <span>专注阅读</span>
          </button>

          <div class="font-seg" role="group" aria-label="正文字号">
            <button type="button" class="font-seg-btn" :class="{ 'is-on': fontSize === 'sm' }" @click="setFontSize('sm')">小</button>
            <button type="button" class="font-seg-btn" :class="{ 'is-on': fontSize === 'md' }" @click="setFontSize('md')">中</button>
            <button type="button" class="font-seg-btn" :class="{ 'is-on': fontSize === 'lg' }" @click="setFontSize('lg')">大</button>
          </div>
        </div>
      </aside>
    </div>
  </main>

  <!-- YOHAKU SPLIT-SCREEN COMPANION PANEL -->
  <aside
    class="companion-panel"
    :class="{ 'is-open': companionOpen }"
    :aria-hidden="!companionOpen"
    aria-label="余白伴读面板"
  >
    <div class="comp-head">
      <div class="comp-title">余白伴读</div>
      <button type="button" class="comp-close" aria-label="关闭伴读" @click="companionOpen = false">✕</button>
    </div>

    <div class="comp-body">
      <section class="comp-sec">
        <div class="comp-sec-label">文章速览 · TL;DR</div>
        <p class="comp-summary">{{ displaySummary || '阅读正文即可随时在下方记录思考。' }}</p>
        <div class="comp-facts">
          <span>{{ displayCat }}</span>
          <span>{{ displayReadMin }} 分钟</span>
          <span v-if="displayWords">{{ displayWords.toLocaleString('zh-CN') }} 字</span>
        </div>
      </section>

      <section v-if="headings.length" class="comp-sec">
        <div class="comp-sec-label">结构脉络（{{ headings.length }} 节）</div>
        <ol class="comp-outline">
          <li v-for="(h, i) in headings" :key="h.id">
            <button
              type="button"
              class="comp-outline-btn"
              :class="{ 'is-active': activeHeadingId === h.id, 'is-sub': h.level === 3 }"
              @click="scrollToId(h.id)"
            >
              <span class="comp-idx">{{ String(i + 1).padStart(2, '0') }}</span>
              <span>{{ h.text }}</span>
            </button>
          </li>
        </ol>
      </section>

      <section class="comp-sec">
        <div class="comp-sec-label">随手批注（本地自动保存）</div>
        <textarea
          v-model="companionNote"
          class="comp-textarea"
          rows="5"
          placeholder="边读边记下你的想法、待查关键词或灵感，自动保存在本机浏览器..."
          @input="saveCompanionNote"
        />
      </section>
    </div>
  </aside>

  <!-- Floating Selection Quote Popover -->
  <div
    v-if="quoteBar.open"
    class="quote-popover"
    :style="{ left: `${quoteBar.x}px`, top: `${quoteBar.y}px` }"
  >
    <button type="button" class="quote-pop-btn" @mousedown.prevent="copySelectedQuote">复制引文</button>
    <span class="quote-pop-sep" aria-hidden="true" />
    <button type="button" class="quote-pop-btn" @mousedown.prevent="copySelectedAnchorLink">复制此处链接</button>
    <span class="quote-pop-sep" aria-hidden="true" />
    <button type="button" class="quote-pop-btn" @mousedown.prevent="jumpQuoteToComments">引用讨论</button>
  </div>

  <!-- Image Lightbox -->
  <div
    v-if="lightbox.open"
    class="lightbox-backdrop"
    role="dialog"
    aria-modal="true"
    aria-label="图片放大预览"
    @click.self="lightbox.open = false"
  >
    <button type="button" class="lightbox-close" aria-label="关闭预览" @click="lightbox.open = false">关闭 ESC</button>
    <img :src="lightbox.src" :alt="lightbox.alt" class="lightbox-img" />
  </div>
</template>

<style scoped>
/* Focus Mode Floating Exit */
.focus-exit-bar {
  position: fixed;
  top: 18px;
  right: 24px;
  z-index: 65;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--bg-glass);
  backdrop-filter: blur(14px);
  font-size: 0.86rem;
  color: var(--text-secondary);
  transition: color 160ms var(--ease-out), border-color 160ms var(--ease-out);
}
.focus-exit-bar:hover { color: var(--accent); border-color: var(--line-accent); }
.focus-esc { font-family: var(--font-mono); opacity: 0.6; font-size: 0.78rem; }

/* Main Stage */
.article-stage {
  --prose-size: 15px;
  --prose-lh: 1.84;
  position: relative;
  z-index: 2;
  max-width: 1120px;
  width: 100%;
  margin: 0 auto;
  padding: 116px 32px 68px;
  flex: 1;
  transition: padding-right 280ms var(--ease-out);
}
.article-stage.is-size-sm { --prose-size: 14px; --prose-lh: 1.78; }
.article-stage.is-size-lg { --prose-size: 16.5px; --prose-lh: 1.88; }
.article-stage.is-companion { padding-right: 420px; max-width: 1320px; }
.article-stage.is-focus { max-width: 820px; padding-top: 76px; }
.article-stage.is-focus .reading-rail { display: none; }
.article-stage.is-focus .reading-grid { grid-template-columns: 1fr; }

/* Centered Editorial Opening */
.article-hero {
  text-align: center;
  max-width: 820px;
  margin: 0 auto 38px;
}
.article-crumb {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.86rem;
  color: var(--text-muted);
  margin-bottom: 14px;
}
.article-crumb a { transition: color 160ms var(--ease-out); }
.article-crumb a:hover { color: var(--accent); }

.article-title {
  font-family: var(--font-serif);
  font-size: clamp(1.92rem, 2.9vw, 2.48rem);
  font-weight: 500;
  line-height: 1.32;
  letter-spacing: -0.02em;
  color: var(--text);
  text-wrap: balance;
  margin: 0 auto 18px;
}

.article-meta-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px 0;
  font-size: 0.86rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}
.article-meta-bar > span + span::before {
  content: "·";
  margin: 0 9px;
  opacity: 0.55;
}
.meta-tags {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.meta-tag-link {
  color: var(--text-secondary);
  border-bottom: 1px solid var(--line);
  transition: color 160ms var(--ease-out), border-color 160ms var(--ease-out);
}
.meta-tag-link:hover { color: var(--accent); border-bottom-color: var(--accent); }

/* Calm Yohaku Key Insight Card */
.insight-card {
  max-width: 850px;
  margin: 0 0 42px;
  border-radius: 0 8px 8px 0;
  border: 1px solid var(--line-soft);
  border-left: 2px solid var(--accent);
  background: var(--bg-surface);
}
.insight-inner {
  padding: 18px 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}
.insight-text { min-width: 0; flex: 1; }
.insight-label {
  font-size: 0.8rem;
  color: var(--accent);
  font-weight: 500;
  margin-bottom: 6px;
}
.insight-summary {
  font-size: 0.92rem;
  line-height: 1.72;
  color: var(--text-secondary);
}
.companion-btn {
  flex-shrink: 0;
  padding: 7px 14px;
  border-radius: 7px;
  border: 1px solid var(--line-accent);
  background: var(--accent-tint);
  color: var(--accent);
  font-size: 0.85rem;
  font-weight: 500;
  white-space: nowrap;
  transition: background-color 160ms var(--ease-out), color 160ms var(--ease-out), border-color 160ms var(--ease-out);
}
.companion-btn:hover,
.companion-btn.is-on {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--btn-on-accent);
}

/* Wide Reading Grid */
.reading-grid {
  display: grid;
  grid-template-columns: minmax(0, 850px) 200px;
  gap: 52px;
  align-items: start;
}
.article-stage.is-companion .reading-grid {
  grid-template-columns: minmax(0, 850px);
}
.article-stage.is-companion .reading-rail {
  display: none;
}
.article-col { min-width: 0; }

/* Mobile Inline TOC */
.mobile-toc-wrap {
  display: none;
  margin-bottom: 28px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--bg-surface);
  overflow: hidden;
}
.mobile-toc-list {
  padding: 4px 16px 14px;
  border-top: 1px solid var(--line-soft);
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.mobile-toc-list a { font-size: 0.86rem; color: var(--text-secondary); }
.mobile-toc-list a.is-sub { padding-left: 14px; font-size: 0.84rem; color: var(--text-muted); }

/* =====================================================================
   EDITORIAL PROSE (15px / ~720px text measure + 850px wide figures/code)
   ===================================================================== */
.prose {
  font-size: var(--prose-size);
  line-height: var(--prose-lh);
  color: var(--text-prose);
}
.prose :deep(p),
.prose :deep(ul),
.prose :deep(ol),
.prose :deep(blockquote),
.prose :deep(h1),
.prose :deep(h2),
.prose :deep(h3),
.prose :deep(h4) {
  max-width: 720px;
}
.prose :deep(p) { margin: 1.15em 0; }
.prose :deep(strong) { font-weight: 500; color: var(--text); }
.prose :deep(h2) {
  font-family: var(--font-serif);
  font-size: 1.44rem;
  font-weight: 500;
  line-height: 1.38;
  color: var(--text);
  margin: 2.2em 0 0.85em;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--line-soft);
  scroll-margin-top: 84px;
}
.prose :deep(h3) {
  font-family: var(--font-serif);
  font-size: 1.16rem;
  font-weight: 500;
  line-height: 1.44;
  color: var(--text);
  margin: 1.8em 0 0.65em;
  scroll-margin-top: 84px;
}
.prose :deep(h4) {
  font-size: 1.02rem;
  font-weight: 500;
  color: var(--text);
  margin: 1.4em 0 0.5em;
}
.prose :deep(.header-anchor) {
  opacity: 0;
  margin-left: -1em;
  padding-right: 0.35em;
  color: var(--accent);
  transition: opacity 160ms var(--ease-out);
}
.prose :deep(h2:hover .header-anchor),
.prose :deep(h3:hover .header-anchor) { opacity: 1; }

.prose :deep(ul),
.prose :deep(ol) {
  margin: 1.1em 0;
  padding-left: 1.45em;
}
.prose :deep(li) { margin: 0.45em 0; }
.prose :deep(li::marker) { color: var(--text-muted); }

.prose :deep(a:not(.header-anchor)) {
  color: var(--accent);
  border-bottom: 1px solid var(--line-accent);
  transition: border-color 160ms var(--ease-out);
}
.prose :deep(a:not(.header-anchor):hover) { border-bottom-color: var(--accent); }

.prose :deep(blockquote) {
  margin: 1.5em 0;
  padding: 10px 18px;
  border-left: 2px solid var(--accent);
  background: var(--accent-tint);
  border-radius: 0 6px 6px 0;
  color: var(--text-secondary);
}
.prose :deep(blockquote p) { margin: 0.4em 0; }

.prose :deep(hr) {
  max-width: 720px;
  border: none;
  border-top: 1px solid var(--line);
  margin: 2.2em 0;
}

/* Inline code (quiet neutral surface, zero warm-gold box) */
.prose :deep(:not(pre) > code) {
  font-family: var(--font-mono);
  font-size: 0.86em;
  padding: 2px 6px;
  border-radius: 4px;
  background: var(--bg-surface);
  border: 1px solid var(--line-soft);
  color: var(--text);
  word-break: break-word;
}

/* Wide 850px Code Blocks */
.prose :deep(div[class*="language-"]) {
  position: relative;
  margin: 1.8em 0;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: var(--bg-code);
  overflow: hidden;
  max-width: 850px;
}
.prose :deep(div[class*="language-"] pre) {
  margin: 0;
  padding: 18px 20px;
  overflow-x: auto;
  font-family: var(--font-mono);
  font-size: 0.85rem;
  line-height: 1.72;
}
.prose :deep(div[class*="language-"] .lang) {
  position: absolute;
  top: 8px;
  right: 14px;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--text-muted);
  text-transform: uppercase;
  pointer-events: none;
}
.prose :deep(div[class*="language-"] button.copy) {
  position: absolute;
  top: 8px;
  right: 10px;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: 1px solid var(--line);
  background: var(--bg-surface);
  opacity: 0;
  transition: opacity 160ms var(--ease-out), border-color 160ms var(--ease-out);
}
.prose :deep(div[class*="language-"]:hover button.copy) { opacity: 1; }
.prose :deep(div[class*="language-"] button.copy::after) {
  content: "⌘";
  font-size: 0.75rem;
  color: var(--text-secondary);
}

/* Wide 850px Images & Tables */
.prose :deep(img) {
  display: block;
  max-width: min(100%, 850px);
  height: auto;
  margin: 1.8em 0;
  border-radius: 8px;
  border: 1px solid var(--line-soft);
  cursor: zoom-in;
  transition: opacity 180ms var(--ease-out);
}
.prose :deep(img:hover) { opacity: 0.94; }

.prose :deep(table) {
  width: 100%;
  max-width: 850px;
  border-collapse: collapse;
  margin: 1.8em 0;
  font-size: 0.9rem;
  display: block;
  overflow-x: auto;
}
.prose :deep(th),
.prose :deep(td) {
  padding: 10px 14px;
  border-bottom: 1px solid var(--line-soft);
  text-align: left;
  white-space: nowrap;
}
.prose :deep(th) {
  font-weight: 500;
  color: var(--text);
  border-bottom-color: var(--line);
}

/* Ceremonial Ending */
.copyright-block {
  margin-top: 54px;
  padding-top: 28px;
  border-top: 1px solid var(--line);
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}
.copy-meta-lines {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.85rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  min-width: 0;
}
.copy-meta-title {
  color: var(--text-secondary);
  font-family: var(--font-serif);
  font-size: 0.96rem;
}
.copy-permalink {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--text-muted);
}
.permalink-url { word-break: break-all; }
.copy-permalink-btn {
  color: var(--accent);
  font-size: 0.8rem;
  padding: 1px 6px;
  border-radius: 4px;
  transition: background-color 150ms var(--ease-out);
}
.copy-permalink-btn:hover { background: var(--accent-soft); }
.hand-signature {
  width: 148px;
  height: 60px;
  color: var(--text-secondary);
  opacity: 0.78;
  flex-shrink: 0;
}

/* Diamond Divider */
.diamond-divider {
  margin: 28px 0 24px;
  display: flex;
  align-items: center;
  gap: 14px;
}
.diamond-line { flex: 1; height: 1px; background: var(--line-soft); }
.diamond-gem {
  width: 6px; height: 6px;
  transform: rotate(45deg);
  border: 1px solid var(--line-accent-strong);
}

/* Prev/Next Pager */
.pager-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}
.pager-text-link {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 0;
  transition: color 160ms var(--ease-out);
}
.pager-text-link.is-next { text-align: right; align-items: flex-end; }
.pager-dir { font-size: 0.8rem; color: var(--text-muted); }
.pager-title { font-family: var(--font-serif); font-size: 0.98rem; font-weight: 500; color: var(--text-secondary); transition: color 160ms var(--ease-out); }
.pager-text-link:hover .pager-title { color: var(--accent); }

/* RIGHT STICKY RAIL */
.reading-rail {
  position: sticky;
  top: 86px;
  display: flex;
  flex-direction: column;
  gap: 26px;
}
.rail-progress {
  display: flex;
  align-items: center;
  gap: 12px;
}
.ring-meta { display: flex; flex-direction: column; gap: 1px; }
.ring-pct { font-family: var(--font-mono); font-size: 0.86rem; color: var(--text); font-variant-numeric: tabular-nums; }
.ring-top-link { font-size: 0.78rem; color: var(--text-muted); text-align: left; transition: color 150ms var(--ease-out); }
.ring-top-link:hover { color: var(--accent); }

.rail-label {
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-bottom: 10px;
}
.toc-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 7px;
  border-left: 1px solid var(--line-soft);
  padding-left: 12px;
  max-height: 44vh;
  overflow-y: auto;
}
.toc-link {
  display: block;
  font-size: 0.84rem;
  line-height: 1.48;
  color: var(--text-muted);
  transition: color 150ms var(--ease-out);
}
.toc-link.is-sub { padding-left: 10px; font-size: 0.81rem; }
.toc-link:hover { color: var(--text); }
.toc-link.is-active { color: var(--accent); font-weight: 500; }

.rail-action-stack {
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: flex-start;
  padding-top: 14px;
  border-top: 1px solid var(--line-soft);
}
.rail-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 6px 10px;
  border-radius: 7px;
  font-size: 0.84rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  transition: color 160ms var(--ease-out), background-color 160ms var(--ease-out);
}
.rail-action-btn:hover { color: var(--accent); background: var(--accent-soft); }
.rail-action-btn.is-liked { color: var(--accent); }

.odo-window {
  display: inline-block;
  height: 1.25em;
  overflow: hidden;
  line-height: 1.25em;
  min-width: 1.4em;
  text-align: left;
}
.odo-reel {
  display: flex;
  flex-direction: column;
  transition: transform 280ms var(--ease-out);
}

.font-seg {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--line-soft);
  border-radius: 7px;
  overflow: hidden;
  height: 28px;
  margin-top: 4px;
}
.font-seg-btn {
  padding: 0 9px;
  height: 100%;
  font-size: 0.8rem;
  color: var(--text-muted);
  transition: color 150ms var(--ease-out), background-color 150ms var(--ease-out);
}
.font-seg-btn + .font-seg-btn { border-left: 1px solid var(--line-soft); }
.font-seg-btn:hover { color: var(--text); }
.font-seg-btn.is-on { color: var(--accent); background: var(--accent-soft); }

/* SPLIT-SCREEN COMPANION PANEL */
.companion-panel {
  position: fixed;
  top: 66px;
  right: 18px;
  bottom: 18px;
  width: 372px;
  z-index: 45;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--bg-surface);
  box-shadow: var(--shadow-float);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
  transform: translateX(24px);
  transition: opacity 220ms var(--ease-out), transform 260ms var(--ease-out);
}
.companion-panel.is-open {
  opacity: 1;
  pointer-events: auto;
  transform: translateX(0);
}
.comp-head {
  padding: 14px 18px;
  border-bottom: 1px solid var(--line-soft);
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.comp-title { font-family: var(--font-serif); font-size: 1rem; font-weight: 500; color: var(--text); }
.comp-close { color: var(--text-muted); padding: 4px 8px; border-radius: 6px; transition: color 150ms var(--ease-out), background-color 150ms var(--ease-out); }
.comp-close:hover { color: var(--text); background: var(--bg-surface-hover); }
.comp-body {
  flex: 1;
  overflow-y: auto;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 22px;
}
.comp-sec { display: flex; flex-direction: column; gap: 10px; }
.comp-sec-label { font-size: 0.8rem; color: var(--accent); font-weight: 500; }
.comp-summary { font-size: 0.89rem; line-height: 1.7; color: var(--text-secondary); }
.comp-facts { display: flex; gap: 12px; font-size: 0.8rem; color: var(--text-muted); font-variant-numeric: tabular-nums; }
.comp-outline { list-style: none; display: flex; flex-direction: column; gap: 4px; }
.comp-outline-btn {
  width: 100%;
  text-align: left;
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 6px;
  font-size: 0.85rem;
  color: var(--text-secondary);
  transition: background-color 150ms var(--ease-out), color 150ms var(--ease-out);
}
.comp-outline-btn.is-sub { padding-left: 20px; font-size: 0.82rem; color: var(--text-muted); }
.comp-outline-btn:hover,
.comp-outline-btn.is-active { background: var(--accent-tint); color: var(--accent); }
.comp-idx { font-family: var(--font-mono); font-size: 0.76rem; opacity: 0.65; flex-shrink: 0; }
.comp-textarea {
  width: 100%;
  resize: vertical;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid var(--line);
  background: var(--bg);
  color: var(--text);
  font-family: var(--font-sans);
  font-size: 0.86rem;
  line-height: 1.65;
  outline: none;
  transition: border-color 160ms var(--ease-out);
}
.comp-textarea:focus { border-color: var(--accent); }

/* Floating Selection Quote Popover */
.quote-popover {
  position: fixed;
  z-index: 80;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid var(--line-accent);
  background: var(--bg-surface);
  box-shadow: var(--shadow-float);
  font-size: 0.82rem;
}
.quote-pop-btn { color: var(--text-secondary); white-space: nowrap; transition: color 140ms var(--ease-out); }
.quote-pop-btn:hover { color: var(--accent); }
.quote-pop-sep { width: 1px; height: 12px; background: var(--line); }

.anchor-banner {
  max-width: 720px;
  margin: 0 auto 20px;
  padding: 9px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-radius: 8px;
  border: 1px solid var(--line-accent);
  background: var(--accent-soft);
  font-size: 0.84rem;
  color: var(--text-secondary);
}
.anchor-banner-close {
  color: var(--accent);
  font-size: 0.82rem;
  white-space: nowrap;
  transition: opacity 150ms var(--ease-out);
}
.anchor-banner-close:hover { opacity: 0.78; }

.prose :deep(mark.quote-anchor-mark) {
  background: var(--accent-soft);
  color: var(--text);
  border-bottom: 1.5px solid var(--accent);
  padding: 1px 3px;
  border-radius: 3px;
}
.prose :deep(.is-anchor-fallback) {
  padding-left: 14px;
  border-left: 2px solid var(--accent);
  background: var(--accent-soft);
  border-radius: 0 6px 6px 0;
}

/* Lightbox */
.lightbox-backdrop {
  position: fixed;
  inset: 0;
  z-index: 95;
  background: var(--backdrop-veil);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 28px;
}
.lightbox-close {
  position: fixed;
  top: 20px;
  right: 24px;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid var(--line);
  background: var(--bg-surface);
  color: var(--text-secondary);
  font-size: 0.84rem;
}
.lightbox-close:hover { color: var(--accent); border-color: var(--line-accent); }
.lightbox-img {
  max-width: 92vw;
  max-height: 86vh;
  border-radius: 10px;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-float);
}

@media (prefers-reduced-motion: reduce) {
  .article-stage, .companion-panel, .odo-reel { transition: none !important; }
}

.mobile-reading-bar {
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 24px;
  padding: 8px 10px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--bg-surface);
}
.mobile-bar-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: transparent;
  color: var(--text-secondary);
  font-size: 0.82rem;
  font-variant-numeric: tabular-nums;
  transition: color 0.2s, border-color 0.2s;
}
.mobile-bar-btn:hover,
.mobile-bar-btn.is-liked {
  color: var(--accent);
  border-color: var(--line-accent);
}
.mobile-font-seg {
  display: inline-grid;
  grid-template-columns: repeat(3, 32px);
  border: 1px solid var(--line);
  border-radius: 8px;
  overflow: hidden;
  margin-left: auto;
}

@media (max-width: 1120px) {
  .article-stage.is-companion { padding-right: 32px; }
  .reading-grid { grid-template-columns: 1fr; gap: 32px; }
  .reading-rail { display: none; }
  .mobile-toc-wrap { display: block; }
  .mobile-reading-bar { display: flex; }
}

@media (max-width: 680px) {
  .article-stage, .article-stage.is-companion { padding: 86px 20px 52px; }
  .article-meta-bar > span.meta-tags { width: 100%; justify-content: center; margin-top: 4px; }
  .article-meta-bar > span.meta-tags::before { display: none; }
  .article-hero { margin-bottom: 20px; }
  .insight-card { margin-bottom: 12px; }
  .insight-inner { display: grid; grid-template-columns: 1fr auto; gap: 4px; padding: 6px 14px 12px; }
  .insight-text { display: contents; }
  .insight-label { margin: 0; }
  .companion-btn { grid-area: 1 / 2; padding: 6px 8px; }
  .insight-summary {
    grid-column: 1 / -1;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    overflow: hidden;
  }
  .mobile-reading-bar { gap: 4px; padding: 4px; margin-bottom: 16px; }
  .mobile-bar-btn { padding: 6px; min-height: 36px; border-color: transparent; }
  .mobile-font-seg .font-seg-btn { min-height: 34px; }
  .mobile-toc-list { padding: 12px; }
  .pager-row { grid-template-columns: 1fr; gap: 14px; }
  .pager-text-link.is-next { text-align: left; align-items: flex-start; }
  /* Mobile Bottom Sheet for Companion Panel */
  .companion-panel {
    top: auto;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100%;
    height: 74vh;
    border-radius: 16px 16px 0 0;
    transform: translateY(24px);
  }
  .companion-panel.is-open { transform: translateY(0); }
}
</style>
