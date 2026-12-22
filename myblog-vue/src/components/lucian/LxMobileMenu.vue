<!-- Lucian UX/UI Prompt #412 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#412 -->
<!--
  移植自 #412 Mobile header menu
  用在哪里：移动端（≤ 860px）顶栏导航抽屉
  适配：链接改为 router-link，菜单项由外部传入；汉堡两条线变 X、导航区向下生长、
        链接逐条落下的动效与延迟（90ms + i × 55ms）原样保留，Esc 关闭与焦点归还保留。
-->
<template>
  <div ref="rootEl" class="ux u412" :class="{ 'is-open': open }">
    <header class="u412-cd">
      <div class="u412-br">
        <RouterLink class="u412-logo" to="/" :aria-label="brand + ' 首页'">
          <span class="u412-mk" aria-hidden="true">
            <svg viewBox="0 0 14 14"><path d="M3 8.9a4 4 0 0 1 8 0" /><path d="M1.8 11.4h10.4" /></svg>
          </span>
          {{ brand }}
        </RouterLink>
        <button
          ref="burgerEl"
          class="u412-bg"
          type="button"
          :aria-expanded="open ? 'true' : 'false'"
          :aria-label="open ? '关闭菜单' : '打开菜单'"
          :aria-controls="menuId"
          @click="toggle"
        >
          <i></i><i></i>
        </button>
      </div>
      <nav :id="menuId" ref="sheetEl" class="u412-sh" aria-label="主导航">
        <div>
          <ul class="u412-ln">
            <li v-for="(item, i) in items" :key="item.to" :style="{ '--i': i }">
              <RouterLink :to="item.to" @click="close">
                {{ item.label }}
                <svg viewBox="0 0 14 14" aria-hidden="true"><path d="m5.5 3 4 4-4 4" /></svg>
              </RouterLink>
            </li>
          </ul>
          <RouterLink v-if="cta" class="u412-go" :to="cta.to" :style="{ '--i': items.length }" @click="close">
            {{ cta.label }}
          </RouterLink>
        </div>
      </nav>
    </header>
  </div>
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

defineProps({
  brand: { type: String, default: '个人博客' },
  items: { type: Array, default: () => [] },
  cta: { type: Object, default: null }
})

const rootEl = ref(null)
const burgerEl = ref(null)
const sheetEl = ref(null)
const open = ref(false)
const menuId = 'u412-' + Math.random().toString(36).slice(2, 7)

function set(v, back) {
  open.value = v
  if (sheetEl.value) sheetEl.value.inert = !v
  if (back && burgerEl.value) burgerEl.value.focus({ preventScroll: true })
}

function toggle() {
  set(!open.value)
}

function close() {
  if (open.value) set(false, true)
}

function onKeydown(e) {
  if (e.key === 'Escape' && open.value) {
    e.preventDefault()
    e.stopPropagation()
    set(false, true)
  }
}

watch(open, async (v) => {
  await nextTick()
  if (sheetEl.value) sheetEl.value.inert = !v
})

onMounted(() => {
  if (sheetEl.value) sheetEl.value.inert = true
  if (rootEl.value) rootEl.value.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  if (rootEl.value) rootEl.value.removeEventListener('keydown', onKeydown)
})

defineExpose({ close })
</script>

<style>
@import '@/styles/lucian/u412.css';

/* 布局适配：原元素是 340×300 演示框，改为随顶栏宽度铺满 */
.u412 {
  width: 100%;
  height: auto;
  display: block;
}

.u412-cd {
  width: 100%;
  border-radius: 0;
  background: none;
  box-shadow: none;
  overflow: visible;
}

.u412-br {
  height: 56px;
  padding: 0 4px 0 0;
}

.u412-sh {
  background: var(--ux-surface);
  border-radius: 0 0 18px 18px;
  box-shadow: 0 0 0 1px var(--ux-line), 0 18px 40px -22px var(--ux-shadow-strong);
}
</style>
