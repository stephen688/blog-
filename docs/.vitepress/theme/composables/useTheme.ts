import { ref } from 'vue'
import { inBrowser } from 'vitepress'

export type ThemeMode = 'dark' | 'light'
export type AmbientMode = 'on' | 'off'

const THEME_KEY = 'steve0v0-theme'
const AMBIENT_KEY = 'steve0v0-ambient'

const theme = ref<ThemeMode>('dark')
const ambient = ref<AmbientMode>('on')
const cmdOpen = ref(false)
const toastMessage = ref('')
const toastVisible = ref(false)

let toastTimer: ReturnType<typeof setTimeout> | null = null
let initialized = false

function syncDom(t: ThemeMode, a: AmbientMode) {
  if (!inBrowser) return
  const root = document.documentElement
  root.setAttribute('data-theme', t)
  root.classList.toggle('dark', t === 'dark')
  if (a === 'off') root.setAttribute('data-ambient', 'off')
  else root.removeAttribute('data-ambient')
}

export function initThemeState() {
  if (!inBrowser || initialized) return
  initialized = true
  try {
    const savedTheme = localStorage.getItem(THEME_KEY)
    theme.value = savedTheme === 'light' ? 'light' : 'dark'
    const savedAmbient = localStorage.getItem(AMBIENT_KEY)
    ambient.value = savedAmbient === 'off' ? 'off' : 'on'
  } catch {
    theme.value = 'dark'
    ambient.value = 'on'
  }
  syncDom(theme.value, ambient.value)
}

export function setTheme(next: ThemeMode, ev?: MouseEvent) {
  const commit = () => {
    theme.value = next
    syncDom(next, ambient.value)
    if (inBrowser) {
      try {
        localStorage.setItem(THEME_KEY, next)
      } catch {}
    }
  }

  if (!inBrowser) {
    commit()
    return
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { ready: Promise<void> }
  }

  if (!reduced && doc.startViewTransition && ev && typeof ev.clientX === 'number') {
    const x = ev.clientX
    const y = ev.clientY
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    const vt = doc.startViewTransition(commit)
    vt.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`]
        },
        {
          duration: 420,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)'
        }
      )
    }).catch(() => {})
  } else {
    commit()
  }
}

export function toggleTheme(ev?: MouseEvent) {
  setTheme(theme.value === 'light' ? 'dark' : 'light', ev)
}

export function setAmbient(next: AmbientMode) {
  ambient.value = next
  syncDom(theme.value, next)
  if (inBrowser) {
    try {
      localStorage.setItem(AMBIENT_KEY, next)
    } catch {}
  }
}

export function showToast(msg: string) {
  toastMessage.value = msg
  toastVisible.value = true
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastVisible.value = false
  }, 1900)
}

export async function copyText(val: string, label?: string) {
  if (!inBrowser) return
  try {
    if (navigator.clipboard) await navigator.clipboard.writeText(val)
  } catch {}
  showToast(label || `已复制：${val}`)
}

export function openCmdPalette() {
  cmdOpen.value = true
}

export function closeCmdPalette() {
  cmdOpen.value = false
}

export function useTheme() {
  return {
    theme,
    ambient,
    cmdOpen,
    toastMessage,
    toastVisible,
    initThemeState,
    setTheme,
    toggleTheme,
    setAmbient,
    showToast,
    copyText,
    openCmdPalette,
    closeCmdPalette
  }
}
