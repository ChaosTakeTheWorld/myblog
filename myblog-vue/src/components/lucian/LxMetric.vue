<!-- Lucian UX/UI Prompt #098 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#098 -->
<!--
  移植自 #098 Live metric with rolling digits
  用在哪里：后台首页的统计看板（文章数 / 阅读量 / 评论数三条指标）
  适配：指标数据由 props 传入（真实统计值，不再随机游走）；逐位数字滚动、
        折线左移一步、切换指标时折线形变与数字从零滚起的动效原样保留。
        live 为 true 时才启用定时刷新。
-->
<template>
  <div ref="rootEl" class="ux u098" :class="{ paused }">
    <div class="u098-h">
      <span class="u098-live" aria-hidden="true"></span>
      <span class="u098-tt">{{ metrics[k] ? metrics[k].title : '' }}</span>
      <button
        v-if="live"
        class="u098-pp"
        type="button"
        :aria-pressed="paused ? 'true' : 'false'"
        :aria-label="paused ? '恢复实时更新' : '暂停实时更新'"
        @click="togglePause"
      >
        <svg viewBox="0 0 14 14" aria-hidden="true">
          <path v-if="paused" d="M3.5 2.2v9.6L11.6 7z" />
          <g v-else><rect x="3" y="2.5" width="3" height="9" rx="1" /><rect x="8" y="2.5" width="3" height="9" rx="1" /></g>
        </svg>
      </button>
    </div>

    <div class="u098-num" role="img" :aria-label="ariaLabel">
      <template v-for="(c, i) in chars" :key="i">
        <span v-if="c.digit" class="u098-col" :style="{ '--d': c.ch, '--i': i }">
          <span v-for="n in 10" :key="n">{{ n - 1 }}</span>
        </span>
        <span v-else class="u098-sym" :class="{ sm: c.ch === '%' || c.ch === '万' }">{{ c.ch }}</span>
      </template>
    </div>

    <div class="u098-dl">
      <span class="u098-bd" :class="{ dn: !rate.up }" :style="{ '--c': rate.up ? 'var(--ux-mint)' : 'var(--ux-danger)' }">
        <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M5 1.5L9 7.5H1z" /></svg>
        <b>{{ rate.text }}</b>
      </span>
      <span>较上周期</span>
    </div>

    <div class="u098-sp" aria-hidden="true">
      <svg viewBox="0 0 340 128">
        <defs>
          <linearGradient :id="gid" class="u098-gd" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-opacity=".26" />
            <stop offset="1" stop-opacity="0" />
          </linearGradient>
        </defs>
        <g ref="gEl" class="u098-g" :transform="shift">
          <path class="u098-ar" :d="areaPath" :fill="`url(#${gid})`" />
          <path class="u098-ln" :d="linePath" />
          <circle class="u098-hd" r="5" :cx="headX" :cy="headY" />
        </g>
      </svg>
    </div>

    <div class="u098-tabs" role="group" aria-label="指标">
      <button
        v-for="(m, i) in metrics"
        :key="m.name"
        class="u098-tb"
        type="button"
        :aria-pressed="i === k ? 'true' : 'false'"
        @click="pick(i)"
      >
        <small>{{ m.name }}</small>
        <b>{{ textOf(m) }}</b>
        <em :class="{ dn: rateOf(m) < 0 }">{{ signed(rateOf(m)) }}</em>
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  /**
   * [{ name, title, values: number[], base, fmt: (v) => string, head?, tail? }]
   * values 需为等长数组（推荐 24 点）
   */
  metrics: { type: Array, default: () => [] },
  /** 是否定时刷新（真实统计场景默认关闭） */
  live: { type: Boolean, default: false },
  interval: { type: Number, default: 2400 }
})

const gid = 'u098' + Math.random().toString(36).slice(2, 7)
const rootEl = ref(null)
const gEl = ref(null)

const k = ref(0)
const paused = ref(false)
const shownStr = ref('')
const ys = ref([])
const dom = ref([0, 1])
const shift = ref('')
const busy = ref(false)

const N = 24
const W = 340
const H = 128
const STEP = (W - 16) / (N - 1)

let timer = 0
let tw = 0
let shape = ''

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const last = (m) => m.values[m.values.length - 1]
const textOf = (m) => (m.head || '') + m.fmt(last(m)) + (m.tail || '')
const rateOf = (m) => (last(m) - m.base) / (m.base || 1)
const signed = (r) => (r >= 0 ? '+' : '−') + Math.abs(r * 100).toFixed(1) + '%'

const chars = computed(() =>
  shownStr.value.split('').map((ch) => ({ ch, digit: /\d/.test(ch) }))
)

const ariaLabel = computed(() => {
  const m = props.metrics[k.value]
  return m ? `${m.title} ${shownStr.value}` : ''
})

const rate = computed(() => {
  const m = props.metrics[k.value]
  if (!m) return { up: true, text: '0.0%' }
  const r = rateOf(m)
  return { up: r >= 0, text: Math.abs(r * 100).toFixed(1) + '%' }
})

const linePath = computed(() => path(ys.value))
const areaPath = computed(() => {
  const p = linePath.value
  const n = Math.max(0, ys.value.length - 1)
  return `${p}L${(n * STEP).toFixed(1)} ${H + 4}L0 ${H + 4}Z`
})
const headX = computed(() => (Math.max(0, ys.value.length - 1) * STEP).toFixed(1))
const headY = computed(() => (ys.value.length ? ys.value[ys.value.length - 1].toFixed(1) : '0'))

function path(y) {
  return y.map((v, i) => `${i ? 'L' : 'M'}${(i * STEP).toFixed(1)} ${v.toFixed(1)}`).join('')
}

function domain(v) {
  const mn = Math.min(...v)
  const mx = Math.max(...v)
  const p = (mx - mn) * 0.35 || 1
  return [mn - p, mx + p]
}

function Y(v) {
  return 8 + (1 - (v - dom.value[0]) / (dom.value[1] - dom.value[0])) * (H - 16)
}

/** 逐位滚动：形状变化时先落回全零再滚到目标值，形状不变时只滚动变化的位 */
function digits(str) {
  const newShape = str.replace(/\d/g, '0')
  if (newShape !== shape) {
    shape = newShape
    shownStr.value = newShape
    nextTick(() => {
      shownStr.value = str
    })
  } else {
    shownStr.value = str
  }
}

function apply(i, fresh) {
  const m = props.metrics[i]
  if (!m) return
  dom.value = domain(m.values)
  if (fresh || !ys.value.length) {
    ys.value = m.values.map(Y)
  }
  digits(textOf(m))
}

function pick(i) {
  if (!props.metrics[i]) return
  k.value = i
  const m = props.metrics[i]
  dom.value = domain(m.values)
  const to = m.values.map(Y)
  const from = ys.value.slice(0, to.length)
  while (from.length < to.length) from.push(to[from.length])
  const t0 = performance.now()
  cancelAnimationFrame(tw)
  const frame = (n) => {
    const t = reduced() ? 1 : Math.min(1, (n - t0) / 600)
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
    ys.value = from.map((y, j) => y + (to[j] - y) * e)
    if (t < 1) tw = requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  digits(textOf(m))
  schedule()
}

function togglePause() {
  paused.value = !paused.value
  schedule()
}

function tick() {
  timer = 0
  if (paused.value || busy.value || !props.metrics.length) return
  const m = props.metrics[k.value]
  const vals = m.values.slice()
  const prev = vals[vals.length - 1]
  const span = dom.value[1] - dom.value[0]
  const mid = (dom.value[0] + dom.value[1]) / 2
  const nv = Math.max(
    dom.value[0] + span * 0.12,
    Math.min(dom.value[1] - span * 0.12, prev + (Math.random() - 0.5) * span * 0.12 + (mid - prev) * 0.15)
  )
  vals.push(nv)
  m.values = vals
  const next = ys.value.concat([Y(nv)])
  ys.value = next
  digits(textOf(m))
  if (reduced()) {
    m.values = vals.slice(1)
    ys.value = next.slice(1)
    schedule()
    return
  }
  busy.value = true
  const t0 = performance.now()
  const frame = (n) => {
    const t = Math.min(1, (n - t0) / 700)
    const e = 1 - Math.pow(1 - t, 3)
    shift.value = `translate(${(-STEP * e).toFixed(2)} 0)`
    if (t < 1) {
      requestAnimationFrame(frame)
      return
    }
    m.values = m.values.slice(1)
    ys.value = ys.value.slice(1)
    shift.value = ''
    busy.value = false
  }
  requestAnimationFrame(frame)
  schedule()
}

function schedule() {
  clearTimeout(timer)
  if (props.live && !paused.value) timer = setTimeout(tick, props.interval)
}

watch(
  () => props.metrics,
  () => {
    shape = ''
    apply(k.value, true)
  }
)

onMounted(() => {
  apply(0, true)
  schedule()
})

onBeforeUnmount(() => {
  clearTimeout(timer)
  cancelAnimationFrame(tw)
})
</script>

<style>
@import '@/styles/lucian/u098.css';

/* 布局适配：原元素是 340×410 固定卡片，改为随容器宽度的看板卡片 */
.u098 {
  width: 100%;
  height: auto;
  min-height: 410px;
}

/* 折线原为负外边距出血，在自适应宽度下会撑出卡片，这里收回容器内 */
.u098-sp {
  margin-left: 0;
  margin-right: 0;
}

.u098-sp svg {
  width: 100%;
  height: 128px;
}

.u098-tabs {
  grid-template-columns: repeat(auto-fit, minmax(96px, 1fr));
}
</style>
