<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { toolAgents, toolModels, type ModelGroup } from '../data/tools'

const toolImageBase = 'https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-tools-'

type ModelFilter = 'all' | ModelGroup

const filters: { id: ModelFilter; label: string }[] = [
  { id: 'all', label: `全部（${toolModels.length}）` },
  { id: 'core', label: '双核主力' },
  { id: 'daily', label: '高频轻量' },
  { id: 'milestone', label: '里程碑' }
]
const activeFilter = ref<ModelFilter>('all')
const visibleModels = computed(() =>
  activeFilter.value === 'all'
    ? toolModels
    : toolModels.filter((model) => model.group === activeFilter.value)
)

const modelIcons = [...new Set(toolModels.flatMap((model) => model.icons))]
const agentIcons = toolAgents.map((agent) => agent.icon)
</script>

<template>
  <main class="tools-main">
    <header class="masthead">
      <div>
        <h1>工具箱</h1>
        <p>记录我日常写代码、拆问题和做项目时常用的模型与 Agent，以及它们各自适合的任务。</p>
      </div>
      <div class="masthead-index">
        <span>{{ toolModels.length }} 组模型 · {{ toolAgents.length }} 个 Agent 与开发工具</span>
        <div class="brand-strip" aria-hidden="true">
          <img v-for="icon in modelIcons" :key="icon" :src="`${toolImageBase}${icon}.svg`" alt="" width="18" height="18" :class="{ monochrome: icon === 'openai' }" />
          <span class="brand-divider" />
          <img v-for="icon in agentIcons" :key="icon" :src="`${toolImageBase}${icon}.svg`" alt="" width="18" height="18" />
        </div>
      </div>
    </header>

    <section class="tool-section" aria-labelledby="models-title">
      <div class="section-head">
        <div>
          <h2 id="models-title">模型分工与真实手感</h2>
          <p>按我在具体开发和学习任务中的使用体验整理。</p>
        </div>
        <div class="filters" role="group" aria-label="按模型分工筛选">
          <button
            v-for="filter in filters"
            :key="filter.id"
            type="button"
            :aria-pressed="activeFilter === filter.id"
            @click="activeFilter = filter.id"
          >{{ filter.label }}</button>
        </div>
      </div>

      <p class="sr-only" role="status">显示 {{ visibleModels.length }} 组模型</p>
      <div class="model-grid">
        <article
          v-for="model in visibleModels"
          :key="model.name"
          class="model"
          :class="{ featured: model.featured, 'has-art': model.art }"
        >
          <div class="model-heading">
            <div class="brand">
              <img v-for="icon in model.icons" :key="icon" :src="`${toolImageBase}${icon}.svg`" alt="" width="24" height="24" :class="{ monochrome: icon === 'openai' }" />
              <div>
                <h3>{{ model.name }}</h3>
                <p class="vendor">{{ model.vendor }}</p>
              </div>
            </div>
            <span class="role">{{ model.role }}</span>
          </div>
          <div v-if="model.art" class="model-art" :class="{ emblem: model.art === 'codex-color' }">
            <img v-if="model.art === 'codex-color'" :src="`${toolImageBase}codex-color.svg`" alt="" width="100" height="100" />
            <img v-else :src="`${toolImageBase}${model.art}.webp`" alt="" width="140" height="140" loading="lazy" decoding="async" />
          </div>
          <p class="model-summary">{{ model.summary }}</p>
          <blockquote class="model-note">{{ model.note }}</blockquote>
          <ul class="model-tags" aria-label="常用场景">
            <li v-for="tag in model.tags" :key="tag">{{ tag }}</li>
          </ul>
        </article>
      </div>
    </section>

    <section class="tool-section" aria-labelledby="agents-title">
      <div class="section-head">
        <div>
          <h2 id="agents-title">Agent 与开发环境</h2>
          <p>按前端编排、工程审查、桌面协作和轻量编码选工具。</p>
        </div>
      </div>
      <ul class="agent-list">
        <li v-for="agent in toolAgents" :key="agent.name" class="agent">
          <img class="agent-icon" :src="`${toolImageBase}${agent.icon}.svg`" alt="" width="40" height="40" loading="lazy" />
          <div class="agent-content">
            <div class="agent-heading">
              <h3>{{ agent.name }}</h3>
              <span>{{ agent.role }}</span>
            </div>
            <p>{{ agent.description }}</p>
          </div>
          <div class="agent-pairing">
            <div class="brand">
              <img v-for="icon in agent.pairingIcons" :key="icon" :src="`${toolImageBase}${icon}.svg`" alt="" width="16" height="16" :class="{ monochrome: icon === 'openai' }" loading="lazy" />
              <span>{{ agent.pairing }}</span>
            </div>
            <p>{{ agent.scene }}</p>
          </div>
        </li>
      </ul>
    </section>

    <aside class="workflow">
      <p>把需求对齐、TDD 与代码审查串进一次完整的开发。</p>
      <a :href="withBase('/posts/my-ai-coding-workflow')">阅读《我的 AI Coding 工作流》 <span aria-hidden="true">→</span></a>
    </aside>
  </main>
</template>

<style scoped>
.tools-main {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 1060px;
  margin: 0 auto;
  padding: 112px 36px 84px;
}

.masthead, .section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
}
.masthead {
  margin-bottom: 50px;
  padding-bottom: 26px;
  border-bottom: 1px solid var(--line);
}
h1, h2 {
  font-family: var(--font-serif);
  font-weight: 500;
  line-height: 1.25;
  text-wrap: balance;
}
h1 { font-size: clamp(2.15rem, 3.8vw, 2.9rem); }
h2 { font-size: clamp(1.42rem, 2.4vw, 1.8rem); }
.masthead p, .section-head p {
  max-width: 550px;
  margin-top: 8px;
  color: var(--text-secondary);
  font-size: 0.91rem;
}
.masthead-index {
  flex-shrink: 0;
  color: var(--text-secondary);
  font-size: 0.78rem;
  text-align: right;
}
.brand-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 10px;
}
.brand-divider {
  height: 14px;
  border-left: 1px solid var(--line);
}
img { object-fit: contain; }
:global(html[data-theme="dark"] .tools-main .monochrome) { filter: invert(1); }

.tool-section + .tool-section { margin-top: 66px; }
.section-head { margin-bottom: 20px; }
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 10px;
}
.filters button {
  min-height: 34px;
  padding-inline: 5px;
  border: 0;
  border-bottom: 1px solid transparent;
  color: var(--text-secondary);
  font-size: 0.8rem;
}
.filters button:hover { color: var(--text); }
.filters button[aria-pressed="true"] {
  border-color: var(--accent);
  color: var(--accent);
}
.filters button:focus-visible, .workflow a:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}
.sr-only {
  position: absolute;
  clip-path: inset(50%);
  width: 1px;
  height: 1px;
  overflow: hidden;
  white-space: nowrap;
}

.model-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 14px;
}
.model {
  grid-column: span 2;
  display: grid;
  align-content: start;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 20px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--bg-glass);
}
.model.featured {
  grid-column: span 3;
  padding: 24px;
  border-top-color: var(--line-accent-strong);
}
.model.has-art { grid-template-columns: minmax(0, 1fr) auto; }
.model-heading, .brand, .agent-heading {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.model-heading { justify-content: space-between; }
.model h3, .agent h3 {
  font-size: 1rem;
  font-weight: 500;
  line-height: 1.35;
}
.model.featured h3 { font-size: 1.18rem; }
.vendor, .role, .agent-heading span {
  color: var(--text-secondary);
  font-size: 0.76rem;
}
.model.featured .role { color: var(--accent); }
.model-art {
  display: grid;
  grid-column: 2;
  grid-row: 1 / span 3;
  place-items: center;
  align-self: start;
  width: 108px;
  aspect-ratio: 1;
  border: 1px solid var(--line);
  border-radius: 7px;
  overflow: hidden;
}
.model-art img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.model-art.emblem img {
  width: 60%;
  height: auto;
  object-fit: contain;
}
.model:not(.featured) .model-art {
  grid-row: 1;
  width: 55px;
}
.model-summary {
  color: var(--text);
  font-size: 0.9rem;
}
.model:not(.featured) .model-summary,
.model:not(.featured) .model-note, .model-tags { grid-column: 1 / -1; }
.model-note {
  padding-left: 10px;
  border-left: 1px solid var(--line-accent-strong);
  color: var(--text-secondary);
  font-size: 0.84rem;
}
.model-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  align-self: end;
  color: var(--text-secondary);
  font-size: 0.74rem;
  list-style: none;
}
.model-tags li::before {
  margin-right: 3px;
  color: var(--accent);
  content: '#';
}

.agent-list {
  border-block: 1px solid var(--line);
  list-style: none;
}
.agent {
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr) minmax(140px, auto);
  align-items: start;
  gap: 15px;
  padding: 20px 0;
}
.agent + .agent { border-top: 1px solid var(--line); }
.agent-icon {
  padding: 5px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--bg-surface);
}
.agent-content p {
  margin-top: 5px;
  color: var(--text-secondary);
  font-size: 0.88rem;
}
.agent-pairing {
  justify-self: end;
  color: var(--text-secondary);
  font-size: 0.8rem;
  text-align: right;
}
.agent-pairing .brand { justify-content: flex-end; }
.workflow {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 24px;
  margin-top: 36px;
  padding: 14px 0;
  border-block: 1px solid var(--line);
  color: var(--text-secondary);
  font-size: 0.85rem;
}
.workflow a { color: var(--accent); }
.workflow a:hover { text-decoration: underline; }

@media (max-width: 900px) {
  .model, .model.featured { grid-column: span 3; }
  .model.featured { padding: 20px; }
  .model-art { width: 82px; }
}
@media (max-width: 680px) {
  .tools-main { padding: 90px 20px 58px; }
  .masthead, .section-head { align-items: flex-start; flex-direction: column; gap: 14px; }
  .masthead { margin-bottom: 36px; }
  .masthead-index { text-align: left; }
  .brand-strip { justify-content: flex-start; }
  .model-grid { grid-template-columns: minmax(0, 1fr); }
  .model, .model.featured { grid-column: auto; }
  .tool-section + .tool-section { margin-top: 46px; }
  .agent { grid-template-columns: 40px minmax(0, 1fr); gap: 8px 12px; }
  .agent-pairing { grid-column: 2; justify-self: start; text-align: left; }
  .agent-pairing .brand { justify-content: flex-start; }
}
</style>
