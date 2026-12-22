<!-- Lucian UX/UI Prompt #432 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#432 -->
<!--
  移植自 #432 File upload
  用在哪里：后台「图片管理」的新增图片上传（对应原 AddPhoto.aspx 的 fileUp 控件）
  适配：上传完成后通过事件把原始文件对象交给外部（由页面调用 /api/upload 上传）；
        拖入时边框变实线、文档从上方落入、进度环填充、完成时绿色对勾弹出的动效原样保留。
-->
<template>
  <div ref="rootEl" class="ux u432" :class="{ 'is-drag': dragging, 'is-up': phase !== 'idle', 'is-done': phase === 'done', 'is-out': phase === 'out', 'is-err': phase === 'err' }">
    <div
      ref="dzEl"
      class="u432-dz"
      tabindex="0"
      role="button"
      aria-label="上传图片"
      @click="onClick"
      @keydown="onKey"
      @dragenter="onDragEnter"
      @dragover.prevent
      @dragleave="onDragLeave"
      @drop="onDrop"
    >
      <div class="u432-idle">
        <span class="u432-ar" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M12 16V5M7 9.5 12 4.5l5 5" />
            <path d="M5 15v2.5A2.5 2.5 0 0 0 7.5 20h9a2.5 2.5 0 0 0 2.5-2.5V15" />
          </svg>
        </span>
        <b>把图片拖到这里</b><b aria-hidden="true">松开即可上传</b>
        <small>或 <button type="button" class="u432-br" tabindex="-1">浏览文件</button> · 限 5 MB 以内</small>
      </div>
      <div class="u432-up" aria-hidden="true">
        <div class="u432-st">
          <svg class="u432-ring" viewBox="0 0 100 100">
            <circle class="tk" cx="50" cy="50" r="46" />
            <circle ref="ringEl" class="pg" cx="50" cy="50" r="46" />
          </svg>
          <svg class="u432-doc" viewBox="0 0 50 62">
            <path class="pp" d="M6 1h26l15 15v39a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6V7a6 6 0 0 1 6-6z" />
            <path class="fd" d="M32 1v10a5 5 0 0 0 5 5h10z" />
            <rect class="ln" x="9" y="22" width="24" height="3" rx="1.5" />
            <rect class="ln" x="9" y="29" width="30" height="3" rx="1.5" />
            <rect class="tg" x="-4" y="40" width="28" height="14" rx="3.5" :style="{ '--c': tagColor }" />
            <text x="10" y="50" text-anchor="middle">{{ tagText }}</text>
          </svg>
          <span class="u432-ok"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg></span>
        </div>
        <p class="u432-nm">{{ fileName }} <small>{{ statusText }}</small></p>
      </div>
      <input ref="fileEl" class="u432-file" type="file" accept="image/*" tabindex="-1" aria-hidden="true" @change="onChange" />
    </div>
    <p class="u432-live" role="status">{{ liveText }}</p>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'

const props = defineProps({
  maxSize: { type: Number, default: 5 * 1024 * 1024 }
})
const emit = defineEmits(['uploaded', 'error'])

const COLORS = { jpg: '#0090FF', jpeg: '#0090FF', png: '#8E4EC6', gif: '#C27A12', webp: '#22C3A6', svg: '#2B63D9' }

const rootEl = ref(null)
const dzEl = ref(null)
const ringEl = ref(null)
const fileEl = ref(null)
const dragging = ref(false)
const phase = ref('idle')
const fileName = ref('')
const statusText = ref('')
const liveText = ref('')
const tagText = ref('IMG')
const tagColor = ref('#0090FF')
const percent = ref(0)
let depth = 0
let raf = 0
let timers = []
let busy = false

const reducedMotion = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function later(fn, ms) {
  timers.push(setTimeout(fn, ms))
}

function sizeText(b) {
  return b < 1048576 ? Math.max(1, Math.round(b / 1024)) + 'KB' : (b / 1048576).toFixed(1) + 'MB'
}

function setRing(e) {
  if (ringEl.value) ringEl.value.style.strokeDashoffset = (289 * (1 - e)).toFixed(1)
}

function reset() {
  phase.value = 'idle'
  setRing(0)
  busy = false
}

function upload(f) {
  if (busy || !f) return
  busy = true
  const ext = (/\.([a-z0-9]+)$/i.exec(f.name) || [, 'img'])[1].toLowerCase()
  tagColor.value = COLORS[ext] || '#6B7280'
  tagText.value = ext.slice(0, 4).toUpperCase()
  fileName.value = f.name
  const tooBig = f.size > props.maxSize
  phase.value = 'up'
  setRing(0)
  statusText.value = '· 0%'
  percent.value = 0

  const t0 = performance.now() + (reducedMotion() ? 0 : 450)
  const dur = reducedMotion() ? 300 : 1500
  cancelAnimationFrame(raf)
  const step = (now) => {
    const k = Math.max(0, Math.min(1, (now - t0) / dur))
    let e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2
    if (tooBig) e = Math.min(e, 0.18)
    setRing(e)
    percent.value = Math.round(e * 100)
    statusText.value = '· ' + percent.value + '%'
    if (k < 1) {
      raf = requestAnimationFrame(step)
      return
    }
    if (tooBig) {
      phase.value = 'err'
      statusText.value = '· 超过 ' + sizeText(props.maxSize)
      liveText.value = '文件过大'
      emit('error', '图片超过大小限制')
    } else {
      phase.value = 'done'
      statusText.value = '· ' + sizeText(f.size)
      liveText.value = f.name + ' 上传完成'
      emit('uploaded', { name: f.name, file: f })
    }
    later(() => {
      phase.value = 'out'
      later(reset, 350)
    }, reducedMotion() ? 900 : 1700)
  }
  raf = requestAnimationFrame(step)
}

function onClick(e) {
  if (!busy && e.target !== fileEl.value && fileEl.value) fileEl.value.click()
}

function onKey(e) {
  if ((e.key === 'Enter' || e.key === ' ') && !busy && fileEl.value) {
    e.preventDefault()
    fileEl.value.click()
  }
}

function onChange() {
  const f = fileEl.value.files[0]
  if (fileEl.value) fileEl.value.value = ''
  upload(f)
}

function onDragEnter(e) {
  e.preventDefault()
  depth++
  if (!busy) dragging.value = true
}

function onDragLeave() {
  depth = Math.max(0, depth - 1)
  if (!depth) dragging.value = false
}

function onDrop(e) {
  e.preventDefault()
  depth = 0
  dragging.value = false
  if (e.dataTransfer && e.dataTransfer.files.length) upload(e.dataTransfer.files[0])
}

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  timers.forEach(clearTimeout)
  timers = []
})
</script>

<style>
@import '@/styles/lucian/u432.css';

/* 布局适配：原元素是 340×300 演示框，改为随容器宽度 */
.u432 {
  width: 100%;
  height: auto;
  display: block;
}

.u432-dz {
  width: 100%;
  height: 228px;
}
</style>
