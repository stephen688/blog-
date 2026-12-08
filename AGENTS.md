# AGENTS.md — steve0v0 静态博客（`D:\blog-v2` · `stephen688/blog-`）

> 本文件是 AI 编码智能体（Antigravity 主力 + 按需轻量 Codex）在 `D:\blog-v2`（远程 `stephen688/blog-`）内工作的操作契约。
> 适用范围：本仓库根目录及全部子目录；具体依赖版本、配置参数以 `package.json`、`docs/.vitepress/config.mts` 及当前源码为准，本文件只维护稳定不变量、命令入口与协作边界。

---

## 0. 最高优先级红线（不可违背）

1. **视觉体系锁定「Yohaku × steve0v0」**：不得偏离已定稿的四页原型（首页、文稿目录、文章阅读页、书剧志）的设计语言；禁止私自引入花哨渐变卡片、硬阴影、霓虹光效或厚重 SaaS 筛选栏。
2. **Markdown / 数据文件即唯一事实源**：文稿目录、专栏、标签索引、年度写作节律与构建期摘要必须由 VitePress 构建期数据加载器（`createContentLoader`）从 Markdown Frontmatter 自动派生，禁止在页面组件里手写重复的静态文章列表。
3. **纯静态零服务器约束**：面向 GitHub Pages 静态托管，**禁止引入自建后端、数据库或运行时代理服务**。所有图片与书剧志封面必须以仓库静态资源（`docs/public/` 本地化资产）或免防盗链图床提供，严禁直链触发 `403/418` 破图。
4. **子路径部署安全（已核实）**：本仓源码经 `.github/workflows/deploy.yml` 使用官方 `actions/deploy-pages` 零密钥发布到本仓 GitHub Pages，线上路径为 `/blog-/`（VitePress `base: '/blog-/'`；如日后绑自定义域名再统一改为 `'/'`）。所有站内跳转与静态资源必须兼容 `base`（使用 `withBase()` 或相对路由），禁止裸写根路径 `/avatar.jpg` 导致线上 404。
5. **禁止过度拆 task 与过度测试**：按可独立验收的页面或能力推进，不为静态排版、文案或配色机械补写海量单测/快照测试；前端改动以 **真实 `pnpm build` + `pnpm preview` 浏览器深浅双色与移动端实测** 为核心验收标准。
6. **秘密不进仓库，推送必须授权**：API Key、`DEPLOY_TOKEN`、私人未公开草稿或个人资料严禁写入源码或 Git 提交；**未经用户明确指令，禁止 `git push` 或触发线上部署**。

---

## 1. 项目概况与目标骨架

- **本地工作根目录**：`D:\blog-v2`（与旧版 `D:\blog-` 完全隔离，严禁误改 `D:\blog-`）
- **源码仓库**：`https://github.com/stephen688/blog-`（`main`）
- **静态发布目标**：`stephen688/blog-` GitHub Pages（由 `.github/workflows/deploy.yml` 零密钥发布 `docs/.vitepress/dist` 至 `https://stephen688.github.io/blog-/`）

基于 **VitePress + Vue 3 + TypeScript** 构建的个人静态出版与写作站，覆盖四块核心体验：

- **首页（`/`）**：极简沉浸开屏 + 非对称近期笔墨与碎念 + 代表项目 + 极客终端/关于 + 裁切线页脚。
- **文稿目录（`/posts/`）**：Innei 非对称双栏 + 置顶主荐 + 「摘录 / 编年」双视图 + 内联 `/` 实时检索与摘要速览 + 右侧专栏/单色标签/年度写作节律。
- **文章阅读页（`/posts/<slug>`）**：`15px / ~720px` 正文行宽 + `850px` 宽幅交互图表/代码块 + 余白分屏伴读（TL;DR / 架构缩略 / 问答）+ 滚轮点赞 + 划词/段落引用交互 + 深浅主题与专注模式。
- **书剧志（`/shelf/`）**：豆瓣高分书籍与剧集分五卷陈列 + 非对称主荐展台 + 小巧精装封面墙 + 「案台 / 编年」双版式 + 桌面居中纸面弹窗 / 移动端 Bottom Sheet。

### 目标目录骨架（以实际落盘为准）

```text
D:\blog-v2\
├─ docs/
│  ├─ .vitepress/
│  │  ├─ config.mts                  # 站点配置、base: '/blog-/'、Markdown 与构建钩子
│  │  └─ theme/
│  │     ├─ index.ts                 # 自定义主题入口（覆盖 Layout 与全局组件）
│  │     ├─ styles/                  # Yohaku tokens、排版与基础样式
│  │     ├─ composables/             # 主题切换、快捷键、WebGL 背景、滚动进度
│  │     ├─ data/                    # *.data.ts（createContentLoader 构建期派生数据）
│  │     └─ components/              # 顶栏、页脚、命令面板、四页核心视图组件
│  ├─ posts/                         # Markdown 文稿（含标准 Frontmatter）
│  ├─ shelf/                         # 书剧志页面入口与静态数据
│  ├─ public/                        # 头像、站点图标、本地化封面等静态资源
│  └─ index.md                       # 首页入口
├─ scripts/                          # 一次性辅助脚本（如封面静态化补齐）
├─ .github/workflows/deploy.yml      # 自动构建并零密钥发布到 GitHub Pages
├─ package.json
└─ AGENTS.md
```

---

## 2. 本机工具链与常用命令

- **已核实环境**：Node `v24.15.0` · pnpm `11.0.8` · Git `2.52.0`（Windows PowerShell 5.1）。
- **包管理约定**：统一使用 `pnpm`（保持唯一锁文件 `pnpm-lock.yaml`，不混用 `npm`/`yarn`）。
- **核心命令**（初始化后以 `package.json` 实际脚本为准）：
  - 安装依赖：`pnpm install`
  - 本地开发：`pnpm dev`（VitePress dev server）
  - 生产构建：`pnpm build`（**每次改动后必跑的核心硬门禁**，校验 Vue/TS 编译、dead links 与 SSG 静态输出）
  - 本地预览构建产物：`pnpm preview`（浏览器验收优先验 `build + preview` 产物，防止仅 dev 正常而 SSG 水合报错）
  - 类型检查：`pnpm typecheck`（`vue-tsc --noEmit`，按需在改动 TS/数据契约后执行）
- **Windows PowerShell 防坑**：
  - 禁用 `&&`，串行命令改用 `; if ($LASTEXITCODE -eq 0) { ... }`。
  - 涉及路径拼接或构建脚本时兼容 Windows 反斜杠与 UTF-8 编码。

---

## 3. 设计与工程不可破坏规则（Invariants）

### 3.1 Yohaku 视觉与排版铁律
- **色彩**：暗色底 `#1c1c1e` / 纸面浅色底 `#fefdfa`，三级中性灰建立层级；单暖金强调色（暗 `#cfa25f` / 亮 `#9c6900`）覆盖面积 `≤ 5%`，只用于手绘弧线当前态、阅读进度细线、置顶/引用左竖线与核心交互态。
- **字重与字体**：中文标题、正文加粗与小标题**封顶 `font-weight: 500`**（禁用 `600/700` 伪粗体）；仅使用 Serif / Sans / Mono 三套语义字体角色，数字统一 `font-variant-numeric: tabular-nums`。
- **层次与动效**：使用 `1px` 细线或微弱阴影表达深度，禁用重投影与嵌套卡片套卡片；CSS `transition` 显式写明属性（禁止 `transition: all`）；必须完整响应 `@media (prefers-reduced-motion: reduce)`。
- **响应式与无障碍**：桌面 `1440×900`（深/浅双色）与移动端 `390×844` 均必须 **零横向溢出**；桌面弹窗与移动端 Bottom Sheet 遵循分离约定；全局快捷键（`⌘K`、`/`、`1`/`2`、`ESC`）不得劫持输入框正常输入。

### 3.2 VitePress / SSG 硬约束
- **SSR 安全**：`window`、`document`、`localStorage`、WebGL Canvas、View Transitions API 仅允许在 `onMounted` / `inBrowser` 分支执行，确保 `vitepress build` 静态渲染零报错、零水合错位（hydration mismatch）。
- **内容契约稳定**：文稿 Frontmatter 字段（`title`、`date`、`category`、`series`、`tags`、`excerpt`、`summary`、`pinned`、`draft`）保持统一规范，改动字段需同步更新 `posts.data.ts` 与相关页面组件。
- **主题状态同步**：深浅外观与微粒开关持久化到 `localStorage`，并在首屏挂载前注入防闪烁脚本，避免深色模式刷新时白屏闪一下。

---

## 4. 轻量工作流（AGY 主力，极简 Codex）

本项目为纯前端静态博客工程，不涉及后端服务，**覆写全局双模型协作总纲中的 Codex 频次要求**，采用「**AGY 全程主攻、Codex 仅在关键节点按需兜底**」模式：

### 4.1 分级与分工
- **S 级（绝大多数日常任务，纯 AGY 直接闭环）**：页面组件开发、样式精调、动效、响应式修复、文章与书剧志数据接入、GitHub Actions 配置、单点 Bug 修复 → **全程 AGY 直接完成并验证，不调用 Codex**。
- **M 级（跨多页主题结构或数据管道改动，纯 AGY 为主）**：对话内列 4 行规格（目标、范围、验收点、验证命令）→ AGY 实现 → `pnpm build` + 浏览器实测 → 仅当改动复杂或用户明确要求时，才调用一次只读 `codex_bridge.py review --auto-diff`。
- **L 级（仅限大里程碑：首次脚手架架构拍板、大规模数据契约重构、整站上线前终审）**：先落盘简明计划经用户确认 → 可按需走一次 `plan-review` 或发版前 `review`；**绝不在日常页面迭代中频繁派发 Codex 写代码或每步做审查**。

### 4.2 执行纪律
1. **先拍板再大改**：涉及整体架构、目录结构、Frontmatter 契约或大范围重构前，先给简明计划获用户确认再动手。
2. **验证区分「构建通过」与「实测通过」**：
   - `pnpm build` 绿灯只证明编译与 SSG 无报错；
   - UI 与交互改动必须在 `pnpm preview` 上实测 **桌面 `1440×900`（深/浅双色）+ 移动端 `390×844`**，确认零控制台报错、零破图、零横向溢出。
3. **2 轮熔断**：同一视觉或水合/构建问题连续修 2 轮未收敛时暂停，汇总根因与备选方案交用户裁决。
4. **4 句话交付**：每次完成交付简要说明「改了什么、验了什么（区分 build 与浏览器实测）、有无遗留问题、下一步建议」。

---

## 5. Git 与发布约定

- 仅在 `D:\blog-v2` 根目录执行 Git 操作，绝不跨仓干扰 `D:\blog-` 或桌面其他项目（如旧版小程序小屋）。
- 使用 Conventional Commits：`feat:`、`fix:`、`style:`、`content:`、`docs:`、`chore:`。
- `.gitignore` 必须排除 `node_modules/`、`docs/.vitepress/dist/`、`docs/.vitepress/cache/`、`.DS_Store` 及本地临时日志。
- 未经用户明确要求，**不自动 `git push` 或触发线上部署**。
