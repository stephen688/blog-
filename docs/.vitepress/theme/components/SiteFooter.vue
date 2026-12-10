<script setup lang="ts">
import { withBase } from 'vitepress'
import { SITE_DATA } from '../data/site'
import { useTheme } from '../composables/useTheme'

const { theme, ambient, setTheme, setAmbient, copyText, openCmdPalette } = useTheme()
</script>

<template>
  <footer class="footer-section" id="footer">
    <div class="footer-frame">
      <div class="footer-wrap">
        <span class="crop crop-tl" aria-hidden="true" />
        <span class="crop crop-tr" aria-hidden="true" />
        <span class="crop crop-bl" aria-hidden="true" />
        <span class="crop crop-br" aria-hidden="true" />

        <div class="footer-sheet">
          <div class="footer-grid">
            <div>
              <div class="footer-brand">{{ SITE_DATA.name }}</div>
              <p class="footer-motto">{{ SITE_DATA.motto }}</p>
              <button type="button" class="copy-link" @click="copyText(SITE_DATA.email)">
                {{ SITE_DATA.email }}
              </button>
            </div>

            <div>
              <div class="footer-heading">文稿</div>
              <ul class="footer-list">
                <li><a :href="withBase('/posts/')">全部博客</a></li>
                <li><a :href="withBase('/projects/')">代表项目</a></li>
                <li><a :href="withBase('/tools/')">AI Coding 工具箱</a></li>
                <li><a :href="withBase('/about/')">关于与行迹</a></li>
                <li><a :href="withBase('/rss.xml')" target="_blank" rel="noreferrer">RSS 订阅</a></li>
              </ul>
            </div>

            <div>
              <div class="footer-heading">生活</div>
              <ul class="footer-list">
                <li><a :href="withBase('/moments/')">瞬间与碎念</a></li>
                <li><a :href="withBase('/shelf/')">书剧志</a></li>
                <li><a :href="SITE_DATA.githubUrl" target="_blank" rel="noreferrer">GitHub</a></li>
                <li>
                  <button type="button" @click="copyText(SITE_DATA.wechatOfficial, `已复制公众号：${SITE_DATA.wechatOfficial}`)">
                    公众号 {{ SITE_DATA.wechatOfficial }}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <div class="footer-heading">版式</div>
              <div class="pref-row">
                <span>主题</span>
                <div class="pref-seg">
                  <button type="button" class="pref-opt" :class="{ 'is-on': theme === 'light' }" @click="setTheme('light', $event)">浅色</button>
                  <span>·</span>
                  <button type="button" class="pref-opt" :class="{ 'is-on': theme === 'dark' }" @click="setTheme('dark', $event)">深色</button>
                </div>
              </div>
              <div class="pref-row">
                <span>微粒</span>
                <div class="pref-seg">
                  <button type="button" class="pref-opt" :class="{ 'is-on': ambient === 'on' }" @click="setAmbient('on')">开</button>
                  <span>·</span>
                  <button type="button" class="pref-opt" :class="{ 'is-on': ambient === 'off' }" @click="setAmbient('off')">关</button>
                </div>
              </div>
              <div class="pref-row">
                <span>快捷</span>
                <button type="button" class="pref-opt" @click="openCmdPalette">命令面板 ⌘K</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="footer-colophon">
        <span>© 2026 {{ SITE_DATA.name }} · Built with VitePress &amp; GitHub Pages</span>
        <span>{{ SITE_DATA.location }} · 公众号 {{ SITE_DATA.wechatOfficial }} · 小红书 {{ SITE_DATA.rednote }}</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer-section { padding: 48px 0 54px; position: relative; z-index: 2; }
.footer-frame { max-width: 1060px; margin: 0 auto; padding: 0 36px; }
.footer-wrap { position: relative; }
.crop { position: absolute; width: 12px; height: 12px; pointer-events: none; }
.crop-tl { top: -10px; left: -10px; border-top: 1px solid var(--crop-mark); border-left: 1px solid var(--crop-mark); }
.crop-tr { top: -10px; right: -10px; border-top: 1px solid var(--crop-mark); border-right: 1px solid var(--crop-mark); }
.crop-bl { bottom: -10px; left: -10px; border-bottom: 1px solid var(--crop-mark); border-left: 1px solid var(--crop-mark); }
.crop-br { bottom: -10px; right: -10px; border-bottom: 1px solid var(--crop-mark); border-right: 1px solid var(--crop-mark); }
.footer-sheet { background: var(--bg-surface); border: 1px solid var(--line-soft); padding: 38px 42px 34px; }
.footer-grid { display: grid; grid-template-columns: 1.45fr 0.85fr 0.85fr 1.05fr; gap: 36px; }
.footer-brand { font-family: var(--font-serif); font-size: 1.2rem; font-weight: 500; color: var(--text); margin-bottom: 6px; }
.footer-motto { font-size: 0.88rem; color: var(--text-muted); margin-bottom: 14px; }
.copy-link { font-size: 0.84rem; color: var(--accent); transition: opacity 160ms var(--ease-out); }
.copy-link:hover { opacity: 0.78; }
.footer-heading { font-size: 0.82rem; color: var(--text-muted); margin-bottom: 14px; }
.footer-list { list-style: none; display: flex; flex-direction: column; gap: 9px; }
.footer-list a, .footer-list button { font-size: 0.88rem; color: var(--text-secondary); text-align: left; transition: color 160ms var(--ease-out); }
.footer-list a:hover, .footer-list button:hover { color: var(--accent); }
.pref-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 0.84rem; color: var(--text-muted); padding: 4px 0; }
.pref-seg { display: inline-flex; align-items: center; gap: 8px; }
.pref-opt { font-size: 0.84rem; color: var(--text-muted); transition: color 150ms var(--ease-out); }
.pref-opt.is-on, .pref-opt:hover { color: var(--accent); }
.footer-colophon {
  margin-top: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 0.82rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  opacity: 0.84;
}

@media (max-width: 900px) {
  .footer-grid { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 680px) {
  .footer-frame { padding: 0 20px; }
  .footer-sheet { padding: 28px 20px 24px; }
  .footer-grid { grid-template-columns: 1fr; gap: 24px; }
  .crop { display: none; }
}
</style>
