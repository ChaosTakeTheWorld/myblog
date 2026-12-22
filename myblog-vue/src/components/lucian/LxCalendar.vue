<!-- Lucian UX/UI Prompt #431 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#431 -->
<!--
  移植自 #431 Date picker
  用在哪里：首页侧栏「日历」挂件（对应原 BlogIndex.aspx 的 asp:Calendar）
  适配：改为整月可浏览（不再禁用过去日期），选中日期支持 v-model；选中圆环弹簧过渡、
        换月横向滑动、今天圆点标记、方向键 / PageUp / PageDown 键盘操作原样保留。
        文案换成中文，宽度改为随侧栏自适应。
-->
<template>
  <div class="ux u431">
    <div class="u431-c">
      <div class="u431-hd">
        <b aria-live="polite">{{ headText }}</b>
        <button type="button" class="u431-nav" aria-label="上个月" @click="shift(-1)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6" /></svg>
        </button>
        <button type="button" class="u431-nav" aria-label="下个月" @click="shift(1)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6" /></svg>
        </button>
      </div>
      <div class="u431-wk" aria-hidden="true">
        <span v-for="w in WEEKDAYS" :key="w">{{ w }}</span>
      </div>
      <div class="u431-gw">
        <i
          class="u431-sel"
          :class="{ 'is-jump': jump }"
          :style="{ '--sx': selPos.x + 'px', '--sy': selPos.y + 'px', '--ss': selPos.on ? 1 : 0 }"
          aria-hidden="true"
        ></i>
        <div
          ref="gridEl"
          class="u431-g"
          :class="slideDir"
          role="grid"
          aria-label="日期"
          @click="onGridClick"
          @keydown="onGridKeydown"
        >
          <template v-for="(cell, i) in cells" :key="`${viewKey}-${i}`">
            <span v-if="!cell" role="gridcell"></span>
            <button
              v-else
              type="button"
              role="gridcell"
              class="u431-d"
              :class="{ 'has-mark': cell.hasMark }"
              :data-day="cell.day"
              :tabindex="cell.day === focusDay ? 0 : -1"
              :aria-selected="cell.day === selectedDay ? 'true' : 'false'"
              :aria-current="cell.isToday ? 'date' : undefined"
              :aria-label="cell.label"
            >
              {{ cell.day }}
            </button>
          </template>
        </div>
      </div>
    </div>
    <p class="u431-live" role="status">{{ liveText }}</p>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  /** 标记有文章的日期（YYYY-MM-DD），用于在日历上显示圆点 */
  marks: { type: Array, default: () => [] }
})
const emit = defineEmits(['update:modelValue', 'select'])

const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']
const WEEK_FULL = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']

const gridEl = ref(null)
const jump = ref(false)
const slideDir = ref('')
const selPos = ref({ x: 0, y: 0, on: false })

function pad(n) {
  return String(n).padStart(2, '0')
}
function toKey(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
function parse(str) {
  if (!str) return null
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str)
  if (!m) return null
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
}

const today = new Date()
const todayKey = toKey(today)
const selected = ref(parse(props.modelValue))
const view = ref(
  selected.value
    ? new Date(selected.value.getFullYear(), selected.value.getMonth(), 1)
    : new Date(today.getFullYear(), today.getMonth(), 1)
)

const viewKey = computed(() => `${view.value.getFullYear()}-${view.value.getMonth()}`)
const headText = computed(() => `${view.value.getFullYear()} 年 ${MONTHS[view.value.getMonth()]}`)
const selectedDay = computed(() =>
  selected.value &&
  selected.value.getFullYear() === view.value.getFullYear() &&
  selected.value.getMonth() === view.value.getMonth()
    ? selected.value.getDate()
    : null
)
const markSet = computed(() => new Set(props.marks))

const cells = computed(() => {
  const y = view.value.getFullYear()
  const m = view.value.getMonth()
  const offset = new Date(y, m, 1).getDay()
  const days = new Date(y, m + 1, 0).getDate()
  const out = []
  for (let i = 0; i < 42; i++) {
    const day = i - offset + 1
    if (day < 1 || day > days) {
      out.push(null)
      continue
    }
    const d = new Date(y, m, day)
    const key = toKey(d)
    out.push({
      day,
      key,
      isToday: key === todayKey,
      hasMark: markSet.value.has(key),
      label: `${WEEK_FULL[d.getDay()]}，${y} 年 ${MONTHS[m]} ${day} 日${key === todayKey ? '，今天' : ''}`
    })
  }
  return out
})

const focusDay = computed(() => {
  if (selectedDay.value) return selectedDay.value
  if (view.value.getFullYear() === today.getFullYear() && view.value.getMonth() === today.getMonth()) {
    return today.getDate()
  }
  return 1
})

const liveText = computed(() => (selected.value ? `已选中 ${toKey(selected.value)}` : ''))

/** 把选中圆环移到对应日期按钮上 */
function moveSel(isJump) {
  jump.value = !!isJump
  const el = gridEl.value
  if (!el) return
  const btn = selectedDay.value ? el.querySelector(`[data-day="${selectedDay.value}"]`) : null
  if (btn) {
    selPos.value = { x: btn.offsetLeft, y: btn.offsetTop, on: true }
  } else {
    selPos.value = { ...selPos.value, on: false }
  }
  if (isJump) {
    requestAnimationFrame(() => {
      jump.value = false
    })
  }
}

function render(dir) {
  slideDir.value = ''
  if (dir) {
    requestAnimationFrame(() => {
      slideDir.value = dir > 0 ? 'is-l' : 'is-r'
    })
  }
  nextTick(() => moveSel(true))
}

function pick(d, focus) {
  selected.value = d
  emit('update:modelValue', toKey(d))
  emit('select', toKey(d))
  nextTick(() => {
    moveSel(false)
    if (focus && gridEl.value) {
      const btn = gridEl.value.querySelector(`[data-day="${d.getDate()}"]`)
      if (btn) btn.focus({ preventScroll: true })
    }
  })
}

function shift(n) {
  view.value = new Date(view.value.getFullYear(), view.value.getMonth() + n, 1)
  render(n)
}

function onGridClick(e) {
  const btn = e.target.closest('.u431-d')
  if (!btn) return
  pick(new Date(view.value.getFullYear(), view.value.getMonth(), Number(btn.dataset.day)), false)
}

function onGridKeydown(e) {
  const btn = e.target.closest('.u431-d')
  if (!btn) return
  const cur = new Date(view.value.getFullYear(), view.value.getMonth(), Number(btn.dataset.day))
  const move = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key]
  let next = null
  if (move) {
    next = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + move)
  } else if (e.key === 'PageDown' || e.key === 'PageUp') {
    next = new Date(
      cur.getFullYear(),
      cur.getMonth() + (e.key === 'PageDown' ? 1 : -1),
      Math.min(cur.getDate(), 28)
    )
  } else {
    return
  }
  e.preventDefault()
  e.stopPropagation()
  const dir =
    next.getFullYear() * 12 + next.getMonth() - (view.value.getFullYear() * 12 + view.value.getMonth())
  if (dir) {
    view.value = new Date(next.getFullYear(), next.getMonth(), 1)
    render(dir)
  }
  pick(next, true)
}

watch(
  () => props.modelValue,
  (v) => {
    const d = parse(v)
    if (!d) return
    selected.value = d
    view.value = new Date(d.getFullYear(), d.getMonth(), 1)
    render(0)
  }
)

onMounted(() => {
  moveSel(true)
  window.addEventListener('resize', onResize, { passive: true })
})

function onResize() {
  moveSel(true)
}

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
})
</script>

<style>
@import '@/styles/lucian/u431.css';

/* 布局适配：原元素是 340×300 演示框，改为随侧栏宽度自适应 */
.u431 {
  width: 100%;
  height: auto;
  display: block;
}

.u431-c {
  width: 100%;
  padding: 4px 2px 2px;
  border-radius: 0;
  background: none;
  box-shadow: none;
}

.u431-g {
  grid-template-rows: repeat(6, 36px);
}

.u431-d,
.u431-sel {
  width: 34px;
  height: 34px;
}

/* 有文章的日期加一个圆点 */
.u431-d.has-mark::before {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 4px;
  width: 4px;
  height: 4px;
  margin-left: -2px;
  border-radius: 50%;
  background: var(--ux-accent-2);
}

.u431-d[aria-current='date']::after {
  bottom: 4px;
}
</style>
