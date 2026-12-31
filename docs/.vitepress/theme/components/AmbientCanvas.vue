<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useData } from 'vitepress'
import { useTheme } from '../composables/useTheme'

const canvasRef = ref<HTMLCanvasElement | null>(null)
const { frontmatter } = useData()
const { theme, ambient } = useTheme()

const isFirstLevel = computed(() =>
  ['home', 'posts', 'moments', 'map', 'projects', 'tools', 'shelf', 'about'].includes(String(frontmatter.value.layout || ''))
)

let rafId = 0
let removeResize: (() => void) | null = null
let removePointer: (() => void) | null = null

interface PressPoint {
  x: number
  y: number
  startedAt: number
}

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, label, summary, [role="button"], [role="tab"], [role="dialog"], .nav-cluster, .quote-popover, .companion-panel, .mobile-drawer-panel'

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' })
  if (!gl) return

  const vertSrc = 'attribute vec2 a_pos; void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }'
  const fragSrc = `
    precision highp float;
    uniform vec2 u_res;
    uniform float u_time;
    uniform float u_light;
    uniform vec4 u_press0;
    uniform vec4 u_press1;
    uniform vec4 u_press2;
    uniform vec4 u_press3;

    float hash(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    vec2 hash2(vec2 p) {
      float n = sin(dot(p, vec2(127.1, 311.7))) * 43758.5453;
      return fract(vec2(n, n * 1.2154));
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = m * p * 2.04;
        a *= 0.5;
      }
      return v;
    }

    vec3 starLayer(vec2 uv, float scale, float density, float t, float maxSize, float brightness) {
      vec2 gv = fract(uv * scale) - 0.5;
      vec2 id = floor(uv * scale);
      float n = hash(id);
      if (n < density) return vec3(0.0);
      vec2 offset = (hash2(id + 13.7) - 0.5) * 0.76;
      float d = length(gv - offset);
      float size = mix(maxSize * 0.36, maxSize, fract(n * 73.1));
      float core = smoothstep(size, 0.0, d);
      float halo = exp(-d / max(size * 1.75, 0.001)) * 0.2;
      float twinkle = 0.76 + 0.24 * sin(t * (0.52 + fract(n * 31.4) * 1.1) + n * 62.8);

      float temp = fract(n * 19.7);
      vec3 col = temp < 0.34 ? vec3(0.88, 0.74, 0.50)
               : temp < 0.60 ? vec3(0.70, 0.81, 0.96)
               : vec3(0.95, 0.93, 0.89);
      return col * (core + halo) * twinkle * brightness;
    }

    float shootingStar(vec2 p, float t, float cycle, float offsetSeed) {
      float ts = t + offsetSeed;
      float idx = floor(ts / cycle);
      float local = fract(ts / cycle);
      if (local > 0.13) return 0.0;
      float prog = local / 0.13;
      float fade = smoothstep(0.0, 0.22, prog) * smoothstep(1.0, 0.25, prog);
      vec2 startPos = vec2(
        mix(0.05, 0.72, hash(vec2(idx + offsetSeed, 1.7))),
        mix(0.08, 0.46, hash(vec2(idx + offsetSeed, 5.3)))
      );
      vec2 dir = normalize(vec2(-0.88, -0.34 - hash(vec2(idx, 9.1)) * 0.1));
      vec2 head = startPos + dir * prog * 0.54;
      vec2 rel = p - head;
      float along = dot(rel, -dir);
      float perp = abs(dot(rel, vec2(dir.y, -dir.x)));
      float tailLen = 0.16 * fade;
      float tail = smoothstep(0.0026, 0.0, perp) * smoothstep(tailLen, 0.0, along) * step(0.0, along);
      return tail * fade * 0.86;
    }

    vec3 evalPress(vec2 p, vec4 pr, float aspect) {
      if (pr.w < 0.5) return vec3(0.0);
      float age = pr.z;
      if (age < 0.0 || age > 1.85) return vec3(0.0);
      vec2 center = (pr.xy - 0.5) * vec2(aspect, 1.0);
      vec2 d = p - center;
      float r = length(d);
      /* Fast press-in, smooth elastic settle back to flat */
      float env = smoothstep(0.0, 0.11, age) * exp(-age * 2.25);
      float radius = 0.145 + age * 0.095;
      float bell = exp(-(r * r) / max(radius * radius, 0.0004));
      /* Gentle inward pull around click point */
      vec2 dir = r > 0.0005 ? (d / r) : vec2(0.0);
      vec2 disp = -dir * bell * (r / max(radius, 0.05)) * env * 0.022;
      /* Directional top-left shadow / bottom-right catch-light for paper dent */
      float slope = dot(dir, normalize(vec2(0.65, -0.76))) * bell * (r / max(radius * 0.85, 0.05)) * env;
      return vec3(disp, slope);
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / u_res.xy;
      float aspect = u_res.x / max(u_res.y, 1.0);
      vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

      vec3 prSum = evalPress(p, u_press0, aspect)
                 + evalPress(p, u_press1, aspect)
                 + evalPress(p, u_press2, aspect)
                 + evalPress(p, u_press3, aspect);
      vec2 pDisp = p + prSum.xy;
      float dentShade = clamp(prSum.z, -1.0, 1.0);
      float dentEnergy = clamp(length(prSum.xy) * 58.0, 0.0, 1.0);

      vec3 darkBg = vec3(0.1098, 0.1098, 0.1176);
      vec3 lightBg = vec3(0.996, 0.992, 0.980);
      vec3 col = mix(darkBg, lightBg, u_light);

      vec2 skyUv = pDisp + vec2(u_time * 0.0022, u_time * 0.0006);

      /* Faint slowly drifting diagonal Milky Way stardust veil */
      float mwDist = abs((pDisp.y - 0.02) - pDisp.x * 0.34);
      float mwMask = exp(-mwDist * mwDist * 9.5);
      float mwCloud = fbm(pDisp * 3.1 + vec2(u_time * 0.012, u_time * 0.004));

      vec3 stars = vec3(0.0);
      stars += starLayer(skyUv + 1.3, 46.0, 0.83 - mwMask * 0.08, u_time * 0.6, 0.052, 0.34);
      stars += starLayer(skyUv * 1.14 + 5.1, 27.0, 0.85 - mwMask * 0.06, u_time * 0.85, 0.044, 0.56);
      stars += starLayer(skyUv * 0.92 + 9.4, 15.0, 0.88, u_time, 0.036, 0.78);
      stars += starLayer(skyUv * 0.75 + 2.8, 8.5, 0.935, u_time * 0.7, 0.028, 0.92);

      float meteor = shootingStar(pDisp, u_time, 7.5, 2.0) + shootingStar(pDisp, u_time, 11.3, 6.4);
      vec3 mwDust = mix(vec3(0.24, 0.35, 0.54), vec3(0.72, 0.56, 0.34), 0.46) * mwMask * mwCloud * 0.052;

      if (u_light > 0.5) {
        /* Subtle warm paper grain shifted by press displacement + one-side bright/dark dent */
        float fiber = (noise(pDisp * 115.0) - 0.5) * 0.016 + (noise(pDisp * 28.0) - 0.5) * 0.012;
        col += vec3(fiber);
        float luma = (stars.r + stars.g + stars.b) * 0.33 + meteor;
        col = mix(col, vec3(0.61, 0.41, 0.0), clamp(luma * 0.3, 0.0, 0.32));
        col += vec3(dentShade * 0.052, dentShade * 0.047, dentShade * 0.036);
        col -= vec3(0.014, 0.015, 0.018) * dentEnergy;
      } else {
        /* Dark sky keeps starfield intact while pressing gently gathers stardust & catches warm-gold light */
        col += stars + mwDust + vec3(0.94, 0.84, 0.64) * meteor;
        col += vec3(0.81, 0.63, 0.37) * dentEnergy * 0.045;
        col += vec3(dentShade * 0.026, dentShade * 0.024, dentShade * 0.022);
      }

      /* Quiet natural vignette */
      float vig = smoothstep(1.42, 0.35, length(p * vec2(0.72, 1.0)));
      col = mix(col * (1.0 - (1.0 - u_light) * 0.14), col, vig);

      gl_FragColor = vec4(col, 1.0);
    }
  `

  function compile(type: number, src: string) {
    const sh = gl!.createShader(type)
    if (!sh) return null
    gl!.shaderSource(sh, src)
    gl!.compileShader(sh)
    if (!gl!.getShaderParameter(sh, gl!.COMPILE_STATUS)) return null
    return sh
  }

  const vs = compile(gl.VERTEX_SHADER, vertSrc)
  const fs = compile(gl.FRAGMENT_SHADER, fragSrc)
  if (!vs || !fs) return

  const prog = gl.createProgram()
  if (!prog) return
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
  gl.useProgram(prog)

  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)

  const loc = gl.getAttribLocation(prog, 'a_pos')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

  const uRes = gl.getUniformLocation(prog, 'u_res')
  const uTime = gl.getUniformLocation(prog, 'u_time')
  const uLight = gl.getUniformLocation(prog, 'u_light')
  const uPress = [
    gl.getUniformLocation(prog, 'u_press0'),
    gl.getUniformLocation(prog, 'u_press1'),
    gl.getUniformLocation(prog, 'u_press2'),
    gl.getUniformLocation(prog, 'u_press3')
  ]

  const presses: PressPoint[] = []

  const onPointerDown = (e: PointerEvent) => {
    if (reduced || ambient.value === 'off') return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const target = e.target as HTMLElement | null
    if (target && target.closest(INTERACTIVE_SELECTOR)) return
    const nx = e.clientX / Math.max(window.innerWidth, 1)
    const ny = 1 - e.clientY / Math.max(window.innerHeight, 1)
    presses.push({ x: nx, y: ny, startedAt: performance.now() })
    if (presses.length > 4) presses.shift()
  }

  window.addEventListener('pointerdown', onPointerDown, { passive: true })
  removePointer = () => window.removeEventListener('pointerdown', onPointerDown)

  const resize = () => {
    /* Cap DPR at 1.25 for soft ambient starfield/paper grain to halve GPU fill cost */
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25)
    canvas.width = Math.floor(window.innerWidth * dpr)
    canvas.height = Math.floor(window.innerHeight * dpr)
    gl.viewport(0, 0, canvas.width, canvas.height)
  }

  resize()
  window.addEventListener('resize', resize)
  removeResize = () => window.removeEventListener('resize', resize)

  const start = performance.now()
  const render = (now: number) => {
    if (ambient.value !== 'off' && !document.hidden) {
      /* Prune expired press points (>1.85s) */
      for (let i = presses.length - 1; i >= 0; i--) {
        if (now - presses[i].startedAt > 1850) presses.splice(i, 1)
      }
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uTime, reduced ? 8.0 : (now - start) * 0.001)
      gl.uniform1f(uLight, theme.value === 'light' ? 1.0 : 0.0)
      for (let i = 0; i < 4; i++) {
        const pt = !reduced ? presses[i] : null
        if (pt) {
          gl.uniform4f(uPress[i], pt.x, pt.y, (now - pt.startedAt) * 0.001, 1.0)
        } else {
          gl.uniform4f(uPress[i], 0.0, 0.0, 9.0, 0.0)
        }
      }
      gl.drawArrays(gl.TRIANGLES, 0, 6)
    }
    if (!reduced) rafId = requestAnimationFrame(render)
  }
  rafId = requestAnimationFrame(render)
})

onUnmounted(() => {
  if (rafId) cancelAnimationFrame(rafId)
  if (removeResize) removeResize()
  if (removePointer) removePointer()
})
</script>

<template>
  <canvas
    id="ambient-canvas"
    ref="canvasRef"
    :class="{
      'is-light': theme === 'light',
      'is-first-level': isFirstLevel,
      'is-off': ambient === 'off'
    }"
    aria-hidden="true"
  />
</template>

<style scoped>
#ambient-canvas {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
  opacity: 0.34;
  transition: opacity 320ms var(--ease-out);
}
#ambient-canvas.is-first-level { opacity: 1; }
#ambient-canvas.is-light { opacity: 0.25; }
#ambient-canvas.is-first-level.is-light { opacity: 0.82; }
#ambient-canvas.is-off { opacity: 0; }
</style>
