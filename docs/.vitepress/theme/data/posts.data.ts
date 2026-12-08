import { createContentLoader } from 'vitepress'

export interface PostItem {
  title: string
  url: string
  slug: string
  date: string
  category: 'tech' | 'life' | string
  series: string | null
  tags: string[]
  excerpt: string
  summary: string
  pinned: boolean
  views: number
  words: number
  readMin: number
}

declare const data: PostItem[]
export { data }

export default createContentLoader('posts/*.md', {
  includeSrc: true,
  transform(raw): PostItem[] {
    return raw
      .filter((page) => !page.url.endsWith('/posts/') && !page.frontmatter.draft)
      .map(({ url, frontmatter, src }) => {
        const body = (src || '').replace(/^---[\s\S]*?---\s*/, '')
        const zh = (body.match(/[\u4e00-\u9fff]/g) || []).length
        const en = (body.match(/[a-zA-Z0-9_]+/g) || []).length
        const computedWords = zh + en
        const words = Number(frontmatter.words) || computedWords
        const readMin = Number(frontmatter.readMin) || Math.max(2, Math.round(words / 420))
        const slug = url.replace(/^\/posts\//, '').replace(/\/$/, '').replace(/\.html$/, '')
        const rawDate = frontmatter.date instanceof Date
          ? frontmatter.date.toISOString().slice(0, 10)
          : String(frontmatter.date || '').slice(0, 10)

        return {
          title: String(frontmatter.title || slug),
          url,
          slug,
          date: rawDate,
          category: String(frontmatter.category || 'tech'),
          series: frontmatter.series ? String(frontmatter.series) : null,
          tags: Array.isArray(frontmatter.tags) ? frontmatter.tags.map(String) : [],
          excerpt: String(frontmatter.excerpt || frontmatter.summary || ''),
          summary: String(frontmatter.summary || frontmatter.excerpt || ''),
          pinned: Boolean(frontmatter.pinned),
          views: Number(frontmatter.views) || 0,
          words,
          readMin
        }
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.views - a.views)
  }
})
