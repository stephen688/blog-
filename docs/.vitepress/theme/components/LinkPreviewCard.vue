<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { inBrowser, useData, useRoute } from 'vitepress'
import { data as allPosts } from '../data/posts.data'
import { CATEGORY_LABELS, SITE_DATA } from '../data/site'

interface PreviewEntry {
  eyebrow: string
  title: string
  desc: string
  meta?: string
}

const { site } = useData()
const route = useRoute()

const visible = ref(false)
const entry = ref<PreviewEntry | null>(null)
const pos = ref({ x: 0, y: 0, placement: 'above' as 'above' | 'below' })

let showTimer: ReturnType<typeof setTimeout> | null = null
let hideTimer: ReturnType<typeof setTimeout> | null = null
let activeAnchor: HTMLAnchorElement | null = null

const EXCLUDED_SELECTOR =
  '.site-header, .footer-section, .mobile-drawer, .cmd-backdrop, .toc-block, .article-crumb, .meta-tags, .quote-popover'

const SECTION_PREVIEWS: Record<string, PreviewEntry> = {
  '/posts': {
    eyebrow: '文稿目录',
    title: '全部博客与写作年表',
    desc: '全栈实战、AI Coding 工作流与校园成长随笔，支持摘录/编年双视图与实时检索。',
    meta: `${allPosts.length} 篇归档`
  },
  '/projects': {
    eyebrow: '开源作品',
    title: '代表项目集',
    desc: '问学 Agent、QuantaCommunity、GDUFS Skill 等从 0 到 1 落地的全栈与 Agent 项目。',
    meta: `${SITE_DATA.projects.length} 个项目`
  },
  '/moments': {
    eyebrow: '瞬间与碎念',
    title: '旅途胶片册与生活切片',
    desc: '把走过的远方装订成册，把日常的念头落回纸面，支持 3D 暗房观影台。',
    meta: '旅途 · 碎念'
  },
  '/map': {
    eyebrow: '足迹地图',
    title: '旅途航线与城市相册',
    desc: '按年份点亮走过的城市与路线，指向城市浮出拍立得，点选直接推进胶片相册。',
    meta: '8 座城市 · 10 卷胶片'
  },
  '/shelf': {
    eyebrow: '书剧志',
    title: '高分书籍与剧集手帐',
    desc: '精选豆瓣高分书籍与剧集五卷陈列，含案台精装封面墙与编年手帐流。',
    meta: '书籍 · 剧集'
  },
  '/tools': {
    eyebrow: 'AI Coding 工具箱',
    title: '常用模型、Agent 与开发环境',
    desc: '记录日常写代码时各模型与 Agent 的实际分工、协作节奏与使用感受。',
    meta: '工作流清单'
  },
  '/about': {
    eyebrow: '关于与行迹',
    title: `${SITE_DATA.name} · 人物志`,
    desc: '能力图谱、成长时间线、演进简历与全站联系方式。',
    meta: SITE_DATA.location
  }
}

function normalizePath(href: string): string | null {
  if (!inBrowser || !href) return null
  if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('javascript:')) return null
  try {
    const url = new URL(href, window.location.href)
    if (url.origin !== window.location.origin) return null
    const basePrefix = site.value.base.replace(/\/$/, '')
    let pathname = url.pathname
    if (basePrefix && pathname.startsWith(basePrefix)) {
      pathname = pathname.slice(basePrefix.length)
    }
    pathname = pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/'
    return pathname
  } catch {
    return null
  }
}

function lookupPreview(anchor: HTMLAnchorElement): PreviewEntry | null {
  const path = normalizePath(anchor.getAttribute('href') || anchor.href)
  if (!path || path === '/') return null

  /* Ignore links pointing to the current page */
  const curPath = normalizePath(window.location.href)
  if (curPath && path === curPath) return null

  const post = allPosts.find((p) => p.url.replace(/\.html$/, '').replace(/\/+$/, '') === path)
  if (post) {
    const cat = CATEGORY_LABELS[post.category] || post.category
    return {
      eyebrow: `${cat} · ${post.date}`,
      title: post.title,
      desc: post.excerpt || post.summary,
      meta: `${post.readMin} 分钟阅读 · ${post.words.toLocaleString('zh-CN')} 字`
    }
  }

  return SECTION_PREVIEWS[path] || null
}

function clearTimers() {
  if (showTimer) {
    clearTimeout(showTimer)
    showTimer = null
  }
  if (hideTimer) {
    clearTimeout(hideTimer)
    hideTimer = null
  }
}

function hideNow() {
  clearTimers()
  visible.value = false
  activeAnchor = null
}

function computePosition(anchor: HTMLAnchorElement) {
  const rect = anchor.getBoundingClientRect()
  const cardW = 316
  const cardH = 148
  const pad = 16
  const centerX = rect.left + rect.width / 2
  const clampedX = Math.min(Math.max(centerX - cardW / 2, pad), window.innerWidth - cardW - pad)
  const spaceAbove = rect.top - 72
  const placement: 'above' | 'below' = spaceAbove >= cardH + 14 ? 'above' : 'below'
  const y = placement === 'above' ? Math.max(72, rect.top - 12) : Math.min(window.innerHeight - pad, rect.bottom + 12)
  pos.value = { x: Math.round(clampedX), y: Math.round(y), placement }
}

function canPreviewDevice(): boolean {
  if (!inBrowser) return false
  if (window.innerWidth < 900) return false
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

function findPreviewAnchor(target: EventTarget | null): HTMLAnchorElement | null {
  if (!(target instanceof Element)) return null
  const anchor = target.closest('a[href]') as HTMLAnchorElement | null
  if (!anchor) return null
  if (anchor.target === '_blank' || anchor.hasAttribute('download')) return null
  if (anchor.closest(EXCLUDED_SELECTOR)) return null
  /* Skip large card-style links where title + excerpt are already shown inline (except explicit compact links) */
  if (anchor.classList.contains('post-title-link') || anchor.classList.contains('pinned-title')) return null
  return anchor
}

function schedulePreview(anchor: HTMLAnchorElement, delayMs: number) {
  if (!canPreviewDevice()) return
  const data = lookupPreview(anchor)
  if (!data) return
  clearTimers()
  activeAnchor = anchor
  showTimer = setTimeout(() => {
    if (activeAnchor !== anchor || !anchor.isConnected) return
    computePosition(anchor)
    entry.value = data
    visible.value = true
  }, delayMs)
}

function onPointerOver(e: MouseEvent) {
  const anchor = findPreviewAnchor(e.target)
  if (!anchor) return
  if (anchor === activeAnchor && visible.value) {
    if (hideTimer) {
      clearTimeout(hideTimer)
      hideTimer = null
    }
    return
  }
  schedulePreview(anchor, 360)
}

function onPointerOut(e: MouseEvent) {
  if (!activeAnchor) return
  const related = e.relatedTarget as Node | null
  if (related && activeAnchor.contains(related)) return
  if (showTimer) {
    clearTimeout(showTimer)
    showTimer = null
  }
  hideTimer = setTimeout(() => {
    visible.value = false
    activeAnchor = null
  }, 110)
}

function onFocusIn(e: FocusEvent) {
  const anchor = findPreviewAnchor(e.target)
  if (!anchor) return
  /* Only trigger on keyboard focus-visible to avoid flashing on mouse click */
  if (!anchor.matches(':focus-visible')) return
  schedulePreview(anchor, 220)
}

function onFocusOut() {
  hideNow()
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && visible.value) {
    hideNow()
  }
}

watch(
  () => route.path,
  () => {
    hideNow()
  }
)

onMounted(() => {
  if (!inBrowser) return
  document.addEventListener('mouseover', onPointerOver, true)
  document.addEventListener('mouseout', onPointerOut, true)
  document.addEventListener('focusin', onFocusIn, true)
  document.addEventListener('focusout', onFocusOut, true)
  document.addEventListener('click', hideNow, true)
  window.addEventListener('scroll', hideNow, { passive: true })
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  clearTimers()
  if (!inBrowser) return
  document.removeEventListener('mouseover', onPointerOver, true)
  document.removeEventListener('mouseout', onPointerOut, true)
  document.removeEventListener('focusin', onFocusIn, true)
  document.removeEventListener('focusout', onFocusOut, true)
  document.removeEventListener('click', hideNow, true)
  window.removeEventListener('scroll', hideNow)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Transition name="lp-fade">
    <aside
      v-if="visible && entry"
      class="link-preview-card"
      :class="pos.placement === 'above' ? 'is-above' : 'is-below'"
      :style="{ left: `${pos.x}px`, top: `${pos.y}px` }"
      role="tooltip"
      aria-live="polite"
    >
      <div class="lp-eyebrow">{{ entry.eyebrow }}</div>
      <div class="lp-title">{{ entry.title }}</div>
      <p class="lp-desc">{{ entry.desc }}</p>
      <div v-if="entry.meta" class="lp-meta">{{ entry.meta }}</div>
    </aside>
  </Transition>
</template>

<style scoped>
.link-preview-card {
  position: fixed;
  z-index: 88;
  width: 316px;
  pointer-events: none;
  padding: 13px 15px 12px 16px;
  border-radius: 9px;
  border: 1px solid var(--line);
  border-left: 2px solid var(--accent);
  background: var(--bg-surface);
  box-shadow: var(--shadow-float);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}
.link-preview-card.is-above {
  transform: translateY(-100%);
}
.lp-eyebrow {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--accent);
  letter-spacing: 0.03em;
  margin-bottom: 5px;
  font-variant-numeric: tabular-nums;
}
.lp-title {
  font-family: var(--font-serif);
  font-size: 0.96rem;
  font-weight: 500;
  line-height: 1.4;
  color: var(--text);
  margin-bottom: 6px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.lp-desc {
  font-size: 0.82rem;
  line-height: 1.62;
  color: var(--text-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.lp-meta {
  margin-top: 8px;
  padding-top: 7px;
  border-top: 1px dashed var(--line-soft);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.lp-fade-enter-active,
.lp-fade-leave-active {
  transition: opacity 160ms var(--ease-out), transform 180ms var(--ease-out);
}
.lp-fade-enter-from,
.lp-fade-leave-to {
  opacity: 0;
}
.link-preview-card.is-above.lp-fade-enter-from,
.link-preview-card.is-above.lp-fade-leave-to {
  transform: translateY(calc(-100% + 5px));
}
.link-preview-card.is-below.lp-fade-enter-from,
.link-preview-card.is-below.lp-fade-leave-to {
  transform: translateY(-5px);
}

@media (prefers-reduced-motion: reduce) {
  .lp-fade-enter-active,
  .lp-fade-leave-active {
    transition: none;
  }
}
</style>
