<!-- Lucian UX/UI Prompt #343 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#343 -->
<!--
  移植自 #343 Rocket back-to-top button
  用在哪里：全站右下角的返回顶部按钮（长文章页、列表页）
  适配：滚动容器由元素内部的 .u343-sc 改为 window；圆环进度、箭头变火箭、
        火焰抖动、900ms 三次缓动回顶的动效原样保留。
-->
<template>
  <div class="ux u343" :class="{ show: visible, fly: flying }">
    <button class="u343-up" type="button" aria-label="返回顶部" @click="flyTop">
      <svg viewBox="0 0 52 52" aria-hidden="true">
        <circle ref="ringEl" class="u343-ring" cx="26" cy="26" r="24" />
        <path class="u343-ar" d="M26 34V18M19 25l7-7 7 7" />
        <g ref="rkEl" class="u343-rk">
          <path class="f" d="M23 33h6l-3 7z" />
          <path class="b" d="M26 13c4 3 5 9 4 16h-8c-1-7 0-13 4-16z" />
          <circle class="w" cx="26" cy="22" r="2.2" />
          <path class="b" d="M22 26l-3 6h4zM30 26l3 6h-4z" />
        </g>
      </svg>
    </button>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const visible = ref(false)
const flying = ref(false)
const ringEl = ref(null)
const rkEl = ref(null)

const C = 2 * Math.PI * 24
let raf = 0
let endTimer = 0

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function maxScroll() {
  return document.documentElement.scrollHeight - window.innerHeight
}

function draw() {
  raf = 0
  const max = maxScroll()
  const p = max > 0 ? window.scrollY / max : 0
  if (ringEl.value) ringEl.value.style.strokeDashoffset = (C * (1 - p)).toFixed(1)
  if (!flying.value) visible.value = window.scrollY > 240
}

function onScroll() {
  if (!raf) raf = requestAnimationFrame(draw)
}

function flyTop() {
  if (flying.value) return
  flying.value = true
  const rm = reduced()
  const from = window.scrollY
  const t0 = performance.now()
  const D = rm ? 1 : 900
  if (!rm && rkEl.value && rkEl.value.animate) {
    rkEl.value.animate(
      [
        { transform: 'none' },
        { transform: 'translateY(4px)', offset: 0.15 },
        { transform: 'translateY(-260px)' }
      ],
      { duration: 900, easing: 'cubic-bezier(.6,0,.8,.4)' }
    )
  }
  const step = (now) => {
    const k = Math.min(1, Math.max(0, (now - t0) / D))
    const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2
    // 全局 html 开启了 scroll-behavior: smooth，逐帧滚动需显式用 instant，
    // 否则每帧的 scrollTo 会被浏览器合并成一次慢速平滑滚动，导致回顶失效
    window.scrollTo({ top: from * (1 - e), behavior: 'instant' })
    if (k < 1) {
      requestAnimationFrame(step)
      return
    }
    clearTimeout(endTimer)
    endTimer = setTimeout(() => {
      flying.value = false
      draw()
    }, 200)
  }
  requestAnimationFrame(step)
}

onMounted(() => {
  if (ringEl.value) ringEl.value.style.strokeDasharray = C
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
  draw()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  cancelAnimationFrame(raf)
  clearTimeout(endTimer)
})
</script>

<style>
@import '@/styles/lucian/u343.css';

/* 布局适配：原元素是 340×340 演示卡，改为固定在视口右下角的悬浮按钮 */
.u343 {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 40;
  width: auto;
  height: auto;
  border-radius: 0;
  background: none;
  box-shadow: none;
  overflow: visible;
  pointer-events: none;
}

/* 显隐与 pointer-events 交给 u343.css 的 .show 控制，隐藏时不吃点击 */
.u343-up {
  position: relative;
  right: auto;
  bottom: auto;
}

@media (max-width: 560px) {
  .u343 {
    right: 14px;
    bottom: 14px;
  }

  .u343-up {
    width: 46px;
    height: 46px;
  }
}
</style>
