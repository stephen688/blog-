<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter, withBase } from 'vitepress'
import { data as posts } from '../data/posts.data'
import { CATEGORY_LABELS, SITE_DATA } from '../data/site'
import { useTheme } from '../composables/useTheme'

interface CmdEntry {
  id: string
  label: string
  kind: string
  search: string
  run: () => void
}

const router = useRouter()
const { cmdOpen, closeCmdPalette, openCmdPalette, toggleTheme, ambient, setAmbient } = useTheme()

const inputRef = ref<HTMLInputElement | null>(null)
const query = ref('')
const selectedIndex = ref(0)

function go(path: string) {
  closeCmdPalette()
  router.go(withBase(path))
}

const allItems = computed<CmdEntry[]>(() => {
  const postItems: CmdEntry[] = posts.map((p) => ({
    id: `post-${p.slug}`,
    label: p.title,
    kind: `${CATEGORY_LABELS[p.category] || p.category} · ${p.date.slice(0, 7)}`,
    search: `${p.title} ${p.tags.join(' ')} ${p.summary}`.toLowerCase(),
    run: () => go(p.url)
  }))

  const projectItems: CmdEntry[] = SITE_DATA.projects.map((proj) => ({
    id: `proj-${proj.id}`,
    label: proj.name,
    kind: '项目 · GitHub',
    search: `${proj.name} ${proj.techTags.join(' ')} ${proj.description}`.toLowerCase(),
    run: () => {
      closeCmdPalette()
      window.open(proj.githubUrl, '_blank', 'noopener,noreferrer')
    }
  }))

  const navItems: CmdEntry[] = [
    { id: 'nav-home', label: '返回首页', kind: '页面', search: '首页 home', run: () => go('/') },
    { id: 'nav-posts', label: '浏览全部文稿', kind: '页面', search: '文稿 博客 posts blog', run: () => go('/posts/') },
    { id: 'nav-moments', label: '浏览瞬间与旅途图集', kind: '页面', search: '瞬间 旅途 碎念 moments photos', run: () => go('/moments/') },
    { id: 'nav-map', label: '打开足迹地图与航线', kind: '页面', search: '足迹 地图 旅行 航线 map travel', run: () => go('/map/') },
    { id: 'nav-projects', label: '浏览代表开源项目', kind: '页面', search: '项目 作品 开源 projects', run: () => go('/projects/') },
    { id: 'nav-tools', label: '打开工具箱', kind: '页面', search: '工具箱 模型 分工 agent tools', run: () => go('/tools/') },
    { id: 'nav-shelf', label: '翻阅书剧志', kind: '页面', search: '书剧志 读书 剧集 shelf', run: () => go('/shelf/') },
    { id: 'nav-about', label: '关于 steve0v0', kind: '页面', search: '关于 人物志 简历 about resume', run: () => go('/about/') },
    {
      id: 'act-theme',
      label: '切换深浅外观',
      kind: '外观',
      search: '主题 深色 浅色 theme dark light',
      run: () => {
        closeCmdPalette()
        toggleTheme()
      }
    },
    {
      id: 'act-ambient',
      label: ambient.value === 'on' ? '关闭背景微粒星尘' : '开启背景微粒星尘',
      kind: '外观',
      search: '微粒 星尘 ambient canvas',
      run: () => {
        closeCmdPalette()
        setAmbient(ambient.value === 'on' ? 'off' : 'on')
      }
    }
  ]

  return [...postItems, ...projectItems, ...navItems]
})

const filtered = computed(() => {
  const kw = query.value.trim().toLowerCase()
  if (!kw) return allItems.value.slice(0, 9)
  return allItems.value.filter((x) => x.search.includes(kw) || x.label.toLowerCase().includes(kw)).slice(0, 10)
})

watch(cmdOpen, (open) => {
  if (open) {
    query.value = ''
    selectedIndex.value = 0
    nextTick(() => inputRef.value?.focus())
  }
})

watch(filtered, () => {
  selectedIndex.value = 0
})

function onKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (cmdOpen.value) closeCmdPalette()
    else openCmdPalette()
    return
  }

  if (!cmdOpen.value) return
  if (e.isComposing || e.keyCode === 229) return

  if (e.key === 'Escape') {
    e.preventDefault()
    e.stopImmediatePropagation()
    closeCmdPalette()
  } else if (e.key === 'ArrowDown') {
    e.preventDefault()
    const len = filtered.value.length
    if (len) selectedIndex.value = (selectedIndex.value + 1) % len
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    const len = filtered.value.length
    if (len) selectedIndex.value = (selectedIndex.value - 1 + len) % len
  } else if (e.key === 'Enter') {
    const item = filtered.value[selectedIndex.value]
    if (item) {
      e.preventDefault()
      item.run()
    }
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="cmd-backdrop" :class="{ 'is-open': cmdOpen }" :aria-hidden="!cmdOpen" @click.self="closeCmdPalette">
    <div class="cmd-modal" role="dialog" aria-modal="true" aria-label="全局命令面板">
      <div class="cmd-input-row">
        <input
          ref="inputRef"
          v-model="query"
          type="text"
          class="cmd-input"
          placeholder="搜索真实文稿、项目、书剧志或切换外观..."
          autocomplete="off"
        />
        <span class="cmd-esc">ESC</span>
      </div>

      <div class="cmd-results">
        <button
          v-for="(item, idx) in filtered"
          :key="item.id"
          type="button"
          class="cmd-item"
          :class="{ 'is-selected': idx === selectedIndex }"
          @mouseenter="selectedIndex = idx"
          @click="item.run()"
        >
          <span class="cmd-item-label">{{ item.label }}</span>
          <span class="cmd-item-kind">{{ item.kind }}</span>
        </button>
        <div v-if="!filtered.length" class="cmd-empty">未找到匹配结果</div>
      </div>

      <div class="cmd-foot">
        <span>↑↓ 选择 · Enter 打开</span>
        <span>⌘K 全局速搜</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cmd-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(12, 12, 14, 0.7);
  backdrop-filter: blur(8px);
  display: none;
  align-items: flex-start;
  justify-content: center;
  padding: 13vh 20px 20px;
}
.cmd-backdrop.is-open { display: flex; }
.cmd-modal {
  width: 100%;
  max-width: 520px;
  border-radius: 12px;
  border: 1px solid var(--line-accent);
  background: var(--bg-surface);
  box-shadow: var(--shadow-float);
  overflow: hidden;
}
.cmd-input-row { display: flex; align-items: center; gap: 10px; padding: 14px 18px; border-bottom: 1px solid var(--line); }
.cmd-input { flex: 1; background: transparent; border: none; color: var(--text); font-size: 0.94rem; outline: none; }
.cmd-esc { font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-muted); }
.cmd-results { max-height: 320px; overflow-y: auto; padding: 8px; display: flex; flex-direction: column; gap: 2px; }
.cmd-item {
  width: 100%;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  padding: 9px 12px; border-radius: 7px; text-align: left;
  font-size: 0.89rem; color: var(--text-secondary);
  transition: background-color 140ms var(--ease-out), color 140ms var(--ease-out);
}
.cmd-item-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cmd-item.is-selected, .cmd-item:hover { background: var(--bg-surface-hover); color: var(--text); }
.cmd-item-kind { font-size: 0.8rem; color: var(--text-muted); white-space: nowrap; flex-shrink: 0; }
.cmd-empty { padding: 20px; text-align: center; font-size: 0.86rem; color: var(--text-muted); }
.cmd-foot { padding: 9px 18px; border-top: 1px solid var(--line); display: flex; justify-content: space-between; font-size: 0.8rem; color: var(--text-muted); }
</style>
