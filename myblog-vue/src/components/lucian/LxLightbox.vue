<!-- Lucian UX/UI Prompt #061 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#061 -->
<!--
  移植自 #061 Thumbnail-to-lightbox zoom
  用在哪里：前台「相册」页、后台「图片管理」的预览
  适配：缩略图改为真实图片；查看器与遮罩改为视口级固定定位，
        morph() 的 520ms / cubic-bezier(.2,.8,.2,1) 过渡、双击 2× 缩放、
        滚轮缩放、横向滑动切换、下拉关闭、方向键 / Esc / Tab 键盘操作全部原样保留。
-->
<template>
  <div ref="rootEl" class="ux u061" :class="{ 'is-open': isOpen, 'is-ready': isReady, 'is-zoom': zoom > 1 }">
    <div class="u061-grid">
      <button
        v-for="(it, i) in items"
        :key="it.src + i"
        ref="thEls"
        class="u061-th"
        type="button"
        :class="{ away: isOpen && i === cur }"
        :aria-label="`查看图片 ${it.title || i + 1}`"
        @click="open(i)"
      >
        <img :src="it.src" :alt="it.title || ''" loading="lazy" />
      </button>
    </div>

    <div ref="scrimEl" class="u061-scrim" aria-hidden="true" @click="close"></div>

    <div
      ref="viewEl"
      class="u061-view"
      role="dialog"
      aria-modal="true"
      aria-label="图片查看器"
      :aria-hidden="isOpen ? 'false' : 'true'"
    >
      <div ref="imgEl" class="u061-img">
        <img v-if="current" :src="current.src" :alt="current.title || ''" draggable="false" />
      </div>
      <div class="u061-ui">
        <span class="u061-zoom">2× 缩放</span>
        <button ref="xEl" class="u061-x" type="button" aria-label="关闭" @click="close">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <div class="u061-cap" aria-live="polite">
          <span>
            <small>{{ current ? current.meta || '' : '' }}</small>
            <b>{{ current ? current.title || '' : '' }}</b>
          </span>
          <em>{{ items.length ? `${cur + 1} / ${items.length}` : '' }}</em>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  /** [{ src, title, meta }] */
  items: { type: Array, default: () => [] }
})

const rootEl = ref(null)
const viewEl = ref(null)
const imgEl = ref(null)
const scrimEl = ref(null)
const xEl = ref(null)
const thEls = ref([])

const isOpen = ref(false)
const isReady = ref(false)
const cur = ref(0)
const zoom = ref(1)

const current = computed(() => props.items[cur.value] || null)

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* 缩放与平移状态 */
let tx = 0
let ty = 0
/* 指针手势状态 */
let sx = 0
let sy = 0
let ox = 0
let oy = 0
let mode = ''
let restoreTimer = 0

/* 缩略图在视口中的位置（查看器为视口级固定定位，故用 getBoundingClientRect） */
function rectOf(i) {
  const t = thEls.value[i]
  if (!t) return { l: 0, t: 0, w: 0, h: 0 }
  const r = t.getBoundingClientRect()
  return { l: r.left, t: r.top, w: r.width, h: r.height }
}

function setZoom(nz, px, py) {
  const v = viewEl.value
  if (!v) return
  const W = v.clientWidth
  const H = v.clientHeight
  const z = zoom.value
  if (nz > 1) {
    tx = Math.min(0, Math.max(W - W * nz, px - (px - tx) * nz / z))
    ty = Math.min(0, Math.max(H - H * nz, py - (py - ty) * nz / z))
  } else {
    tx = 0
    ty = 0
  }
  zoom.value = nz
  imgEl.value.style.transform = `translate(${tx}px,${ty}px) scale(${nz})`
}

function morph(from, to, done) {
  const v = viewEl.value
  if (!v) return
  const full = { l: 0, t: 0, w: window.innerWidth, h: window.innerHeight }
  const a = from || full
  const b = to || full
  if (reduced()) {
    done && done()
    return
  }
  v.animate(
    [
      { left: a.l + 'px', top: a.t + 'px', width: a.w + 'px', height: a.h + 'px', borderRadius: from ? '18px' : '30px' },
      { left: b.l + 'px', top: b.t + 'px', width: b.w + 'px', height: b.h + 'px', borderRadius: to ? '18px' : '30px' }
    ],
    { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' }
  ).onfinish = () => {
    done && done()
  }
}

function open(i) {
  if (isOpen.value || !props.items.length) return
  isOpen.value = true
  cur.value = i
  setZoom(1)
  if (viewEl.value) viewEl.value.style.transform = ''
  if (scrimEl.value) scrimEl.value.style.opacity = ''
  if (rootEl.value) rootEl.value.style.removeProperty('--so')
  document.body.style.overflow = 'hidden'
  morph(rectOf(i), null, () => {
    isReady.value = true
    if (xEl.value) xEl.value.focus({ preventScroll: true })
  })
}

function close() {
  if (!isOpen.value) return
  const i = cur.value
  isReady.value = false
  setZoom(1)
  if (viewEl.value) viewEl.value.style.transform = ''
  if (rootEl.value) rootEl.value.style.removeProperty('--so')
  if (scrimEl.value) scrimEl.value.style.opacity = '0'
  morph(null, rectOf(i), () => {
    isOpen.value = false
    document.body.style.overflow = ''
    if (scrimEl.value) scrimEl.value.style.opacity = ''
    const t = thEls.value[i]
    if (t) t.focus({ preventScroll: true })
  })
}

function go(d) {
  if (!isOpen.value) return
  const n = (cur.value + d + props.items.length) % props.items.length
  cur.value = n
  setZoom(1)
  if (!reduced() && imgEl.value) {
    imgEl.value.animate(
      [
        { transform: `translateX(${d * 40}px)`, opacity: 0.2 },
        { transform: 'none', opacity: 1 }
      ],
      { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }
    )
  }
}

/* ===== 手势与键盘 ===== */

function onDblClick(e) {
  if (e.target.closest('button')) return
  const r = viewEl.value.getBoundingClientRect()
  const k = viewEl.value.clientWidth / r.width
  imgEl.value.classList.remove('now')
  setZoom(zoom.value > 1 ? 1 : 2, (e.clientX - r.left) * k, (e.clientY - r.top) * k)
}

function onWheel(e) {
  if (!isOpen.value) return
  e.preventDefault()
  const r = viewEl.value.getBoundingClientRect()
  const k = viewEl.value.clientWidth / r.width
  imgEl.value.classList.add('now')
  setZoom(
    Math.max(1, Math.min(3, zoom.value * (e.deltaY < 0 ? 1.12 : 0.89))),
    (e.clientX - r.left) * k,
    (e.clientY - r.top) * k
  )
}

function onPointerDown(e) {
  if (e.target.closest('button') || !isOpen.value) return
  sx = e.clientX
  sy = e.clientY
  ox = tx
  oy = ty
  mode = 'wait'
  viewEl.value.setPointerCapture(e.pointerId)
}

function onPointerMove(e) {
  if (!mode) return
  const r = viewEl.value.getBoundingClientRect()
  const k = viewEl.value.clientWidth / r.width
  const dx = (e.clientX - sx) * k
  const dy = (e.clientY - sy) * k
  if (mode === 'wait' && Math.hypot(dx, dy) > 6) {
    mode = zoom.value > 1 ? 'pan' : Math.abs(dy) > Math.abs(dx) ? 'down' : 'side'
  }
  if (mode === 'pan') {
    imgEl.value.classList.add('now')
    const W = viewEl.value.clientWidth
    const H = viewEl.value.clientHeight
    tx = Math.min(0, Math.max(W - W * zoom.value, ox + dx))
    ty = Math.min(0, Math.max(H - H * zoom.value, oy + dy))
    imgEl.value.style.transform = `translate(${tx}px,${ty}px) scale(${zoom.value})`
  } else if (mode === 'down') {
    const d = Math.max(0, dy)
    viewEl.value.style.transform = `translateY(${d}px) scale(${1 - d / 1600})`
    rootEl.value.style.setProperty('--so', Math.max(0.2, 1 - d / 300).toFixed(2))
  } else if (mode === 'side') {
    imgEl.value.classList.add('now')
    imgEl.value.style.transform = `translateX(${dx * 0.5}px)`
  }
}

function onPointerUp(e) {
  if (!mode) return
  const r = viewEl.value.getBoundingClientRect()
  const k = viewEl.value.clientWidth / r.width
  const dx = (e.clientX - sx) * k
  const dy = (e.clientY - sy) * k
  const m = mode
  mode = ''
  imgEl.value.classList.remove('now')
  if (m === 'down') {
    if (dy > 110) {
      close()
      return
    }
    viewEl.value.style.transition = 'transform .4s cubic-bezier(.34,1.4,.64,1)'
    viewEl.value.style.transform = ''
    rootEl.value.style.removeProperty('--so')
    clearTimeout(restoreTimer)
    restoreTimer = setTimeout(() => {
      if (viewEl.value) viewEl.value.style.transition = ''
    }, 420)
  } else if (m === 'side') {
    imgEl.value.style.transform = ''
    if (Math.abs(dx) > 70) go(dx < 0 ? 1 : -1)
  }
}

function onKeyDown(e) {
  if (!isOpen.value) return
  if (e.key === 'Escape') {
    e.preventDefault()
    close()
  } else if (e.key === 'ArrowRight') {
    e.preventDefault()
    go(1)
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault()
    go(-1)
  } else if (e.key === 'Tab') {
    e.preventDefault()
    if (xEl.value) xEl.value.focus()
  }
}

onMounted(() => {
  const v = viewEl.value
  const root = rootEl.value
  v.addEventListener('dblclick', onDblClick)
  v.addEventListener('wheel', onWheel, { passive: false })
  v.addEventListener('pointerdown', onPointerDown)
  v.addEventListener('pointermove', onPointerMove)
  v.addEventListener('pointerup', onPointerUp)
  v.addEventListener('pointercancel', onPointerUp)
  root.addEventListener('keydown', onKeyDown)
})

onBeforeUnmount(() => {
  const v = viewEl.value
  const root = rootEl.value
  if (v) {
    v.removeEventListener('dblclick', onDblClick)
    v.removeEventListener('wheel', onWheel)
    v.removeEventListener('pointerdown', onPointerDown)
    v.removeEventListener('pointermove', onPointerMove)
    v.removeEventListener('pointerup', onPointerUp)
    v.removeEventListener('pointercancel', onPointerUp)
  }
  if (root) root.removeEventListener('keydown', onKeyDown)
  clearTimeout(restoreTimer)
  document.body.style.overflow = ''
})

defineExpose({ open, close })
</script>

<style>
@import '@/styles/lucian/u061.css';

/* 布局适配：原元素是 340×480 演示卡，改为随容器宽度的相册网格 */
.u061 {
  width: 100%;
  height: auto;
  border-radius: 0;
  background: none;
  box-shadow: none;
  overflow: visible;
}

.u061-grid {
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  grid-auto-rows: 132px;
  gap: 12px;
  padding: 0;
}

.u061-th:nth-child(1),
.u061-th:nth-child(4),
.u061-th:nth-child(5) {
  grid-row: auto;
}

.u061-th img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* 查看器与遮罩提升为视口级固定定位，morph 过渡数值不变 */
.u061-scrim,
.u061-view {
  position: fixed;
  inset: 0;
}

.u061-scrim {
  z-index: 70;
}

.u061-view {
  z-index: 71;
}

.u061-img img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

@media (max-width: 560px) {
  .u061-grid {
    grid-template-columns: repeat(2, 1fr);
    grid-auto-rows: 118px;
    gap: 10px;
  }
}
</style>
