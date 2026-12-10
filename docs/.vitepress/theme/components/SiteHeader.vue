<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, withBase } from 'vitepress'
import { SITE_DATA } from '../data/site'
import { useTheme } from '../composables/useTheme'

const route = useRoute()
const { theme, toggleTheme, openCmdPalette } = useTheme()

const scrolled = ref(false)
const hidden = ref(false)
const progress = ref(0)
const filamentActive = ref(false)
const mobileOpen = ref(false)

let lastY = 0

const activeNav = computed(() => {
  const p = route.path
  if (p.includes('/moments')) return 'moments'
  if (p.includes('/projects')) return 'projects'
  if (p.includes('/tools')) return 'tools'
  if (p.includes('/about')) return 'about'
  if (p.includes('/shelf')) return 'shelf'
  if (p.includes('/posts')) return 'posts'
  return 'home'
})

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
  } else if (y < lastY - 1) {
    hidden.value = false
  }
  lastY = y
}

function closeMobile() {
  mobileOpen.value = false
}

onMounted(() => {
  lastY = window.scrollY
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
})
</script>

<template>
  <div
    class="read-filament"
    :class="{ 'is-active': filamentActive }"
    :style="{ transform: `scaleX(${progress.toFixed(4)})` }"
    aria-hidden="true"
  />

  <header class="site-header" :class="{ 'is-scrolled': scrolled, 'is-hidden': hidden }">
    <nav class="nav-bar" aria-label="主导航">
      <a :href="withBase('/')" class="brand-link">
        <img :src="withBase(SITE_DATA.avatar)" alt="" class="brand-avatar" />
        <span>{{ SITE_DATA.name }}</span>
      </a>

      <div class="nav-cluster">
        <ul class="nav-links">
          <li>
            <a :href="withBase('/')" class="nav-link" :class="{ 'is-active': activeNav === 'home' }">
              <span>首页</span>
              <svg class="active-curve" viewBox="0 0 28 7" fill="none" aria-hidden="true">
                <path d="M2 4.8C8 1.8 18 1.6 26 4.2" stroke="#cfa25f" stroke-width="1.5" stroke-linecap="round" />
              </svg>
            </a>
          </li>
          <li>
            <a :href="withBase('/posts/')" class="nav-link" :class="{ 'is-active': activeNav === 'posts' }">
              <span>文稿</span>
              <svg class="active-curve" viewBox="0 0 28 7" fill="none" aria-hidden="true">
                <path d="M2 4.8C8 1.8 18 1.6 26 4.2" stroke="#cfa25f" stroke-width="1.5" stroke-linecap="round" />
              </svg>
            </a>
          </li>
          <li>
            <a :href="withBase('/moments/')" class="nav-link" :class="{ 'is-active': activeNav === 'moments' }">
              <span>瞬间</span>
              <svg class="active-curve" viewBox="0 0 28 7" fill="none" aria-hidden="true">
                <path d="M2 4.8C8 1.8 18 1.6 26 4.2" stroke="#cfa25f" stroke-width="1.5" stroke-linecap="round" />
              </svg>
            </a>
          </li>
          <li>
            <a :href="withBase('/projects/')" class="nav-link" :class="{ 'is-active': activeNav === 'projects' }">
              <span>项目</span>
              <svg class="active-curve" viewBox="0 0 28 7" fill="none" aria-hidden="true">
                <path d="M2 4.8C8 1.8 18 1.6 26 4.2" stroke="#cfa25f" stroke-width="1.5" stroke-linecap="round" />
              </svg>
            </a>
          </li>
          <li>
            <a :href="withBase('/tools/')" class="nav-link" :class="{ 'is-active': activeNav === 'tools' }" :aria-current="activeNav === 'tools' ? 'page' : undefined">
              <span>工具箱</span>
              <svg class="active-curve" viewBox="0 0 28 7" fill="none" aria-hidden="true">
                <path d="M2 4.8C8 1.8 18 1.6 26 4.2" stroke="#cfa25f" stroke-width="1.5" stroke-linecap="round" />
              </svg>
            </a>
          </li>
          <li>
            <a :href="withBase('/shelf/')" class="nav-link" :class="{ 'is-active': activeNav === 'shelf' }">
              <span>书剧志</span>
              <svg class="active-curve" viewBox="0 0 28 7" fill="none" aria-hidden="true">
                <path d="M2 4.8C8 1.8 18 1.6 26 4.2" stroke="#cfa25f" stroke-width="1.5" stroke-linecap="round" />
              </svg>
            </a>
          </li>
          <li>
            <a :href="withBase('/about/')" class="nav-link" :class="{ 'is-active': activeNav === 'about' }">
              <span>关于</span>
              <svg class="active-curve" viewBox="0 0 28 7" fill="none" aria-hidden="true">
                <path d="M2 4.8C8 1.8 18 1.6 26 4.2" stroke="#cfa25f" stroke-width="1.5" stroke-linecap="round" />
              </svg>
            </a>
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
      <a :href="withBase('/projects/')" class="mobile-drawer-link" @click="closeMobile">项目 · 开源作品</a>
      <a :href="withBase('/tools/')" class="mobile-drawer-link" :aria-current="activeNav === 'tools' ? 'page' : undefined" @click="closeMobile">工具箱 · 模型与 Agent</a>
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
.nav-links { display: flex; align-items: center; gap: 22px; list-style: none; }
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
.active-curve {
  position: absolute;
  bottom: -3px; left: 50%;
  transform: translateX(-50%);
  width: 24px; height: 6px;
  opacity: 0;
  transition: opacity 200ms var(--ease-out);
  pointer-events: none;
}
.nav-link.is-active .active-curve { opacity: 1; }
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
  .nav-links, .nav-sep { display: none; }
  .mobile-menu-btn { display: inline-flex; }
}
</style>
