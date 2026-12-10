export interface ProjectItem {
  id: number
  name: string
  description: string
  githubUrl: string
  techTags: string[]
  actionLabel: string
}

export interface TimelineItem {
  date: string
  title: string
  description: string
}

export interface SkillItem {
  name: string
  value: number
  detail: string
}

export interface MusingItem {
  text: string
  meta: string
}

export interface DeskItem {
  name: string
  tag: string
  note: string
}

export interface SeriesMeta {
  id: string
  name: string
  desc: string
}

export const CATEGORY_LABELS: Record<string, string> = {
  all: '全部',
  tech: '技术',
  life: '生活'
}

export const SERIES_LIST: SeriesMeta[] = [
  {
    id: 'agent-workflow',
    name: 'AI Coding 与 Agent 实践',
    desc: 'Skill 拆解、工作流设计与 Agent 时代思考'
  },
  {
    id: 'fullstack-build',
    name: '全栈工程实战',
    desc: '从 0 到 1 的全栈社区架构与落地记录'
  },
  {
    id: 'campus-notes',
    name: '大学成长与学习志',
    desc: '校园沉淀、学习方法与广州日常足迹'
  }
]

/**
 * Real personal data sourced from steve0v0的小屋 (site.ts + steve0v0.me public API).
 */
export const GISCUS_CONFIG = {
  repo: 'stephen688/blog-' as `${string}/${string}`,
  repoId: '',
  category: 'Announcements',
  categoryId: '',
  mapping: 'pathname',
  lang: 'zh-CN'
}

export const SITE_DATA = {
  name: 'steve0v0',
  avatar: 'https://raw.githubusercontent.com/stephen688/blog-images/refs/heads/main/images/blog-v2-avatar.webp',
  motto: '我们都有光明的未来',
  profession: 'Full-Stack Engineer · AI Agent Explorer · Guangzhou',
  professionZh: '全栈开发 · AI Agent 探索者',
  location: '广州',
  email: '6715425@qq.com',
  githubUrl: 'https://github.com/stephen688',
  wechatOfficial: 'CodeInLife',
  bilibili: 'steve0v0',
  rednote: '余念已安',
  estYear: 2025,
  heroTokens: ['AI Agents', 'Spring Boot', 'Vue 3', 'RAG Systems'],
  techMarquee: [
    'Java',
    'Spring Boot',
    'MySQL',
    'Redis',
    'FastAPI',
    'Vue 3',
    'TypeScript',
    'VitePress',
    'AI Agents',
    'RAG',
    'MCP',
    'Docker',
    'Linux'
  ],
  skills: [
    { name: 'Backend', value: 70, detail: 'Java / Spring Boot / FastAPI' },
    { name: 'DevOps', value: 50, detail: 'Docker / Linux / Git' },
    { name: 'AI Agent', value: 46, detail: 'Prompt / Context / RAG / Skill' },
    { name: 'Frontend', value: 28, detail: 'HTML / CSS / TypeScript / Vue 3' },
    { name: 'Design', value: 24, detail: 'Figma / UI / UX' }
  ] as SkillItem[],
  timeline: [
    {
      date: '2026.07 至今',
      title: 'AI Agent 探索',
      description: '研究 Prompt 设计、Tool 调用、RAG 链路、多 Agent 协作、Skill 优化与 Context 管理。'
    },
    {
      date: '2026.04',
      title: '全栈项目实战',
      description: '从 0 到 1 搭建 QuantaCommunity 前后端，熟悉完整全栈开发与交付流程。'
    },
    {
      date: '2025.10',
      title: 'Java SE + Spring Boot',
      description: '入坑 Java，系统学习 Java 基础、Spring 生态与后端开发流程。'
    },
    {
      date: '2025.07',
      title: '入坑编程',
      description: '用 C 第一次跑通 Hello World，开始将代码融入生活。'
    }
  ] as TimelineItem[],
  projects: [
    {
      id: 1,
      name: '问学 Agent · AI 学习助手',
      description:
        '面向大学生的智能学习助手，融合 RAG 与多源知识检索。支持 B 站视频解析、字幕转写、关键帧识别与智能笔记生成，通过苏格拉底式对话和自定义出题构建学习闭环。',
      githubUrl: 'https://github.com/stephen688/wenxue_agent',
      techTags: ['FastAPI', 'Vue 3', 'RAG', 'AI Agent'],
      actionLabel: 'repo →'
    },
    {
      id: 2,
      name: 'QuantaCommunity · 校友联络平台',
      description:
        'Quanta 校园校友社区平台，包含微信小程序、管理后台与 Java 后端。支持内容发布、AI 智能搜索、实时消息和个人主页等社区能力。',
      githubUrl: 'https://github.com/stephen688/QuantaCommunity',
      techTags: ['Spring Boot', 'Vue 3', '微信小程序', 'Spring AI'],
      actionLabel: 'repo →'
    },
    {
      id: 3,
      name: 'GDUFS Skill · 广外新生服务',
      description:
        '面向广东外语外贸大学新生的信息查询 Skill，覆盖校区、专业、招生与校园生活。内置本地 JSON 知识库和 7 个查询工具，无需服务器即可运行。',
      githubUrl: 'https://github.com/stephen688/GDUFS_skill',
      techTags: ['Node.js', 'MCP Skill', 'JSON', 'Agent'],
      actionLabel: 'repo →'
    }
  ] as ProjectItem[],
  // Real public moments selected from steve0v0.me /api/moments
  musings: [
    {
      text: '重磅发布：个人博客小程序 1.01 版本。虽历经波折，也是第一次跑完了域名服务器到备案的完整流程。',
      meta: '2026-10-04 · 广州'
    },
    {
      text: '喜欢这种只有代码和健身的生活。',
      meta: '2026-10-01 · 广州'
    },
    {
      text: 'Quanta 杯结算。开弓没有回头箭，依旧相信我们都有光明的未来。',
      meta: '2026-06-17 · 广州'
    }
  ] as MusingItem[],
  // Curated desk & tools (cabin has no dedicated desk table; editable anytime)
  desk: [
    {
      name: 'Antigravity + Codex CLI',
      tag: '主力工具',
      note: '前端编排与方案排雷分工明确，目前最顺手的协作流。'
    },
    {
      name: '《数据密集型应用系统设计》',
      tag: '案头常翻',
      note: '做后端架构与数据一致性思考前常翻的经典。'
    },
    {
      name: '大明王朝 1566',
      tag: '高分重温',
      note: '书剧志剧集卷首，闲暇时翻两集依然耐看。'
    }
  ] as DeskItem[]
}
