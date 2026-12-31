<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { inBrowser, withBase } from 'vitepress'
import { SITE_DATA } from '../data/site'
import { useTheme } from '../composables/useTheme'

const { copyText } = useTheme()

const stageRef = ref<HTMLElement | null>(null)
const cardRef = ref<HTMLElement | null>(null)

const flipped = ref(false)
const dragging = ref(false)
const reducedMotion = ref(false)

/* Stage & physics geometry (centered in stage coordinate space) */
const STAGE_W = 340
const STAGE_H = 446
const ANCHOR_X = STAGE_W / 2
const ANCHOR_Y = 6
const REST_LEN = 96
const CARD_W = 264
const CARD_H = 330

/* Card top-slot attachment point in stage coordinates */
const px = ref(ANCHOR_X)
const py = ref(ANCHOR_Y + REST_LEN)
const angleDeg = ref(0)
const tiltX = ref(0)
const tiltY = ref(0)
const sheenX = ref(50)
const sheenY = ref(30)
const sheenOpacity = ref(0)

/* 6-node Verlet strap from anchor to card slot */
const STRAP_SEGS = 6
interface RopeNode {
  x: number
  y: number
  ox: number
  oy: number
}
const rope: RopeNode[] = Array.from({ length: STRAP_SEGS + 1 }, (_, i) => {
  const y = ANCHOR_Y + (REST_LEN * i) / STRAP_SEGS
  return { x: ANCHOR_X, y, ox: ANCHOR_X, oy: y }
})

const strapPath = ref(`M ${ANCHOR_X} ${ANCHOR_Y} L ${ANCHOR_X} ${ANCHOR_Y + REST_LEN}`)
const strapEdgeLeftPath = ref(`M ${ANCHOR_X - 5} ${ANCHOR_Y} L ${ANCHOR_X - 5} ${ANCHOR_Y + REST_LEN}`)
const strapEdgeRightPath = ref(`M ${ANCHOR_X + 5} ${ANCHOR_Y} L ${ANCHOR_X + 5} ${ANCHOR_Y + REST_LEN}`)
const strapEndAngleDeg = ref(0)

let vx = 0
let vy = 0
let ang = 0
let omega = 0
let rafId = 0
let lastTime = 0
let idleFrames = 0

function wakePhysics() {
  if (reducedMotion.value || rafId) return
  idleFrames = 0
  lastTime = 0
  rafId = requestAnimationFrame(stepPhysics)
}

/* Pointer drag state */
let pointerId: number | null = null
let dragStartClientX = 0
let dragStartClientY = 0
let grabOffsetX = 0
let grabOffsetY = 0
let movedDist = 0
let targetX = ANCHOR_X
let targetY = ANCHOR_Y + REST_LEN
let prevTargetX = ANCHOR_X
let prevTargetY = ANCHOR_Y + REST_LEN

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

function buildCurvePath(nodes: RopeNode[], offsetX = 0): string {
  if (nodes.length < 2) return ''
  let d = `M ${(nodes[0].x + offsetX).toFixed(1)} ${nodes[0].y.toFixed(1)}`
  for (let i = 1; i < nodes.length - 1; i++) {
    const cx = nodes[i].x + offsetX
    const cy = nodes[i].y
    const nx = (nodes[i].x + nodes[i + 1].x) * 0.5 + offsetX
    const ny = (nodes[i].y + nodes[i + 1].y) * 0.5
    d += ` Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${nx.toFixed(1)} ${ny.toFixed(1)}`
  }
  const last = nodes[nodes.length - 1]
  d += ` L ${(last.x + offsetX).toFixed(1)} ${last.y.toFixed(1)}`
  return d
}

function solveRope(endX: number, endY: number) {
  const segLen = REST_LEN / STRAP_SEGS
  rope[0].x = ANCHOR_X
  rope[0].y = ANCHOR_Y
  rope[STRAP_SEGS].x = endX
  rope[STRAP_SEGS].y = endY

  for (let i = 1; i < STRAP_SEGS; i++) {
    const n = rope[i]
    const dx = (n.x - n.ox) * 0.92
    const dy = (n.y - n.oy) * 0.92
    n.ox = n.x
    n.oy = n.y
    n.x += dx
    n.y += dy + 0.52
  }

  for (let iter = 0; iter < 8; iter++) {
    rope[0].x = ANCHOR_X
    rope[0].y = ANCHOR_Y
    rope[STRAP_SEGS].x = endX
    rope[STRAP_SEGS].y = endY
    for (let i = 0; i < STRAP_SEGS; i++) {
      const a = rope[i]
      const b = rope[i + 1]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const dist = Math.hypot(dx, dy) || 0.0001
      const diff = (dist - segLen) / dist
      if (i === 0) {
        b.x -= dx * diff
        b.y -= dy * diff
      } else if (i === STRAP_SEGS - 1) {
        a.x += dx * diff
        a.y += dy * diff
      } else {
        a.x += dx * diff * 0.5
        a.y += dy * diff * 0.5
        b.x -= dx * diff * 0.5
        b.y -= dy * diff * 0.5
      }
    }
  }

  const prevNode = rope[STRAP_SEGS - 1]
  const endNode = rope[STRAP_SEGS]
  const rad = Math.atan2(prevNode.x - endNode.x, Math.max(endNode.y - prevNode.y, 1))
  strapEndAngleDeg.value = (rad * 180) / Math.PI
  /* Stop ribbon neatly inside the metal crimp sleeve (~22px above badge slot) so the swivel ring stays open */
  const trimmedNodes = rope.map((n, idx) =>
    idx === STRAP_SEGS
      ? { ...n, x: endNode.x + Math.sin(rad) * 22, y: endNode.y - Math.cos(rad) * 22 }
      : n
  )
  strapPath.value = buildCurvePath(trimmedNodes, 0)
  strapEdgeLeftPath.value = buildCurvePath(trimmedNodes, -4.6)
  strapEdgeRightPath.value = buildCurvePath(trimmedNodes, 4.6)
}

function stepPhysics(now: number) {
  if (!lastTime) lastTime = now
  const dt = Math.min((now - lastTime) / 1000, 0.032)
  lastTime = now

  if (dragging.value) {
    /* Smoothly follow pointer while injecting realistic sway from velocity */
    const follow = 1 - Math.exp(-26 * dt)
    const nextX = px.value + (targetX - px.value) * follow
    const nextY = py.value + (targetY - py.value) * follow
    const instVx = (nextX - px.value) / Math.max(dt, 0.008)
    const instVy = (nextY - py.value) / Math.max(dt, 0.008)
    vx = vx * 0.45 + instVx * 0.55
    vy = vy * 0.45 + instVy * 0.55
    px.value = nextX
    py.value = nextY

    const targetAng = clamp(-vx * 0.00052 + (ANCHOR_X - px.value) * 0.0018, -0.58, 0.58)
    omega += (targetAng - ang) * 36 * dt
    omega *= Math.exp(-10 * dt)
    ang += omega * dt

    tiltY.value = clamp(vx * 0.018, -16, 16)
    tiltX.value = clamp(-vy * 0.012, -12, 12)
    sheenX.value = clamp(50 + tiltY.value * 2.4, 8, 92)
    sheenY.value = clamp(32 - tiltX.value * 2.2, 10, 88)
    sheenOpacity.value = clamp(0.14 + Math.hypot(vx, vy) * 0.00035, 0.14, 0.52)
  } else {
    /* Free pendulum + elastic strap tether */
    const g = 1520
    vy += g * dt

    const dx = px.value - ANCHOR_X
    const dy = py.value - ANCHOR_Y
    const dist = Math.hypot(dx, dy) || 0.001

    if (dist > REST_LEN) {
      const stretch = dist - REST_LEN
      const nx = dx / dist
      const ny = dy / dist
      const k = 150
      const radialVel = vx * nx + vy * ny
      const damp = 14
      const force = -k * stretch - damp * radialVel
      vx += nx * force * dt
      vy += ny * force * dt
    }

    /* Gentle centering restore so it settles gracefully beneath anchor */
    vx += (ANCHOR_X - px.value) * 4.2 * dt

    const air = Math.exp(-2.15 * dt)
    vx *= air
    vy *= air

    px.value += vx * dt
    py.value += vy * dt

    /* Hard radial leash so wild throws stay inside frame */
    const rdx = px.value - ANCHOR_X
    const rdy = py.value - ANCHOR_Y
    const rdist = Math.hypot(rdx, rdy) || 0.001
    const maxReach = REST_LEN + 78
    if (rdist > maxReach) {
      px.value = ANCHOR_X + (rdx / rdist) * maxReach
      py.value = ANCHOR_Y + (rdy / rdist) * maxReach
    }
    py.value = clamp(py.value, 24, STAGE_H - CARD_H + 54)
    px.value = clamp(px.value, 48, STAGE_W - 48)

    /* Card swing angle lags behind strap angle naturally */
    const strapAng = Math.atan2(ANCHOR_X - px.value, Math.max(py.value - ANCHOR_Y, 24))
    const targetAng = clamp(strapAng * 0.82 - vx * 0.00038, -0.62, 0.62)
    omega += (targetAng - ang) * 28 * dt
    omega *= Math.exp(-4.4 * dt)
    ang += omega * dt

    tiltY.value *= Math.exp(-6 * dt)
    tiltX.value *= Math.exp(-6 * dt)
    sheenX.value += (50 + ang * 38 - sheenX.value) * Math.min(1, 8 * dt)
    sheenY.value += (30 - sheenY.value) * Math.min(1, 8 * dt)
    const kinetic = Math.hypot(vx, vy) + Math.abs(omega) * 140
    sheenOpacity.value += (clamp(kinetic * 0.0009, 0.04, 0.42) - sheenOpacity.value) * Math.min(1, 9 * dt)
  }

  angleDeg.value = (ang * 180) / Math.PI
  solveRope(px.value, py.value)

  /* Sleep rAF loop automatically once badge fully settles to save CPU/GPU */
  const settled =
    !dragging.value &&
    Math.hypot(vx, vy) < 1.2 &&
    Math.abs(omega) < 0.008 &&
    Math.abs(px.value - ANCHOR_X) < 0.5 &&
    Math.abs(py.value - (ANCHOR_Y + REST_LEN)) < 0.8 &&
    Math.abs(ang) < 0.006 &&
    Math.abs(tiltX.value) < 0.08 &&
    Math.abs(tiltY.value) < 0.08

  if (settled) {
    idleFrames += 1
  } else {
    idleFrames = 0
  }

  if (!reducedMotion.value && idleFrames < 32) {
    rafId = requestAnimationFrame(stepPhysics)
  } else {
    rafId = 0
  }
}

function getStageCoords(clientX: number, clientY: number) {
  const rect = stageRef.value?.getBoundingClientRect()
  if (!rect || !rect.width) return { x: ANCHOR_X, y: ANCHOR_Y + REST_LEN }
  const scaleX = STAGE_W / rect.width
  const scaleY = STAGE_H / rect.height
  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY
  }
}

function onPointerDown(e: PointerEvent) {
  const targetEl = e.target as HTMLElement | null
  if (targetEl?.closest('button, a')) return
  if (e.pointerType === 'mouse' && e.button !== 0) return

  pointerId = e.pointerId
  dragStartClientX = e.clientX
  dragStartClientY = e.clientY
  movedDist = 0

  if (reducedMotion.value) return

  const pt = getStageCoords(e.clientX, e.clientY)
  grabOffsetX = pt.x - px.value
  grabOffsetY = pt.y - py.value
  targetX = px.value
  targetY = py.value
  prevTargetX = targetX
  prevTargetY = targetY
  dragging.value = true
  wakePhysics()
  cardRef.value?.setPointerCapture?.(e.pointerId)
}

function onPointerMove(e: PointerEvent) {
  if (dragging.value && pointerId === e.pointerId) {
    movedDist = Math.hypot(e.clientX - dragStartClientX, e.clientY - dragStartClientY)
    const pt = getStageCoords(e.clientX, e.clientY)
    prevTargetX = targetX
    prevTargetY = targetY
    targetX = clamp(pt.x - grabOffsetX, 24, STAGE_W - 24)
    targetY = clamp(pt.y - grabOffsetY, 20, STAGE_H - 96)
    return
  }

  /* Subtle hover sheen & light 3D tilt when resting */
  if (e.pointerType === 'mouse' && !reducedMotion.value && cardRef.value) {
    const rect = cardRef.value.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2
    tiltY.value = clamp(nx * 6, -7, 7)
    tiltX.value = clamp(-ny * 5, -6, 6)
    sheenX.value = clamp(50 + nx * 36, 12, 88)
    sheenY.value = clamp(50 + ny * 36, 12, 88)
    sheenOpacity.value = 0.24
  }
}

function onPointerUp(e: PointerEvent) {
  if (pointerId !== e.pointerId) return
  const wasTap = movedDist < 7
  pointerId = null
  if (dragging.value) {
    dragging.value = false
    /* Give a crisp throw velocity from the final pointer motion */
    vx = clamp(vx + (targetX - prevTargetX) * 18, -1100, 1100)
    vy = clamp(vy + (targetY - prevTargetY) * 18, -900, 900)
    cardRef.value?.releasePointerCapture?.(e.pointerId)
  }
  if (wasTap) {
    toggleFlip()
  }
}

function onPointerLeave() {
  if (!dragging.value) {
    sheenOpacity.value = 0.05
  }
}

function toggleFlip() {
  flipped.value = !flipped.value
  if (!reducedMotion.value) {
    omega += flipped.value ? 1.8 : -1.8
    vx += flipped.value ? 52 : -52
    wakePhysics()
  }
}

const cardOuterStyle = computed(() => ({
  left: `${((px.value / STAGE_W) * 100).toFixed(3)}%`,
  top: `${(((py.value - 11) / STAGE_H) * 100).toFixed(3)}%`,
  transform: `translate3d(-50%, 0, 0) rotate(${angleDeg.value.toFixed(2)}deg)`
}))

const cardInnerStyle = computed(() => ({
  transform: `rotateX(${tiltX.value.toFixed(2)}deg) rotateY(${(tiltY.value + (flipped.value ? 180 : 0)).toFixed(2)}deg)`
}))

const sheenStyle = computed(() => ({
  opacity: sheenOpacity.value.toFixed(3),
  background: `radial-gradient(240px circle at ${sheenX.value.toFixed(1)}% ${sheenY.value.toFixed(1)}%, rgba(255, 245, 224, 0.34), rgba(207, 162, 95, 0.14) 40%, transparent 72%)`
}))

onMounted(() => {
  if (!inBrowser) return
  reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  solveRope(px.value, py.value)
  if (!reducedMotion.value) {
    /* Gentle natural drop-in sway on first view */
    px.value = ANCHOR_X + 26
    py.value = ANCHOR_Y + REST_LEN - 18
    vx = -125
    vy = 90
    ang = -0.14
    rafId = requestAnimationFrame(stepPhysics)
  }
})

onUnmounted(() => {
  if (rafId) cancelAnimationFrame(rafId)
})
</script>

<template>
  <div class="lanyard-root">
    <div ref="stageRef" class="lanyard-stage" :class="{ 'is-dragging': dragging }">
      <!-- Top woven lanyard strap & brushed metallic swivel clasp -->
      <svg class="lanyard-svg" :viewBox="`0 0 ${STAGE_W} ${STAGE_H}`" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="metalBrushed" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#6b5e4b" />
            <stop offset="28%" stop-color="#d8be8f" />
            <stop offset="52%" stop-color="#f2dfb8" />
            <stop offset="76%" stop-color="#b5945b" />
            <stop offset="100%" stop-color="#5e513f" />
          </linearGradient>
          <linearGradient id="metalDark" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#3a3733" />
            <stop offset="50%" stop-color="#5a5349" />
            <stop offset="100%" stop-color="#262421" />
          </linearGradient>
          <filter id="lanyardShadow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="2" stdDeviation="2.2" flood-color="#000000" flood-opacity="0.38" />
          </filter>
        </defs>

        <!-- Soft depth shadow beneath strap -->
        <path :d="strapPath" stroke="rgba(0, 0, 0, 0.32)" stroke-width="15" stroke-linecap="butt" stroke-linejoin="round" transform="translate(1.5, 2)" />

        <!-- Top mounting grommet / ceiling pin -->
        <g filter="url(#lanyardShadow)">
          <rect :x="ANCHOR_X - 11" :y="ANCHOR_Y - 3" width="22" height="7" rx="3.5" fill="url(#metalDark)" stroke="rgba(216,190,143,0.45)" stroke-width="0.8" />
          <circle :cx="ANCHOR_X" :cy="ANCHOR_Y + 0.5" r="2.1" fill="url(#metalBrushed)" />
        </g>

        <!-- Solid woven nylon ribbon (explicit solid stroke, never broken by vertical bbox) -->
        <path :d="strapPath" stroke="#2c2a27" stroke-width="13.5" stroke-linecap="butt" stroke-linejoin="round" />
        <!-- Subtle inner herringbone weave core -->
        <path :d="strapPath" stroke="#393530" stroke-width="9.5" stroke-linecap="butt" stroke-linejoin="round" />
        <!-- Crisp warm-gold side piping / edge threads -->
        <path :d="strapEdgeLeftPath" stroke="rgba(207, 162, 95, 0.42)" stroke-width="0.95" stroke-linecap="round" />
        <path :d="strapEdgeRightPath" stroke="rgba(207, 162, 95, 0.42)" stroke-width="0.95" stroke-linecap="round" />
        <!-- Subtle center twill sheen -->
        <path :d="strapPath" stroke="rgba(255, 244, 222, 0.08)" stroke-width="2.2" stroke-dasharray="2 3" stroke-linecap="butt" />

        <!-- Hardware Assembly: Crimp ferrule + Swivel pin + Badge clip seated inside card slot -->
        <g :transform="`translate(${px.toFixed(1)}, ${py.toFixed(1)})`" filter="url(#lanyardShadow)">
          <!-- Upper crimp sleeve aligned to the incoming strap direction -->
          <g :transform="`rotate(${strapEndAngleDeg.toFixed(1)})`">
            <!-- Folded leather/fabric tab entering crimp -->
            <rect x="-7.5" y="-33" width="15" height="9" rx="1.5" fill="#23211f" stroke="rgba(207,162,95,0.28)" stroke-width="0.7" />
            <!-- Brushed metal crimp clamp with two micro-rivets -->
            <rect x="-9" y="-26" width="18" height="10" rx="2.2" fill="url(#metalBrushed)" stroke="#4c4132" stroke-width="0.8" />
            <circle cx="-4.2" cy="-21" r="1.2" fill="#4f4334" />
            <circle cx="4.2" cy="-21" r="1.2" fill="#4f4334" />
            <!-- Swivel neck & collar -->
            <rect x="-4" y="-16" width="8" height="5" rx="1.5" fill="url(#metalDark)" stroke="rgba(216,190,143,0.45)" stroke-width="0.6" />
            <circle cx="0" cy="-10.5" r="4.2" fill="none" stroke="url(#metalBrushed)" stroke-width="2.2" />
          </g>

          <!-- Lower clip & strap-loop locked tightly to the badge's own angle & slot -->
          <g :transform="`rotate(${angleDeg.toFixed(1)})`">
            <!-- Outer metallic snap-clip straddling the card top edge -->
            <path
              d="M -6.5 -9.5 L 6.5 -9.5 L 7.8 2.5 C 7.8 5.2, 5.8 7, 3.2 7 L -3.2 7 C -5.8 7, -7.8 5.2, -7.8 2.5 Z"
              fill="url(#metalDark)"
              stroke="url(#metalBrushed)"
              stroke-width="1"
            />
            <!-- Tongue looping down through the punched badge slot -->
            <rect x="-5.2" y="-1.5" width="10.4" height="10.5" rx="3" fill="url(#metalBrushed)" stroke="#4c4132" stroke-width="0.75" />
            <!-- Metallic snap button rivet right over the slot -->
            <circle cx="0" cy="3.8" r="2.3" fill="#2d2925" stroke="#f0ddb6" stroke-width="0.8" />
            <circle cx="-0.6" cy="3.2" r="0.7" fill="#fff5df" opacity="0.8" />
          </g>
        </g>
      </svg>

      <!-- Suspended 3D Flippable Badge -->
      <div
        ref="cardRef"
        class="badge-pivot"
        :style="cardOuterStyle"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
        @pointerleave="onPointerLeave"
      >
        <div class="badge-3d" :style="cardInnerStyle">
          <!-- FRONT FACE -->
          <div class="badge-face badge-front">
            <div class="badge-slot" aria-hidden="true" />
            <div class="badge-sheen" :style="sheenStyle" aria-hidden="true" />

            <div class="badge-top">
              <span class="status-badge">
                <span class="pulse-dot" aria-hidden="true" />
                <span>ONLINE</span>
              </span>
              <span>EST. {{ SITE_DATA.estYear }}</span>
            </div>

            <div class="portrait-orbit">
              <div class="orbit-ring" aria-hidden="true" />
              <div class="orbit-ring-inner" aria-hidden="true" />
              <img :src="withBase(SITE_DATA.avatar)" :alt="`${SITE_DATA.name} 头像`" class="portrait-img" draggable="false" />
            </div>

            <div class="badge-name">{{ SITE_DATA.name }}</div>
            <div class="badge-motto">「{{ SITE_DATA.motto }}」</div>

            <div class="badge-meta">
              <span>GUANGZHOU · CN</span>
              <button type="button" class="flip-chip" @click.stop="toggleFlip">翻面 ↻</button>
            </div>
          </div>

          <!-- BACK FACE -->
          <div class="badge-face badge-back">
            <div class="badge-slot" aria-hidden="true" />
            <div class="badge-sheen" :style="sheenStyle" aria-hidden="true" />

            <div class="badge-top">
              <span class="back-label">ACCESS PASS</span>
              <span>UTC+8</span>
            </div>

            <div class="back-head">
              <div class="back-title">{{ SITE_DATA.name }}</div>
              <div class="back-role">{{ SITE_DATA.professionZh }}</div>
            </div>

            <div class="back-links">
              <button
                type="button"
                class="back-row"
                @click.stop="copyText(SITE_DATA.email, `已复制邮箱：${SITE_DATA.email}`)"
              >
                <span class="back-k">EMAIL</span>
                <span class="back-v">{{ SITE_DATA.email }}</span>
              </button>

              <a
                :href="SITE_DATA.githubUrl"
                target="_blank"
                rel="noreferrer"
                class="back-row"
                @click.stop
              >
                <span class="back-k">GITHUB</span>
                <span class="back-v">stephen688 ↗</span>
              </a>

              <button
                type="button"
                class="back-row"
                @click.stop="copyText(SITE_DATA.wechatOfficial, `已复制公众号：${SITE_DATA.wechatOfficial}`)"
              >
                <span class="back-k">WECHAT</span>
                <span class="back-v">{{ SITE_DATA.wechatOfficial }}</span>
              </button>

              <button
                type="button"
                class="back-row"
                @click.stop="copyText(SITE_DATA.bilibili, `已复制 B 站：${SITE_DATA.bilibili}`)"
              >
                <span class="back-k">BILIBILI</span>
                <span class="back-v">{{ SITE_DATA.bilibili }}</span>
              </button>
            </div>

            <div class="back-barcode" aria-hidden="true">
              <span v-for="(w, idx) in [2,1,3,1,2,4,1,2,1,3,2,1,3,1,2,1,4,1,2]" :key="idx" :style="{ width: `${w}px` }" />
            </div>

            <div class="badge-meta">
              <span>{{ SITE_DATA.location }} · PASS #01</span>
              <button type="button" class="flip-chip" @click.stop="toggleFlip">正面 ↻</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.lanyard-root {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 340px;
  margin: 0 auto;
}
.lanyard-stage {
  position: relative;
  width: 100%;
  aspect-ratio: 340 / 446;
  max-width: 340px;
  user-select: none;
  overflow: visible;
}
.lanyard-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 5;
  overflow: visible;
}
.badge-pivot {
  position: absolute;
  width: 264px;
  height: 330px;
  max-width: 84%;
  z-index: 3;
  transform-origin: 50% 11px;
  perspective: 1000px;
  cursor: grab;
  touch-action: none;
}
.lanyard-stage.is-dragging .badge-pivot {
  cursor: grabbing;
}
.badge-3d {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform 520ms cubic-bezier(0.22, 1, 0.36, 1);
}
.lanyard-stage.is-dragging .badge-3d {
  transition: transform 60ms linear;
}
.badge-face {
  position: absolute;
  inset: 0;
  border-radius: 16px;
  border: 1px solid var(--line);
  background: var(--bg-surface);
  box-shadow: var(--shadow-float), inset 0 1px 0 rgba(255, 255, 255, 0.06);
  padding: 24px 20px 18px;
  display: flex;
  flex-direction: column;
  align-items: center;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  overflow: hidden;
}
.badge-back {
  transform: rotateY(180deg);
  align-items: stretch;
  justify-content: space-between;
}
.badge-slot {
  position: absolute;
  top: 10px;
  left: 50%;
  transform: translateX(-50%);
  width: 48px;
  height: 8px;
  border-radius: 999px;
  background: var(--bg);
  border: 1px solid var(--line);
  box-shadow: inset 0 2px 3px rgba(0, 0, 0, 0.55), 0 1px 0 rgba(255, 255, 255, 0.08);
}
.badge-sheen {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 4;
  transition: opacity 180ms var(--ease-out);
}
.badge-top {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  margin-bottom: 14px;
}
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--accent);
}
.pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 8px var(--accent-glow);
}
.portrait-orbit {
  position: relative;
  width: 156px;
  height: 156px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
}
.orbit-ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1px dashed var(--line-accent);
  animation: lanyardSpin 34s linear infinite;
}
.orbit-ring::after {
  content: "";
  position: absolute;
  top: -3px;
  left: 50%;
  width: 5px;
  height: 5px;
  margin-left: -2.5px;
  border-radius: 50%;
  background: var(--accent);
}
.orbit-ring-inner {
  position: absolute;
  inset: 9px;
  border-radius: 50%;
  border: 1px solid var(--line);
}
@keyframes lanyardSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.portrait-img {
  position: relative;
  z-index: 2;
  width: 132px;
  height: 132px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
  pointer-events: none;
}
.badge-name {
  font-family: var(--font-serif);
  font-size: 1.15rem;
  font-weight: 500;
  color: var(--text);
  margin-bottom: 3px;
}
.badge-motto {
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-bottom: auto;
}
.badge-meta {
  width: 100%;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid var(--line-soft);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--text-muted);
}
.flip-chip {
  font-family: var(--font-sans);
  font-size: 0.74rem;
  color: var(--accent);
  padding: 2px 6px;
  border-radius: 6px;
  transition: background-color 150ms var(--ease-out);
}
.flip-chip:hover {
  background: var(--accent-soft);
}

/* Back face content */
.back-label {
  color: var(--accent);
}
.back-head {
  margin-bottom: 10px;
}
.back-title {
  font-family: var(--font-serif);
  font-size: 1.08rem;
  font-weight: 500;
  color: var(--text);
}
.back-role {
  font-size: 0.78rem;
  color: var(--text-secondary);
  margin-top: 2px;
}
.back-links {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.back-row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 8px;
  border: 1px solid var(--line-soft);
  background: var(--bg);
  text-align: left;
  transition: border-color 160ms var(--ease-out), color 160ms var(--ease-out);
}
.back-row:hover {
  border-color: var(--line-accent);
}
.back-k {
  font-family: var(--font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.06em;
  color: var(--text-muted);
  flex-shrink: 0;
}
.back-v {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.back-row:hover .back-v {
  color: var(--accent);
}
.back-barcode {
  margin-top: 10px;
  height: 18px;
  display: flex;
  align-items: stretch;
  justify-content: center;
  gap: 3px;
  opacity: 0.36;
}
.back-barcode span {
  display: block;
  background: var(--text-muted);
  border-radius: 1px;
}

@media (prefers-reduced-motion: reduce) {
  .orbit-ring { animation: none; }
  .badge-3d { transition: none; }
}
</style>
