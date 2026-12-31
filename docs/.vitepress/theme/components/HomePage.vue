<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { data as allPosts } from '../data/posts.data'
import { CATEGORY_LABELS, SITE_DATA } from '../data/site'
import { useTheme } from '../composables/useTheme'
import HeroStarConstellation from './HeroStarConstellation.vue'
import TerminalFxOverlay, { type TerminalFxMode } from './TerminalFxOverlay.vue'

const { copyText, openCmdPalette, toggleTheme } = useTheme()

/* Hero cycling keyword pill + interactive Tech Constellation */
const tokenIdx = ref(0)
const tokenDisplay = ref(SITE_DATA.heroTokens[0])
const activeHeroToken = computed(() => SITE_DATA.heroTokens[tokenIdx.value] || SITE_DATA.heroTokens[0])
const constellationOpen = ref(false)
const isTypingToken = ref(false)
let tokenTimer: ReturnType<typeof setTimeout> | null = null

function cycleHeroToken() {
  if (isTypingToken.value) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const nextIdx = (tokenIdx.value + 1) % SITE_DATA.heroTokens.length
  const target = SITE_DATA.heroTokens[nextIdx]
  tokenIdx.value = nextIdx
  constellationOpen.value = true
  if (reduced) {
    tokenDisplay.value = target
    return
  }
  isTypingToken.value = true
  let cur = tokenDisplay.value
  const erase = () => {
    if (cur.length > 0) {
      cur = cur.slice(0, -1)
      tokenDisplay.value = cur
      tokenTimer = setTimeout(erase, 28)
    } else {
      let i = 0
      const write = () => {
        if (i < target.length) {
          i += 1
          tokenDisplay.value = target.slice(0, i)
          tokenTimer = setTimeout(write, 42)
        } else {
          isTypingToken.value = false
        }
      }
      write()
    }
  }
  erase()
}

/* Scroll parallax for hero */
const heroTopStyle = ref<Record<string, string>>({})
const heroBottomStyle = ref<Record<string, string>>({})

function updateHeroParallax() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const y = window.scrollY
  const clamped = Math.min(Math.max(y, 0), 560)
  const ratio = clamped / 560
  heroTopStyle.value = {
    transform: `translate3d(0, ${(-clamped * 0.14).toFixed(1)}px, 0)`,
    opacity: String(Math.max(1 - ratio * 0.78, 0.18).toFixed(3))
  }
  heroBottomStyle.value = {
    transform: `translate3d(0, ${(-clamped * 0.08).toFixed(1)}px, 0)`,
    opacity: String(Math.max(1 - ratio * 0.95, 0.08).toFixed(3))
  }
}

/* Real posts derived from Markdown Frontmatter */
const latestPost = computed(() => allPosts[0] || null)
const leadPost = computed(() => allPosts.find((p) => p.pinned) || allPosts[0] || null)
const recentPosts = computed(() => {
  const leadSlug = leadPost.value?.slug
  return allPosts.filter((p) => p.slug !== leadSlug).slice(0, 4)
})

const openSummaries = ref<Record<string, boolean>>({})
function toggleSummary(slug: string) {
  openSummaries.value = { ...openSummaries.value, [slug]: !openSummaries.value[slug] }
}

/* Spotlight tracking on Selected Works rows */
function onWorkMouseMove(e: MouseEvent) {
  const el = e.currentTarget as HTMLElement | null
  if (!el) return
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`)
  el.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`)
}

/* Magnetic pull for Hero shortcut buttons (keeps outer hit target fixed) */
function onMagMove(e: PointerEvent) {
  if (e.pointerType !== 'mouse') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const el = e.currentTarget as HTMLElement | null
  if (!el) return
  const rect = el.getBoundingClientRect()
  const dx = e.clientX - (rect.left + rect.width / 2)
  const dy = e.clientY - (rect.top + rect.height / 2)
  const tx = Math.max(-4.5, Math.min(4.5, dx * 0.28))
  const ty = Math.max(-4.5, Math.min(4.5, dy * 0.28))
  el.style.setProperty('--mag-x', `${tx.toFixed(2)}px`)
  el.style.setProperty('--mag-y', `${ty.toFixed(2)}px`)
  el.classList.add('is-magnet')
}

function onMagLeave(e: PointerEvent) {
  const el = e.currentTarget as HTMLElement | null
  if (!el) return
  el.style.setProperty('--mag-x', '0px')
  el.style.setProperty('--mag-y', '0px')
  el.classList.remove('is-magnet')
}

/* Geek console: profile.ts typing + interactive terminal */
const consoleTab = ref<'profile' | 'terminal'>('profile')

const profileLines = [
  'const steve0v0 = {',
  `  role: "${SITE_DATA.professionZh}",`,
  `  location: "${SITE_DATA.location}",`,
  '  stack: ["Java", "Spring Boot", "Vue 3", "AI Agent"],',
  '  projects: ["问学 Agent", "QuantaCommunity", "GDUFS Skill"],',
  `  motto: "${SITE_DATA.motto}"`,
  '};'
]

const typedLines = ref<string[]>([...profileLines])
const typingLineIdx = ref(-1)
const idePos = ref(`Ln ${profileLines.length}, Col ${profileLines[profileLines.length - 1].length + 1}`)
let codeTimer: ReturnType<typeof setTimeout> | null = null

function playProfileTyping() {
  if (codeTimer) clearTimeout(codeTimer)
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) {
    typedLines.value = [...profileLines]
    typingLineIdx.value = -1
    idePos.value = `Ln ${profileLines.length}, Col ${profileLines[profileLines.length - 1].length + 1}`
    return
  }
  typedLines.value = profileLines.map(() => '')
  let line = 0
  let col = 0
  typingLineIdx.value = 0

  const step = () => {
    if (line >= profileLines.length) {
      typingLineIdx.value = -1
      idePos.value = `Ln ${profileLines.length}, Col ${profileLines[profileLines.length - 1].length + 1}`
      return
    }
    const full = profileLines[line]
    if (col < full.length) {
      col += 2
      typedLines.value[line] = full.slice(0, col)
      idePos.value = `Ln ${line + 1}, Col ${Math.min(col, full.length) + 1}`
      codeTimer = setTimeout(step, 18)
    } else {
      line += 1
      col = 0
      typingLineIdx.value = line < profileLines.length ? line : -1
      codeTimer = setTimeout(step, 70)
    }
  }
  step()
}

interface TermEntry {
  cmd?: string
  out: string
}
const termInput = ref('')
const activeTermFx = ref<TerminalFxMode>(null)
const termHistory = ref<TermEntry[]>([
  { out: '输入 help 查看可用指令，或点击下方快捷词体验。' }
])

function exitTermFx() {
  activeTermFx.value = null
}

function runTerminalCmd(raw?: string) {
  const cmd = (raw ?? termInput.value).trim().toLowerCase()
  if (!cmd) return
  termInput.value = ''
  if (cmd === 'clear') {
    activeTermFx.value = null
    termHistory.value = [{ out: '终端已清空，输入 help 查看指令。' }]
    return
  }
  let res = ''
  if (cmd === 'help') {
    res = '基础指令：whoami / skills / projects / posts / theme / clear\n隐藏特效：matrix（字符雨）/ snow（飘雪）/ meteor（流星雨）/ exit（退出）'
  } else if (cmd === 'whoami') {
    res = `${SITE_DATA.name} · ${SITE_DATA.professionZh} · ${SITE_DATA.location}\n${SITE_DATA.motto}`
  } else if (cmd === 'skills') {
    res = SITE_DATA.skills.map((s) => `${s.name.padEnd(10, ' ')} ${s.value}%  (${s.detail})`).join('\n')
  } else if (cmd === 'projects') {
    res = SITE_DATA.projects.map((p, i) => `0${i + 1}. ${p.name} [${p.techTags.join(' / ')}]`).join('\n')
  } else if (cmd === 'posts') {
    res = allPosts.slice(0, 6).map((p) => `${p.date}  ${p.title}`).join('\n')
  } else if (cmd === 'theme') {
    toggleTheme()
    res = '已切换深浅外观。'
  } else if (cmd === 'matrix' || cmd === 'snow' || cmd === 'meteor') {
    activeTermFx.value = cmd
    const names = { matrix: '字符雨', snow: '冬日轻雪', meteor: '暖金流星雨' }
    res = `✦ 已启动 ${names[cmd]}（输入 exit 或按 ESC 退出）`
  } else if (cmd === 'exit' || cmd === 'stop') {
    if (activeTermFx.value) {
      activeTermFx.value = null
      res = '已恢复原有背景。'
    } else {
      res = '当前没有运行中的终端特效。'
    }
  } else {
    res = `command not found: ${cmd} (试试 help)`
  }
  termHistory.value = [...termHistory.value.slice(-10), { cmd, out: res }]
}

/* Reveal & journey draw observer */
const rootRef = ref<HTMLElement | null>(null)
const journeyDrawn = ref(false)
let io: IntersectionObserver | null = null

onMounted(() => {
  window.addEventListener('scroll', updateHeroParallax, { passive: true })
  updateHeroParallax()

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const rootEl = rootRef.value
  if (!rootEl) return

  if (reduced || !('IntersectionObserver' in window)) {
    rootEl.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-shown'))
    journeyDrawn.value = true
    return
  }

  io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-shown')
        if (entry.target.id === 'lab') {
          journeyDrawn.value = true
          playProfileTyping()
        }
        io?.unobserve(entry.target)
      })
    },
    { threshold: 0.12 }
  )

  rootEl.querySelectorAll('.reveal').forEach((el) => io?.observe(el))
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateHeroParallax)
  if (tokenTimer) clearTimeout(tokenTimer)
  if (codeTimer) clearTimeout(codeTimer)
  io?.disconnect()
})
</script>

<template>
  <main id="top" ref="rootRef" class="home-main">
    <!-- SCREEN 1: Quiet Borderless Hero -->
    <section class="hero-screen">
      <HeroStarConstellation
        :active-token="activeHeroToken"
        :constellation-open="constellationOpen"
        @close-constellation="constellationOpen = false"
      />

      <div class="hero-top-cluster" :style="heroTopStyle">
        <img :src="withBase(SITE_DATA.avatar)" alt="steve0v0 头像" class="hero-avatar" />

        <h1 class="hero-lockup">
          <span class="hero-line">Hi, I'm <span class="hero-brand-name">{{ SITE_DATA.name }}</span></span>
          <span class="hero-line">
            I build <span class="hero-italic">systems</span> into products with
            <span class="ai-phrase">
              <span class="ai-twinkle" aria-hidden="true">✦</span>
              <button type="button" class="ai-pill" title="点击切换关键词" @click="cycleHeroToken">
                <span>{{ tokenDisplay }}</span>
              </button>
              <span class="ai-caret" :class="{ 'is-typing': isTypingToken }" aria-hidden="true" />
            </span>
          </span>
        </h1>

        <div class="hero-role">{{ SITE_DATA.profession }}</div>
      </div>

      <div class="hero-bottom-cluster" :style="heroBottomStyle">
        <p class="hero-motto">{{ SITE_DATA.motto }}</p>
        <a v-if="latestPost" :href="withBase(latestPost.url)" class="hero-latest-entry">
          <span class="hero-latest-tag">最近写了</span>
          <span class="hero-latest-sep" aria-hidden="true">·</span>
          <span class="hero-latest-title">{{ latestPost.title }}</span>
          <span class="hero-latest-arrow" aria-hidden="true">→</span>
        </a>

        <a class="hero-projects" :href="withBase('/projects/')">看项目 →</a>
        <div class="social-icons" aria-label="快捷入口">
          <a
            :href="SITE_DATA.githubUrl"
            target="_blank"
            rel="noreferrer"
            class="icon-btn"
            title="GitHub"
            aria-label="GitHub"
            @pointermove="onMagMove"
            @pointerleave="onMagLeave"
          >
            <span class="icon-mag">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                <path d="M9 18c-4.51 2-5-2-7-2" />
              </svg>
            </span>
          </a>
          <button
            type="button"
            class="icon-btn"
            title="复制邮箱"
            aria-label="复制邮箱"
            @pointermove="onMagMove"
            @pointerleave="onMagLeave"
            @click="copyText(SITE_DATA.email)"
          >
            <span class="icon-mag">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <rect width="20" height="16" x="2" y="4" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </span>
          </button>
          <button
            type="button"
            class="icon-btn"
            title="复制公众号 CodeInLife"
            aria-label="复制公众号"
            @pointermove="onMagMove"
            @pointerleave="onMagLeave"
            @click="copyText(SITE_DATA.wechatOfficial, `已复制公众号：${SITE_DATA.wechatOfficial}`)"
          >
            <span class="icon-mag">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </span>
          </button>
          <a
            :href="withBase('/posts/')"
            class="icon-btn"
            title="文稿目录"
            aria-label="文稿目录"
            @pointermove="onMagMove"
            @pointerleave="onMagLeave"
          >
            <span class="icon-mag">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
              </svg>
            </span>
          </a>
          <button
            type="button"
            class="icon-btn"
            title="命令面板 ⌘K"
            aria-label="命令面板"
            @pointermove="onMagMove"
            @pointerleave="onMagLeave"
            @click="openCmdPalette"
          >
            <span class="icon-mag">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="4 17 10 11 4 5" />
                <line x1="12" x2="20" y1="19" y2="19" />
              </svg>
            </span>
          </button>
        </div>

        <div class="hero-sky-cue">
          <span>划过吸星 · 长按聚星涟漪</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            class="sky-const-toggle"
            :class="{ 'is-on': constellationOpen }"
            @click="constellationOpen = !constellationOpen"
          >
            ✦ {{ constellationOpen ? '散回星空' : '展开技术星图' }}
          </button>
        </div>
      </div>
    </section>

    <!-- SECTION 2: Asymmetric Editorial Spread (Real Posts + Real Musings & Desk) -->
    <section class="section reveal" id="writing">
      <div class="container">
        <div class="editorial-grid">
          <div>
            <div class="section-head-row">
              <h2 class="section-title">近期笔墨</h2>
              <a :href="withBase('/posts/')" class="section-more">全部 {{ allPosts.length }} 篇 →</a>
            </div>

            <article v-if="leadPost" class="lead-post">
              <div class="lead-meta">
                <span>
                  <span class="lead-num">01</span>{{ CATEGORY_LABELS[leadPost.category] || leadPost.category }} · {{ leadPost.date }} · {{ leadPost.readMin }} 分钟
                </span>
                <button
                  type="button"
                  class="ai-subtle-btn"
                  :class="{ 'is-active': openSummaries[leadPost.slug] }"
                  @click="toggleSummary(leadPost.slug)"
                >
                  ✦ {{ openSummaries[leadPost.slug] ? '收起摘要' : '速览摘要' }}
                </button>
              </div>
              <a :href="withBase(leadPost.url)" class="lead-title">{{ leadPost.title }}</a>
              <p class="lead-excerpt">{{ leadPost.excerpt }}</p>
              <div class="ai-drawer" :class="{ 'is-open': openSummaries[leadPost.slug] }">
                构建期摘要：{{ leadPost.summary }}
              </div>
            </article>

            <div class="compact-posts">
              <article v-for="(post, idx) in recentPosts" :key="post.slug" class="post-row">
                <div class="post-line-top">
                  <div class="post-title-wrap">
                    <span class="post-num">0{{ idx + 2 }}</span>
                    <a :href="withBase(post.url)" class="post-title">{{ post.title }}</a>
                  </div>
                  <span class="post-date">{{ post.date.slice(5) }}</span>
                </div>
                <div class="post-sub">
                  <span>{{ CATEGORY_LABELS[post.category] || post.category }} · {{ post.readMin }} 分钟</span>
                  <button
                    type="button"
                    class="ai-subtle-btn"
                    :class="{ 'is-active': openSummaries[post.slug] }"
                    @click="toggleSummary(post.slug)"
                  >
                    ✦ {{ openSummaries[post.slug] ? '收起摘要' : '速览摘要' }}
                  </button>
                </div>
                <div class="ai-drawer" :class="{ 'is-open': openSummaries[post.slug] }">
                  构建期摘要：{{ post.summary }}
                </div>
              </article>
            </div>
          </div>

          <div class="editorial-divider" aria-hidden="true" />

          <aside class="side-col" id="life">
            <div>
              <div class="section-head-row">
                <h2 class="section-title">碎念</h2>
                <a :href="withBase('/moments/')" class="section-more">全部瞬间 →</a>
              </div>
              <div class="musing-list">
                <div v-for="(m, idx) in SITE_DATA.musings" :key="idx" class="musing-item">
                  <p class="musing-text">{{ m.text }}</p>
                  <div class="musing-meta">{{ m.meta }}</div>
                </div>
              </div>
            </div>

            <div>
              <div class="section-head-row">
                <h2 class="section-title">案头与装备</h2>
                <a :href="withBase('/shelf/')" class="section-more">书剧志 →</a>
              </div>
              <div class="desk-list">
                <div v-for="(d, idx) in SITE_DATA.desk" :key="idx" class="desk-item">
                  <div class="desk-top">
                    <span>{{ d.name }}</span>
                    <span class="desk-tag">{{ d.tag }}</span>
                  </div>
                  <div class="desk-note">{{ d.note }}</div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <!-- SECTION 3: Real Selected Works + Subtle Edge-Faded Marquee -->
    <section class="section reveal" id="projects">
      <div class="container">
        <div class="section-head-row">
          <h2 class="section-title">代表项目</h2>
          <a :href="withBase('/projects/')" class="section-more">全部项目 →</a>
        </div>

        <div class="works-list">
          <a
            v-for="proj in SITE_DATA.projects"
            :key="proj.id"
            :href="proj.githubUrl"
            target="_blank"
            rel="noreferrer"
            class="work-row"
            @mousemove="onWorkMouseMove"
          >
            <div class="work-title-col">
              <div class="work-name">{{ proj.name }}</div>
              <div class="work-stack">{{ proj.techTags.join(' · ') }}</div>
            </div>
            <div class="work-desc-col">
              <p class="work-desc">{{ proj.description }}</p>
            </div>
            <div class="work-action-col">
              <span class="work-go">{{ proj.actionLabel }}</span>
            </div>
          </a>
        </div>

        <div class="tech-marquee" aria-label="常用技术栈">
          <div class="tech-track">
            <span v-for="(t, i) in SITE_DATA.techMarquee" :key="`a-${i}`" class="tech-item">{{ t }}</span>
            <span v-for="(t, i) in SITE_DATA.techMarquee" :key="`b-${i}`" class="tech-item" aria-hidden="true">{{ t }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 4: Quiet Tech Lab & Real Journey -->
    <section class="section reveal" id="lab">
      <div class="container">
        <div class="section-head-row">
          <h2 class="section-title">关于与行迹</h2>
          <a :href="withBase('/about/')" class="section-more">完整关于 →</a>
        </div>

        <div class="lab-split">
          <div class="console-box">
            <div class="console-bar">
              <div class="console-tabs" role="tablist" aria-label="关于与终端切换">
                <button
                  type="button"
                  class="console-tab"
                  role="tab"
                  :aria-selected="consoleTab === 'profile'"
                  @click="consoleTab = 'profile'"
                >
                  profile.ts
                </button>
                <button
                  type="button"
                  class="console-tab"
                  role="tab"
                  :aria-selected="consoleTab === 'terminal'"
                  @click="consoleTab = 'terminal'"
                >
                  terminal
                </button>
              </div>
              <div class="console-bar-right">
                <button
                  v-if="consoleTab === 'profile'"
                  type="button"
                  class="console-replay"
                  title="重新播放逐行输入"
                  @click="playProfileTyping"
                >
                  ↺ replay
                </button>
                <span class="console-meta">~/{{ SITE_DATA.name }}</span>
              </div>
            </div>

            <div class="console-body">
              <div v-show="consoleTab === 'profile'" class="console-pane is-active" role="tabpanel">
                <div class="code-view" aria-label="个人配置代码">
                  <div
                    v-for="(line, i) in typedLines"
                    :key="i"
                    class="code-line"
                    :class="{ 'is-typing-line': typingLineIdx === i }"
                  >
                    <span class="ln">{{ i + 1 }}</span>
                    <span>
                      {{ line }}<span v-if="typingLineIdx === i || (typingLineIdx === -1 && i === typedLines.length - 1)" class="ide-cursor" :class="{ 'is-solid': typingLineIdx === i }" />
                    </span>
                  </div>
                </div>
              </div>

              <div v-show="consoleTab === 'terminal'" class="console-pane is-active" role="tabpanel">
                <div class="term-wrap">
                  <div class="term-out">
                    <template v-for="(entry, idx) in termHistory" :key="idx">
                      <div v-if="entry.cmd"><span class="term-prompt">$</span>{{ entry.cmd }}</div>
                      <div class="term-res">{{ entry.out }}</div>
                    </template>
                  </div>
                  <form class="term-input-row" @submit.prevent="runTerminalCmd()">
                    <span class="term-prompt">$</span>
                    <input
                      v-model="termInput"
                      type="text"
                      class="term-input"
                      placeholder="whoami / skills / projects / posts / theme / clear"
                      autocomplete="off"
                    />
                  </form>
                  <div class="term-chips">
                    <button v-for="c in ['whoami', 'skills', 'projects', 'posts', 'theme', 'clear']" :key="c" type="button" class="term-chip" @click="runTerminalCmd(c)">
                      {{ c }}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="console-statusbar">
              <span><span class="statusbar-dot" aria-hidden="true" />{{ idePos }}</span>
              <span>UTF-8 · LF · TypeScript</span>
            </div>
          </div>

          <div class="journey-list" :class="{ 'is-drawn': journeyDrawn }">
            <div v-for="(item, idx) in SITE_DATA.timeline" :key="idx" class="journey-item">
              <div class="journey-top">
                <span class="journey-date">{{ item.date }}</span>
                <span class="journey-title">{{ item.title }}</span>
              </div>
              <p class="journey-desc">{{ item.description }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>
  <TerminalFxOverlay :mode="activeTermFx" @exit="exitTermFx" />
</template>

<style scoped>
.home-main {
  position: relative;
  z-index: 2;
}

/* SCREEN 1: Quiet Borderless Hero */
.hero-screen {
  position: relative;
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 92px 24px 56px;
}

.hero-top-cluster {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  align-items: center;
  max-width: 820px;
  width: 100%;
  will-change: transform, opacity;
}

.hero-avatar {
  width: 98px;
  height: 98px;
  border-radius: 50%;
  object-fit: cover;
  object-position: center 34%;
  display: block;
  margin-bottom: 30px;
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.36), 0 0 42px rgba(207, 162, 95, 0.14);
  transition: transform 320ms var(--ease-out), box-shadow 320ms var(--ease-out);
}
.hero-avatar:hover {
  transform: scale(1.03);
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.42), 0 0 54px rgba(207, 162, 95, 0.22);
}

.hero-lockup {
  font-family: var(--font-sans);
  font-size: clamp(1.65rem, 3.05vw, 2.45rem);
  font-weight: 300;
  line-height: 1.48;
  letter-spacing: -0.02em;
  color: var(--hero-lockup-color);
  margin-bottom: 20px;
}
.hero-line { display: block; }
.hero-brand-name {
  font-weight: 500;
  color: var(--accent);
  text-shadow: var(--hero-brand-shadow);
}

.hero-italic {
  font-family: "Instrument Serif", var(--font-serif);
  font-style: italic;
  font-weight: 400;
  font-size: 1.24em;
  color: var(--accent);
  padding: 0 3px 0 1px;
}

.ai-phrase {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  vertical-align: baseline;
  margin-left: 2px;
}
.ai-twinkle {
  color: var(--accent);
  font-size: 0.62em;
  line-height: 1;
  animation: twinkle 3.4s ease-in-out infinite;
}
@keyframes twinkle {
  0%, 100% { opacity: 0.55; transform: scale(0.92); }
  50% { opacity: 1; transform: scale(1.08); }
}

.ai-pill {
  position: relative;
  display: inline-flex;
  align-items: center;
  font-family: var(--font-mono);
  font-size: 0.58em;
  font-weight: 400;
  letter-spacing: 0.01em;
  padding: 0.34em 0.78em;
  border-radius: 999px;
  border: 1px solid var(--line-accent);
  background: linear-gradient(180deg, rgba(207, 162, 95, 0.13), rgba(207, 162, 95, 0.04));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2);
  color: var(--text);
  overflow: hidden;
  min-width: 7.4em;
  justify-content: center;
  transition: border-color 180ms var(--ease-out), transform 180ms var(--ease-out);
}
.ai-pill::after {
  content: "";
  position: absolute;
  top: 0; bottom: 0;
  left: -60%;
  width: 45%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.18), transparent);
  transform: skewX(-18deg);
  animation: pillSheen 6.5s ease-in-out infinite;
  pointer-events: none;
}
@keyframes pillSheen {
  0%, 72% { left: -60%; opacity: 0; }
  82% { opacity: 1; }
  100% { left: 130%; opacity: 0; }
}
.ai-pill:hover {
  border-color: var(--line-accent-strong);
  transform: translateY(-1px);
}

.ai-caret {
  display: inline-block;
  width: 2px;
  height: 0.78em;
  border-radius: 1px;
  background: var(--accent);
  opacity: 0.88;
  animation: blink 1.1s steps(1) infinite;
}
.ai-caret.is-typing { animation: none; opacity: 1; }
@keyframes blink {
  0%, 54% { opacity: 0.9; }
  55%, 100% { opacity: 0; }
}

.hero-role {
  font-size: 0.82rem;
  letter-spacing: 0.14em;
  color: var(--text-muted);
}

.hero-bottom-cluster {
  position: relative;
  z-index: 3;
  margin-top: clamp(72px, 12vh, 118px);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  will-change: transform, opacity;
}
.hero-motto {
  font-family: var(--font-serif);
  font-size: 0.94rem;
  color: var(--text-muted);
}
.hero-projects { display: none; }
.hero-latest-entry {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: min(100%, 540px);
  padding: 6px 14px;
  margin-bottom: 12px;
  border-radius: 999px;
  border: 1px solid var(--line-soft);
  background: var(--bg-surface);
  font-size: 0.85rem;
  color: var(--text-secondary);
  transition: border-color 180ms var(--ease-out), color 180ms var(--ease-out), background-color 180ms var(--ease-out), transform 140ms var(--ease-out);
}
.hero-latest-entry:hover {
  border-color: var(--line-accent);
  color: var(--text);
}
.hero-latest-entry:active {
  transform: scale(0.985);
}
.hero-latest-tag {
  color: var(--accent);
  font-size: 0.8rem;
  letter-spacing: 0.04em;
  flex-shrink: 0;
}
.hero-latest-sep {
  color: var(--text-muted);
  opacity: 0.6;
  flex-shrink: 0;
}
.hero-latest-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.hero-latest-arrow {
  color: var(--text-muted);
  flex-shrink: 0;
  transition: transform 180ms var(--ease-out), color 180ms var(--ease-out);
}
.hero-latest-entry:hover .hero-latest-arrow {
  color: var(--accent);
  transform: translateX(3px);
}
.social-icons {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
}
.icon-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  transition: color 180ms var(--ease-out);
}
.icon-mag {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  transform: translate3d(var(--mag-x, 0px), var(--mag-y, 0px), 0);
  transition: background-color 180ms var(--ease-out), transform 360ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
.icon-btn.is-magnet .icon-mag {
  transition: background-color 180ms var(--ease-out), transform 80ms linear;
}
.icon-btn:hover {
  color: var(--accent);
}
.icon-btn:hover .icon-mag {
  background: var(--accent-soft);
}
.icon-btn:active .icon-mag {
  transform: translate3d(var(--mag-x, 0px), var(--mag-y, 0px), 0) scale(0.92);
}
.hero-sky-cue {
  margin-top: 10px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
  font-size: 0.76rem;
  color: var(--text-muted);
  opacity: 0.85;
}
.sky-const-toggle {
  color: var(--accent);
  font-size: 0.76rem;
  transition: opacity 150ms var(--ease-out);
}
.sky-const-toggle:hover { opacity: 0.78; }

/* SECTION BASE */
.section {
  padding: 84px 0;
  scroll-margin-top: 76px;
}
.section-head-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 26px;
}
.section-title {
  font-family: var(--font-serif);
  font-size: 1.4rem;
  font-weight: 500;
  letter-spacing: -0.01em;
  color: var(--text);
  margin-bottom: 26px;
}
.section-head-row .section-title { margin-bottom: 0; }
.section-more {
  font-size: 0.86rem;
  color: var(--text-muted);
  transition: color 160ms var(--ease-out);
  font-variant-numeric: tabular-nums;
}
.section-more:hover { color: var(--accent); }

/* SECTION 2: Asymmetric Editorial Spread */
.editorial-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) 1px minmax(0, 0.92fr);
  gap: 44px;
  align-items: start;
}
.editorial-divider {
  width: 1px;
  align-self: stretch;
  background: linear-gradient(180deg, transparent, var(--line) 12%, var(--line) 88%, transparent);
}

.lead-post {
  position: relative;
  padding: 4px 0 24px 18px;
  margin-bottom: 18px;
}
.lead-post::before {
  content: "";
  position: absolute;
  left: 0; top: 6px; bottom: 24px;
  width: 2px;
  background: var(--accent);
}
.lead-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 0.84rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  margin-bottom: 6px;
}
.lead-num {
  color: var(--accent);
  margin-right: 8px;
  font-family: var(--font-mono);
}
.lead-title {
  display: block;
  font-family: var(--font-serif);
  font-size: 1.24rem;
  font-weight: 500;
  line-height: 1.45;
  color: var(--text);
  margin-bottom: 8px;
  transition: color 180ms var(--ease-out);
}
.lead-post:hover .lead-title { color: var(--accent); }
.lead-excerpt {
  font-size: 0.92rem;
  color: var(--text-secondary);
  line-height: 1.72;
  margin-bottom: 8px;
}

.compact-posts {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.post-row {
  position: relative;
  padding: 6px 0 6px 18px;
  transition: padding-left 180ms var(--ease-out);
}
.post-row::before {
  content: "";
  position: absolute;
  left: 0; top: 8px; bottom: 8px;
  width: 1px;
  background: var(--line);
  transition: background-color 180ms var(--ease-out), width 180ms var(--ease-out);
}
.post-row:hover { padding-left: 22px; }
.post-row:hover::before { width: 2px; background: var(--accent); }

.post-line-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
}
.post-title-wrap {
  display: flex;
  align-items: baseline;
  gap: 10px;
  min-width: 0;
}
.post-num {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}
.post-row:hover .post-num { color: var(--accent); }
.post-title {
  font-size: 0.98rem;
  font-weight: 400;
  color: var(--text);
  transition: color 180ms var(--ease-out);
}
.post-row:hover .post-title { color: var(--accent); }
.post-date {
  font-family: var(--font-mono);
  font-size: 0.82rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  flex-shrink: 0;
}
.post-sub {
  display: flex;
  align-items: center;
  gap: 14px;
  padding-left: 26px;
  margin-top: 2px;
  font-size: 0.82rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}
.ai-subtle-btn {
  font-size: 0.8rem;
  color: var(--text-muted);
  opacity: 0;
  transition: opacity 180ms var(--ease-out), color 180ms var(--ease-out);
}
.lead-post .ai-subtle-btn,
.post-row:hover .ai-subtle-btn,
.ai-subtle-btn.is-active { opacity: 1; }
.ai-subtle-btn:hover,
.ai-subtle-btn.is-active { color: var(--accent); }

.ai-drawer {
  display: none;
  margin-top: 10px;
  padding: 10px 14px;
  border-left: 1.5px solid var(--accent);
  background: var(--bg-surface);
  font-size: 0.86rem;
  color: var(--text-secondary);
  line-height: 1.72;
}
.post-row .ai-drawer { margin-left: 26px; }
.ai-drawer.is-open { display: block; animation: fadeUp 180ms var(--ease-out); }
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}

.side-col { display: flex; flex-direction: column; gap: 46px; }
.musing-list { display: flex; flex-direction: column; gap: 20px; }
.musing-item { position: relative; padding-left: 16px; }
.musing-item::before {
  content: "";
  position: absolute;
  left: 0; top: 5px; bottom: 5px;
  width: 1.5px;
  background: var(--line-accent);
}
.musing-text { font-size: 0.92rem; color: var(--text-secondary); margin-bottom: 4px; }
.musing-meta { font-size: 0.82rem; color: var(--text-muted); font-variant-numeric: tabular-nums; }

.desk-list { display: flex; flex-direction: column; gap: 16px; }
.desk-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-left: 16px;
  border-left: 1px solid var(--line);
  transition: border-color 180ms var(--ease-out);
}
.desk-item:hover { border-left-color: var(--accent); }
.desk-top { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; font-size: 0.92rem; color: var(--text); }
.desk-tag { font-size: 0.8rem; color: var(--accent); white-space: nowrap; }
.desk-note { font-size: 0.84rem; color: var(--text-muted); }

/* SECTION 3: Selected Works */
.works-list { display: flex; flex-direction: column; }
.work-row {
  position: relative;
  display: grid;
  grid-template-columns: 248px 1fr auto;
  gap: 28px;
  align-items: baseline;
  padding: 22px 18px;
  border-radius: 10px;
  overflow: hidden;
  --mx: 50%;
  --my: 50%;
  transition: background-color 200ms var(--ease-out);
}
.work-row + .work-row { border-top: 1px solid var(--line-soft); }
.work-row::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(320px circle at var(--mx) var(--my), var(--accent-glow), transparent 65%);
  opacity: 0;
  transition: opacity 220ms var(--ease-out);
}
.work-row:hover { background: var(--work-row-hover); }
.work-row:hover::before { opacity: 1; }
.work-title-col, .work-desc-col, .work-action-col { position: relative; z-index: 1; }
.work-name {
  font-family: var(--font-serif);
  font-size: 1.06rem;
  font-weight: 500;
  color: var(--text);
  transition: color 180ms var(--ease-out);
}
.work-row:hover .work-name { color: var(--accent); }
.work-stack { font-size: 0.82rem; color: var(--text-muted); margin-top: 4px; }
.work-desc { font-size: 0.92rem; color: var(--text-secondary); max-width: 56ch; }
.work-go { font-family: var(--font-mono); font-size: 0.84rem; color: var(--text-muted); white-space: nowrap; transition: color 180ms var(--ease-out); }
.work-row:hover .work-go { color: var(--accent); }

.tech-marquee {
  margin-top: 36px;
  padding: 16px 0;
  overflow: hidden;
  position: relative;
  mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
}
.tech-track {
  display: flex;
  width: max-content;
  gap: 28px;
  animation: marqueeScroll 34s linear infinite;
}
.tech-marquee:hover .tech-track { animation-play-state: paused; }
@keyframes marqueeScroll {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
}
.tech-item {
  display: inline-flex;
  align-items: center;
  gap: 28px;
  font-family: var(--font-mono);
  font-size: 0.84rem;
  color: var(--text-muted);
  white-space: nowrap;
  transition: color 180ms var(--ease-out);
}
.tech-item:hover { color: var(--accent); }
.tech-item::after { content: "·"; color: var(--line-accent-strong); }

/* SECTION 4: Lab & Journey */
.lab-split {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  gap: 52px;
  align-items: start;
}
.console-box {
  border-radius: 10px;
  border: 1px solid var(--line);
  background: var(--console-bg);
  overflow: hidden;
}
.console-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 14px;
  border-bottom: 1px solid var(--line-soft);
}
.console-tabs { display: inline-flex; gap: 4px; }
.console-tab {
  font-family: var(--font-mono);
  font-size: 0.82rem;
  color: var(--text-muted);
  padding: 3px 10px;
  border-radius: 6px;
  transition: background-color 160ms var(--ease-out), color 160ms var(--ease-out);
}
.console-tab[aria-selected="true"] { background: var(--accent-soft); color: var(--accent); }
.console-bar-right { display: inline-flex; align-items: center; gap: 10px; }
.console-replay {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--text-muted);
  padding: 2px 7px;
  border-radius: 5px;
  border: 1px solid transparent;
  transition: color 160ms var(--ease-out), border-color 160ms var(--ease-out);
}
.console-replay:hover { color: var(--accent); border-color: var(--line-accent); }
.console-meta { font-family: var(--font-mono); font-size: 0.8rem; color: var(--text-muted); }
.console-body { padding: 18px 20px; min-height: 214px; }
.code-view {
  font-family: var(--font-mono);
  font-size: 0.84rem;
  line-height: 1.82;
  color: var(--text-secondary);
  overflow-x: auto;
  min-height: 164px;
}
.code-line { display: flex; gap: 14px; padding: 0 4px; border-radius: 4px; }
.code-line.is-typing-line { background: rgba(207, 162, 95, 0.06); }
.code-line > span:last-child { white-space: pre; }
.ln { color: var(--text-muted); min-width: 16px; text-align: right; user-select: none; font-variant-numeric: tabular-nums; }
.ide-cursor {
  display: inline-block;
  width: 2px;
  height: 1.05em;
  background: var(--accent);
  vertical-align: -2px;
  margin-left: 1px;
  animation: blink 1s steps(1) infinite;
}
.ide-cursor.is-solid { animation: none; opacity: 1; }
.console-statusbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 7px 16px;
  border-top: 1px solid var(--line-soft);
  font-family: var(--font-mono);
  font-size: 0.76rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}
.statusbar-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  margin-right: 6px;
  vertical-align: 1px;
  opacity: 0.85;
}

.term-wrap { font-family: var(--font-mono); font-size: 0.84rem; line-height: 1.72; display: flex; flex-direction: column; gap: 10px; }
.term-out { max-height: 126px; overflow-y: auto; display: flex; flex-direction: column; gap: 5px; color: var(--text-secondary); }
.term-prompt { color: var(--accent); margin-right: 8px; }
.term-res { white-space: pre-wrap; }
.term-input-row { display: flex; align-items: center; padding-top: 10px; border-top: 1px solid var(--line-soft); }
.term-input { flex: 1; background: transparent; border: none; color: var(--text); font-family: var(--font-mono); font-size: 0.84rem; outline: none; }
.term-chips { display: flex; flex-wrap: wrap; gap: 7px; }
.term-chip {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--text-muted);
  padding: 2px 9px;
  border-radius: 999px;
  border: 1px solid var(--line);
  transition: color 150ms var(--ease-out), border-color 150ms var(--ease-out);
}
.term-chip:hover { color: var(--accent); border-color: var(--line-accent-strong); }

.journey-list { position: relative; padding-left: 20px; display: flex; flex-direction: column; gap: 20px; }
.journey-list::before {
  content: "";
  position: absolute;
  left: 3px; top: 8px; bottom: 8px;
  width: 1px;
  background: linear-gradient(180deg, var(--accent), var(--line));
  transform-origin: top center;
  transform: scaleY(0);
  transition: transform 700ms var(--ease-out);
}
.journey-list.is-drawn::before { transform: scaleY(1); }
.journey-item {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 2px;
  opacity: 0;
  transform: translateY(8px);
  transition: opacity 380ms var(--ease-out), transform 380ms var(--ease-out);
}
.journey-list.is-drawn .journey-item { opacity: 1; transform: translateY(0); }
.journey-list.is-drawn .journey-item:nth-child(2) { transition-delay: 110ms; }
.journey-list.is-drawn .journey-item:nth-child(3) { transition-delay: 220ms; }
.journey-list.is-drawn .journey-item:nth-child(4) { transition-delay: 330ms; }
.journey-item::before {
  content: "";
  position: absolute;
  left: -20px; top: 7px;
  width: 7px; height: 7px;
  border-radius: 50%;
  background: var(--bg);
  border: 1.5px solid var(--accent);
}
.journey-item:first-child::after {
  content: "";
  position: absolute;
  left: -24px; top: 3px;
  width: 15px; height: 15px;
  border-radius: 50%;
  border: 1px solid var(--accent);
  opacity: 0;
  animation: nodePulse 2.8s ease-out infinite;
}
@keyframes nodePulse {
  0% { transform: scale(0.55); opacity: 0.65; }
  100% { transform: scale(1.45); opacity: 0; }
}
.journey-top { display: flex; align-items: baseline; gap: 10px; }
.journey-date { font-size: 0.84rem; color: var(--accent); font-variant-numeric: tabular-nums; }
.journey-title { font-size: 0.94rem; font-weight: 500; color: var(--text); }
.journey-desc { font-size: 0.86rem; color: var(--text-muted); }

/* Reveal */
.reveal {
  opacity: 0;
  transform: translateY(12px);
  transition: opacity 400ms var(--ease-out), transform 400ms var(--ease-out);
}
.reveal.is-shown { opacity: 1; transform: translateY(0); }

@media (prefers-reduced-motion: reduce) {
  .reveal, .journey-item { opacity: 1; transform: none; transition: none; }
  .journey-list::before { transform: scaleY(1); transition: none; }
  .journey-item:first-child::after { animation: none; }
  .ai-caret, .ai-twinkle, .ai-pill::after, .tech-track, .ide-cursor { animation: none; }
}

@media (max-width: 900px) {
  .editorial-grid { grid-template-columns: 1fr; gap: 48px; }
  .editorial-divider { display: none; }
  .work-row { grid-template-columns: 1fr; gap: 8px; padding: 18px 12px; }
  .lab-split { grid-template-columns: 1fr; gap: 40px; }
}

@media (max-width: 680px) {
  .hero-lockup { font-size: 1.5rem; }
  .hero-bottom-cluster { max-width: 100%; margin-top: clamp(20px, 5vh, 42px); gap: 6px; }
  .hero-latest-entry { margin-bottom: 0; border-radius: 14px; }
  .hero-latest-title {
    min-width: 0;
    white-space: normal;
    overflow-wrap: anywhere;
    text-align: left;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }
  .hero-projects { display: inline-flex; align-items: center; min-height: 36px; color: var(--accent); font-size: 0.9rem; }
  .section { padding: 64px 0; }
  .post-line-top { flex-direction: column; gap: 3px; }
  .post-sub, .post-row .ai-drawer { padding-left: 0; margin-left: 0; }
  .ai-subtle-btn { opacity: 1; }
  .console-meta { display: none; }
}
</style>
