<!-- Lucian UX/UI Prompt #436 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#436 -->
<!--
  移植自 #436 Delete confirmation
  用在哪里：全站删除确认（文章、分类、评论、留言、友链、联系人、图片、博主、管理员）
  适配：改为受控弹层（v-model:open），标题/描述/按钮文案由外部传入；垃圾桶开盖、文档落入、
        合盖与弹层淡出动效原样保留，焦点陷阱与 Esc 关闭保留。
-->
<template>
  <Teleport to="body">
    <div v-if="open" class="overlay" @click.self="cancel">
      <div class="ux u436" :class="{ 'is-gone': gone, 'is-pre': pre, 'is-del': deleting }">
        <div ref="dialogEl" class="u436-d" role="alertdialog" tabindex="-1" :aria-labelledby="uid + 't'" :aria-describedby="uid + 'p'">
          <div class="u436-ic" aria-hidden="true" v-html="iconSvg"></div>
          <h3 :id="uid + 't'">{{ title }}</h3>
          <p :id="uid + 'p'">{{ description }}</p>
          <div class="u436-bs">
            <button type="button" class="u436-no" :aria-disabled="busy ? 'true' : undefined" @click="cancel">取消</button>
            <button type="button" class="u436-ok" :aria-disabled="busy ? 'true' : undefined" @click="confirm">
              {{ confirmText }}
            </button>
          </div>
        </div>
        <p class="u436-live" role="status">{{ liveText }}</p>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '确认删除？' },
  description: { type: String, default: '此操作无法撤销。' },
  confirmText: { type: String, default: '删除' }
})
const emit = defineEmits(['update:open', 'confirm', 'cancel'])

const uid = 'u436' + Math.random().toString(36).slice(2, 7)
const dialogEl = ref(null)
const busy = ref(false)
const gone = ref(false)
const pre = ref(true)
const deleting = ref(false)
const liveText = ref('')

const reducedMotion = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const iconSvg = computed(
  () =>
    `<svg viewBox="0 0 32 32"><defs><clipPath id="${uid}c"><rect x="-10" y="-30" width="52" height="40.5"/></clipPath></defs>` +
    `<g clip-path="url(#${uid}c)"><g class="doc"><path d="M12.5 -1.5h5l3 3v8h-8z"/><path d="M14.5 3.5h3.5M14.5 6h3.5" stroke-width="1.2"/></g></g>` +
    `<g class="lid"><path d="M5.5 9.5h21"/><path d="M12.5 9V7a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 19.5 7v2"/></g>` +
    `<g class="bd"><path d="M8 10.5l1.3 14.6a2.4 2.4 0 0 0 2.4 2.2h8.6a2.4 2.4 0 0 0 2.4-2.2L24 10.5"/><path d="M13.5 15v7.5M18.5 15v7.5"/></g></svg>`
)

function closeThenReturn() {
  gone.value = true
  setTimeout(
    () => {
      emit('update:open', false)
      gone.value = false
      deleting.value = false
      pre.value = true
      busy.value = false
    },
    reducedMotion() ? 300 : 900
  )
}

function cancel() {
  if (busy.value) return
  busy.value = true
  emit('cancel')
  closeThenReturn()
}

function confirm() {
  if (busy.value) return
  busy.value = true
  deleting.value = true
  setTimeout(
    () => {
      liveText.value = '已删除'
      emit('confirm')
      closeThenReturn()
    },
    reducedMotion() ? 200 : 1350
  )
}

function onKeydown(e) {
  if (!props.open) return
  if (e.key === 'Escape' && !busy.value && !gone.value) {
    e.preventDefault()
    e.stopPropagation()
    cancel()
    return
  }
  if (e.key === 'Tab' && dialogEl.value && dialogEl.value.contains(document.activeElement)) {
    const no = dialogEl.value.querySelector('.u436-no')
    const ok = dialogEl.value.querySelector('.u436-ok')
    const a = document.activeElement
    if (e.shiftKey && a === no) {
      e.preventDefault()
      ok.focus({ preventScroll: true })
    } else if (!e.shiftKey && a === ok) {
      e.preventDefault()
      no.focus({ preventScroll: true })
    }
  }
}

watch(
  () => props.open,
  async (v) => {
    if (v) {
      busy.value = false
      gone.value = false
      deleting.value = false
      pre.value = true
      liveText.value = ''
      await nextTick()
      requestAnimationFrame(() => {
        pre.value = false
      })
      document.addEventListener('keydown', onKeydown, true)
      await nextTick()
      if (dialogEl.value) dialogEl.value.focus({ preventScroll: true })
    } else {
      document.removeEventListener('keydown', onKeydown, true)
    }
  }
)
</script>

<style>
@import '@/styles/lucian/u436.css';

/* 布局适配：原元素是 340×300 演示框，这里作为弹层内容 */
.u436 {
  width: auto;
  height: auto;
  display: block;
}

.u436-d {
  width: 296px;
  max-width: calc(100vw - 40px);
}
</style>
