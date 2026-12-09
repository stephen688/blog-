<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { inBrowser, withBase } from 'vitepress'
import { SITE_DATA } from '../data/site'
import { useTheme } from '../composables/useTheme'

const { cmdOpen, copyText } = useTheme()

const STACK_ITEMS = [
  { name: 'Java', dim: 'Backend' },
  { name: 'Spring Boot', dim: 'Backend' },
  { name: 'MySQL', dim: 'Backend' },
  { name: 'Redis', dim: 'Backend' },
  { name: 'FastAPI', dim: 'Backend' },
  { name: 'AI Agents', dim: 'AI Agent' },
  { name: 'RAG', dim: 'AI Agent' },
  { name: 'MCP / Skill', dim: 'AI Agent' },
  { name: 'Vue 3', dim: 'Frontend' },
  { name: 'TypeScript', dim: 'Frontend' },
  { name: 'VitePress', dim: 'Frontend' },
  { name: 'Docker', dim: 'DevOps' },
  { name: 'Linux / Git', dim: 'DevOps' },
  { name: 'Figma / UI', dim: 'Design' }
] as const

const MARQUEE_ITEMS = [...STACK_ITEMS, ...STACK_ITEMS]

const JOURNEY_ITEMS = [
  {
    date: '2026.07 至今',
    title: 'AI Agent 探索',
    desc: '研究 Prompt 设计、Tool 调用、RAG 链路、多 Agent 协作、Skill 优化与 Context 管理。',
    tags: ['AI Agent', 'RAG', 'MCP / Skill'],
    current: true
  },
  {
    date: '2026.04',
    title: '全栈项目实战',
    desc: '从 0 到 1 搭建 QuantaCommunity（微信小程序 + 管理后台 + Spring Boot + Spring AI）。',
    tags: ['Spring Boot', 'Vue 3', '微信小程序'],
    current: false
  },
  {
    date: '2025.10',
    title: 'Java SE + Spring Boot',
    desc: '入坑 Java，系统学习 Java 基础、Spring 生态与后端工程开发流程。',
    tags: ['Java', 'Spring Boot', 'MySQL'],
    current: false
  },
  {
    date: '2025.07',
    title: '入坑编程',
    desc: '用 C 语言第一次跑通 Hello World，开始将代码融入生活。',
    tags: ['C', 'Hello World'],
    current: false
  }
] as const

const RAW_JSON = JSON.stringify(
  {
    name: SITE_DATA.name,
    role: SITE_DATA.professionZh,
    city: SITE_DATA.location,
    building: true,
    motto: SITE_DATA.motto
  },
  null,
  2
)

const TYPE_PHRASES = [
  'Full-Stack Engineer · AI Agent Explorer',
  'Java / Spring Boot · Vue 3 · RAG',
  'Code, Fitness & Quiet Reading'
]

const rootRef = ref<HTMLElement | null>(null)
const avatarCardRef = ref<HTMLElement | null>(null)
const avatarTransform = ref('')

const typewriterText = ref(TYPE_PHRASES[0])
const activeDim = ref<string | null>(null)
const reverseOrder = ref(true)
const resumeOpen = ref(false)

const skillWidths = ref<number[]>(SITE_DATA.skills.map((s) => s.value))
const skillDisplays = ref<number[]>(SITE_DATA.skills.map((s) => s.value))
let skillsAnimated = false

const visibleJourney = computed(() =>
  reverseOrder.value ? [...JOURNEY_ITEMS] : [...JOURNEY_ITEMS].reverse()
)

function toggleStackChip(dim: string) {
  activeDim.value = activeDim.value === dim ? null : dim
  triggerSkillsAnimation()
}

function onAvatarMove(e: MouseEvent) {
  if (!inBrowser || !avatarCardRef.value) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const rect = avatarCardRef.value.getBoundingClientRect()
  const px = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5
  const py = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5
  avatarTransform.value = `rotateX(${(-py * 8).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg) translateY(-2px)`
  avatarCardRef.value.style.setProperty('--mx', `${e.clientX - rect.left}px`)
  avatarCardRef.value.style.setProperty('--my', `${e.clientY - rect.top}px`)
}

function onAvatarLeave() {
  avatarTransform.value = ''
}

function onSpotMove(e: MouseEvent) {
  const target = e.currentTarget as HTMLElement | null
  if (!target) return
  const rect = target.getBoundingClientRect()
  target.style.setProperty('--mx', `${e.clientX - rect.left}px`)
  target.style.setProperty('--my', `${e.clientY - rect.top}px`)
}

const timers: number[] = []
let rafIds: number[] = []
let io: IntersectionObserver | null = null

function triggerSkillsAnimation() {
  if (skillsAnimated || !inBrowser) return
  skillsAnimated = true
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) {
    skillWidths.value = SITE_DATA.skills.map((s) => s.value)
    skillDisplays.value = SITE_DATA.skills.map((s) => s.value)
    return
  }

  SITE_DATA.skills.forEach((skill, idx) => {
    const t = window.setTimeout(() => {
      skillWidths.value[idx] = skill.value
      const start = performance.now()
      const dur = 720
      const step = (now: number) => {
        const p = Math.min((now - start) / dur, 1)
        const eased = 1 - Math.pow(1 - p, 3)
        skillDisplays.value[idx] = Math.round(skill.value * eased)
        if (p < 1) {
          rafIds.push(requestAnimationFrame(step))
        }
      }
      rafIds.push(requestAnimationFrame(step))
    }, idx * 70)
    timers.push(t)
  })
}

function onKeydown(e: KeyboardEvent) {
  if (cmdOpen.value) return
  if (e.key === 'Escape' && resumeOpen.value) {
    resumeOpen.value = false
  }
}

onMounted(() => {
  if (!inBrowser) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  window.addEventListener('keydown', onKeydown)

  if (!reduced) {
    skillWidths.value = SITE_DATA.skills.map(() => 0)
    skillDisplays.value = SITE_DATA.skills.map(() => 0)

    let phraseIdx = 0
    let charIdx = TYPE_PHRASES[0].length
    let deleting = true
    const tickType = () => {
      const cur = TYPE_PHRASES[phraseIdx]
      if (!deleting) {
        if (charIdx < cur.length) {
          charIdx++
          typewriterText.value = cur.slice(0, charIdx)
          timers.push(window.setTimeout(tickType, 56))
        } else {
          deleting = true
          timers.push(window.setTimeout(tickType, 2400))
        }
      } else {
        if (charIdx > 0) {
          charIdx--
          typewriterText.value = cur.slice(0, charIdx)
          timers.push(window.setTimeout(tickType, 28))
        } else {
          deleting = false
          phraseIdx = (phraseIdx + 1) % TYPE_PHRASES.length
          timers.push(window.setTimeout(tickType, 320))
        }
      }
    }
    timers.push(window.setTimeout(tickType, 2200))

    if (rootRef.value && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in')
              if (entry.target.id === 'about-skills') {
                triggerSkillsAnimation()
              }
              io?.unobserve(entry.target)
            }
          })
        },
        { threshold: 0.14 }
      )
      rootRef.value.querySelectorAll('.reveal').forEach((el) => {
        if (!el.classList.contains('is-in')) io?.observe(el)
      })
    } else {
      rootRef.value?.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'))
      triggerSkillsAnimation()
    }
  } else {
    rootRef.value?.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'))
    skillsAnimated = true
  }
})

onUnmounted(() => {
  if (!inBrowser) return
  window.removeEventListener('keydown', onKeydown)
  timers.forEach((id) => window.clearTimeout(id))
  rafIds.forEach((id) => cancelAnimationFrame(id))
  rafIds = []
  io?.disconnect()
})
</script>

<template>
  <main ref="rootRef" class="about-main" id="top">
    <!-- AVATAR-LED HERO -->
    <section class="about-hero" aria-label="个人简介概览">
      <div class="hero-stage">
        <div class="reveal is-in">
          <div class="hero-cmd">
            <span class="pulse-dot" aria-hidden="true" />
            <span class="cmd-prompt">$</span>
            <span>whoami --{{ SITE_DATA.name }}</span>
          </div>
          <h1 class="hero-title">你好，我是 <span class="accent-name">{{ SITE_DATA.name }}</span></h1>
          <div class="hero-type-row" aria-live="polite">
            <span>{{ typewriterText }}</span>
            <span class="type-cursor" aria-hidden="true" />
          </div>

          <div class="hero-tags">
            <span class="hero-tag">Java / Spring Boot</span>
            <span class="hero-tag">Vue 3</span>
            <span class="hero-tag">AI Agent</span>
            <span class="hero-tag">{{ SITE_DATA.location }}</span>
          </div>

          <div class="hero-actions">
            <button type="button" class="btn-editorial" @click="resumeOpen = true">
              <span>查看演进简历</span>
              <span class="arrow" aria-hidden="true">→</span>
            </button>
            <a href="#contact" class="btn-ghost">
              <span>找到我</span>
              <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>

        <div class="avatar-card-wrap reveal reveal-d1 is-in">
          <div
            ref="avatarCardRef"
            class="avatar-card spot-card"
            :style="{ transform: avatarTransform }"
            @mousemove="onAvatarMove"
            @mouseleave="onAvatarLeave"
          >
            <div class="avatar-card-top">
              <span class="status-badge">
                <span class="pulse-dot" aria-hidden="true" />
                <span>ONLINE</span>
              </span>
              <span>EST. {{ SITE_DATA.estYear }}</span>
            </div>

            <div class="portrait-orbit">
              <div class="orbit-ring" aria-hidden="true" />
              <div class="orbit-ring-inner" aria-hidden="true" />
              <img :src="withBase(SITE_DATA.avatar)" :alt="`${SITE_DATA.name} 头像`" class="portrait-img" />
            </div>

            <div class="avatar-card-name">{{ SITE_DATA.name }}</div>
            <div class="avatar-card-motto">「{{ SITE_DATA.motto }}」</div>

            <div class="avatar-card-meta">
              <span>GUANGZHOU · CN</span>
              <span>UTC+8</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 4-Column Hairline Spec Strip -->
      <div class="spec-strip reveal reveal-d2 is-in" role="list" aria-label="基本档案">
        <div class="spec-cell" role="listitem">
          <span class="spec-key">LOCATION</span>
          <span class="spec-val">中国 · {{ SITE_DATA.location }}</span>
        </div>
        <div class="spec-cell" role="listitem">
          <span class="spec-key">FOCUS</span>
          <span class="spec-val">Java · Vue 3 · AI Agent</span>
        </div>
        <div class="spec-cell" role="listitem">
          <span class="spec-key">SINCE</span>
          <span class="spec-val">2025.07</span>
        </div>
        <div class="spec-cell" role="listitem">
          <span class="spec-key">RESUME</span>
          <button type="button" class="spec-link" @click="resumeOpen = true">
            <span>演进简历</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </section>

    <!-- 01 · IDENTITY -->
    <section class="editorial-sec reveal" id="identity" aria-labelledby="sec-identity">
      <div class="sec-head">
        <div class="sec-title-group">
          <span class="sec-num">01</span>
          <h2 class="sec-title" id="sec-identity">我是谁</h2>
          <span class="sec-en">/ Identity</span>
        </div>
      </div>

      <div class="identity-grid">
        <div class="bio-prose">
          <p>
            现居{{ SITE_DATA.location }}，<strong>全栈开发与 AI Agent 探索者</strong>。
          </p>
          <p>
            喜欢把零散的想法打磨成能跑起来的产品，代码与健身之外，留一点篇幅给写作和书剧余白。
          </p>
          <blockquote class="motto-quote">
            「{{ SITE_DATA.motto }}。」
          </blockquote>
        </div>

        <div class="code-card spot-card" aria-label="steve0v0.json" @mousemove="onSpotMove">
          <div class="code-card-head">
            <span class="code-file">steve0v0.json</span>
            <button type="button" class="code-copy-btn" @click="copyText(RAW_JSON, '已复制 steve0v0.json')">copy</button>
          </div>
          <pre class="code-card-body"><span class="syn-p">{</span>
  <span class="syn-k">"name"</span><span class="syn-p">:</span> <span class="syn-s">"{{ SITE_DATA.name }}"</span><span class="syn-p">,</span>
  <span class="syn-k">"role"</span><span class="syn-p">:</span> <span class="syn-s">"{{ SITE_DATA.professionZh }}"</span><span class="syn-p">,</span>
  <span class="syn-k">"city"</span><span class="syn-p">:</span> <span class="syn-s">"{{ SITE_DATA.location }}"</span><span class="syn-p">,</span>
  <span class="syn-k">"building"</span><span class="syn-p">:</span> <span class="syn-b">true</span><span class="syn-p">,</span>
  <span class="syn-k">"motto"</span><span class="syn-p">:</span> <span class="syn-s">"{{ SITE_DATA.motto }}"</span>
<span class="syn-p">}</span></pre>
        </div>
      </div>
    </section>

    <!-- 02 · TECH STACK -->
    <section class="editorial-sec reveal" id="about-skills" aria-labelledby="sec-skills">
      <div class="sec-head">
        <div class="sec-title-group">
          <span class="sec-num">02</span>
          <h2 class="sec-title" id="sec-skills">能力图谱</h2>
          <span class="sec-en">/ Tech Stack</span>
        </div>
      </div>

      <div class="marquee-wrap" aria-label="技术栈">
        <div class="marquee-track" :class="{ 'is-paused': Boolean(activeDim) }">
          <button
            v-for="(item, idx) in MARQUEE_ITEMS"
            :key="`${item.name}-${idx}`"
            type="button"
            class="stack-chip"
            :class="{ 'is-active': activeDim === item.dim }"
            @click="toggleStackChip(item.dim)"
          >
            {{ item.name }}
          </button>
        </div>
      </div>

      <div class="skill-list">
        <div
          v-for="(skill, idx) in SITE_DATA.skills"
          :key="skill.name"
          class="skill-row"
          :class="{ 'is-highlighted': activeDim === skill.name }"
        >
          <div class="skill-meta">
            <span class="skill-name">{{ skill.name }}</span>
            <span class="skill-detail">{{ skill.detail }}</span>
          </div>
          <div class="skill-track">
            <span class="skill-fill" :style="{ width: `${skillWidths[idx]}%` }" />
          </div>
          <span class="skill-val">{{ skillDisplays[idx] }}%</span>
        </div>
      </div>
    </section>

    <!-- 03 · JOURNEY -->
    <section class="editorial-sec reveal" id="journey" aria-labelledby="sec-journey">
      <div class="sec-head">
        <div class="sec-title-group">
          <span class="sec-num">03</span>
          <h2 class="sec-title" id="sec-journey">走过的路</h2>
          <span class="sec-en">/ Journey</span>
        </div>
        <button
          type="button"
          class="sort-toggle"
          :aria-pressed="!reverseOrder"
          @click="reverseOrder = !reverseOrder"
        >
          <span>{{ reverseOrder ? '倒序 · 最新在前 ↓' : '正序 · 从起点看 ↑' }}</span>
        </button>
      </div>

      <div class="journey-rail">
        <article
          v-for="item in visibleJourney"
          :key="item.date + item.title"
          class="journey-item"
          :class="{ 'is-current': item.current }"
        >
          <span class="journey-dot" aria-hidden="true" />
          <div class="journey-top">
            <span class="journey-date">{{ item.date }}</span>
            <h3 class="journey-title">{{ item.title }}</h3>
          </div>
          <p class="journey-desc">{{ item.desc }}</p>
          <div class="journey-tags">
            <span v-for="t in item.tags" :key="t" class="journey-tag">{{ t }}</span>
          </div>
        </article>
      </div>

      <div class="resume-bridge spot-card" @mousemove="onSpotMove">
        <div class="resume-bridge-text">
          <div class="resume-bridge-title">演进简历</div>
          <div class="resume-bridge-sub">阶段履历与核心项目摘要</div>
        </div>
        <button type="button" class="btn-editorial" @click="resumeOpen = true">
          <span>查看简历</span>
          <span class="arrow" aria-hidden="true">→</span>
        </button>
      </div>
    </section>

    <!-- 04 · CONTACT -->
    <section class="editorial-sec reveal" id="contact" aria-labelledby="sec-contact">
      <div class="sec-head">
        <div class="sec-title-group">
          <span class="sec-num">04</span>
          <h2 class="sec-title" id="sec-contact">找到我</h2>
          <span class="sec-en">/ Contact</span>
        </div>
      </div>

      <div class="contact-grid">
        <button
          type="button"
          class="contact-card spot-card"
          @mousemove="onSpotMove"
          @click="copyText(SITE_DATA.email, `已复制邮箱：${SITE_DATA.email}`)"
        >
          <span class="contact-left">
            <span class="contact-label">Email</span>
            <span class="contact-val">{{ SITE_DATA.email }}</span>
          </span>
          <span class="contact-act">复制</span>
        </button>

        <a
          :href="SITE_DATA.githubUrl"
          target="_blank"
          rel="noreferrer"
          class="contact-card spot-card"
          @mousemove="onSpotMove"
        >
          <span class="contact-left">
            <span class="contact-label">GitHub</span>
            <span class="contact-val">github.com/stephen688</span>
          </span>
          <span class="contact-act">↗</span>
        </a>

        <button
          type="button"
          class="contact-card spot-card"
          @mousemove="onSpotMove"
          @click="copyText(SITE_DATA.wechatOfficial, `已复制公众号：${SITE_DATA.wechatOfficial}`)"
        >
          <span class="contact-left">
            <span class="contact-label">公众号</span>
            <span class="contact-val">{{ SITE_DATA.wechatOfficial }}</span>
          </span>
          <span class="contact-act">复制</span>
        </button>

        <button
          type="button"
          class="contact-card spot-card"
          @mousemove="onSpotMove"
          @click="copyText(SITE_DATA.bilibili, `已复制 B 站账号：${SITE_DATA.bilibili}`)"
        >
          <span class="contact-left">
            <span class="contact-label">Bilibili</span>
            <span class="contact-val">{{ SITE_DATA.bilibili }}</span>
          </span>
          <span class="contact-act">复制</span>
        </button>

        <button
          type="button"
          class="contact-card spot-card"
          @mousemove="onSpotMove"
          @click="copyText(SITE_DATA.rednote, `已复制小红书账号：${SITE_DATA.rednote}`)"
        >
          <span class="contact-left">
            <span class="contact-label">小红书</span>
            <span class="contact-val">{{ SITE_DATA.rednote }}</span>
          </span>
          <span class="contact-act">复制</span>
        </button>

        <a
          :href="withBase('/rss.xml')"
          target="_blank"
          rel="noreferrer"
          class="contact-card spot-card"
          @mousemove="onSpotMove"
        >
          <span class="contact-left">
            <span class="contact-label">RSS</span>
            <span class="contact-val">rss.xml</span>
          </span>
          <span class="contact-act">↗</span>
        </a>
      </div>

      <div class="contact-closing">
        <span>欢迎交流 Java 后端、全栈开发与 AI Agent，或者聊聊最近的好书好剧。</span>
        <span class="eof-mark">// EOF · {{ SITE_DATA.name }}</span>
      </div>
    </section>
  </main>

  <!-- RESUME MODAL (Root sibling outside main stacking context) -->
  <div
    class="modal-backdrop"
      :class="{ 'is-open': resumeOpen }"
      :aria-hidden="!resumeOpen"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resumeModalTitle"
      @click.self="resumeOpen = false"
    >
      <div class="resume-modal">
        <div class="modal-head">
          <div>
            <div class="modal-eyebrow">RESUME · {{ SITE_DATA.name }}</div>
            <h3 class="modal-title" id="resumeModalTitle">演进简历</h3>
          </div>
          <button type="button" class="modal-close" aria-label="关闭弹窗" @click="resumeOpen = false">✕</button>
        </div>
        <div class="modal-body">
          <div class="resume-preview-list">
            <div class="resume-preview-row">
              <span>主攻方向</span>
              <span>Java / Spring Boot 后端 · 全栈 · AI Agent</span>
            </div>
            <div class="resume-preview-row">
              <span>代表项目</span>
              <span>问学 Agent · QuantaCommunity · GDUFS Skill</span>
            </div>
            <div class="resume-preview-row">
              <span>当前重心</span>
              <span>RAG · Tool 调用 · 多 Agent 协作 · Skill</span>
            </div>
            <div class="resume-preview-row">
              <span>常驻坐标</span>
              <span>中国 · {{ SITE_DATA.location }}</span>
            </div>
          </div>
        </div>
        <div class="modal-foot">
          <button
            type="button"
            class="btn-editorial"
            @click="copyText(SITE_DATA.email, `已复制邮箱：${SITE_DATA.email}`)"
          >
            <span>复制联系邮箱</span>
          </button>
          <button type="button" class="btn-ghost" @click="resumeOpen = false">关闭</button>
        </div>
      </div>
    </div>
</template>

<style scoped>
.about-main {
  position: relative;
  z-index: 2;
  max-width: 1060px;
  width: 100%;
  margin: 0 auto;
  padding: 112px 36px 84px;
  flex: 1;
}

.reveal {
  opacity: 0;
  transform: translateY(18px);
  transition: opacity 620ms var(--ease-out), transform 620ms var(--ease-out);
}
.reveal.is-in {
  opacity: 1;
  transform: translateY(0);
}
.reveal-d1 { transition-delay: 80ms; }
.reveal-d2 { transition-delay: 160ms; }

.spot-card {
  position: relative;
  overflow: hidden;
}
.spot-card::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), var(--accent-spot), transparent 68%);
  transition: opacity 260ms var(--ease-out);
}
.spot-card:hover::before { opacity: 1; }

/* HERO */
.about-hero { padding-bottom: 36px; }
.hero-stage {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 44px;
  align-items: center;
  margin-bottom: 42px;
}
.hero-cmd {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--text-muted);
  padding: 4px 12px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--bg-surface);
  margin-bottom: 20px;
}
.cmd-prompt { color: var(--accent); }
.pulse-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent);
  position: relative;
  flex-shrink: 0;
}
.pulse-dot::after {
  content: "";
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  border: 1px solid var(--accent);
  opacity: 0;
  animation: pulseRing 2.6s var(--ease-out) infinite;
}
@keyframes pulseRing {
  0% { transform: scale(0.75); opacity: 0.72; }
  70% { transform: scale(1.85); opacity: 0; }
  100% { transform: scale(1.85); opacity: 0; }
}

.hero-title {
  font-family: var(--font-serif);
  font-size: clamp(2.25rem, 4.6vw, 3.15rem);
  font-weight: 500;
  line-height: 1.18;
  letter-spacing: -0.012em;
  color: var(--text);
  margin-bottom: 14px;
}
.hero-title .accent-name { color: var(--accent); }

.hero-type-row {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: 0.94rem;
  color: var(--text-secondary);
  min-height: 28px;
  margin-bottom: 22px;
}
.type-cursor {
  display: inline-block;
  width: 1.5px;
  height: 1.05em;
  background: var(--accent);
  animation: blinkCursor 1.05s steps(1) infinite;
}
@keyframes blinkCursor {
  0%, 50% { opacity: 1; }
  50.1%, 100% { opacity: 0; }
}

.hero-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 28px;
}
.hero-tag {
  font-family: var(--font-mono);
  font-size: 0.76rem;
  color: var(--text-secondary);
  padding: 4px 11px;
  border-radius: 6px;
  border: 1px solid var(--line);
  background: var(--bg-surface);
  transition: border-color 180ms var(--ease-out), color 180ms var(--ease-out), transform 180ms var(--ease-out);
}
.hero-tag:hover {
  border-color: var(--line-accent);
  color: var(--accent);
  transform: translateY(-2px);
}

.hero-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.btn-editorial {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 20px;
  border-radius: 999px;
  font-size: 0.87rem;
  font-weight: 500;
  border: 1px solid var(--line-accent);
  background: var(--accent-tint);
  color: var(--accent);
  transition: background-color 200ms var(--ease-out), border-color 200ms var(--ease-out), transform 200ms var(--ease-out);
}
.btn-editorial:hover {
  background: var(--accent-soft);
  border-color: var(--line-accent-strong);
  transform: translateY(-2px);
}
.btn-editorial .arrow {
  display: inline-block;
  transition: transform 200ms var(--ease-out);
}
.btn-editorial:hover .arrow { transform: translateX(3px); }

.btn-ghost {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 18px;
  border-radius: 999px;
  font-size: 0.87rem;
  border: 1px solid var(--line);
  color: var(--text-secondary);
  transition: color 200ms var(--ease-out), border-color 200ms var(--ease-out), background-color 200ms var(--ease-out), transform 200ms var(--ease-out);
}
.btn-ghost:hover {
  color: var(--text);
  border-color: var(--line-accent);
  background: var(--work-row-hover);
  transform: translateY(-2px);
}

/* AVATAR CARD */
.avatar-card-wrap { perspective: 900px; }
.avatar-card {
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--bg-surface);
  padding: 28px 24px 22px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  box-shadow: var(--shadow-whisper);
  transform-style: preserve-3d;
  transition: transform 240ms var(--ease-out), border-color 240ms var(--ease-out), box-shadow 240ms var(--ease-out);
}
.avatar-card:hover {
  border-color: var(--line-accent);
  box-shadow: var(--shadow-float);
}
.avatar-card-top {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  margin-bottom: 18px;
}
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--accent);
}
.portrait-orbit {
  position: relative;
  width: 188px;
  height: 188px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
}
.orbit-ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1px dashed var(--line-accent);
  animation: spinSlow 34s linear infinite;
}
.orbit-ring::after {
  content: "";
  position: absolute;
  top: -3px;
  left: 50%;
  width: 5px;
  height: 5px;
  margin-left: -2.5px;
  border-radius: 50%;
  background: var(--accent);
}
.orbit-ring-inner {
  position: absolute;
  inset: 10px;
  border-radius: 50%;
  border: 1px solid var(--line);
}
@keyframes spinSlow {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.portrait-img {
  position: relative;
  z-index: 2;
  width: 158px;
  height: 158px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
  transition: transform 360ms var(--ease-out);
}
.avatar-card:hover .portrait-img { transform: scale(1.035); }
.avatar-card-name {
  font-family: var(--font-serif);
  font-size: 1.18rem;
  font-weight: 500;
  color: var(--text);
  margin-bottom: 4px;
}
.avatar-card-motto {
  font-size: 0.82rem;
  color: var(--text-muted);
  margin-bottom: 16px;
}
.avatar-card-meta {
  width: 100%;
  padding-top: 14px;
  border-top: 1px solid var(--line-soft);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--text-muted);
}

/* SPEC STRIP */
.spec-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}
.spec-cell {
  padding: 15px 18px;
  border-right: 1px solid var(--line-soft);
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.spec-cell:first-child { padding-left: 0; }
.spec-cell:last-child { border-right: none; padding-right: 0; }
.spec-key {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--text-muted);
}
.spec-val {
  font-size: 0.88rem;
  color: var(--text);
  font-variant-numeric: tabular-nums;
}
.spec-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--accent);
  font-size: 0.88rem;
  font-weight: 500;
  transition: opacity 180ms var(--ease-out);
}
.spec-link:hover { opacity: 0.78; }

/* SECTIONS */
.editorial-sec {
  padding: 52px 0;
  border-bottom: 1px solid var(--line-soft);
}
.editorial-sec:last-of-type { border-bottom: none; padding-bottom: 16px; }
.sec-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 26px;
  flex-wrap: wrap;
}
.sec-title-group {
  display: flex;
  align-items: baseline;
  gap: 12px;
}
.sec-num {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--accent);
  letter-spacing: 0.08em;
  font-variant-numeric: tabular-nums;
}
.sec-title {
  font-family: var(--font-serif);
  font-size: 1.36rem;
  font-weight: 500;
  color: var(--text);
}
.sec-en {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--text-muted);
  letter-spacing: 0.06em;
}

/* 01 IDENTITY */
.identity-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  gap: 40px;
  align-items: center;
}
.bio-prose p {
  color: var(--text-prose);
  line-height: 1.88;
  font-size: 0.99rem;
  margin-bottom: 14px;
}
.bio-prose strong { font-weight: 500; color: var(--text); }
.motto-quote {
  margin-top: 22px;
  border-left: 2px solid var(--accent);
  padding: 5px 0 5px 16px;
  font-family: var(--font-serif);
  font-size: 1.04rem;
  color: var(--text-secondary);
  letter-spacing: 0.02em;
}

.code-card {
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--bg-code);
  transition: border-color 220ms var(--ease-out), transform 220ms var(--ease-out);
}
.code-card:hover {
  border-color: var(--line-accent);
  transform: translateY(-2px);
}
.code-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  border-bottom: 1px solid var(--line-soft);
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--text-muted);
}
.code-file { color: var(--text-secondary); }
.code-copy-btn {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--text-secondary);
  padding: 2px 9px;
  border-radius: 6px;
  border: 1px solid var(--line);
  background: var(--bg-surface);
  transition: color 180ms var(--ease-out), border-color 180ms var(--ease-out);
}
.code-copy-btn:hover { color: var(--accent); border-color: var(--line-accent); }
.code-card-body {
  padding: 16px 20px;
  font-family: var(--font-mono);
  font-size: 0.8rem;
  line-height: 1.82;
  overflow-x: auto;
  white-space: pre;
  color: var(--text-prose);
}
.syn-k { color: var(--syn-key); }
.syn-s { color: var(--syn-str); }
.syn-b { color: var(--syn-bool); }
.syn-p { color: var(--syn-punct); }

/* 02 TECH STACK */
.marquee-wrap {
  position: relative;
  overflow: hidden;
  margin-bottom: 28px;
  padding: 4px 0;
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent);
  mask-image: linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent);
}
.marquee-track {
  display: flex;
  align-items: center;
  gap: 10px;
  width: max-content;
  animation: marqueeSlide 32s linear infinite;
}
.marquee-wrap:hover .marquee-track,
.marquee-track.is-paused { animation-play-state: paused; }
@keyframes marqueeSlide {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
.stack-chip {
  font-family: var(--font-mono);
  font-size: 0.77rem;
  color: var(--text-secondary);
  padding: 5px 13px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--bg-surface);
  white-space: nowrap;
  transition: color 180ms var(--ease-out), border-color 180ms var(--ease-out), background-color 180ms var(--ease-out), transform 180ms var(--ease-out);
}
.stack-chip:hover,
.stack-chip.is-active {
  color: var(--accent);
  border-color: var(--line-accent);
  background: var(--accent-tint);
  transform: translateY(-1px);
}

.skill-list { border-top: 1px solid var(--line); }
.skill-row {
  display: grid;
  grid-template-columns: 230px minmax(0, 1fr) 54px;
  align-items: center;
  gap: 24px;
  padding: 15px 12px;
  border-bottom: 1px solid var(--line-soft);
  transition: background-color 180ms var(--ease-out);
}
.skill-row:hover,
.skill-row.is-highlighted { background: var(--work-row-hover); }
.skill-row.is-highlighted .skill-name { color: var(--accent); }
.skill-meta { display: flex; flex-direction: column; gap: 2px; }
.skill-name {
  font-family: var(--font-mono);
  font-size: 0.88rem;
  font-weight: 500;
  color: var(--text);
  transition: color 180ms var(--ease-out);
}
.skill-detail { font-size: 0.79rem; color: var(--text-muted); }
.skill-track {
  position: relative;
  height: 2.5px;
  background: var(--line);
  border-radius: 2px;
  overflow: hidden;
}
.skill-fill {
  position: absolute;
  inset: 0 auto 0 0;
  background: var(--accent);
  opacity: 0.82;
  border-radius: 2px;
  transition: width 920ms var(--ease-out), opacity 180ms var(--ease-out);
}
.skill-row:hover .skill-fill,
.skill-row.is-highlighted .skill-fill { opacity: 1; }
.skill-val {
  text-align: right;
  font-family: var(--font-mono);
  font-size: 0.82rem;
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}

/* 03 JOURNEY */
.sort-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: 0.76rem;
  color: var(--text-muted);
  padding: 4px 12px;
  border-radius: 999px;
  border: 1px solid var(--line);
  transition: color 180ms var(--ease-out), border-color 180ms var(--ease-out), transform 180ms var(--ease-out);
}
.sort-toggle:hover {
  color: var(--accent);
  border-color: var(--line-accent);
  transform: translateY(-1px);
}
.journey-rail {
  position: relative;
  padding-left: 24px;
  border-left: 1px solid var(--line);
  margin-left: 6px;
}
.journey-item {
  position: relative;
  padding: 0 0 28px 6px;
  transition: transform 220ms var(--ease-out);
}
.journey-item:hover { transform: translateX(4px); }
.journey-item:last-child { padding-bottom: 6px; }
.journey-dot {
  position: absolute;
  left: -28.5px;
  top: 7px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--bg);
  border: 1.5px solid var(--line-accent-strong);
  transition: transform 220ms var(--ease-out), background-color 220ms var(--ease-out);
}
.journey-item:hover .journey-dot { transform: scale(1.25); background: var(--accent); }
.journey-item.is-current .journey-dot {
  background: var(--accent);
  border-color: var(--accent);
}
.journey-item.is-current .journey-dot::after {
  content: "";
  position: absolute;
  inset: -5px;
  border-radius: 50%;
  border: 1px solid var(--accent);
  animation: pulseRing 2.6s var(--ease-out) infinite;
}
.journey-top {
  display: flex;
  align-items: baseline;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 5px;
}
.journey-date {
  font-family: var(--font-mono);
  font-size: 0.79rem;
  color: var(--accent);
  font-variant-numeric: tabular-nums;
  min-width: 100px;
}
.journey-title {
  font-family: var(--font-serif);
  font-size: 1.06rem;
  font-weight: 500;
  color: var(--text);
}
.journey-desc {
  color: var(--text-secondary);
  font-size: 0.91rem;
  line-height: 1.74;
  max-width: 650px;
  margin-bottom: 9px;
}
.journey-tags { display: flex; flex-wrap: wrap; gap: 6px; }
.journey-tag {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--text-muted);
  padding: 2px 9px;
  border-radius: 6px;
  border: 1px solid var(--line-soft);
  background: var(--bg-surface);
}

.resume-bridge {
  margin-top: 32px;
  padding: 18px 22px;
  border: 1px solid var(--line);
  border-left: 2px solid var(--accent);
  border-radius: 10px;
  background: var(--bg-surface);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  transition: border-color 220ms var(--ease-out), transform 220ms var(--ease-out);
}
.resume-bridge:hover {
  border-color: var(--line-accent);
  transform: translateY(-2px);
}
.resume-bridge-text { display: flex; flex-direction: column; gap: 3px; }
.resume-bridge-title { font-size: 0.94rem; font-weight: 500; color: var(--text); }
.resume-bridge-sub { font-size: 0.82rem; color: var(--text-muted); }

/* 04 CONTACT */
.contact-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 26px;
}
.contact-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: var(--bg-surface);
  text-align: left;
  transition: border-color 200ms var(--ease-out), transform 200ms var(--ease-out);
}
.contact-card:hover {
  border-color: var(--line-accent);
  transform: translateY(-2px);
}
.contact-left { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.contact-label {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}
.contact-val {
  font-size: 0.9rem;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.contact-act {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--text-muted);
  flex-shrink: 0;
  transition: color 180ms var(--ease-out), transform 180ms var(--ease-out);
}
.contact-card:hover .contact-act { color: var(--accent); transform: translateX(2px); }

.contact-closing {
  font-size: 0.86rem;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.eof-mark { font-family: var(--font-mono); font-size: 0.75rem; opacity: 0.75; }

/* RESUME MODAL */
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 80;
  background: var(--backdrop-veil);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 220ms var(--ease-out), visibility 220ms var(--ease-out);
}
.modal-backdrop.is-open { opacity: 1; visibility: visible; pointer-events: auto; }
.resume-modal {
  width: 100%;
  max-width: 520px;
  border-radius: 14px;
  border: 1px solid var(--line);
  background: var(--bg);
  box-shadow: var(--shadow-float);
  padding: 28px;
  transform: translateY(12px) scale(0.985);
  transition: transform 240ms var(--ease-out);
}
.modal-backdrop.is-open .resume-modal { transform: translateY(0) scale(1); }
.modal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--line-soft);
}
.modal-eyebrow {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--accent);
  letter-spacing: 0.1em;
  margin-bottom: 4px;
}
.modal-title { font-family: var(--font-serif); font-size: 1.24rem; font-weight: 500; }
.modal-close {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1px solid var(--line);
  color: var(--text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.modal-close:hover { color: var(--accent); border-color: var(--line-accent); }
.resume-preview-list { border-top: 1px solid var(--line-soft); margin-bottom: 22px; }
.resume-preview-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid var(--line-soft);
  font-size: 0.87rem;
}
.resume-preview-row span:first-child { font-family: var(--font-mono); font-size: 0.76rem; color: var(--accent); }
.resume-preview-row span:last-child { color: var(--text); text-align: right; }
.modal-foot { display: flex; align-items: center; justify-content: flex-end; gap: 10px; }

@media (prefers-reduced-motion: reduce) {
  .reveal { opacity: 1 !important; transform: none !important; transition: none !important; }
  .orbit-ring, .pulse-dot::after, .type-cursor, .marquee-track { animation: none !important; }
  .skill-fill { transition: none !important; }
}

@media (max-width: 860px) {
  .hero-stage { grid-template-columns: 1fr; gap: 28px; }
  .avatar-card-wrap { order: -1; max-width: 340px; width: 100%; margin: 0 auto; }
  .spec-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .spec-cell { padding: 14px 12px; }
  .spec-cell:nth-child(2n) { border-right: none; }
  .spec-cell:nth-child(odd) { padding-left: 0; }
  .spec-cell:nth-child(1), .spec-cell:nth-child(2) { border-bottom: 1px solid var(--line-soft); }
  .identity-grid { grid-template-columns: 1fr; gap: 24px; }
  .contact-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 640px) {
  .about-main { padding: 90px 20px 64px; }
  .portrait-orbit { width: 154px; height: 154px; }
  .portrait-img { width: 128px; height: 128px; }
  .skill-row { grid-template-columns: 1fr auto; gap: 8px 14px; padding: 14px 4px; }
  .skill-track { grid-column: 1 / -1; order: 3; }
  .contact-grid { grid-template-columns: 1fr; }
  .resume-bridge { padding: 16px; }
  .modal-backdrop { align-items: flex-end; padding: 0; }
  .resume-modal {
    max-width: 100%;
    border-radius: 16px 16px 0 0;
    border-left: none;
    border-right: none;
    border-bottom: none;
    padding: 24px 20px 30px;
  }
}
</style>
