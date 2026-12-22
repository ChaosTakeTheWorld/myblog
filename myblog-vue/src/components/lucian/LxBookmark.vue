<!-- Lucian UX/UI Prompt #012 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#012 -->
<!--
  移植自 #012 Bookmark ribbon
  用在哪里：文章卡片右上角的「收藏」缎带（新增能力，状态持久化在本地）
  适配：按钮缩到 52px 以便内嵌卡片；颜色自上而下注入缎带、图标下落回弹、
        彩屑散开、标签与计数同步滚动的动效原样保留。
-->
<template>
  <div ref="rootEl" class="ux u012" :class="{ 'is-on': modelValue, 'is-burst': bursting }">
    <button
      class="u012-btn"
      type="button"
      :aria-pressed="modelValue ? 'true' : 'false'"
      :aria-label="modelValue ? '取消收藏' : '收藏这篇文章'"
      @click="toggle"
    >
      <span class="u012-ring" aria-hidden="true"></span>
      <span class="u012-icon" aria-hidden="true">
        <svg viewBox="0 0 44 56">
          <defs>
            <linearGradient :id="gid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#FFC14D" />
              <stop offset="1" stop-color="#FF6B6B" />
            </linearGradient>
          </defs>
          <path class="u012-in" :style="{ fill: `url(#${gid})` }" d="M6 4h32a2 2 0 0 1 2 2v46l-18-12L4 52V6a2 2 0 0 1 2-2z" />
          <path class="u012-out" d="M6 4h32a2 2 0 0 1 2 2v46l-18-12L4 52V6a2 2 0 0 1 2-2z" />
        </svg>
      </span>
      <span v-for="p in pieces" :key="p.a" class="u012-p" :style="p" aria-hidden="true"></span>
    </button>
    <p class="u012-meta" aria-live="polite">
      <span ref="rollEl" class="u012-roll u012-lab" :style="{ width: rollWidth }">
        <span ref="offEl">收藏</span>
        <span ref="onEl">已收藏</span>
      </span>
      <span class="u012-dot" aria-hidden="true"></span>
      <span class="u012-num">{{ count }}</span>
    </p>
  </div>
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  count: { type: Number, default: 0 }
})
const emit = defineEmits(['update:modelValue', 'toggle'])

const gid = 'u012-g-' + Math.random().toString(36).slice(2, 7)
const rollEl = ref(null)
const offEl = ref(null)
const onEl = ref(null)
const bursting = ref(false)
const rollWidth = ref('auto')
let timer = 0

const pieces = [
  { '--a': '0deg', '--c': '#FFC14D' },
  { '--a': '45deg', '--c': '#FF6B6B' },
  { '--a': '90deg', '--c': '#8B6CFF' },
  { '--a': '135deg', '--c': '#22C3A6' },
  { '--a': '180deg', '--c': '#FFC14D' },
  { '--a': '225deg', '--c': '#FF6B6B' },
  { '--a': '270deg', '--c': '#3D8BFF' },
  { '--a': '315deg', '--c': '#FF9F5A' }
]

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** 让滚动容器的宽度贴合当前显示的标签文字 */
function fitRoll(on) {
  const el = on ? onEl.value : offEl.value
  if (el) rollWidth.value = el.offsetWidth + 'px'
}

function toggle() {
  const on = !props.modelValue
  emit('update:modelValue', on)
  emit('toggle', on)
  nextTick(() => fitRoll(on))
  bursting.value = false
  clearTimeout(timer)
  if (on && !reduced()) {
    void document.body.offsetWidth
    bursting.value = true
    timer = setTimeout(() => {
      bursting.value = false
    }, 900)
  }
}

watch(
  () => props.modelValue,
  (v) => nextTick(() => fitRoll(v))
)

onMounted(() => {
  fitRoll(props.modelValue)
})

onBeforeUnmount(() => {
  clearTimeout(timer)
})
</script>

<style>
@import '@/styles/lucian/u012.css';

/* 布局适配：与喜欢按钮保持同尺寸、同垂直结构（56px 按钮 + 22px 文案行），保证互动条对齐 */
.ux.u012 {
  width: auto;
  height: auto;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
}

.ux.u012 .u012-btn {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  box-shadow: 0 0 0 1px var(--ux-line), 0 12px 22px -16px var(--ux-shadow-strong);
}

.ux.u012 .u012-icon {
  left: 17px;
  top: 14px;
  width: 22px;
  height: 28px;
}

.ux.u012 .u012-ring {
  border-radius: 18px;
}

.ux.u012 .u012-meta {
  font-size: 13.5px;
  line-height: 22px;
  min-height: 22px;
}
</style>
