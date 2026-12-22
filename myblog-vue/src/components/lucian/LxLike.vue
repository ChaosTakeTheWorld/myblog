<!-- Lucian UX/UI Prompt #022 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#022 -->
<!--
  移植自 #022 Heart burst like
  用在哪里：文章详情页的「喜欢」按钮（新增能力，计数持久化在本地）
  适配：按钮缩到 64px 以便内嵌文章页；心形蓄力、填充、弹起、圆环与彩点迸发、
        计数滚动动效原样保留。数值由 v-model 驱动。
-->
<template>
  <div ref="rootEl" class="ux u022" :class="{ 'is-on': modelValue, 'is-pop': popping }">
    <button
      class="u022-btn"
      type="button"
      :aria-pressed="modelValue ? 'true' : 'false'"
      :aria-label="modelValue ? '取消喜欢' : '喜欢'"
      @click="toggle"
    >
      <span class="u022-ring" aria-hidden="true"></span>
      <span v-for="d in dots" :key="d.a" class="u022-dot" :style="d" aria-hidden="true"><i></i><i></i></span>
      <span class="u022-heart" aria-hidden="true">
        <svg viewBox="0 0 52 52">
          <defs>
            <linearGradient :id="gid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#FF7A93" />
              <stop offset="1" stop-color="#F0264D" />
            </linearGradient>
          </defs>
          <path class="u022-f" :style="{ fill: `url(#${gid})` }" d="M26 45S5 33 5 18.5C5 11.6 10.4 7 16.4 7c4.3 0 7.6 2.3 9.6 5.6C28 9.3 31.3 7 35.6 7 41.6 7 47 11.6 47 18.5 47 33 26 45 26 45z" />
          <path class="u022-o" :style="{ stroke: modelValue ? 'transparent' : '' }" d="M26 45S5 33 5 18.5C5 11.6 10.4 7 16.4 7c4.3 0 7.6 2.3 9.6 5.6C28 9.3 31.3 7 35.6 7 41.6 7 47 11.6 47 18.5 47 33 26 45 26 45z" />
        </svg>
      </span>
    </button>
    <p class="u022-meta">
      <span class="u022-roll" aria-live="polite">
        <span ref="curEl">{{ shown }}</span>
        <span ref="nxtEl"></span>
      </span>
      人喜欢
    </p>
  </div>
</template>

<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  count: { type: Number, default: 0 }
})
const emit = defineEmits(['update:modelValue', 'update:count', 'toggle'])

const gid = 'u022-g-' + Math.random().toString(36).slice(2, 7)
const curEl = ref(null)
const nxtEl = ref(null)
const popping = ref(false)
const shown = ref(props.count)
let ci = 0
let timer = 0

const dots = [
  { '--a': '0deg', '--c': '#FF4D6D', '--c2': '#FFB26B' },
  { '--a': '51deg', '--c': '#8B6CFF', '--c2': '#FF7A93' },
  { '--a': '103deg', '--c': '#FFB547', '--c2': '#22C3A6' },
  { '--a': '154deg', '--c': '#FF4D6D', '--c2': '#8B6CFF' },
  { '--a': '206deg', '--c': '#22C3A6', '--c2': '#FFB547' },
  { '--a': '257deg', '--c': '#FF7A93', '--c2': '#3D8BFF' },
  { '--a': '309deg', '--c': '#3D8BFF', '--c2': '#FF4D6D' }
]

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** 数字滚动：两个 span 交替上下位移 */
function rollTo(v, up) {
  const els = [curEl.value, nxtEl.value]
  if (!els[0] || !els[1]) {
    shown.value = v
    return
  }
  const cur = els[ci]
  const nxt = els[1 - ci]
  nxt.style.transition = 'none'
  nxt.textContent = v
  nxt.style.transform = `translateY(${up ? 100 : -100}%)`
  nxt.style.opacity = '0'
  void nxt.offsetWidth
  nxt.style.transition = ''
  nxt.style.transform = 'none'
  nxt.style.opacity = '1'
  cur.style.transform = `translateY(${up ? -100 : 100}%)`
  cur.style.opacity = '0'
  ci = 1 - ci
  shown.value = v
}

function toggle() {
  const on = !props.modelValue
  const next = props.count + (on ? 1 : -1)
  emit('update:modelValue', on)
  emit('update:count', Math.max(0, next))
  emit('toggle', on)
  rollTo(Math.max(0, next), on)
  popping.value = false
  clearTimeout(timer)
  if (on && !reduced()) {
    void document.body.offsetWidth
    popping.value = true
    timer = setTimeout(() => {
      popping.value = false
    }, 900)
  }
}

watch(
  () => props.count,
  (v) => {
    if (v !== shown.value) rollTo(v, v > shown.value)
  }
)

onBeforeUnmount(() => {
  clearTimeout(timer)
})
</script>

<style>
@import '@/styles/lucian/u022.css';

/* 布局适配：与收藏按钮保持同尺寸、同垂直结构（56px 按钮 + 22px 文案行），保证互动条对齐 */
.ux.u022 {
  width: auto;
  height: auto;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
}

.ux.u022 .u022-btn {
  width: 56px;
  height: 56px;
  box-shadow: 0 0 0 1px var(--ux-line), 0 12px 22px -16px var(--ux-shadow-strong);
}

.ux.u022 .u022-heart {
  width: 28px;
  height: 28px;
  margin: -14px 0 0 -14px;
}

.ux.u022 .u022-ring {
  width: 78px;
  height: 78px;
  margin: -39px;
  border-width: 8px;
}

.ux.u022 .u022-meta {
  font-size: 13.5px;
  line-height: 22px;
  min-height: 22px;
}
</style>
