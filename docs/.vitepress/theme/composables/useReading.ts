import { reactive, ref } from 'vue'
import { inBrowser } from 'vitepress'

export interface ArticleChromeState {
  active: boolean
  revealed: boolean
  title: string
  section: string
  progress: number
}

export interface ReadingBookmark {
  slug: string
  sectionId: string
  sectionTitle: string
  progress: number
  updatedAt: number
}

const BOOKMARKS_KEY = 'steve0v0-reading-bookmarks-v1'

const articleChrome = reactive<ArticleChromeState>({
  active: false,
  revealed: false,
  title: '',
  section: '',
  progress: 0
})

const bookmarksMap = ref<Record<string, ReadingBookmark>>({})
const visitedLists = new Set<string>()
let bookmarksLoaded = false

function readStorageBookmarks(): Record<string, ReadingBookmark> {
  if (!inBrowser) return {}
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object') return parsed as Record<string, ReadingBookmark>
  } catch {}
  return {}
}

function writeStorageBookmarks(next: Record<string, ReadingBookmark>) {
  if (!inBrowser) return
  try {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next))
  } catch {}
}

export function loadReadingBookmarks(): Record<string, ReadingBookmark> {
  if (!inBrowser) return {}
  const data = readStorageBookmarks()
  bookmarksMap.value = data
  bookmarksLoaded = true
  return data
}

export function saveReadingBookmark(entry: Omit<ReadingBookmark, 'updatedAt'>) {
  if (!inBrowser || !entry.slug || !entry.sectionId) return
  if (!bookmarksLoaded) loadReadingBookmarks()
  const next: Record<string, ReadingBookmark> = {
    ...bookmarksMap.value,
    [entry.slug]: {
      ...entry,
      updatedAt: Date.now()
    }
  }
  bookmarksMap.value = next
  writeStorageBookmarks(next)
}

export function clearReadingBookmark(slug: string) {
  if (!inBrowser || !slug) return
  if (!bookmarksLoaded) loadReadingBookmarks()
  if (!(slug in bookmarksMap.value)) return
  const next = { ...bookmarksMap.value }
  delete next[slug]
  bookmarksMap.value = next
  writeStorageBookmarks(next)
}

export function setArticleChrome(patch: Partial<ArticleChromeState>) {
  Object.assign(articleChrome, patch)
}

export function resetArticleChrome() {
  articleChrome.active = false
  articleChrome.revealed = false
  articleChrome.title = ''
  articleChrome.section = ''
  articleChrome.progress = 0
}

export function hasVisitedList(key: string): boolean {
  return visitedLists.has(key)
}

export function markVisitedList(key: string) {
  visitedLists.add(key)
}

export function useReading() {
  return {
    articleChrome,
    bookmarksMap,
    loadReadingBookmarks,
    saveReadingBookmark,
    clearReadingBookmark,
    setArticleChrome,
    resetArticleChrome,
    hasVisitedList,
    markVisitedList
  }
}
