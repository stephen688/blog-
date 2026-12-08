<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vitepress'
import { GISCUS_CONFIG } from '../data/site'
import { useTheme } from '../composables/useTheme'

const route = useRoute()
const { theme } = useTheme()
const containerRef = ref<HTMLElement | null>(null)

const isConfigured = computed(() => Boolean(GISCUS_CONFIG.repoId && GISCUS_CONFIG.categoryId))
const giscusTheme = computed(() => (theme.value === 'light' ? 'light' : 'transparent_dark'))

function postGiscusConfig(config: Record<string, string>) {
  const iframe = containerRef.value?.querySelector<HTMLIFrameElement>('iframe.giscus-frame')
  if (!iframe || !iframe.contentWindow) return false
  iframe.contentWindow.postMessage({ giscus: { setConfig: config } }, 'https://giscus.app')
  return true
}

function mountGiscus() {
  if (!isConfigured.value || !containerRef.value) return
  if (postGiscusConfig({ term: route.path, theme: giscusTheme.value })) return
  containerRef.value.innerHTML = ''
  const script = document.createElement('script')
  script.src = 'https://giscus.app/client.js'
  script.async = true
  script.crossOrigin = 'anonymous'
  script.setAttribute('data-repo', GISCUS_CONFIG.repo)
  script.setAttribute('data-repo-id', GISCUS_CONFIG.repoId)
  script.setAttribute('data-category', GISCUS_CONFIG.category)
  script.setAttribute('data-category-id', GISCUS_CONFIG.categoryId)
  script.setAttribute('data-mapping', GISCUS_CONFIG.mapping)
  script.setAttribute('data-strict', '0')
  script.setAttribute('data-reactions-enabled', '1')
  script.setAttribute('data-emit-metadata', '0')
  script.setAttribute('data-input-position', 'top')
  script.setAttribute('data-theme', giscusTheme.value)
  script.setAttribute('data-lang', GISCUS_CONFIG.lang)
  containerRef.value.appendChild(script)
}

function syncGiscusTheme() {
  postGiscusConfig({ theme: giscusTheme.value })
}

onMounted(() => {
  mountGiscus()
})

watch(() => route.path, () => {
  mountGiscus()
})

watch(giscusTheme, () => {
  syncGiscusTheme()
})
</script>

<template>
  <section id="comments" class="comments-section" aria-label="讨论与留言">
    <div class="comments-head">
      <h2 class="comments-title">讨论与留言</h2>
      <span class="comments-provider">Powered by Giscus · GitHub Discussions</span>
    </div>

    <div v-if="isConfigured" ref="containerRef" class="giscus-host" />

    <div v-else class="giscus-setup-card">
      <p class="giscus-setup-desc">
        真实评论组件已就绪（目标仓库 <code>{{ GISCUS_CONFIG.repo }}</code>，支持深浅双色实时联动）。
        在 GitHub 仓库开启 Discussions 并安装 Giscus App 后，将获取到的 <code>repoId</code> 与 <code>categoryId</code> 填入
        <code>docs/.vitepress/theme/data/site.ts</code> 即可生效。
      </p>
      <div class="giscus-setup-links">
        <a :href="`https://github.com/${GISCUS_CONFIG.repo}/settings`" target="_blank" rel="noreferrer" class="setup-link">
          开启仓库 Discussions →
        </a>
        <a href="https://giscus.app/zh-CN" target="_blank" rel="noreferrer" class="setup-link">
          获取 Giscus 配置 ID →
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.comments-section {
  margin-top: 44px;
  padding-top: 32px;
  border-top: 1px solid var(--line);
}
.comments-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}
.comments-title {
  font-family: var(--font-serif);
  font-size: 1.24rem;
  font-weight: 500;
  color: var(--text);
}
.comments-provider {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--text-muted);
}
.giscus-host {
  min-height: 160px;
}
.giscus-setup-card {
  padding: 18px 20px;
  border: 1px solid var(--line-soft);
  border-left: 2px solid var(--line-accent-strong);
  background: var(--bg-surface);
  border-radius: 0 8px 8px 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.giscus-setup-desc {
  font-size: 0.89rem;
  line-height: 1.72;
  color: var(--text-secondary);
}
.giscus-setup-desc code {
  font-family: var(--font-mono);
  font-size: 0.82rem;
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--bg);
  border: 1px solid var(--line-soft);
  color: var(--text);
}
.giscus-setup-links {
  display: inline-flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}
.setup-link {
  font-size: 0.86rem;
  color: var(--accent);
  transition: opacity 160ms var(--ease-out);
}
.setup-link:hover { opacity: 0.78; }
</style>
