<!-- Lucian UX/UI Prompt #429 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#429 -->
<!--
  移植自 #429 Search autocomplete
  用在哪里：顶栏全站搜索（搜索文章标题 / 摘要 / 作者）
  适配：数据源改为外部传入的 items（[{ title, meta, to }]），选中后通过事件回调跳转；
        下拉弹出、匹配字母加粗、↑↓ 选择条弹簧滑动、Enter 选中、Esc 关闭、
        Ctrl/⌘+K 聚焦全部原样保留。
-->
<template>
  <div ref="rootEl" class="ux u429" :class="{ 'is-open': isOpen }">
    <div class="u429-w">
      <label class="u429-f">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></svg>
        <input
          ref="inputEl"
          v-model="query"
          class="u429-in"
          type="text"
          role="combobox"
          :aria-expanded="isOpen ? 'true' : 'false'"
          aria-autocomplete="list"
          aria-label="搜索文章"
          :placeholder="placeholder"
          autocomplete="off"
          spellcheck="false"
          @input="onInput"
          @click="onClick"
          @keydown="onKeydown"
        />
        <kbd class="u429-kb" aria-hidden="true">{{ kbdText }}</kbd>
      </label>
      <div class="u429-dd" @mousedown.prevent>
        <i class="u429-pill" :style="{ '--py': Math.max(0, active) * 40 + 'px', '--po': active >= 0 ? 1 : 0 }" aria-hidden="true"></i>
        <div :id="listId" ref="listEl" class="u429-lb" role="listbox" @pointermove="onPointerMove" @click="onListClick">
          <template v-if="results.length">
            <div
              v-for="(item, i) in results"
              :key="item.id"
              class="u429-o"
              role="option"
              :id="`${listId}-${i}`"
              :aria-selected="i === active ? 'true' : 'false'"
              :style="{ '--i': i }"
              :data-i="i"
            >
              <span class="u429-ic" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z" />
                  <path d="M14 3v5h5M9 13h6M9 17h4" />
                </svg>
              </span>
              <span class="u429-t" v-html="highlight(item.title)"></span>
              <span class="u429-m">{{ item.meta }}</span>
              <span class="u429-en" aria-hidden="true">↵</span>
            </div>
          </template>
          <div v-else class="u429-no">没有匹配的结果</div>
        </div>
      </div>
    </div>
    <p class="u429-live" role="status">{{ liveText }}</p>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  items: { type: Array, default: () => [] },
  placeholder: { type: String, default: '搜索文章标题、摘要或作者' },
  modelValue: { type: String, default: '' }
})
const emit = defineEmits(['update:modelValue', 'select', 'search'])

const rootEl = ref(null)
const inputEl = ref(null)
const listEl = ref(null)
const query = ref(props.modelValue)
const isOpen = ref(false)
const active = ref(-1)
const liveText = ref('')
const listId = 'u429' + Math.random().toString(36).slice(2, 7)

const kbdText = computed(() => {
  if (typeof navigator === 'undefined') return 'Ctrl K'
  return /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '') ? '⌘K' : 'Ctrl K'
})

const results = computed(() => {
  const t = query.value.trim().toLowerCase()
  if (!t) return []
  return props.items
    .filter((d) => d.title.toLowerCase().includes(t) || (d.meta || '').toLowerCase().includes(t))
    .sort((a, b) => (a.title.toLowerCase().startsWith(t) ? 0 : 1) - (b.title.toLowerCase().startsWith(t) ? 0 : 1))
    .slice(0, 4)
})

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
}

function highlight(s) {
  const t = query.value.trim().toLowerCase()
  const i = s.toLowerCase().indexOf(t)
  if (!t || i < 0) return esc(s)
  return esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + t.length)) + '</mark>' + esc(s.slice(i + t.length))
}

function setOpen(v) {
  isOpen.value = v
  if (!v) active.value = -1
}

function render() {
  if (!query.value.trim()) {
    setOpen(false)
    return
  }
  setOpen(true)
  active.value = results.value.length ? 0 : -1
  liveText.value = results.value.length ? `${results.value.length} 条结果` : '没有匹配的结果'
}

function onInput() {
  emit('update:modelValue', query.value)
  emit('search', query.value)
  render()
}

function onClick() {
  if (!isOpen.value && query.value.trim()) render()
}

function choose(i) {
  const item = results.value[i]
  if (!item) return
  query.value = item.title
  emit('update:modelValue', query.value)
  setOpen(false)
  liveText.value = item.title
  emit('select', item)
}

function onKeydown(e) {
  const open = isOpen.value
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && results.value.length) {
    e.preventDefault()
    if (!open) {
      render()
      return
    }
    const n = results.value.length
    active.value = (active.value + (e.key === 'ArrowDown' ? 1 : -1) + n) % n
  } else if (e.key === 'Enter' && open && active.value >= 0) {
    e.preventDefault()
    choose(active.value)
  } else if (e.key === 'Enter' && !open) {
    e.preventDefault()
    emit('search', query.value)
  } else if (e.key === 'Escape' && open) {
    e.preventDefault()
    e.stopPropagation()
    setOpen(false)
  }
}

function onPointerMove(e) {
  const o = e.target.closest('.u429-o')
  if (!o) return
  const i = Number(o.dataset.i)
  if (i !== active.value) active.value = i
}

function onListClick(e) {
  const o = e.target.closest('.u429-o')
  if (o) choose(Number(o.dataset.i))
}

function onGlobalKey(e) {
  if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
    e.preventDefault()
    if (inputEl.value) {
      inputEl.value.focus({ preventScroll: true })
      inputEl.value.select()
    }
  }
}

function onFocusOut(e) {
  if (e.relatedTarget && rootEl.value && !rootEl.value.contains(e.relatedTarget)) setOpen(false)
}

watch(
  () => props.modelValue,
  (v) => {
    if (v !== query.value) query.value = v
  }
)

onMounted(() => {
  window.addEventListener('keydown', onGlobalKey)
  if (rootEl.value) rootEl.value.addEventListener('focusout', onFocusOut)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onGlobalKey)
  if (rootEl.value) rootEl.value.removeEventListener('focusout', onFocusOut)
})
</script>

<style>
@import '@/styles/lucian/u429.css';

/* 布局适配：原元素是 340×300 演示框，改为随顶栏宽度 */
.u429 {
  width: 100%;
  height: auto;
}

.u429-w {
  position: relative;
  left: auto;
  right: auto;
  top: auto;
}

.u429-f {
  height: 40px;
}

.u429-dd {
  position: absolute;
  left: 0;
  right: 0;
  z-index: 40;
}
</style>
