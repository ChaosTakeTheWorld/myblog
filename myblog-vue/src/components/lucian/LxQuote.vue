<!-- Lucian UX/UI Prompt #220 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#220 -->
<!--
  移植自 #220 Selection quote-share tooltip
  用在哪里：文章详情页正文——点选或拖选一句话，弹出「高亮 / 复制 / 引用」工具条
  适配：正文段落由 props 传入并按句号切分为可选句子；工具条定位改为相对正文容器、
        高亮从左到右铺色并保留、复制后按钮变对勾并滑出提示的动效原样保留。
        「引用」会把该句填入评论框（emit quote）。
-->
<template>
  <div ref="rootEl" class="ux u220">
    <div ref="arEl" class="u220-ar" @click="onAreaClick" @mouseup="onMouseUp">
      <p v-for="(para, pi) in paragraphs" :key="pi">
        <template v-for="(s, si) in split(para)" :key="si">
          <span
            class="u220-s"
            :class="{ 'is-hl': isHighlighted(pi, si), 'is-sel': cur && cur.pi === pi && cur.si === si }"
            @click.stop="onSentenceClick($event, pi, si)"
          >{{ s.text }}</span>{{ s.gap }}
        </template>
      </p>
    </div>

    <div ref="tipEl" class="u220-tip" :class="{ 'is-on': !!cur }" role="toolbar" aria-label="句子工具">
      <button type="button" class="u220-hl" aria-label="高亮" @click="onHighlight">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M9.5 2.5l4 4-6 6H3.5v-4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
          <path d="M2 14.5h12" stroke="#FDE047" stroke-width="2" stroke-linecap="round" />
        </svg>
      </button>
      <button type="button" class="u220-cp" :class="{ 'is-ok': copied }" aria-label="复制" @click="onCopy">
        <svg class="u220-cpi" viewBox="0 0 16 16" aria-hidden="true">
          <rect x="5" y="5" width="8.5" height="8.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.6" />
          <path d="M10.5 3.2V3a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5" fill="none" stroke="currentColor" stroke-width="1.6" />
        </svg>
        <svg class="u220-ok" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3 8.5l3.2 3.2L13 5" fill="none" stroke="#4ADE80" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <button type="button" class="u220-sh" aria-label="引用到评论" @click="onQuote">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M8 10V2.5M5 5.5l3-3 3 3M3 9v3.5A1.5 1.5 0 0 0 4.5 14h7a1.5 1.5 0 0 0 1.5-1.5V9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
    </div>

    <div ref="toastEl" class="u220-toast" :class="{ 'is-on': toastOn }" role="status">{{ toastText }}</div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, ref } from 'vue'

const props = defineProps({
  /** 正文段落数组 */
  paragraphs: { type: Array, default: () => [] },
  /** 已高亮的句子键集合（形如 '0-2'），由父组件持久化 */
  highlighted: { type: Array, default: () => [] }
})
const emit = defineEmits(['highlight', 'quote'])

const rootEl = ref(null)
const arEl = ref(null)
const tipEl = ref(null)

const cur = ref(null)
const copied = ref(false)
const toastOn = ref(false)
const toastText = ref('')
let toastTimer = 0
let hideTimer = 0

/** 按中英文句末标点切句，保留标点后的空白 */
function split(para) {
  const out = []
  const re = /[^。！？!?；;\n]+[。！？!?；;]?/g
  let m
  let lastIndex = 0
  while ((m = re.exec(para)) !== null) {
    const text = m[0]
    const gap = para.slice(lastIndex + text.length, re.lastIndex)
    out.push({ text, gap })
    lastIndex = re.lastIndex
  }
  if (!out.length && para) out.push({ text: para, gap: '' })
  return out
}

function key(pi, si) {
  return `${pi}-${si}`
}

function isHighlighted(pi, si) {
  return props.highlighted.includes(key(pi, si))
}

function sentenceText(pi, si) {
  const list = split(props.paragraphs[pi] || '')
  return list[si] ? list[si].text : ''
}

function show(rect, pi, si) {
  const r = rootEl.value.getBoundingClientRect()
  const k = rootEl.value.offsetWidth / (r.width || 1)
  tipEl.value.style.left = Math.max(56, Math.min(rootEl.value.offsetWidth - 56, (rect.left + rect.width / 2 - r.left) * k)) + 'px'
  tipEl.value.style.top = Math.max(42, (rect.top - r.top) * k) + 'px'
  cur.value = { pi, si }
  copied.value = false
}

function hide() {
  cur.value = null
}

function onSentenceClick(e, pi, si) {
  const sel = window.getSelection && window.getSelection()
  if (sel && !sel.isCollapsed && rootEl.value.contains(sel.anchorNode)) return
  if (cur.value && cur.value.pi === pi && cur.value.si === si) {
    hide()
    return
  }
  const el = e.currentTarget
  const rs = el.getClientRects()
  show(rs[0] || el.getBoundingClientRect(), pi, si)
}

function onAreaClick(e) {
  if (!e.target.closest('.u220-s')) hide()
}

function onMouseUp() {
  const sel = window.getSelection && window.getSelection()
  if (!sel || sel.isCollapsed || !arEl.value.contains(sel.anchorNode)) return
  const rg = sel.getRangeAt(0)
  const node = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement
  const el = node && node.closest ? node.closest('.u220-s') : null
  if (!el) return
  const paras = Array.prototype.slice.call(arEl.value.querySelectorAll('p'))
  const pEl = el.closest('p')
  const pi = paras.indexOf(pEl)
  const si = Array.prototype.slice.call(pEl.querySelectorAll('.u220-s')).indexOf(el)
  show(rg.getClientRects()[0] || rg.getBoundingClientRect(), pi, si)
}

function note(msg) {
  clearTimeout(toastTimer)
  toastText.value = msg
  toastOn.value = true
  toastTimer = setTimeout(() => {
    toastOn.value = false
  }, 1600)
}

function onHighlight() {
  if (!cur.value) return
  emit('highlight', key(cur.value.pi, cur.value.si))
  hide()
}

function onCopy() {
  const text = cur.value ? sentenceText(cur.value.pi, cur.value.si) : ''
  try {
    if (navigator.clipboard && text) navigator.clipboard.writeText(`「${text}」`).catch(() => {})
  } catch (e) {
    // 剪贴板不可用时静默忽略
  }
  copied.value = true
  note('已复制这句话')
  clearTimeout(hideTimer)
  hideTimer = setTimeout(hide, 700)
}

function onQuote() {
  if (!cur.value) return
  const text = sentenceText(cur.value.pi, cur.value.si)
  emit('quote', text)
  note('已填入评论框')
  hide()
}

onBeforeUnmount(() => {
  clearTimeout(toastTimer)
  clearTimeout(hideTimer)
})
</script>

<style>
@import '@/styles/lucian/u220.css';

/* 布局适配：原元素是 340×340 演示卡，改为正文容器 */
.u220 {
  width: 100%;
  height: auto;
  border-radius: 0;
  background: none;
  box-shadow: none;
  overflow: visible;
}

.u220-ar {
  position: relative;
  inset: auto;
  padding: 0;
}

.u220-ar p {
  margin: 0 0 16px;
  font-size: 15.5px;
  line-height: 1.9;
  font-weight: 500;
  color: var(--ux-ink-2);
}

.u220-ar p:last-child {
  margin-bottom: 0;
}

.u220-tip,
.u220-toast {
  position: absolute;
}

.u220-toast {
  left: 50%;
  bottom: 8px;
  z-index: 4;
}
</style>
