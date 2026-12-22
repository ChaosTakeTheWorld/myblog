<!-- Lucian UX/UI Prompt #426 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#426 -->
<!--
  移植自 #426 Stats
  用在哪里：前台首页顶部的站点统计、后台首页的概览数字
  适配：数值与标签由 props 传入；进入视口时逐位像里程表一样滚动落位、
        悬停再滚一圈的动效原样保留。
-->
<template>
  <div ref="rootEl" class="ux u426">
    <ul class="u426-cd">
      <li
        v-for="(it, i) in items"
        :key="it.label"
        class="u426-c"
        :aria-label="`${it.value} ${it.label}`"
        @pointerenter="reRoll(i)"
      >
        <span class="u426-n" aria-hidden="true">
          <template v-for="(ch, j) in charsOf(it.value)" :key="j">
            <span v-if="ch.digit" class="u426-col">
              <span :style="{ '--d': shown ? ch.num + 10 : 0, '--k': digitIndex(it.value, j) }">
                <b v-for="n in 20" :key="n">{{ (n - 1) % 10 }}</b>
              </span>
            </span>
            <i v-else :class="{ st: ch.ch === '★' }">{{ ch.ch }}</i>
          </template>
        </span>
        <small>{{ it.label }}</small>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  /** [{ value: '3,200+', label: '篇文章' }] */
  items: { type: Array, default: () => [] }
})

const rootEl = ref(null)
const shown = ref(false)
const busyAt = ref([])
let io = null

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function charsOf(value) {
  return String(value)
    .split('')
    .map((ch) => ({ ch, digit: /\d/.test(ch), num: /\d/.test(ch) ? Number(ch) : 0 }))
}

function digitIndex(value, j) {
  let k = 0
  const s = String(value)
  for (let i = 0; i < j; i++) if (/\d/.test(s[i])) k++
  return k
}

function reRoll(i) {
  if (!shown.value || reduced()) return
  const now = Date.now()
  if (now - (busyAt.value[i] || 0) < 900) return
  busyAt.value[i] = now
  roll(i)
}

function roll(i) {
  if (reduced() || !rootEl.value) return
  const cols = rootEl.value.querySelectorAll('.u426-c')[i]
  if (!cols) return
  const spans = cols.querySelectorAll('.u426-col > span')
  spans.forEach((c) => {
    c.style.transition = 'none'
    c.style.setProperty('--d', 0)
  })
  void rootEl.value.offsetWidth
  spans.forEach((c) => {
    c.style.transition = ''
    c.style.setProperty('--d', Number(c.dataset.d) + 10)
  })
}

function reveal() {
  if (shown.value) return
  shown.value = true
}

onMounted(() => {
  // 记录目标位数，供重滚时读取
  if (rootEl.value) {
    rootEl.value.querySelectorAll('.u426-c').forEach((li, i) => {
      const s = String(props.items[i] ? props.items[i].value : '')
      li.querySelectorAll('.u426-col > span').forEach((c, k) => {
        const digits = s.split('').filter((ch) => /\d/.test(ch))
        c.dataset.d = digits[k] || 0
      })
    })
  }
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(
      (en) => {
        if (en[0].isIntersecting) {
          reveal()
          io.disconnect()
          io = null
        }
      },
      { threshold: 0.5 }
    )
    io.observe(rootEl.value)
  } else {
    reveal()
  }
})

onBeforeUnmount(() => {
  if (io) io.disconnect()
})
</script>

<style>
@import '@/styles/lucian/u426.css';

/* 布局适配：原元素是 340×300 居中演示框，改为随容器宽度的统计条 */
.u426 {
  width: 100%;
  height: auto;
  display: block;
}

.u426-cd {
  width: 100%;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  padding: 18px 6px;
}

.u426-c + .u426-c::before {
  display: block;
}
</style>
