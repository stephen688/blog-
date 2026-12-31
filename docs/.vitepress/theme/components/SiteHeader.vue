<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { inBrowser, useRoute, withBase } from 'vitepress'
import { SITE_DATA } from '../data/site'
import { useTheme } from '../composables/useTheme'
import { useReading } from '../composables/useReading'
import { prefetchPage } from '../composables/prefetch'

const route = useRoute()
const { theme, toggleTheme, openCmdPalette } = useTheme()
const { articleChrome } = useReading()

const scrolled = ref(false)
const hidden = ref(false)
const readingNavOpen = ref(false)
const progress = ref(0)
const filamentActive = ref(false)
const mobileOpen = ref(false)

/* Sliding elastic hand-drawn nav cursor */
const navListRef = ref<HTMLElement | null>(null)
const hoveredNav = ref<string | null>(null)
const moreOpen = ref(false)
const cursorX = ref(0)
const cursorScaleX = ref(1)
const cursorReady = ref(false)
let settleTimer: ReturnType<typeof setTimeout> | null = null
let moreCloseTimer: ReturnType<typeof setTimeout> | null = null
let lastY = 0

const showArticleHandoff = computed(() =>
  articleChrome.active && articleChrome.revealed && !readingNavOpen.value
)

const headerHidden = computed(() => hidden.value && !showArticleHandoff.value)

function scrollToTopSmooth() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
}

const activeNav = computed(() => {
  const p = route.path
  if (p.includes('/moments')) return 'moments'
  if (p.includes('/projects') || p.includes('/tools') || p.includes('/map')) return 'more'
  if (p.includes('/about')) return 'about'
  if (p.includes('/shelf')) return 'shelf'
  if (p.includes('/posts')) return 'posts'
  return 'home'
})

const activeMoreSub = computed(() => {
  const p = route.path
  if (p.includes('/projects')) return 'projects'
  if (p.includes('/tools')) return 'tools'
  if (p.includes('/map')) return 'map'
  return ''
})

function openMoreMenu() {
  if (moreCloseTimer) {
    clearTimeout(moreCloseTimer)
    moreCloseTimer = null
  }
  moreOpen.value = true
  hoveredNav.value = 'more'
  prefetchPage('projects')
  prefetchPage('tools')
  prefetchPage('map')
}

function scheduleCloseMore() {
  if (moreCloseTimer) clearTimeout(moreCloseTimer)
  moreCloseTimer = setTimeout(() => {
    moreOpen.value = false
    moreCloseTimer = null
  }, 130)
}

function closeMoreNow() {
  if (moreCloseTimer) {
    clearTimeout(moreCloseTimer)
    moreCloseTimer = null
  }
  moreOpen.value = false
}

function onWindowKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && moreOpen.value) {
    closeMoreNow()
  }
}

function onScroll() {
  const y = window.scrollY
  const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
  progress.value = Math.min(Math.max(y / maxScroll, 0), 1)
  filamentActive.value = y > 24

  if (y > 48) {
    scrolled.value = true
  } else {
    scrolled.value = false
    hidden.value = false
  }

  if (y > 220 && y > lastY + 8) {
    hidden.value = true
    readingNavOpen.value = false
  } else if (y < lastY - 4) {
    hidden.value = false
    if (articleChrome.active && articleChrome.revealed && y < lastY - 12) {
      readingNavOpen.value = true
    }
  }
  if (!articleChrome.revealed) {
    readingNavOpen.value = false
  }
  lastY = y
}

const targetNav = computed(() => hoveredNav.value || activeNav.value)

function updateNavCursor(animate = true) {
  if (!inBrowser) return
  const listEl = navListRef.value
  if (!listEl) return
  const targetEl = listEl.querySelector<HTMLElement>(`[data-nav-key="${targetNav.value}"]`)
  if (!targetEl) return
  const listRect = listEl.getBoundingClientRect()
  const itemRect = targetEl.getBoundingClientRect()
  if (!itemRect.width) return
  const nextX = itemRect.left - listRect.left + itemRect.width / 2
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (!cursorReady.value || !animate || reduced) {
    cursorX.value = nextX
    cursorScaleX.value = 1
    cursorReady.value = true
    return
  }

  const dist = Math.abs(nextX - cursorX.value)
  if (dist > 4) {
    const stretch = 1 + Math.min(dist / 135, 0.58)
    cursorScaleX.value = stretch
    if (settleTimer) clearTimeout(settleTimer)
    settleTimer = setTimeout(() => {
      cursorScaleX.value = 1
      settleTimer = null
    }, 150)
  }
  cursorX.value = nextX
}

function onNavHover(key: string) {
  hoveredNav.value = key
  prefetchPage(key)
}

function onNavLeave() {
  hoveredNav.value = null
}

function onResize() {
  updateNavCursor(false)
}

watch(targetNav, () => {
  nextTick(() => updateNavCursor(true))
})

watch(
  () => [scrolled.value, showArticleHandoff.value],
  () => {
    nextTick(() => {
      requestAnimationFrame(() => updateNavCursor(false))
    })
  }
)

watch(
  () => route.path,
  () => {
    readingNavOpen.value = false
    mobileOpen.value = false
    moreOpen.value = false
    hoveredNav.value = null
    nextTick(() => updateNavCursor(true))
  }
)

function closeMobile() {
  mobileOpen.value = false
}

onMounted(() => {
  lastY = window.scrollY
  onScroll()
  nextTick(() => {
    requestAnimationFrame(() => updateNavCursor(false))
  })
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize)
  window.addEventListener('keydown', onWindowKeydown)
})

onUnmounted(() => {
  if (settleTimer) clearTimeout(settleTimer)
  if (moreCloseTimer) clearTimeout(moreCloseTimer)
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onResize)
  window.removeEventListener('keydown', onWindowKeydown)
})
</script>

<template>
  <div
    class="read-filament"
    :class="{ 'is-active': filamentActive }"
    :style="{ transform: `scaleX(${progress.toFixed(4)})` }"
    aria-hidden="true"
  />

  <header
    class="site-header"
    :class="{
      'is-scrolled': scrolled || showArticleHandoff,
      'is-hidden': headerHidden,
      'is-article-handoff': showArticleHandoff
    }"
  >
    <nav class="nav-bar" aria-label="主导航">
      <a :href="withBase('/')" class="brand-link">
        <img :src="withBase(SITE_DATA.avatar)" alt="" class="brand-avatar" />
        <span>{{ SITE_DATA.name }}</span>
      </a>

      <div v-if="showArticleHandoff" class="nav-cluster article-handoff-pill">
        <button
          type="button"
          class="handoff-title-btn"
          title="回到文章顶部"
          @click="scrollToTopSmooth"
        >
          <span class="handoff-title">{{ articleChrome.title }}</span>
          <template v-if="articleChrome.section">
            <span class="handoff-sep" aria-hidden="true">·</span>
            <span class="handoff-section">{{ articleChrome.section }}</span>
          </template>
        </button>

        <span class="nav-sep" aria-hidden="true" />

        <button
          type="button"
          class="handoff-nav-toggle"
          title="展开站点导航"
          @click="readingNavOpen = true"
        >
          导航
        </button>

        <button
          type="button"
          class="cmd-circle-btn"
          title="切换深浅外观"
          aria-label="切换深浅外观"
          @click="toggleTheme($event)"
        >
          <svg
            v-if="theme === 'light'"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
          <svg
            v-else
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </svg>
        </button>

        <button
          type="button"
          class="cmd-circle-btn"
          title="搜索或命令 (⌘K)"
          aria-label="打开命令面板"
          @click="openCmdPalette"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </button>

        <button type="button" class="mobile-menu-btn" aria-label="打开菜单" @click="mobileOpen = true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </div>

      <div v-else class="nav-cluster">
        <ul ref="navListRef" class="nav-links" @mouseleave="onNavLeave">
          <li>
            <a :href="withBase('/')" data-nav-key="home" class="nav-link" :class="{ 'is-active': activeNav === 'home' }" @mouseenter="onNavHover('home')">
              <span>首页</span>
            </a>
          </li>
          <li>
            <a :href="withBase('/posts/')" data-nav-key="posts" class="nav-link" :class="{ 'is-active': activeNav === 'posts' }" @mouseenter="onNavHover('posts')">
              <span>文稿</span>
            </a>
          </li>
          <li>
            <a :href="withBase('/moments/')" data-nav-key="moments" class="nav-link" :class="{ 'is-active': activeNav === 'moments' }" @mouseenter="onNavHover('moments')">
              <span>瞬间</span>
            </a>
          </li>
          <li>
            <a :href="withBase('/shelf/')" data-nav-key="shelf" class="nav-link" :class="{ 'is-active': activeNav === 'shelf' }" @mouseenter="onNavHover('shelf')">
              <span>书剧志</span>
            </a>
          </li>
          <li>
            <a :href="withBase('/about/')" data-nav-key="about" class="nav-link" :class="{ 'is-active': activeNav === 'about' }" @mouseenter="onNavHover('about')">
              <span>关于</span>
            </a>
          </li>
          <li
            class="nav-more-item"
            @mouseenter="openMoreMenu"
            @mouseleave="scheduleCloseMore"
          >
            <button
              type="button"
              data-nav-key="more"
              class="nav-link nav-more-trigger"
              :class="{ 'is-active': activeNav === 'more' || moreOpen }"
              :aria-expanded="moreOpen"
              aria-haspopup="menu"
              @click="moreOpen ? closeMoreNow() : openMoreMenu()"
            >
              <span>更多</span>
              <svg class="more-caret" :class="{ 'is-open': moreOpen }" width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>

            <Transition name="more-drop">
              <div
                v-if="moreOpen"
                class="nav-more-menu"
                role="menu"
                aria-label="更多栏目"
                @mouseenter="openMoreMenu"
                @mouseleave="scheduleCloseMore"
              >
                <a
                  :href="withBase('/projects/')"
                  class="more-menu-link"
                  :class="{ 'is-current': activeMoreSub === 'projects' }"
                  role="menuitem"
                  @click="closeMoreNow"
                >
                  <span class="more-link-top">
                    <span class="more-link-title">项目</span>
                    <span v-if="activeMoreSub === 'projects'" class="more-cur-dot" aria-hidden="true" />
                  </span>
                  <span class="more-link-sub">代表开源作品与架构</span>
                </a>
                <a
                  :href="withBase('/tools/')"
                  class="more-menu-link"
                  :class="{ 'is-current': activeMoreSub === 'tools' }"
                  role="menuitem"
                  @click="closeMoreNow"
                >
                  <span class="more-link-top">
                    <span class="more-link-title">工具箱</span>
                    <span v-if="activeMoreSub === 'tools'" class="more-cur-dot" aria-hidden="true" />
                  </span>
                  <span class="more-link-sub">AI Coding 模型与 Agent</span>
                </a>
                <a
                  :href="withBase('/map/')"
                  class="more-menu-link"
                  :class="{ 'is-current': activeMoreSub === 'map' }"
                  role="menuitem"
                  @click="closeMoreNow"
                >
                  <span class="more-link-top">
                    <span class="more-link-title">足迹地图</span>
                    <span v-if="activeMoreSub === 'map'" class="more-cur-dot" aria-hidden="true" />
                  </span>
                  <span class="more-link-sub">旅途航线与城市相册</span>
                </a>
              </div>
            </Transition>
          </li>
          <li
            class="nav-cursor"
            :class="{ 'is-ready': cursorReady }"
            :style="{ transform: `translate3d(${cursorX.toFixed(1)}px, 0, 0) translateX(-50%) scaleX(${cursorScaleX.toFixed(3)})` }"
            aria-hidden="true"
          >
            <svg class="cursor-curve" viewBox="0 0 28 7" fill="none">
              <path d="M2 4.8C8 1.8 18 1.6 26 4.2" stroke="#cfa25f" stroke-width="1.5" stroke-linecap="round" />
            </svg>
          </li>
        </ul>

        <span class="nav-sep" aria-hidden="true" />

        <button
          type="button"
          class="cmd-circle-btn"
          title="切换深浅外观"
          aria-label="切换深浅外观"
          @click="toggleTheme($event)"
        >
          <svg
            v-if="theme === 'light'"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
          <svg
            v-else
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </svg>
        </button>

        <button
          type="button"
          class="cmd-circle-btn"
          title="搜索或命令 (⌘K)"
          aria-label="打开命令面板"
          @click="openCmdPalette"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </button>

        <button type="button" class="mobile-menu-btn" aria-label="打开菜单" @click="mobileOpen = true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </div>
    </nav>
  </header>

  <div class="mobile-drawer" :class="{ 'is-open': mobileOpen }" :aria-hidden="!mobileOpen" @click.self="closeMobile">
    <div class="mobile-drawer-panel">
      <div class="mobile-drawer-head">
        <span class="brand-link" style="opacity: 1; pointer-events: auto;">{{ SITE_DATA.name }}</span>
        <button type="button" class="mobile-drawer-close" @click="closeMobile">关闭</button>
      </div>
      <a :href="withBase('/')" class="mobile-drawer-link" @click="closeMobile">首页</a>
      <a :href="withBase('/posts/')" class="mobile-drawer-link" @click="closeMobile">文稿 · 全部博客</a>
      <a :href="withBase('/moments/')" class="mobile-drawer-link" @click="closeMobile">瞬间 · 旅途与碎念</a>
      <a :href="withBase('/map/')" class="mobile-drawer-link" @click="closeMobile">足迹 · 旅行地图</a>
      <a :href="withBase('/projects/')" class="mobile-drawer-link" @click="closeMobile">项目 · 开源作品</a>
      <a :href="withBase('/tools/')" class="mobile-drawer-link" :aria-current="activeMoreSub === 'tools' ? 'page' : undefined" @click="closeMobile">工具箱 · 模型与 Agent</a>
      <a :href="withBase('/shelf/')" class="mobile-drawer-link" @click="closeMobile">书剧志 · 书籍与剧集</a>
      <a :href="withBase('/about/')" class="mobile-drawer-link" @click="closeMobile">关于 · 人物志</a>
    </div>
  </div>
</template>

<style scoped>
.site-header {
  position: fixed;
  top: 0; left: 0; right: 0;
  z-index: 40;
  padding: 14px 32px 0;
  pointer-events: none;
  transition: transform 240ms var(--ease-out), opacity 220ms var(--ease-out);
}
.site-header.is-hidden {
  transform: translateY(-120%);
  opacity: 0;
}
.nav-bar {
  max-width: 1100px;
  margin: 0 auto;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  pointer-events: none;
}
.brand-link {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-family: var(--font-serif);
  font-size: 1.06rem;
  font-weight: 500;
  letter-spacing: -0.01em;
  color: var(--text);
  opacity: 0.92;
  pointer-events: auto;
  transition: opacity 200ms var(--ease-out), transform 200ms var(--ease-out);
}
.brand-link:hover { opacity: 1; }
.brand-avatar {
  width: 22px; height: 22px;
  border-radius: 50%;
  object-fit: cover;
  object-position: center 34%;
  display: block;
}
.site-header.is-scrolled .brand-link {
  opacity: 0;
  pointer-events: none;
  transform: translateY(-6px);
  position: absolute;
  left: 32px;
}
.nav-cluster {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 20px;
  height: 40px;
  padding: 0 4px;
  border-radius: 999px;
  border: 1px solid transparent;
  background: transparent;
  transition: background-color 220ms var(--ease-out), border-color 220ms var(--ease-out), padding 220ms var(--ease-out), box-shadow 220ms var(--ease-out);
}
.site-header.is-scrolled .nav-bar { justify-content: center; }
.site-header.is-scrolled .nav-cluster {
  padding: 0 18px;
  background: var(--bg-glass);
  border-color: var(--line);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: var(--shadow-float);
}
.nav-links { position: relative; display: flex; align-items: center; gap: 22px; list-style: none; }
.nav-link {
  position: relative;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  font-size: 0.92rem;
  color: var(--text-secondary);
  padding: 5px 1px;
  transition: color 180ms var(--ease-out);
  white-space: nowrap;
}
.nav-link:hover, .nav-link.is-active { color: var(--text); }
.nav-more-item {
  position: relative;
}
.nav-more-trigger {
  flex-direction: row;
  gap: 3px;
}
.more-caret {
  opacity: 0.65;
  transition: transform 180ms var(--ease-out), opacity 180ms var(--ease-out);
}
.more-caret.is-open {
  transform: rotate(180deg);
  opacity: 1;
}
.nav-more-menu {
  position: absolute;
  top: calc(100% + 12px);
  right: -10px;
  min-width: 196px;
  padding: 6px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--bg-glass);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  box-shadow: var(--shadow-float);
  display: flex;
  flex-direction: column;
  gap: 2px;
  z-index: 50;
}
.more-menu-link {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 9px 12px;
  border-radius: 8px;
  transition: background-color 150ms var(--ease-out), color 150ms var(--ease-out);
}
.more-menu-link:hover,
.more-menu-link.is-current {
  background: var(--accent-soft);
}
.more-link-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.more-link-title {
  font-size: 0.88rem;
  font-weight: 500;
  color: var(--text);
}
.more-menu-link:hover .more-link-title,
.more-menu-link.is-current .more-link-title {
  color: var(--accent);
}
.more-cur-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--accent);
}
.more-link-sub {
  font-size: 0.74rem;
  color: var(--text-muted);
}
.more-drop-enter-active,
.more-drop-leave-active {
  transition: opacity 160ms var(--ease-out), transform 180ms var(--ease-out);
}
.more-drop-enter-from,
.more-drop-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
.nav-cursor {
  position: absolute;
  left: 0;
  bottom: -3px;
  width: 24px;
  height: 6px;
  pointer-events: none;
  opacity: 0;
  transform-origin: center center;
  transition: transform 280ms var(--ease-out), opacity 180ms var(--ease-out);
}
.nav-cursor.is-ready { opacity: 1; }
.cursor-curve {
  display: block;
  width: 100%;
  height: 100%;
}
@media (prefers-reduced-motion: reduce) {
  .nav-cursor { transition: none; }
}
.nav-sep { width: 1px; height: 13px; background: var(--line); }
.cmd-circle-btn {
  width: 28px; height: 28px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  transition: color 180ms var(--ease-out), background-color 180ms var(--ease-out);
}
.cmd-circle-btn:hover { color: var(--accent); background: var(--accent-soft); }
.mobile-menu-btn {
  display: none;
  width: 30px; height: 30px;
  align-items: center; justify-content: center;
  border-radius: 50%;
  color: var(--text-secondary);
}
.article-handoff-pill {
  gap: 12px;
  max-width: min(calc(100vw - 32px), 680px);
}
.handoff-title-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  max-width: 440px;
  text-align: left;
  color: var(--text);
  transition: color 160ms var(--ease-out);
}
.handoff-title-btn:hover { color: var(--accent); }
.handoff-title {
  font-family: var(--font-serif);
  font-size: 0.92rem;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.handoff-sep {
  color: var(--text-muted);
  opacity: 0.6;
  flex-shrink: 0;
}
.handoff-section {
  font-size: 0.82rem;
  color: var(--accent);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 190px;
}
.handoff-nav-toggle {
  font-size: 0.82rem;
  color: var(--text-muted);
  white-space: nowrap;
  padding: 2px 4px;
  transition: color 160ms var(--ease-out);
}
.handoff-nav-toggle:hover { color: var(--text); }

.mobile-drawer {
  display: none;
  position: fixed;
  inset: 0;
  z-index: 60;
  background: rgba(14, 14, 16, 0.72);
  backdrop-filter: blur(8px);
  padding: 20px;
}
.mobile-drawer.is-open { display: block; }
.mobile-drawer-panel {
  background: var(--bg-surface);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.mobile-drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--line-soft);
  margin-bottom: 6px;
}
.mobile-drawer-close { font-size: 0.88rem; color: var(--text-muted); padding: 4px 8px; }
.mobile-drawer-link {
  padding: 10px 4px;
  font-size: 0.96rem;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--line-soft);
}
.mobile-drawer-link:last-child { border-bottom: none; }

@media (max-width: 680px) {
  .site-header { padding: 12px 16px 0; }
  .site-header.is-scrolled .brand-link { display: none; }
  .nav-links, .nav-sep, .handoff-nav-toggle, .handoff-sep, .handoff-section { display: none; }
  .handoff-title-btn { max-width: 195px; }
  .article-handoff-pill { gap: 8px; padding: 0 12px !important; }
  .mobile-menu-btn { display: inline-flex; }
}
</style>
