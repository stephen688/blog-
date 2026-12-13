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
  points: string[]
  tags: string[]
  githubUrl: string
  repoLabel: string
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
    kind: 'AI AGENT · FULL-STACK',
    status: '持续迭代',
    name: '问学 Agent',
    tagline: '面向大学生的多源 RAG 智能学习助手',
    desc: '融合多源知识检索与视频理解能力，支持 B 站视频解析、字幕转写、关键帧识别与智能笔记生成，通过苏格拉底式对话和自定义出题构建完整学习闭环。',
    points: [
      '支持 B 站长视频解析、字幕转写与关键帧画面提取',
      '多源 RAG 检索增强，自动生成结构化学习笔记',
      '苏格拉底式启发对话 + 自定义出题自测闭环'
    ],
    tags: ['FastAPI', 'Vue 3', 'RAG', 'AI Agent'],
    githubUrl: 'https://github.com/stephen688/wenxue_agent',
    repoLabel: 'stephen688 / wenxue_agent',
    cloneCmd: 'git clone https://github.com/stephen688/wenxue_agent.git',
    footLeft: 'FastAPI · Vue 3',
    footRight: 'Open Source'
  },
  {
    num: '02',
    kind: 'COMMUNITY · MULTI-END',
    status: '已交付',
    name: 'QuantaCommunity',
    tagline: 'Quanta 校园校友联络社区平台',
    desc: '从 0 到 1 搭建的多端校园校友社区，完整包含微信小程序、Web 管理后台与 Java 后端服务，覆盖内容发布、AI 智能搜索、实时消息与个人主页等核心能力。',
    points: [
      '微信小程序 + Vue 3 管理后台 + Spring Boot 三端协同',
      '集成 Spring AI，提供社区内容的语义检索与辅助交互',
      '完整打通动态发布、实时消息通知与校友个人主页'
    ],
    tags: ['Spring Boot', 'Vue 3', '微信小程序', 'Spring AI'],
    githubUrl: 'https://github.com/stephen688/QuantaCommunity',
    repoLabel: 'stephen688 / QuantaCommunity',
    cloneCmd: 'git clone https://github.com/stephen688/QuantaCommunity.git',
    articlePath: '/posts/vibe-coding-first-fullstack',
    articleLabel: '开发复盘 →',
    footLeft: 'Spring Boot · MiniProgram',
    footRight: '2026.04'
  },
  {
    num: '03',
    kind: 'MCP SKILL · LOCAL-FIRST',
    status: '零服务器',
    name: 'GDUFS Skill',
    tagline: '广东外语外贸大学新生信息查询 Skill',
    desc: '面向广外新生的开箱即用 Agent Skill，覆盖校区分布、专业培养、招生资讯与校园生活，内置结构化本地 JSON 知识库与 7 个查询工具，无需部署任何后端服务器即可运行。',
    points: [
      '覆盖校区、专业、招生与校园生活高频新生问题',
      '封装 7 个确定性本地查询工具，减少大模型幻觉',
      '纯本地 JSON 知识库驱动，零服务器成本直接接入 Agent'
    ],
    tags: ['Node.js', 'MCP Skill', 'JSON', 'Agent'],
    githubUrl: 'https://github.com/stephen688/GDUFS_skill',
    repoLabel: 'stephen688 / GDUFS_skill',
    cloneCmd: 'git clone https://github.com/stephen688/GDUFS_skill.git',
    articlePath: '/posts/ai-skill-deep-dive',
    articleLabel: '相关文章 →',
    footLeft: 'Node.js · Local JSON',
    footRight: 'Zero Server'
  }
]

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
        <p class="masthead-sub">把零散的想法落成能跑起来的产品。</p>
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
        <div class="project-rail">
          <div class="proj-num-lg num">{{ proj.num }}</div>
          <div class="proj-repo-label">{{ proj.repoLabel }}</div>
          <div class="proj-status">
            <span class="status-dot" aria-hidden="true" />
            <span>{{ proj.status }}</span>
          </div>
          <div class="proj-rail-meta">
            <span>{{ proj.footLeft }}</span>
            <span>{{ proj.footRight }}</span>
          </div>
        </div>

        <div class="project-info">
          <div class="project-eyebrow">
            <span class="proj-kind">{{ proj.kind }}</span>
          </div>

          <h2 class="project-name">{{ proj.name }}</h2>
          <div class="project-tagline">{{ proj.tagline }}</div>
          <p class="project-desc">{{ proj.desc }}</p>

          <ul class="project-points">
            <li v-for="pt in proj.points" :key="pt">{{ pt }}</li>
          </ul>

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
            <div class="agent-demo-steps" role="tablist" aria-label="样例流水线步骤">
              <button
                v-for="(st, si) in WENXUE_DEMO_STEPS"
                :key="st.code"
                type="button"
                class="agent-step-tab"
                :class="{ 'is-active': demoStep === si, 'is-done': demoStep > si }"
                @click="selectAgentDemoStep(si)"
              >
                <span>{{ st.code }} · {{ st.stage }}</span>
              </button>
            </div>
            <p class="agent-demo-output">{{ WENXUE_DEMO_STEPS[demoStep].output }}</p>
          </div>
        </div>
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

.spot-card { position: relative; overflow: hidden; }
.spot-card::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), var(--accent-spot), transparent 68%);
  transition: opacity 260ms var(--ease-out);
}
.spot-card:hover::before { opacity: 1; }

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
  grid-template-columns: 220px minmax(0, 1fr);
  gap: 44px;
  align-items: start;
  padding-bottom: 56px;
  border-bottom: 1px solid var(--line-soft);
}
.project-spread:last-child { padding-bottom: 12px; border-bottom: none; }

.project-rail {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 4px;
}
.proj-num-lg {
  font-family: var(--font-serif);
  font-size: 2.1rem;
  font-weight: 500;
  line-height: 1;
  color: var(--accent);
  letter-spacing: -0.02em;
}
.proj-repo-label {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--text-secondary);
  word-break: break-word;
}
.proj-rail-meta {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin-top: 4px;
  padding-top: 10px;
  border-top: 1px solid var(--line-soft);
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--text-muted);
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
  font-size: clamp(1.55rem, 2.6vw, 1.92rem);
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

.project-points {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 22px;
  padding-left: 14px;
  border-left: 1.5px solid var(--line-accent);
}
.project-points li {
  font-size: 0.87rem;
  color: var(--text-secondary);
  line-height: 1.65;
}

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

.blueprint-card {
  border: 1px solid var(--line);
  border-radius: 14px;
  background-color: var(--bg-surface);
  background-image:
    linear-gradient(var(--bp-grid) 1px, transparent 1px),
    linear-gradient(90deg, var(--bp-grid) 1px, transparent 1px);
  background-size: 24px 24px;
  padding: 22px 24px 24px;
  box-shadow: var(--shadow-whisper);
  transition: border-color 240ms var(--ease-out), transform 280ms var(--ease-out), box-shadow 260ms var(--ease-out);
}
.project-spread:hover .blueprint-card {
  border-color: var(--line-accent);
  transform: translateY(-3px);
  box-shadow: var(--shadow-float);
}
.bp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 14px;
  margin-bottom: 18px;
  border-bottom: 1px solid var(--line-soft);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--text-muted);
}
.bp-repo { color: var(--text-secondary); }
.bp-head-right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.bp-demo-btn {
  padding: 2px 9px;
  border-radius: 999px;
  border: 1px solid var(--line-accent);
  background: var(--accent-soft);
  color: var(--accent);
  font-family: var(--font-sans);
  font-size: 0.72rem;
  transition: opacity 160ms var(--ease-out), transform 140ms var(--ease-out);
}
.bp-demo-btn:hover { opacity: 0.84; }
.bp-demo-btn:active { transform: scale(0.96); }
.bp-demo-source {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 12px;
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px dashed var(--line);
  font-size: 0.76rem;
  color: var(--text-secondary);
}
.bp-demo-tag {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--accent);
  flex-shrink: 0;
}
.bp-demo-input {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bp-badge {
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--bg);
  color: var(--accent);
  font-size: 0.68rem;
}
.bp-flow { display: flex; flex-direction: column; gap: 10px; }
.bp-layer {
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--bg);
  padding: 12px 14px;
  transition: border-color 220ms var(--ease-out), background-color 220ms var(--ease-out);
}
.bp-layer.is-interactive { cursor: pointer; }
.bp-layer.is-demo-active {
  border-color: var(--accent);
  background: var(--accent-tint);
}
.bp-layer.is-demo-done {
  border-color: var(--line-accent);
}
.project-spread:hover .bp-layer.is-core { border-color: var(--line-accent); }
.bp-layer-label {
  font-family: var(--font-mono);
  font-size: 0.67rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 7px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.bp-layer.is-core .bp-layer-label,
.bp-layer.is-demo-active .bp-layer-label { color: var(--accent); }
.bp-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.bp-pill {
  font-size: 0.77rem;
  color: var(--text-prose);
  padding: 3px 8px;
  border-radius: 6px;
  border: 1px solid var(--line-soft);
  background: var(--bg-surface);
}
.bp-connector {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 14px;
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 0.74rem;
  opacity: 0.7;
  transition: color 200ms var(--ease-out), opacity 200ms var(--ease-out);
}
.bp-connector.is-demo-active {
  color: var(--accent);
  opacity: 1;
}
.bp-demo-out {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid var(--line-accent);
  border-left: 2px solid var(--accent);
  background: var(--bg);
}
.bp-demo-out-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 5px;
}
.bp-demo-step-name {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--accent);
}
.bp-demo-clear {
  font-size: 0.72rem;
  color: var(--text-muted);
  transition: color 140ms var(--ease-out);
}
.bp-demo-clear:hover { color: var(--text); }
.bp-demo-out-text {
  font-size: 0.82rem;
  line-height: 1.62;
  color: var(--text-secondary);
}
.bp-foot {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--line-soft);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--text-muted);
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

@media (max-width: 900px) {
  .project-spread {
    grid-template-columns: 1fr;
    gap: 18px;
  }
  .project-rail {
    flex-direction: row;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 10px 16px;
  }
  .proj-rail-meta {
    flex-direction: row;
    gap: 12px;
    margin-top: 0;
    padding-top: 0;
    border-top: none;
  }
}

@media (max-width: 640px) {
  .projects-main { padding: 92px 20px 60px; }
  .masthead { flex-direction: column; align-items: flex-start; gap: 8px; margin-bottom: 40px; }
  .projects-list { gap: 44px; }
  .project-spread { padding-bottom: 44px; }
  .btn-primary-link, .btn-subtle { padding: 7px 12px; font-size: 0.8rem; }
}
</style>
