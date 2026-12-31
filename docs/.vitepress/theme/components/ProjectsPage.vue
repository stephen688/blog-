<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { inBrowser, withBase } from 'vitepress'
import { SITE_DATA } from '../data/site'
import { useTheme } from '../composables/useTheme'

interface ProjectShowcase {
  num: string
  kind: string
  status: string
  name: string
  tagline: string
  desc: string
  layers: string[]
  points: string[]
  tags: string[]
  githubUrl: string
  cloneCmd: string
  articlePath?: string
  articleLabel?: string
  footLeft: string
  footRight: string
}

const { copyText } = useTheme()
const rootRef = ref<HTMLElement | null>(null)
let io: IntersectionObserver | null = null

/* Preset Bilibili video demo for Wenxue Agent architecture */
interface AgentDemoStep {
  code: string
  stage: string
  summary: string
  output: string
}

const WENXUE_DEMO_SOURCE = 'B 站视频《Transformer 核心机制 30 分钟精讲》'
const WENXUE_DEMO_STEPS: AgentDemoStep[] = [
  {
    code: '01',
    stage: '字幕与关键帧提取',
    summary: '解析视频流 → 对齐时间轴字幕并抓取板书公式帧',
    output: '提取 42 段时间戳字幕 + 11 张关键帧（08:14 Self-Attention 矩阵推导图）'
  },
  {
    code: '02',
    stage: '多源 RAG 语义检索',
    summary: '跨视频字幕与课程资料检索相关知识点与定义',
    output: '命中 3 段核心讲解 + 关联论文《Attention Is All You Need》§3.2 缩放点积说明'
  },
  {
    code: '03',
    stage: '笔记生成与苏格拉底自测',
    summary: '结构化沉淀学习笔记并生成追问式自测题',
    output: '输出结构化笔记 1 份 + 追问自测：「为什么缩放因子取 √d_k 而不是直接除以 d_k？」'
  }
]

const demoStep = ref<number>(-1)
const demoRunning = ref(false)
let demoTimer: ReturnType<typeof setTimeout> | null = null

function stopAgentDemo() {
  if (demoTimer) {
    clearTimeout(demoTimer)
    demoTimer = null
  }
  demoRunning.value = false
}

function selectAgentDemoStep(stepIdx: number) {
  stopAgentDemo()
  demoStep.value = stepIdx
}

function runAgentDemo() {
  if (demoRunning.value) {
    stopAgentDemo()
    return
  }
  stopAgentDemo()
  const reduced = inBrowser && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  demoStep.value = 0
  if (reduced) return

  demoRunning.value = true
  const advance = (next: number) => {
    demoTimer = setTimeout(() => {
      if (next >= WENXUE_DEMO_STEPS.length) {
        demoRunning.value = false
        demoTimer = null
        return
      }
      demoStep.value = next
      advance(next + 1)
    }, 1350)
  }
  advance(1)
}

const PROJECTS: ProjectShowcase[] = [
  {
    num: '01',
    layers: ['视频解析', '知识检索', '笔记与自测'],
    kind: 'AI AGENT · FULL-STACK',
    status: '持续迭代',
    name: '问学 Agent',
    tagline: '面向大学生的多源 RAG 智能学习助手',
    desc: '把 B 站课程和课件放在一起检索。遇到难懂的推导，可以回看对应的板书，再用追问和自测检查自己是否真正理解。',
    points: [
      '支持 B 站长视频解析、字幕转写与关键帧画面提取',
      '多源 RAG 检索增强，自动生成结构化学习笔记',
      '苏格拉底式启发对话 + 自定义出题自测闭环'
    ],
    tags: ['FastAPI', 'Vue 3', 'RAG', 'AI Agent'],
    githubUrl: 'https://github.com/stephen688/wenxue_agent',
    cloneCmd: 'git clone https://github.com/stephen688/wenxue_agent.git',
    footLeft: 'FastAPI · Vue 3',
    footRight: 'Open Source'
  },
  {
    num: '02',
    layers: ['多端接入', '语义检索', '社区互动'],
    kind: 'COMMUNITY · MULTI-END',
    status: '已交付',
    name: 'QuantaCommunity',
    tagline: 'Quanta 校园校友联络社区平台',
    desc: '在小程序里发动态、找校友、聊近况。即使想不起原帖的关键词，也可以用一句话搜索相关讨论。',
    points: [
      '微信小程序 + Vue 3 管理后台 + Spring Boot 三端协同',
      '集成 Spring AI，提供社区内容的语义检索与辅助交互',
      '完整打通动态发布、实时消息通知与校友个人主页'
    ],
    tags: ['Spring Boot', 'Vue 3', '微信小程序', 'Spring AI'],
    githubUrl: 'https://github.com/stephen688/QuantaCommunity',
    cloneCmd: 'git clone https://github.com/stephen688/QuantaCommunity.git',
    articlePath: '/posts/vibe-coding-first-fullstack',
    articleLabel: '开发复盘 →',
    footLeft: 'Spring Boot · MiniProgram',
    footRight: '2026.04'
  },
  {
    num: '03',
    layers: ['新生提问', '工具调用', '本地知识库'],
    kind: 'MCP SKILL · LOCAL-FIRST',
    status: '零服务器',
    name: 'GDUFS Skill',
    tagline: '广东外语外贸大学新生信息查询 Skill',
    desc: '“我的专业在哪个校区？” 广外新生可以直接向 Agent 提问，从本地资料中查找专业、招生与校园生活信息。',
    points: [
      '覆盖校区、专业、招生与校园生活高频新生问题',
      '封装 7 个确定性本地查询工具，减少大模型幻觉',
      '纯本地 JSON 知识库驱动，零服务器成本直接接入 Agent'
    ],
    tags: ['Node.js', 'MCP Skill', 'JSON', 'Agent'],
    githubUrl: 'https://github.com/stephen688/GDUFS_skill',
    cloneCmd: 'git clone https://github.com/stephen688/GDUFS_skill.git',
    articlePath: '/posts/ai-skill-deep-dive',
    articleLabel: '相关文章 →',
    footLeft: 'Node.js · Local JSON',
    footRight: 'Zero Server'
  }
]

const selections = ref(PROJECTS.map(() => 0))
function layerIndex(index: number) {
  return index === 0 && demoStep.value >= 0 ? demoStep.value : selections.value[index]
}

function inspectLayer(index: number, layer: number) {
  if (index === 0 && demoStep.value >= 0) selectAgentDemoStep(layer)
  selections.value[index] = layer
}

function tiltStack(e: PointerEvent) {
  if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const el = e.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--turn', ((e.clientX - rect.left) / rect.width - .5) * 24 + 'deg')
  el.style.setProperty('--pitch', ((e.clientY - rect.top) / rect.height - .5) * 14 + 'deg')
}

function resetStack(e: PointerEvent) {
  const style = (e.currentTarget as HTMLElement).style
  style.removeProperty('--turn')
  style.removeProperty('--pitch')
}

onMounted(() => {
  if (!inBrowser || !rootRef.value) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced || !('IntersectionObserver' in window)) {
    rootRef.value.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'))
    return
  }
  io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in')
          io?.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.12 }
  )
  rootRef.value.querySelectorAll('.reveal').forEach((el) => {
    if (!el.classList.contains('is-in')) io?.observe(el)
  })
})

onUnmounted(() => {
  io?.disconnect()
  stopAgentDemo()
})
</script>

<template>
  <main ref="rootRef" class="projects-main" id="top">
    <header class="masthead">
      <div>
        <h1 class="masthead-title">项目</h1>
        <p class="masthead-sub">从学习助手到校园社区，点选图层查看每一步。</p>
      </div>
      <div class="masthead-meta num">0{{ PROJECTS.length }} 个开源项目</div>
    </header>

    <div class="projects-list">
      <article
        v-for="(proj, idx) in PROJECTS"
        :key="proj.num"
        class="project-spread reveal"
        :class="{ 'is-in': idx === 0 }"
      >
        <div class="project-info">
          <div class="project-eyebrow">
            <span class="proj-num-lg">{{ proj.num }}</span>
            <span class="proj-kind">{{ proj.kind }}</span>
            <span class="proj-status"><span class="status-dot" aria-hidden="true" />{{ proj.status }}</span>
          </div>
          <h2 class="project-name">{{ proj.name }}</h2>
          <div class="project-tagline">{{ proj.tagline }}</div>
          <p class="project-desc">{{ proj.desc }}</p>

          <div class="layer-picker" role="group" :aria-label="proj.name + ' 功能分层'">
            <button v-for="(label, i) in proj.layers" :key="label" type="button"
              :aria-pressed="layerIndex(idx) === i" @click="inspectLayer(idx, i)">{{ label }}</button>
          </div>
          <p class="layer-note" aria-live="polite">{{ proj.points[layerIndex(idx)] }}</p>
          <div class="project-tags">
            <span v-for="t in proj.tags" :key="t" class="proj-tag">{{ t }}</span>
          </div>

          <div class="project-actions">
            <a :href="proj.githubUrl" target="_blank" rel="noreferrer" class="btn-primary-link">
              <span>GitHub 源码</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a v-if="proj.articlePath" :href="withBase(proj.articlePath)" class="btn-subtle">
              <span>{{ proj.articleLabel }}</span>
            </a>
            <button
              v-if="proj.num === '01'"
              type="button"
              class="btn-subtle"
              :class="{ 'is-demo-on': demoRunning || demoStep >= 0 }"
              @click="runAgentDemo"
            >
              {{ demoRunning ? '停止演示' : demoStep >= 0 ? '重放样例' : '▶ 试跑样例' }}
            </button>
            <button
              type="button"
              class="btn-subtle btn-mono"
              @click="copyText(proj.cloneCmd, '已复制克隆命令')"
            >
              $ git clone
            </button>
          </div>

          <!-- Lightweight inline text walkthrough for Wenxue Agent (no box-in-box card) -->
          <div v-if="proj.num === '01' && demoStep >= 0" class="agent-demo-inline" role="status" aria-live="polite">
            <div class="agent-demo-head">
              <span class="agent-demo-source">预置输入：{{ WENXUE_DEMO_SOURCE }}</span>
              <button type="button" class="agent-demo-close" @click="selectAgentDemoStep(-1)">收起</button>
            </div>
            <div class="agent-demo-steps" role="group" aria-label="样例流水线步骤">
              <button
                v-for="(st, si) in WENXUE_DEMO_STEPS"
                :key="st.code"
                type="button"
                class="agent-step-tab" :aria-pressed="demoStep === si"
                :class="{ 'is-active': demoStep === si, 'is-done': demoStep > si }"
                @click="selectAgentDemoStep(si)"
              >
                <span>{{ st.code }} · {{ st.stage }}</span>
              </button>
            </div>
            <p class="agent-demo-output">{{ WENXUE_DEMO_STEPS[demoStep].output }}</p>
          </div>
        </div>
        <figure class="assembly">
          <div class="model" @pointermove="tiltStack" @pointerleave="resetStack">
            <div class="stack">
              <button v-for="(label, i) in proj.layers" :key="label" type="button"
                class="plate" :style="{ '--i': i }" :aria-pressed="layerIndex(idx) === i"
                :aria-label="proj.name + ' · ' + label" @click="inspectLayer(idx, i)">
                <svg viewBox="0 0 200 172" fill="none" stroke="currentColor" stroke-width="2.3"
                  stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
                  <path d="M12 24V12h12m152 0h12v12M12 148v12h12m152 0h12v-12" stroke-width="1.2"/>
                  <g v-if="i === 0 && idx === 0">
                    <rect x="38" y="31" width="124" height="88" rx="10"/>
                    <path d="M90 54v42l32-21z" fill="currentColor"/>
                    <path d="M42 135h116M42 138h48" /><circle cx="90" cy="135" r="5" fill="currentColor"/>
                  </g>
                  <g v-else-if="i === 0 && idx === 1">
                    <path d="M48 40h74q10 0 10 10v44q0 10-10 10H78l-24 18v-18h-6q-10 0-10-10V50q0-10 10-10Z"/>
                    <path d="M144 69h12q9 0 9 9v38q0 9-9 9h-5v16l-21-16H94q-8 0-8-9M59 63h51m-51 17h32"/>
                  </g>
                  <g v-else-if="i === 0">
                    <rect x="36" y="32" width="128" height="104" rx="10"/>
                    <path d="M36 55h128M50 44h1m10 0h1m10 0h1M65 78l17 15-17 15m31 0h33" stroke-width="4"/>
                  </g>
                  <g v-else-if="i === 1">
                    <rect x="65" y="50" width="70" height="72" rx="8" />
                    <path v-for="n in 4" :key="n" d="M87 50V29h-8m21 21V16m13 34V29h8" :transform="'rotate(' + n*90 + ' 100 86)'"/>
                    <path v-if="idx === 2" d="M94 73 81 86l13 13m12-26 13 13-13 13"/>
                    <g v-else><circle cx="96" cy="82" r="15"/><path d="m107 93 13 13"/></g>
                  </g>
                  <g v-else-if="idx === 0">
                    <path d="M46 48v90h92M60 32h91v94H60zM76 57h56M76 76h42M76 98l8 8 14-14"/>
                  </g>
                  <g v-else-if="idx === 1">
                    <path d="M65 62 86 75m27 0 22-13m-35 39v22M56 78l24 39m64-39-24 39"/>
                    <circle v-for="[x,y] in [[50,54],[150,54],[100,85],[100,136]]" :key="x+'-'+y" :cx="x" :cy="y" r="16"/>
                  </g>
                  <g v-else>
                    <ellipse cx="100" cy="41" rx="52" ry="16"/>
                    <path d="M48 41v87c0 22 104 22 104 0V41M48 70c0 22 104 22 104 0M48 99c0 22 104 22 104 0"/>
                  </g>
                </svg>
              </button>
            </div>
          </div>
          <figcaption>
            <span>{{ proj.footLeft }}</span>
            <span>{{ proj.footRight }}</span>
          </figcaption>
        </figure>
      </article>
    </div>

    <div class="more-strip reveal">
      <span class="more-strip-text">更多开源代码、脚本与阶段性实验</span>
      <a :href="SITE_DATA.githubUrl" target="_blank" rel="noreferrer" class="more-strip-link">
        <span>github.com/stephen688</span>
        <span aria-hidden="true">↗</span>
      </a>
    </div>
  </main>
</template>

<style scoped>
.num { font-variant-numeric: tabular-nums; }

.projects-main {
  position: relative;
  z-index: 2;
  max-width: 1060px;
  width: 100%;
  margin: 0 auto;
  padding: 112px 36px 76px;
  flex: 1;
}

.reveal {
  opacity: 0;
  transform: translateY(20px);
  transition: opacity 600ms var(--ease-out), transform 600ms var(--ease-out);
}
.reveal.is-in { opacity: 1; transform: translateY(0); }

.masthead {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  padding-bottom: 30px;
  border-bottom: 1px solid var(--line);
  margin-bottom: 56px;
}
.masthead-title {
  font-family: var(--font-serif);
  font-size: clamp(2.1rem, 3.8vw, 2.85rem);
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.15;
  color: var(--text);
}
.masthead-sub {
  margin-top: 10px;
  font-size: 0.94rem;
  color: var(--text-secondary);
}
.masthead-meta {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--text-muted);
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.projects-list {
  display: flex;
  flex-direction: column;
  gap: 56px;
}
.project-spread {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  gap: 7%;
  align-items: center;
  padding-bottom: 56px;
  border-bottom: 1px solid var(--line-soft);
}
.project-spread:last-child { padding-bottom: 12px; border-bottom: none; }

.proj-num-lg {
  font: 500 1.15rem/1 var(--font-mono);
  color: var(--accent);
}
.project-eyebrow {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
  font-family: var(--font-mono);
  font-size: 0.75rem;
}
.proj-kind { color: var(--text-muted); letter-spacing: 0.05em; }
.proj-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.76rem;
  color: var(--text-muted);
}
.status-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); }

.btn-subtle.is-demo-on {
  color: var(--accent);
  border-color: var(--line-accent);
}
.agent-demo-inline {
  margin-top: 20px;
  padding: 14px 0 6px 18px;
  border-left: 2px solid var(--accent);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.agent-demo-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.agent-demo-source {
  font-size: 0.82rem;
  color: var(--text-muted);
}
.agent-demo-close {
  font-size: 0.78rem;
  color: var(--text-muted);
  transition: color 140ms var(--ease-out);
}
.agent-demo-close:hover { color: var(--accent); }
.agent-demo-steps {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
}
.agent-step-tab {
  font-family: var(--font-mono);
  font-size: 0.76rem;
  color: var(--text-muted);
  padding-bottom: 3px;
  border-bottom: 1px solid transparent;
  transition: color 160ms var(--ease-out), border-color 160ms var(--ease-out);
}
.agent-step-tab:hover { color: var(--text-secondary); }
.agent-step-tab.is-done { color: var(--text-secondary); }
.agent-step-tab.is-active {
  color: var(--accent);
  border-bottom-color: var(--accent);
}
.agent-demo-output {
  font-size: 0.88rem;
  line-height: 1.72;
  color: var(--text-prose);
}

.project-name {
  font-family: var(--font-serif);
  font-size: clamp(1.7rem, 3vw, 2.3rem);
  font-weight: 500;
  letter-spacing: -0.015em;
  line-height: 1.25;
  color: var(--text);
  margin-bottom: 6px;
}
.project-tagline {
  font-size: 0.92rem;
  color: var(--accent);
  margin-bottom: 16px;
  opacity: 0.92;
}
.project-desc {
  font-size: 0.95rem;
  line-height: 1.82;
  color: var(--text-prose);
  margin-bottom: 20px;
}

.layer-picker { display: flex; gap: 20px; border-bottom: 1px solid var(--line); }
.layer-picker button { min-height: 38px; font-size: .88rem; color: var(--text-secondary); }
.layer-picker button:hover { color: var(--text); }
.layer-picker button[aria-pressed="true"] { color: var(--accent); box-shadow: inset 0 -1px var(--accent); }
.layer-note { margin: 10px 0 18px; font-size: .9rem; color: var(--text-secondary); min-height: 3.4em; }
.project-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-bottom: 24px;
}
.proj-tag {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--text-muted);
  padding: 3px 10px;
  border-radius: 6px;
  border: 1px solid var(--line);
  background: var(--bg-surface);
  transition: color 180ms var(--ease-out), border-color 180ms var(--ease-out);
}
.project-spread:hover .proj-tag {
  border-color: var(--line-accent);
  color: var(--text-secondary);
}

.project-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.btn-primary-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 500;
  border: 1px solid var(--line-accent);
  background: var(--accent-tint);
  color: var(--accent);
  transition: background-color 180ms var(--ease-out), border-color 180ms var(--ease-out), transform 180ms var(--ease-out);
}
.btn-primary-link:hover {
  background: var(--accent-soft);
  border-color: var(--line-accent-strong);
  transform: translateY(-2px);
}
.btn-subtle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 13px;
  border-radius: 999px;
  font-size: 0.83rem;
  color: var(--text-secondary);
  border: 1px solid var(--line);
  transition: color 180ms var(--ease-out), border-color 180ms var(--ease-out), background-color 180ms var(--ease-out);
}
.btn-subtle:hover {
  color: var(--text);
  border-color: var(--line-accent);
  background: var(--work-row-hover);
}
.btn-mono { font-family: var(--font-mono); font-size: 0.76rem; }

/* Three physical planes. The tab row provides the same controls outside perspective. */
.assembly { min-width: 0; }
.model {
  container-type: inline-size;
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  max-width: 400px;
  margin: auto;
  perspective: 1050px;
  aspect-ratio: 1.12;
  isolation: isolate;
}
.model::before {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, var(--text-muted) .7px, transparent 1px) center / 15px 15px;
  mask-image: radial-gradient(ellipse, #0006 38%, transparent 75%);
}
.stack {
  position: relative;
  width: 54%;
  aspect-ratio: 200 / 172;
  transform-style: preserve-3d;
  transform: rotateX(calc(62deg + var(--pitch, 0deg))) rotateZ(calc(-34deg + var(--turn, 0deg)));
  transition: transform 340ms var(--ease-out);
}
.plate {
  position: absolute;
  inset: 0;
  border: 1px solid currentColor;
  border-radius: 8%;
  background: color-mix(in srgb, var(--bg-surface) 93%, transparent);
  color: color-mix(in srgb, var(--text) 60%, var(--bg));
  transform-style: preserve-3d;
  --depth: calc((1 - var(--i)) * 28cqw);
  transform: translateZ(var(--depth));
  transition: transform 380ms var(--ease-out), color 200ms var(--ease-out), background-color 220ms var(--ease-out);
}
.plate::before, .plate::after {
  position: absolute;
  content: "";
  inset: -1px;
  border: 1px solid currentColor;
  border-radius: inherit;
  transform: translateZ(-7px);
  opacity: .5;
}
.plate::before { transform: translateZ(-3.5px); opacity: .22; }
.plate svg { width: 100%; height: 100%; display: block; pointer-events: none; }
.plate[aria-pressed="true"] {
  color: var(--accent);
  background-color: color-mix(in srgb, var(--accent) 10%, var(--bg-surface));
}
.plate:focus-visible { color: var(--accent); }
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .plate:hover { color: var(--accent); transform: translateZ(calc(var(--depth) + 8px)); }
}
.assembly figcaption {
  display: flex;
  justify-content: space-between;
  padding-block: 12px;
  border-top: 1px solid var(--line);
  color: var(--text-secondary);
  font: .77rem/1.55 var(--font-mono);
}
.more-strip {
  margin-top: 56px;
  padding: 20px 24px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--bg-surface);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  transition: border-color 200ms var(--ease-out);
}
.more-strip:hover { border-color: var(--line-accent); }
.more-strip-text { font-size: 0.9rem; color: var(--text-secondary); }
.more-strip-link {
  font-family: var(--font-mono);
  font-size: 0.82rem;
  color: var(--accent);
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.more-strip-link:hover { opacity: 0.8; }

@media (prefers-reduced-motion: reduce) {
  .reveal { opacity: 1 !important; transform: none !important; transition: none !important; }
  .btn-primary-link { transition: none !important; }
}

@media (max-width: 820px) {
  .project-spread { grid-template-columns: minmax(0, 1fr); gap: 18px; }
  .project-info { display: contents; }
  .project-eyebrow { margin: 0; }
  .project-name { margin: -6px 0 0; }
  .project-tagline { margin: -12px 0 0; }
  .assembly { grid-row: 4; }
  .project-desc, .project-tags, .layer-note { margin: 0; }
  .layer-note { min-height: 0; }
  .model { max-width: 320px; }
  .assembly figcaption { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .stack, .plate { transition: none; }
}
@media (max-width: 680px) {
  .project-spread:has(.agent-demo-inline) .assembly { grid-row: 6; }
  .project-spread .project-actions { grid-row: 4; gap: 8px; }
  .agent-demo-inline { grid-row: 5; }
  .assembly { grid-row: 5; }
}
@media (max-width: 640px) {
  .projects-main { padding: 92px 20px 60px; }
  .masthead { flex-direction: column; align-items: flex-start; gap: 8px; margin-bottom: 28px; padding-bottom: 18px; }
  .projects-list { gap: 44px; }
  .project-spread { padding-bottom: 44px; }
  .btn-primary-link, .btn-subtle { padding: 7px 12px; font-size: 0.8rem; }
}
</style>
