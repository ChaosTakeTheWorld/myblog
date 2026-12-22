<!-- Lucian UX/UI Prompt #435 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#435 -->
<!--
  移植自 #435 Toast notifications
  用在哪里：全站操作反馈（新增 / 修改 / 删除 / 登录 / 注册）
  适配：队列由 useToast 管理，这里只渲染；堆叠扇开、计时条、侧滑关闭、撤销态与
        全部动效数值原样保留。移除原元素自带的 Save 触发按钮，改为固定在视口右下角。
-->
<template>
  <div class="ux u435" :class="{ 'has-toasts': toasts.length > 0 }" aria-live="polite">
    <section
      ref="regionEl"
      class="u435-rg"
      :class="{ 'is-paused': open }"
      :style="{ height: regionHeight + 'px' }"
      aria-label="通知"
      @pointerenter="setOpen(true)"
      @pointerleave="scheduleClose"
      @focusin="setOpen(true)"
      @focusout="onFocusOut"
      @keydown="onKeydown"
    >
      <div
        v-for="(t, k) in toasts"
        :key="t.id"
        class="u435-t"
        :class="{ 'is-in': t.id > lastSeen, 'is-undo': t.undone, 'is-drag': dragId === t.id, 'is-back': !open && k < toasts.length - 1 }"
        :style="styleFor(k)"
        :data-id="t.id"
        role="status"
        @pointerdown="onDown($event, t)"
        @pointermove="onMove($event, t)"
        @pointerup="onUp($event, t)"
        @pointercancel="onUp($event, t)"
      >
        <span class="u435-ic" aria-hidden="true">
          <span class="ok"><svg viewBox="0 0 24 24"><path d="m6 12.5 4 4 8-9" /></svg></span>
          <span class="bk">
            <svg viewBox="0 0 24 24">
              <path d="M9 14 4.5 9.5 9 5" />
              <path d="M4.5 9.5h9a5.5 5.5 0 0 1 0 11H11" />
            </svg>
          </span>
        </span>
        <span class="u435-tx">
          <b :aria-hidden="t.undone ? 'true' : undefined">{{ t.message }}</b>
          <b :aria-hidden="t.undone ? undefined : 'true'">已撤销</b>
        </span>
        <button v-if="t.undo" type="button" class="u435-un" @click="onUndo(t)">撤销</button>
        <button type="button" class="u435-x" aria-label="关闭提示" @click="dismiss(t.id)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
        <span class="u435-pb" aria-hidden="true">
          <i :style="{ animationDuration: t.undone ? '2000ms' : t.life + 'ms' }"></i>
        </span>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useToasts } from '@/composables/useToast'

const { toasts, dismissToast, markUndone } = useToasts()

const H = 56
const GAP = 8
const regionEl = ref(null)
const open = ref(false)
const lastSeen = ref(0)
const dragId = ref(null)
const drag = { x0: 0, dx: 0, last: [] }
let leaveTimer = 0
const timers = new Map()

const regionHeight = computed(() => {
  const n = toasts.length
  return open.value && n > 1 ? n * H + (n - 1) * GAP : H + 20
})

function styleFor(k) {
  const n = toasts.length
  const i = n - 1 - k
  const y = open.value ? -i * (H + GAP) : -i * 11
  const s = open.value ? 1 : 1 - i * 0.055
  return {
    '--y': y + 'px',
    '--s': s.toFixed(3),
    '--o': i < 3 ? 1 : 0,
    '--x': dragId.value === toasts[k].id ? drag.dx.toFixed(1) + 'px' : '0px',
    zIndex: String(20 - i)
  }
}

function setOpen(v) {
  if (open.value === v) return
  open.value = v
  clearTimeout(leaveTimer)
  toasts.forEach((t) => {
    const tm = timers.get(t.id)
    if (v) {
      clearTimeout(tm)
    } else {
      startTimer(t)
    }
  })
}

function scheduleClose() {
  clearTimeout(leaveTimer)
  leaveTimer = setTimeout(() => {
    if (regionEl.value && !regionEl.value.contains(document.activeElement)) setOpen(false)
  }, 120)
}

function onFocusOut(e) {
  if (!regionEl.value || !regionEl.value.contains(e.relatedTarget)) setOpen(false)
}

function onKeydown(e) {
  if (e.key !== 'Escape') return
  const el = e.target.closest('.u435-t')
  if (!el) return
  const t = toasts.find((x) => x.id === Number(el.dataset.id)) || toasts[toasts.length - 1]
  if (t) {
    e.preventDefault()
    e.stopPropagation()
    dismiss(t.id)
  }
}

function startTimer(t) {
  clearTimeout(timers.get(t.id))
  if (open.value) return
  timers.set(
    t.id,
    setTimeout(() => {
      dismiss(t.id)
    }, t.undone ? 2000 : t.life)
  )
}

function dismiss(id) {
  clearTimeout(timers.get(id))
  timers.delete(id)
  dismissToast(id)
}

function onUndo(t) {
  if (t.undone) return
  markUndone(t.id)
  startTimer(t)
}

/* ===== 侧滑关闭 ===== */

function onDown(e, t) {
  if (e.button !== 0 || e.target.closest('button')) return
  dragId.value = t.id
  drag.x0 = e.clientX
  drag.dx = 0
  drag.last = [[e.clientX, e.timeStamp]]
  try {
    e.currentTarget.setPointerCapture(e.pointerId)
  } catch (err) {
    // 忽略
  }
}

function onMove(e, t) {
  if (dragId.value !== t.id) return
  drag.dx = e.clientX - drag.x0
  drag.last.push([e.clientX, e.timeStamp])
  if (drag.last.length > 5) drag.last.shift()
}

function onUp(e, t) {
  if (dragId.value !== t.id) return
  const a = drag.last[0]
  const b = drag.last[drag.last.length - 1]
  const v = b && a && b[1] > a[1] ? (b[0] - a[0]) / (b[1] - a[1]) : 0
  dragId.value = null
  if (Math.abs(drag.dx) > 80 || Math.abs(v) > 0.6) dismiss(t.id)
  drag.dx = 0
}

watch(
  () => toasts.length,
  () => {
    const newest = toasts[toasts.length - 1]
    if (newest) {
      lastSeen.value = newest.id - 1
      requestAnimationFrame(() => {
        lastSeen.value = newest.id
      })
      startTimer(newest)
    }
  }
)

onMounted(() => {
  toasts.forEach((t) => startTimer(t))
  lastSeen.value = toasts.length ? toasts[toasts.length - 1].id : 0
})

onBeforeUnmount(() => {
  clearTimeout(leaveTimer)
  timers.forEach((tm) => clearTimeout(tm))
  timers.clear()
})
</script>

<style>
@import '@/styles/lucian/u435.css';

/* 布局适配：原元素是 340×300 演示框，改为固定在视口右下角 */
.u435 {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 80;
  width: 340px;
  max-width: calc(100vw - 40px);
  height: auto;
  pointer-events: none;
}

/* 没有通知时不接收指针事件，否则这块透明区域会盖住右下角的返回顶部按钮 */
.u435-rg {
  position: relative;
  left: auto;
  right: 0;
  bottom: 0;
  width: 100%;
  pointer-events: none;
  transition: height 0.4s var(--ux-ease);
}

.u435.has-toasts .u435-rg {
  pointer-events: auto;
}

@media (max-width: 480px) {
  .u435 {
    right: 12px;
    left: 12px;
    bottom: 12px;
    width: auto;
    max-width: none;
  }
}
</style>
