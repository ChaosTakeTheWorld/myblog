<!-- Lucian UX/UI Prompt #031 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#031 -->
<!--
  移植自 #031 Custom select listbox
  用在哪里：后台搜索栏的「搜索字段」选择（对应原 ddlSearch 下拉框）、表单中的分类选择
  适配：选项由 props 传入，v-model 双向绑定；列表从字段下方生长打开、当前项对勾、
        高亮条弹簧滑动、方向键 / Home / End / 字母键跳转 / Esc 关闭原样保留。
-->
<template>
  <div ref="rootEl" class="ux u031" :class="{ 'is-open': open }">
    <div ref="fieldEl" class="u031-f">
      <span v-if="label" class="u031-lab">{{ label }}</span>
      <button
        ref="btnEl"
        class="u031-btn"
        type="button"
        aria-haspopup="listbox"
        :aria-expanded="open ? 'true' : 'false'"
        :aria-controls="listId"
        @click="toggle"
        @keydown="onBtnKey"
      >
        <span class="u031-v"><b>{{ current ? current.label : placeholder }}</b></span>
        <svg class="u031-car" viewBox="0 0 18 18" aria-hidden="true"><path d="M4.5 7l4.5 4.5L13.5 7" /></svg>
      </button>
      <ul :id="listId" ref="listEl" class="u031-list" :class="{ 'is-open': open }" role="listbox" tabindex="-1" :aria-label="label || '选项'">
        <li class="u031-hl" :style="{ '--i': active }" role="presentation" aria-hidden="true"></li>
        <li
          v-for="(o, i) in options"
          :key="o.value"
          class="u031-o"
          role="option"
          :id="`${listId}-${i}`"
          :aria-selected="o.value === modelValue ? 'true' : 'false'"
          @pointermove="onHover(i)"
          @click="choose(i)"
        >
          {{ o.label }}
          <small v-if="o.hint">{{ o.hint }}</small>
          <svg class="u031-ck" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 9.5l3.5 3.5L14 6" /></svg>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  options: { type: Array, required: true },
  modelValue: { type: [String, Number], default: '' },
  label: { type: String, default: '' },
  placeholder: { type: String, default: '请选择' }
})
const emit = defineEmits(['update:modelValue'])

const rootEl = ref(null)
const fieldEl = ref(null)
const btnEl = ref(null)
const listEl = ref(null)
const open = ref(false)
const active = ref(0)
const listId = 'u031-' + Math.random().toString(36).slice(2, 7)
let typed = ''
let typedTimer = 0

const current = computed(() => props.options.find((o) => o.value === props.modelValue) || null)

function mark() {
  if (!listEl.value || !props.options.length) return
  const item = listEl.value.querySelectorAll('.u031-o')[active.value]
  if (item) listEl.value.setAttribute('aria-activedescendant', item.id)
}

function show() {
  open.value = true
  const i = props.options.findIndex((o) => o.value === props.modelValue)
  active.value = i >= 0 ? i : 0
  mark()
  if (listEl.value) listEl.value.focus({ preventScroll: true })
}

function hide(refocus) {
  open.value = false
  if (refocus && btnEl.value) btnEl.value.focus({ preventScroll: true })
}

function toggle() {
  if (open.value) hide(true)
  else show()
}

function choose(i) {
  const o = props.options[i]
  if (!o) return
  emit('update:modelValue', o.value)
  hide(true)
}

function onHover(i) {
  if (active.value !== i) {
    active.value = i
    mark()
  }
}

function onBtnKey(e) {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    show()
  }
}

function onListKey(e) {
  const n = props.options.length
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    active.value = Math.min(n - 1, active.value + 1)
    mark()
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    active.value = Math.max(0, active.value - 1)
    mark()
  } else if (e.key === 'Home') {
    e.preventDefault()
    active.value = 0
    mark()
  } else if (e.key === 'End') {
    e.preventDefault()
    active.value = n - 1
    mark()
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    choose(active.value)
  } else if (e.key === 'Escape') {
    e.preventDefault()
    hide(true)
  } else if (e.key === 'Tab') {
    hide(false)
  } else if (e.key.length === 1) {
    typed += e.key.toLowerCase()
    clearTimeout(typedTimer)
    typedTimer = setTimeout(() => {
      typed = ''
    }, 600)
    const hit = props.options.findIndex((o) => o.label.toLowerCase().startsWith(typed))
    if (hit >= 0) {
      active.value = hit
      mark()
    }
  }
}

function onListBlur() {
  setTimeout(() => {
    if (rootEl.value && !rootEl.value.contains(document.activeElement)) hide(false)
  }, 0)
}

function onDocDown(e) {
  if (!open.value) return
  if (rootEl.value && fieldEl.value && !fieldEl.value.contains(e.target)) hide(false)
}

watch(
  () => props.options,
  () => {
    if (active.value >= props.options.length) active.value = 0
  }
)

onMounted(() => {
  document.addEventListener('pointerdown', onDocDown)
  if (listEl.value) {
    listEl.value.addEventListener('keydown', onListKey)
    listEl.value.addEventListener('blur', onListBlur)
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocDown)
  clearTimeout(typedTimer)
  if (listEl.value) {
    listEl.value.removeEventListener('keydown', onListKey)
    listEl.value.removeEventListener('blur', onListBlur)
  }
})
</script>

<style>
@import '@/styles/lucian/u031.css';

/* 布局适配：原元素是 340×436 的带标题卡片，改为内嵌下拉字段 */
.u031 {
  width: 100%;
  height: auto;
  padding: 0;
  border-radius: 0;
  background: none;
  box-shadow: none;
}

.u031-f {
  margin-bottom: 0;
}

.u031-btn {
  height: 42px;
  border-radius: 12px;
  padding: 0 12px 0 14px;
}

.u031-v b {
  font-size: 14.5px;
  font-weight: 600;
}

.u031-o {
  height: 40px;
}

.u031-hl {
  height: 40px;
  transform: translateY(calc(var(--i, 0) * 40px));
}

.u031-list {
  min-width: 180px;
}
</style>
