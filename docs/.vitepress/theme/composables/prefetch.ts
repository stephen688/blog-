import type { Component } from 'vue'

export type PrefetchKey = 'shelf' | 'about' | 'moments' | 'map' | 'projects' | 'tools'

export const ASYNC_LOADERS: Record<PrefetchKey, () => Promise<{ default: Component }>> = {
  shelf: () => import('../components/ShelfPage.vue'),
  about: () => import('../components/AboutPage.vue'),
  moments: () => import('../components/MomentsPage.vue'),
  map: () => import('../components/TravelMapPage.vue'),
  projects: () => import('../components/ProjectsPage.vue'),
  tools: () => import('../components/ToolsPage.vue')
}

const warmed = new Set<PrefetchKey>()

export function prefetchPage(key: string) {
  if (!(key in ASYNC_LOADERS)) return
  const k = key as PrefetchKey
  if (warmed.has(k)) return
  warmed.add(k)
  ASYNC_LOADERS[k]().catch(() => {
    warmed.delete(k)
  })
}
