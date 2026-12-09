<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { inBrowser, withBase } from 'vitepress'
import { SITE_DATA } from '../data/site'
import { useTheme } from '../composables/useTheme'

interface BlueprintLayer {
  code: string
  label: string
  pills: string[]
  core?: boolean
}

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
  badge: string
  cloneCmd: string
  articlePath?: string
  articleLabel?: string
  layers: BlueprintLayer[]
  footLeft: string
  footRight: string
  reversed?: boolean
}

const { copyText } = useTheme()
const rootRef = ref<HTMLElement | null>(null)
let io: IntersectionObserver | null = null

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
    badge: 'RAG Pipeline',
    cloneCmd: 'git clone https://github.com/stephen688/wenxue_agent.git',
    layers: [
      { code: '01', label: 'INPUT · 多源输入', pills: ['B 站视频解析', '字幕转写', '关键帧识别'] },
      { code: '02', label: 'ENGINE · 检索引擎', pills: ['FastAPI 编排', '多源 RAG 检索', '上下文记忆'], core: true },
      { code: '03', label: 'LOOP · 学习闭环', pills: ['智能笔记', '苏格拉底对话', '自定义出题'] }
    ],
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
    badge: 'Full-Stack',
    cloneCmd: 'git clone https://github.com/stephen688/QuantaCommunity.git',
    articlePath: '/posts/vibe-coding-first-fullstack',
    articleLabel: '开发复盘 →',
    layers: [
      { code: '01', label: 'CLIENTS · 多端入口', pills: ['微信小程序', 'Vue 3 管理后台', '个人主页'] },
      { code: '02', label: 'BACKEND · Java 服务', pills: ['Spring Boot API', 'Spring AI 搜索', '实时消息'], core: true },
      { code: '03', label: 'DOMAIN · 社区核心', pills: ['内容发布流', '校友联络', '权限审核'] }
    ],
    footLeft: 'Spring Boot · MiniProgram',
    footRight: '2026.04',
    reversed: true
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
    badge: '7 Tools · Local',
    cloneCmd: 'git clone https://github.com/stephen688/GDUFS_skill.git',
    articlePath: '/posts/ai-skill-deep-dive',
    articleLabel: '相关文章 →',
    layers: [
      { code: '01', label: 'SPEC · Skill 协议', pills: ['SKILL.md 指令', 'Agent 自动触发'] },
      { code: '02', label: 'TOOLS · 7 个本地工具', pills: ['校区查询', '专业检索', '招生数据', '校园生活'], core: true },
      { code: '03', label: 'STORE · 零依赖存储', pills: ['本地 JSON 知识库', '无需后端服务'] }
    ],
    footLeft: 'Node.js · Local JSON',
    footRight: 'Zero Server'
  }
]

function onSpotMove(e: MouseEvent) {
  const card = e.currentTarget as HTMLElement | null
  if (!card) return
  const rect = card.getBoundingClientRect()
  card.style.setProperty('--mx', `${e.clientX - rect.left}px`)
  card.style.setProperty('--my', `${e.clientY - rect.top}px`)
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
        :class="{ 'is-reversed': proj.reversed, 'is-in': idx === 0 }"
      >
        <div class="project-info">
          <div class="project-eyebrow">
            <span class="proj-num">{{ proj.num }}</span>
            <span class="proj-sep" aria-hidden="true" />
            <span class="proj-kind">{{ proj.kind }}</span>
            <span class="proj-status">
              <span class="status-dot" aria-hidden="true" />
              <span>{{ proj.status }}</span>
            </span>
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
              type="button"
              class="btn-subtle btn-mono"
              @click="copyText(proj.cloneCmd, '已复制克隆命令')"
            >
              $ git clone
            </button>
          </div>
        </div>

        <aside class="blueprint-card spot-card" :aria-label="`${proj.name} 模块结构`" @mousemove="onSpotMove">
          <div class="bp-head">
            <span class="bp-repo">{{ proj.repoLabel }}</span>
            <span class="bp-badge">{{ proj.badge }}</span>
          </div>

          <div class="bp-flow">
            <template v-for="(layer, li) in proj.layers" :key="layer.code">
              <div class="bp-layer" :class="{ 'is-core': layer.core }">
                <div class="bp-layer-label">
                  <span>{{ layer.label }}</span>
                  <span>{{ layer.code }}</span>
                </div>
                <div class="bp-pills">
                  <span v-for="pill in layer.pills" :key="pill" class="bp-pill">{{ pill }}</span>
                </div>
              </div>
              <div v-if="li < proj.layers.length - 1" class="bp-connector" aria-hidden="true">↓</div>
            </template>
          </div>

          <div class="bp-foot">
            <span>{{ proj.footLeft }}</span>
            <span>{{ proj.footRight }}</span>
          </div>
        </aside>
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
  gap: 64px;
}
.project-spread {
  display: grid;
  grid-template-columns: minmax(0, 1.12fr) minmax(0, 0.96fr);
  gap: 48px;
  align-items: center;
  padding-bottom: 64px;
  border-bottom: 1px solid var(--line-soft);
}
.project-spread:last-child { padding-bottom: 12px; border-bottom: none; }
.project-spread.is-reversed { grid-template-columns: minmax(0, 0.96fr) minmax(0, 1.12fr); }
.project-spread.is-reversed .project-info { order: 2; }
.project-spread.is-reversed .blueprint-card { order: 1; }

.project-eyebrow {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
  font-family: var(--font-mono);
  font-size: 0.76rem;
}
.proj-num { color: var(--accent); letter-spacing: 0.1em; }
.proj-sep { width: 18px; height: 1px; background: var(--line); }
.proj-kind { color: var(--text-muted); letter-spacing: 0.04em; }
.proj-status {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.72rem;
  color: var(--text-muted);
}
.status-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); }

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
  transition: border-color 220ms var(--ease-out);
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
.bp-layer.is-core .bp-layer-label { color: var(--accent); }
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
  .blueprint-card, .btn-primary-link { transition: none !important; }
}

@media (max-width: 900px) {
  .project-spread,
  .project-spread.is-reversed {
    grid-template-columns: 1fr;
    gap: 28px;
  }
  .project-spread.is-reversed .project-info,
  .project-spread.is-reversed .blueprint-card { order: initial; }
}

@media (max-width: 640px) {
  .projects-main { padding: 92px 20px 60px; }
  .masthead { flex-direction: column; align-items: flex-start; gap: 8px; margin-bottom: 40px; }
  .projects-list { gap: 48px; }
  .project-spread { padding-bottom: 48px; }
  .blueprint-card { padding: 18px 14px; }
  .bp-pill { font-size: 0.74rem; padding: 2px 7px; }
  .btn-primary-link, .btn-subtle { padding: 7px 12px; font-size: 0.8rem; }
}
</style>
