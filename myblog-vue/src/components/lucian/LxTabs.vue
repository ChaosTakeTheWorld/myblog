<!-- Lucian UX/UI Prompt #039 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#039 -->
<!--
  移植自 #039 Sliding pill tabs
  用在哪里：首页分类筛选条（对应原「最新博客」分类列表）、后台表格的视图切换
  适配：标签与面板内容改为 props / slot；药丸拉伸滑动、面板内容按方向逐行滑入的
        动效与延迟（45ms 递增）原样保留，方向键切换保留。
-->
<template>
  <div class="ux u039">
    <div ref="tabsEl" class="u039-tabs" role="tablist" :aria-label="label">
      <span class="u039-pill" :style="{ '--x': pill.x + 'px', '--w': pill.w + 'px' }" aria-hidden="true"></span>
      <button
        v-for="(t, i) in tabs"
        :key="t.value"
        class="u039-tab"
        type="button"
        role="tab"
        :aria-selected="i === activeIndex ? 'true' : 'false'"
        :tabindex="i === activeIndex ? 0 : -1"
        :aria-controls="panelId"
        @click="select(i)"
        @keydown="onKey($event, i)"
      >
        {{ t.label }}
      </button>
    </div>
    <div :id="panelId" class="u039-panel" role="tabpanel">
      <Transition :name="dir > 0 ? 'lx-slide-l' : 'lx-slide-r'" mode="out-in">
        <div :key="modelValue" class="u039-list">
          <slot />
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  tabs: { type: Array, required: true },
  modelValue: { type: [String, Number], default: '' },
  label: { type: String, default: '分类' }
})
const emit = defineEmits(['update:modelValue'])

const tabsEl = ref(null)
const pill = ref({ x: 5, w: 80 })
const dir = ref(1)
const panelId = 'u039-' + Math.random().toString(36).slice(2, 7)

const activeIndex = computed(() => {
  const i = props.tabs.findIndex((t) => t.value === props.modelValue)
  return i < 0 ? 0 : i
})

function movePill() {
  const el = tabsEl.value
  if (!el) return
  const t = el.querySelectorAll('.u039-tab')[activeIndex.value]
  if (!t) return
  pill.value = { x: t.offsetLeft, w: t.offsetWidth }
}

function select(i) {
  if (i === activeIndex.value) return
  dir.value = i > activeIndex.value ? 1 : -1
  emit('update:modelValue', props.tabs[i].value)
}

function onKey(e, i) {
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
  if (!d) return
  e.preventDefault()
  const next = (i + d + props.tabs.length) % props.tabs.length
  select(next)
  nextTick(() => {
    const btns = tabsEl.value && tabsEl.value.querySelectorAll('.u039-tab')
    if (btns && btns[next]) btns[next].focus()
  })
}

watch(activeIndex, () => nextTick(movePill))
watch(
  () => props.tabs,
  () => nextTick(movePill),
  { deep: true }
)

onMounted(() => {
  movePill()
  window.addEventListener('resize', movePill, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', movePill)
})
</script>

<style>
@import '@/styles/lucian/u039.css';

/* 布局适配：原元素是 340×380 演示框，改为随容器宽度 */
.u039 {
  width: 100%;
  height: auto;
}

.u039-panel {
  height: auto;
  min-height: 0;
  margin-top: 14px;
  overflow: visible;
  border-radius: 0;
}

.u039-list {
  position: relative;
  inset: auto;
  gap: 10px;
}

/* 面板内容按方向滑入，逐行延迟 45ms（与原元素一致） */
.lx-slide-l-enter-active,
.lx-slide-r-enter-active {
  transition: opacity 0.35s var(--ux-ease);
}

.lx-slide-l-enter-from {
  opacity: 0;
  transform: translateX(70px);
}

.lx-slide-r-enter-from {
  opacity: 0;
  transform: translateX(-70px);
}

.lx-slide-l-enter-active > *,
.lx-slide-r-enter-active > * {
  transition: transform 0.55s var(--ux-spring), opacity 0.35s var(--ux-ease);
}

.lx-slide-l-enter-from > *,
.lx-slide-r-enter-from > * {
  opacity: 0;
}

.lx-slide-l-enter-active > *:nth-child(1),
.lx-slide-r-enter-active > *:nth-child(1) {
  transition-delay: 0ms;
}
.lx-slide-l-enter-active > *:nth-child(2),
.lx-slide-r-enter-active > *:nth-child(2) {
  transition-delay: 45ms;
}
.lx-slide-l-enter-active > *:nth-child(3),
.lx-slide-r-enter-active > *:nth-child(3) {
  transition-delay: 90ms;
}
.lx-slide-l-enter-active > *:nth-child(4),
.lx-slide-r-enter-active > *:nth-child(4) {
  transition-delay: 135ms;
}
.lx-slide-l-enter-active > *:nth-child(n + 5),
.lx-slide-r-enter-active > *:nth-child(n + 5) {
  transition-delay: 180ms;
}

/* 窄屏：标签横向滚动，避免挤压 */
@media (max-width: 640px) {
  .u039-tabs {
    overflow-x: auto;
    scrollbar-width: none;
  }

  .u039-tabs::-webkit-scrollbar {
    display: none;
  }

  .u039-tab {
    flex: 0 0 auto;
    padding: 0 16px;
  }
}
</style>
