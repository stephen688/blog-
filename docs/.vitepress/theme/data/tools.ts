export type ModelGroup = 'core' | 'daily' | 'milestone'

interface ToolModel {
  name: string
  vendor: string
  group: ModelGroup
  featured: boolean
  icons: string[]
  role: string
  summary: string
  note: string
  tags: string[]
  art?: string
}

export const toolModels: ToolModel[] = [
  {
    name: 'GPT 6.2 sol',
    vendor: 'OpenAI · via Codex CLI',
    group: 'core',
    featured: true,
    icons: [
      'openai'
    ],
    role: '工程主力',
    summary: '深度推理、复杂后端实现、重型方案排雷与提交前独立终审。',
    note: '遇到复杂业务逻辑、并发边界和隐蔽状态坑时最稳。让它做独立 Review 或方案排雷，经常一眼抓出我自己扫漏的硬伤，是最踏实的后台工程引擎。',
    tags: [
      '方案排雷',
      '复杂后端',
      'TDD 闭环',
      '跨模型终审'
    ],
    art: 'codex-color'
  },
  {
    name: 'Gemini 4 Neon',
    vendor: 'Google · via Antigravity',
    group: 'core',
    featured: true,
    icons: [
      'gemini-color'
    ],
    role: '总指挥主力',
    summary: '需求对齐、全局编排、前端审美与 UI 落地、长上下文与多模态理解。',
    note: '前端审美、交互直觉和超长上下文梳理非常顺手。从零打磨这个博客的 Yohaku 视觉原型、读全仓文档再拆任务，反应快且沟通自然，妥妥的哈基米总指挥。',
    tags: [
      '前端审美 UI',
      '需求对齐',
      '长上下文',
      '多模态'
    ],
    art: 'gemini-cat'
  },
  {
    name: 'DeepSeek V4.1',
    vendor: 'DeepSeek · 大肥鱼',
    group: 'daily',
    featured: false,
    icons: [
      'deepseek-color'
    ],
    role: '日常高频',
    summary: '算法思路拆解、学习复盘总结、中文技术文档与轻量问答。',
    note: '中文表达自然不端着，思考链路清晰直给，关键是成本极友好。平时整理课程笔记、推演后端八股和日常问答几乎零负担，性价比拉满的大肥鱼。',
    tags: [
      '学习复盘',
      '算法推演',
      '高性价比'
    ],
    art: 'deepseek-whale'
  },
  {
    name: 'Claude Opus 4.6',
    vendor: 'Anthropic',
    group: 'milestone',
    featured: false,
    icons: [
      'claude-color'
    ],
    role: '里程碑',
    summary: '长链路自主编码、高完成度重构与复杂需求端到端推进。',
    note: '最早让我真切感到 Agent 2.0 时代的跨时代模型——很多复杂需求不再需要人工反复缝缝补补，交代清边界和验收标准，自己就能沉下心跑通闭环。',
    tags: [
      'Agent 2.0 启蒙',
      '长链路重构',
      '高完成度'
    ]
  },
  {
    name: 'Qwen / Kimi',
    vendor: 'Alibaba · Moonshot',
    group: 'daily',
    featured: false,
    icons: [
      'qwen-color',
      'kimi-color'
    ],
    role: '轻量副驾',
    summary: 'Trae CN 里的零排队日常编码、基础组件补全与快速资料查询。',
    note: '在 Trae 里基本不用排队，写写日常基础代码、改个小组件或者查一段配置随叫随到，当作无负担的轻量副驾特别顺手。',
    tags: [
      '零排队响应',
      '基础编码',
      'via Trae CN'
    ]
  }
]

export const toolAgents = [
  {
    name: 'Antigravity',
    role: '前台总指挥 · UI 与编排中枢',
    description: '我的唯一对人主窗口。负责快速扫仓摸底、用 grill-me 对齐需求、落盘方案、画网页 UI 原型、调浏览器实测，并统一验收后台产出。',
    icon: 'antigravity-color',
    pairing: 'Gemini 4 Neon',
    pairingIcons: [
      'gemini-color'
    ],
    scene: '全链路统筹 · 前端视觉'
  },
  {
    name: 'Codex CLI',
    role: '后台工程专才 · 独立审查',
    description: '通过 codex_bridge.py 后台异步接施工单运行。专啃 L 级方案排雷、成块独立后端实现、TDD 单测与提交前跨模型终审，兜住工程底线。',
    icon: 'codex-color',
    pairing: 'GPT 6.2 sol',
    pairingIcons: [
      'openai'
    ],
    scene: '排雷 · 后端 · Review'
  },
  {
    name: 'WorkBuddy',
    role: '桌面通用协作 · 职场效率伙伴',
    description: '跳出纯代码仓库之后的日常桌面 Agent。用来整理学习资料、处理文档与轻量办公协作，把 Agent 能力自然延展到编程之外的日常节奏里。',
    icon: 'workbuddy',
    pairing: 'Multi-Model',
    pairingIcons: [
      'tencent-color'
    ],
    scene: '文档整理 · 桌面协作'
  },
  {
    name: 'Trae',
    role: '轻量 AI IDE · 随时起手',
    description: '打开轻快、低摩擦的日常编辑器。写小脚本、改几行基础代码或顺手浏览仓库结构时，配合零排队的 Qwen / Kimi 随手就能搞定。',
    icon: 'trae-color',
    pairing: 'Qwen / Kimi',
    pairingIcons: [
      'qwen-color',
      'kimi-color'
    ],
    scene: '轻量编码 · 快速试错'
  }
]
