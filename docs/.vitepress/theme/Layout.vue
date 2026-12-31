<script setup lang="ts">
import { defineAsyncComponent, onMounted } from 'vue'
import { useData, withBase } from 'vitepress'
import { useTheme } from './composables/useTheme'
import AmbientCanvas from './components/AmbientCanvas.vue'
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'
import CommandPalette from './components/CommandPalette.vue'
import LinkPreviewCard from './components/LinkPreviewCard.vue'
import ToastBar from './components/ToastBar.vue'
import HomePage from './components/HomePage.vue'
import PostsIndexPage from './components/PostsIndexPage.vue'
import ArticlePage from './components/ArticlePage.vue'
import PageLoadingPulse from './components/PageLoadingPulse.vue'
import { ASYNC_LOADERS } from './composables/prefetch'

function lazyPage(loader: () => Promise<{ default: any }>) {
  return defineAsyncComponent({
    loader,
    loadingComponent: PageLoadingPulse,
    delay: 80
  })
}

const ShelfPage = lazyPage(ASYNC_LOADERS.shelf)
const AboutPage = lazyPage(ASYNC_LOADERS.about)
const MomentsPage = lazyPage(ASYNC_LOADERS.moments)
const TravelMapPage = lazyPage(ASYNC_LOADERS.map)
const ProjectsPage = lazyPage(ASYNC_LOADERS.projects)
const ToolsPage = lazyPage(ASYNC_LOADERS.tools)

const { frontmatter, page } = useData()
const { initThemeState } = useTheme()

onMounted(() => {
  initThemeState()
})
</script>

<template>
  <div class="yohaku-root">
    <AmbientCanvas />
    <div class="film-grain" aria-hidden="true" />
    <SiteHeader />

    <HomePage v-if="frontmatter.layout === 'home'" />

    <PostsIndexPage v-else-if="frontmatter.layout === 'posts'" />

    <ShelfPage v-else-if="frontmatter.layout === 'shelf'" />

    <MomentsPage v-else-if="frontmatter.layout === 'moments'" />

    <TravelMapPage v-else-if="frontmatter.layout === 'map'" />

    <ProjectsPage v-else-if="frontmatter.layout === 'projects'" />

    <ToolsPage v-else-if="frontmatter.layout === 'tools'" />

    <AboutPage v-else-if="frontmatter.layout === 'about'" />

    <main v-else-if="page.isNotFound" class="placeholder-stage">
      <h1>404 · 页面走失在留白里</h1>
      <a :href="withBase('/')" class="placeholder-back">← 返回首页</a>
    </main>

    <ArticlePage v-else />

    <SiteFooter />
    <CommandPalette />
    <LinkPreviewCard />
    <ToastBar />
  </div>
</template>

<style scoped>
.yohaku-root {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.placeholder-stage {
  position: relative;
  z-index: 2;
  max-width: 720px;
  margin: 0 auto;
  padding: 156px 24px 96px;
  flex: 1;
}
.placeholder-stage h1 {
  font-family: var(--font-serif);
  font-size: 1.8rem;
  font-weight: 500;
  margin-bottom: 12px;
}
.placeholder-stage p {
  color: var(--text-secondary);
  margin-bottom: 24px;
}
.placeholder-back {
  color: var(--accent);
  font-size: 0.9rem;
}
.temp-article-stage {
  position: relative;
  z-index: 2;
  max-width: 760px;
  width: 100%;
  margin: 0 auto;
  padding: 120px 24px 72px;
  flex: 1;
}
.temp-article-head {
  padding-bottom: 24px;
  border-bottom: 1px solid var(--line);
  margin-bottom: 32px;
}
.temp-article-head h1 {
  font-family: var(--font-serif);
  font-size: clamp(1.7rem, 2.8vw, 2.2rem);
  font-weight: 500;
  line-height: 1.35;
  margin: 14px 0 8px;
}
.temp-article-meta {
  font-size: 0.86rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}
.temp-prose {
  font-size: 15px;
  line-height: 1.84;
  color: var(--text-prose);
}
.temp-prose :deep(h2),
.temp-prose :deep(h3) {
  font-family: var(--font-serif);
  font-weight: 500;
  color: var(--text);
  margin: 1.8em 0 0.7em;
}
.temp-prose :deep(p) { margin: 1.1em 0; }
.temp-prose :deep(img) { max-width: 100%; border-radius: 8px; margin: 1.2em 0; }
.temp-prose :deep(blockquote) {
  border-left: 2px solid var(--accent);
  padding: 6px 16px;
  color: var(--text-secondary);
  margin: 1.4em 0;
}
</style>
