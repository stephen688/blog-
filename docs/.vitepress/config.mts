import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, createContentLoader } from 'vitepress'

const SITE_URL = 'https://stephen688.github.io/blog-'

function getDraftPostExcludes(): string[] {
  const postsDir = fileURLToPath(new URL('../posts', import.meta.url))
  if (!fs.existsSync(postsDir)) return []
  return fs
    .readdirSync(postsDir)
    .filter((file) => file.endsWith('.md') && file !== 'index.md')
    .filter((file) => {
      const content = fs.readFileSync(path.join(postsDir, file), 'utf8')
      const fm = content.match(/^---\r?\n([\s\S]*?)\r?\n---/)
      return Boolean(fm && /^\s*draft\s*:\s*true\s*$/m.test(fm[1]))
    })
    .map((file) => `posts/${file}`)
}

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

const antiFlashScript = `(function(){try{var t=localStorage.getItem('steve0v0-theme');var theme=t==='light'?'light':'dark';var a=localStorage.getItem('steve0v0-ambient');var r=document.documentElement;r.setAttribute('data-theme',theme);r.classList.toggle('dark',theme==='dark');if(a==='off')r.setAttribute('data-ambient','off');}catch(e){}})();`

export default defineConfig({
  lang: 'zh-CN',
  title: 'steve0v0',
  description: '全栈开发 · AI Agent 探索者，记录工程实践与生活思考。',
  base: '/blog-/',
  srcExclude: ['plans/**', ...getDraftPostExcludes()],
  cleanUrls: true,
  appearance: false,
  lastUpdated: false,
  sitemap: {
    hostname: SITE_URL + '/'
  },
  head: [
    ['link', { rel: 'icon', type: 'image/webp', href: 'https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-avatar.webp' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    [
      'link',
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500&family=JetBrains+Mono:wght@400;500&family=Noto+Sans+SC:wght@300;400;500&family=Noto+Serif+SC:wght@400;500&display=swap'
      }
    ],
    ['script', {}, antiFlashScript]
  ],
  markdown: {
    theme: {
      light: 'github-light',
      dark: 'vitesse-dark'
    }
  },
  async buildEnd(siteConfig) {
    const rawPosts = await createContentLoader('posts/*.md', {
      excerpt: false
    }).load()

    const posts = rawPosts
      .filter((p) => !p.url.endsWith('/posts/') && !p.frontmatter.draft)
      .sort((a, b) => String(b.frontmatter.date || '').localeCompare(String(a.frontmatter.date || '')))

    const itemsXml = posts
      .map((p) => {
        const title = escapeXml(p.frontmatter.title || '无题')
        const link = `${SITE_URL}${p.url}`
        const desc = escapeXml(p.frontmatter.summary || p.frontmatter.excerpt || '')
        const pubDate = p.frontmatter.date ? new Date(p.frontmatter.date).toUTCString() : new Date().toUTCString()
        return [
          '    <item>',
          `      <title>${title}</title>`,
          `      <link>${link}</link>`,
          `      <guid>${link}</guid>`,
          `      <pubDate>${pubDate}</pubDate>`,
          `      <description>${desc}</description>`,
          '    </item>'
        ].join('\n')
      })
      .join('\n')

    const rss = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<rss version="2.0">',
      '  <channel>',
      '    <title>steve0v0 · 文稿</title>',
      `    <link>${SITE_URL}/</link>`,
      '    <description>全栈开发 · AI Agent 探索者，记录工程实践与生活思考。</description>',
      '    <language>zh-CN</language>',
      itemsXml,
      '  </channel>',
      '</rss>',
      ''
    ].join('\n')

    fs.writeFileSync(path.join(siteConfig.outDir, 'rss.xml'), rss, 'utf8')
  }
})
