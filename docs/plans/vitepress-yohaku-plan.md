# `D:\blog-v2` VitePress 静态博客落地计划

> **目标**：将已定稿的四页原型（首页、文稿目录、文章阅读页、书剧志）1:1 落成基于 **VitePress + Vue 3 + TypeScript** 的纯静态个人博客，零服务器依赖，支持推送到 `stephen688/blog-` 后自动构建发布到 `stephen688/blog-pages`（`/blog-pages/`）。
> **协作模式**：按 [AGENTS.md](file:///D:/blog-v2/AGENTS.md) 执行——全程 **AGY 主力闭环**，仅在 Phase 4 整站收口前按需做 1 次只读 Codex 终审。

---

## 一、关键技术决策（先拍板）

1. **纯静态自定义主题架构**：
   - 使用 VitePress 1.x + Vue 3 + TypeScript + `pnpm`。
   - 完全接管 `theme/Layout.vue`，按页面 `frontmatter.layout` 分发四套定稿视图：`home`（首页）、`posts`（文稿目录）、`shelf`（书剧志）、默认 `doc`（文章阅读页），避免 VitePress 默认文档主题 CSS 污染 Yohaku 纸面排版。
   - 所有静态资源与路由统一走 `withBase()`，在 `config.mts` 锁定 `base: '/blog-pages/'`（日后绑自定义域名只需改这一行）。
2. **Markdown Frontmatter 作为唯一事实源（`posts.data.ts`）**：
   - 每篇文章放在 `docs/posts/<slug>.md`，Frontmatter 统一包含：`title`、`date`、`category`（`backend` / `agent` / `essay`）、`series`、`tags`、`excerpt`、`summary`、`pinned`、`readMin`、`words`、`views`（可选初始热度）。
   - `docs/.vitepress/theme/data/posts.data.ts` 通过 `createContentLoader('posts/*.md')` 在构建期自动生成文章列表、字数与阅读时长估算、专栏统计、标签统计与年度写作节律，**首页近期笔墨、文稿目录、命令面板 `⌘K` 和文章上下篇共享同一份构建期数据**。
3. **书剧志 200 张封面静态化（彻底零代理、零 418 破图）**：
   - 将现有已缓存的 176 张豆瓣真实封面直接迁入 `docs/public/covers/`，并用一次性脚本补齐剩余 ~24 张（同时保留每册封面主色 `washRgb` 与色相 `hue` 静态字段），彻底告别本地 `/douban-img` 代理，上线 GitHub Pages 后毫秒级加载且零防盗链报错。
4. **首屏防闪烁与 SSR 安全**：
   - 在 `config.mts` 的 `head` 注入极简内联脚本，在首屏绘制前从 `localStorage` 恢复 `data-theme`（默认 `dark`）与 `data-ambient`。
   - `WebGL` 星尘背景、`View Transitions` 圆形切换、全局快捷键（`⌘K` / `/` / `1` / `2` / `R` / `ESC`）与滚动进度细线全部封装在 `composables/` 中且仅在 `onMounted` 运行，确保 `pnpm build` 零水合报错。

---

## 二、四阶段落地路线（每阶段独立可验收）

| 阶段 | 交付范围 | 核心验收标准（AC） |
| :--- | :--- | :--- |
| **Phase 1：骨架、全局外壳与首页** | 初始化 `package.json`、`.gitignore`、`config.mts`、Yohaku tokens/base CSS、全局浮岛顶栏/裁切线页脚/`⌘K`/WebGL 星尘/主题圆形切换，以及 `HomePage.vue`（开屏 + 近期笔墨/碎念 + 代表项目 + 极客终端） | `AC-1`：`pnpm build` 零报错；`pnpm preview` 打开 `/blog-pages/` 首页在桌面 `1440×900`（深/浅双色）与 `390×844` 均无破图、无横向溢出、无控制台/水合报错。 |
| **Phase 2：Markdown 管道与文稿目录** | 落地 16 篇真实 Markdown 文稿（含完整版《QuantaCommunity 缓存一致性与可靠事件投递复盘》）、`posts.data.ts` 构建期加载器、`PostsIndexPage.vue`（置顶主荐 + 摘录/编年双视图 + `/` 实时检索高亮 + 摘要展开 + 专栏/单色标签/2026 写作节律） | `AC-2`：首页与 `/posts/` 数据均由 Markdown 自动派生；分类弧线切换、排序、长文筛选、摘录/编年切换、`⌘K`、`/` 搜索高亮与标签内联展开全部实测正常。 |
| **Phase 3：文章阅读页与互动组件** | 落地 `ArticlePage.vue`（`15px / ~720px` 正文 + `850px` 宽幅插槽 + 目录/滚轮点赞右侧栏 + 余白分屏伴读 + 专注模式 + 划词/段落引用 + 脚注浮层 + 手写签名页脚）与可复用 Vue 交互组件（时序推演模拟器、压测对照图、架构图） | `AC-3`：任意 Markdown 文章渲染出纸面排版；示例长文内嵌的交互组件、伴读分屏、滚轮点赞与专注模式在 `pnpm preview` 深浅双色及移动端均表现一致。 |
| **Phase 4：书剧志、部署流与整站终验** | 200 张封面静态化入 `docs/public/covers/`、`ShelfPage.vue`（书籍/剧集五卷 + 非对称主荐展台 + 6 列小巧精装墙 + 编年流 + 桌面弹窗 / 手机 Bottom Sheet）、配置 `.github/workflows/deploy.yml` 适配 `pnpm` 与 `docs/.vitepress/dist` | `AC-4`：`pnpm build` 绿灯；四页在 `/blog-pages/` 路径下互跳全闭环、200 册封面零 404/418、桌面深浅双色与移动端 `390×844` 零瑕疵；经用户确认后再决定是否 `git push`。 |

---

## 三、待你拍板

这套方案已经把所有关键细节（`/blog-pages/` 子路径、Markdown 单一事实源、200 张封面静态化零破图、4 阶段平滑推进）都兜底了。如果你确认没问题，回复 **「开干」** 或点击 Proceed，我就直接从 **Phase 1（初始化 `D:\blog-v2` 工程骨架 + 全局外壳 + 首页）** 开工！
