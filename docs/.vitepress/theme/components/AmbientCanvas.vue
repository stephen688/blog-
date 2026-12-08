<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useTheme } from '../composables/useTheme'

const canvasRef = ref<HTMLCanvasElement | null>(null)
const { theme, ambient } = useTheme()

let rafId = 0
let removeResize: (() => void) | null = null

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
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    vec2 hash2(vec2 p) { float n = sin(dot(p, vec2(127.1, 311.7))) * 43758.5453; return fract(vec2(n, n * 1.2154)); }
    vec3 starLayer(vec2 uv, float scale, float density, float t, float maxSize, float brightness) {
      vec2 gv = fract(uv * scale) - 0.5;
      vec2 id = floor(uv * scale);
      float n = hash(id);
      if (n < density) return vec3(0.0);
      vec2 offset = (hash2(id + 13.7) - 0.5) * 0.76;
      float d = length(gv - offset);
      float size = mix(maxSize * 0.36, maxSize, fract(n * 73.1));
      float core = smoothstep(size, 0.0, d);
      float twinkle = 0.8 + 0.2 * sin(t * (0.45 + fract(n * 31.4) * 0.9) + n * 62.8);
      float temp = fract(n * 19.7);
      vec3 col = temp < 0.36 ? vec3(0.86, 0.72, 0.48) : temp < 0.60 ? vec3(0.70, 0.80, 0.94) : vec3(0.94, 0.92, 0.88);
      return col * core * twinkle * brightness;
    }
    void main() {
      vec2 uv = gl_FragCoord.xy / u_res.xy;
      float aspect = u_res.x / max(u_res.y, 1.0);
      vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
      vec3 col = mix(vec3(0.1098, 0.1098, 0.1176), vec3(0.996, 0.992, 0.980), u_light);
      vec2 skyUv = p + vec2(u_time * 0.0014, u_time * 0.0004);
      vec3 stars = starLayer(skyUv + 1.3, 42.0, 0.86, u_time * 0.5, 0.048, 0.34)
                 + starLayer(skyUv * 1.1 + 5.1, 22.0, 0.89, u_time * 0.7, 0.04, 0.56)
                 + starLayer(skyUv * 0.88 + 9.4, 12.0, 0.93, u_time * 0.6, 0.032, 0.72);
      if (u_light > 0.5) {
        float luma = (stars.r + stars.g + stars.b) * 0.33;
        col = mix(col, vec3(0.61, 0.41, 0.0), clamp(luma * 0.25, 0.0, 0.22));
      } else {
        col += stars;
      }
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

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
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
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uTime, reduced ? 8.0 : (now - start) * 0.001)
      gl.uniform1f(uLight, theme.value === 'light' ? 1.0 : 0.0)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
    }
    if (!reduced) rafId = requestAnimationFrame(render)
  }
  rafId = requestAnimationFrame(render)
})

onUnmounted(() => {
  if (rafId) cancelAnimationFrame(rafId)
  if (removeResize) removeResize()
})
</script>

<template>
  <canvas
    id="ambient-canvas"
    ref="canvasRef"
    :class="{ 'is-light': theme === 'light', 'is-off': ambient === 'off' }"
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
  opacity: 0.24;
  transition: opacity 320ms var(--ease-out);
}
#ambient-canvas.is-light { opacity: 0.1; }
#ambient-canvas.is-off { opacity: 0; }
</style>
