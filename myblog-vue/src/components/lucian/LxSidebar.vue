<!-- Lucian UX/UI Prompt #417 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#417 -->
<!--
  移植自 #417 Collapsible sidebar
  用在哪里：后台管理布局的左侧导航（对应原 TreeMenuSys.aspx 的树形菜单）
  适配：菜单项改为 router-link，高亮药丸位置由当前路由驱动（不再依赖点击），
        折叠为图标轨、标签淡出、圆钮翻转的动效与曲线原样保留；方向键上下移动焦点保留。
-->
<template>
  <div ref="rootEl" class="ux u417" :class="{ 'is-rail': rail }">
    <aside ref="asideEl" class="u417-sb" aria-label="后台导航">
      <div class="u417-hd">
        <span class="u417-mk" aria-hidden="true">
          <svg viewBox="0 0 17 17"><path d="M3.7 10.8a4.8 4.8 0 0 1 9.6 0" /><path d="M2.2 13.8h12.6" /></svg>
        </span>
        <b class="u417-lb">{{ title }}</b>
      </div>
      <ul ref="navEl" class="u417-nav">
        <li class="u417-pl" :style="{ '--py': pillY + 'px' }" aria-hidden="true"></li>
        <li v-for="(item, i) in items" :key="item.to">
          <RouterLink
            class="u417-it"
            :to="item.to"
            :title="item.label"
            :aria-current="isActive(item.to) ? 'page' : undefined"
            :data-i="i"
            @keydown="onKey($event, i)"
          >
            <svg viewBox="0 0 18 18" aria-hidden="true" v-html="ICONS[item.icon] || ICONS.doc"></svg>
            <span class="u417-lb">{{ item.label }}</span>
            <span v-if="item.badge" class="u417-bd" aria-hidden="true">{{ item.badge }}</span>
          </RouterLink>
        </li>
      </ul>
      <button
        ref="toggleEl"
        class="u417-tg"
        type="button"
        :aria-expanded="rail ? 'false' : 'true'"
        :aria-label="rail ? '展开侧栏' : '折叠侧栏'"
        :aria-controls="asideId"
        @click="toggleRail"
      >
        <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M7.5 2.5 4 6l3.5 3.5" /></svg>
      </button>
    </aside>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const props = defineProps({
  title: { type: String, default: '博客后台' },
  items: { type: Array, default: () => [] }
})

const ICONS = {
  home: '<path d="M3 8.2 9 3.2l6 5V15h-3.8v-3.8H6.8V15H3z"/>',
  doc: '<rect x="2.8" y="3.3" width="12.4" height="11.4" rx="2.2"/><path d="M7 3.3v11.4M11 3.3v7"/>',
  folder: '<path d="M2.6 10.4 4.7 4h8.6l2.1 6.4V14a1 1 0 0 1-1 1H3.6a1 1 0 0 1-1-1z"/><path d="M2.6 10.4h3.7l.9 1.8h3.6l.9-1.8h3.7"/>',
  calendar:
    '<rect x="2.8" y="3.8" width="12.4" height="11.4" rx="2"/><path d="M2.8 7.5h12.4M6.2 2.5v2.6M11.8 2.5v2.6"/>',
  chat: '<path d="M3 4.5h12v8H8l-3.5 2.8V12.5H3z"/>',
  user: '<circle cx="9" cy="6.2" r="3.2"/><path d="M3 16c.6-3.2 3-5 6-5s5.4 1.8 6 5"/>',
  link: '<path d="M7.5 10.5a3 3 0 0 0 4.2 0l2.3-2.3a3 3 0 0 0-4.2-4.2l-.9.9"/><path d="M10.5 7.5a3 3 0 0 0-4.2 0L4 9.8a3 3 0 0 0 4.2 4.2l.9-.9"/>',
  image: '<rect x="2.8" y="3.8" width="12.4" height="10.4" rx="2"/><circle cx="6.6" cy="7.4" r="1.3"/><path d="m3.4 12.6 3.6-3.4 3 2.8 2-1.8 2.6 2.4"/>',
  users:
    '<circle cx="6.6" cy="6.4" r="2.6"/><path d="M2 15.5c.5-2.6 2.4-4 4.6-4s4.1 1.4 4.6 4"/><path d="M12.4 4.2a2.6 2.6 0 0 1 0 4.4M14 11.9c1.2.5 1.9 1.7 2 3.6"/>',
  shield: '<path d="M9 2.5 15 5v4.2c0 3.4-2.4 5.5-6 6.3-3.6-.8-6-2.9-6-6.3V5z"/>',
  settings:
    '<circle cx="9" cy="9" r="2.3"/><path d="M9 2.6v1.8M9 13.6v1.8M2.6 9h1.8M13.6 9h1.8M4.5 4.5l1.3 1.3M12.2 12.2l1.3 1.3M4.5 13.5l1.3-1.3M12.2 5.8l1.3-1.3"/>'
}

const route = useRoute()
const rootEl = ref(null)
const asideEl = ref(null)
const navEl = ref(null)
const toggleEl = ref(null)
const rail = ref(false)
const pillY = ref(0)
const asideId = 'u417-' + Math.random().toString(36).slice(2, 7)

function isActive(to) {
  return route.path === to || route.path.startsWith(to + '/')
}

const activeIndex = computed(() => {
  const i = props.items.findIndex((it) => isActive(it.to))
  return i < 0 ? 0 : i
})

function slide() {
  const el = navEl.value
  if (!el) return
  const links = el.querySelectorAll('.u417-it')
  const a = links[activeIndex.value]
  if (!a) return
  pillY.value = a.parentNode.offsetTop
}

function toggleRail() {
  rail.value = !rail.value
}

function onKey(e, i) {
  const links = navEl.value ? Array.from(navEl.value.querySelectorAll('.u417-it')) : []
  const to = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : null
  if (to === null || !links[to]) return
  e.preventDefault()
  links[to].focus()
}

watch(activeIndex, () => nextTick(slide))
watch(
  () => props.items,
  () => nextTick(slide),
  { deep: true }
)
watch(rail, () => nextTick(slide))

onMounted(() => {
  if (asideEl.value) asideEl.value.id = asideId
  slide()
  window.addEventListener('resize', slide, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', slide)
})
</script>

<style>
@import '@/styles/lucian/u417.css';

/* 布局适配：原元素是 340×300 演示框，改为随后台布局高度铺满 */
.u417 {
  width: auto;
  height: 100%;
  display: block;
  padding-left: 0;
}

.u417-sb {
  width: 224px;
  height: 100%;
  min-height: 420px;
  border-radius: 20px;
}

.u417.is-rail .u417-sb {
  width: 64px;
}

.u417-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

/* 窄屏：侧栏转为顶部横向图标轨 */
@media (max-width: 860px) {
  .u417,
  .u417-sb,
  .u417.is-rail .u417-sb {
    width: 100%;
    min-height: 0;
    height: auto;
  }

  .u417-sb {
    padding: 8px;
  }

  .u417-hd {
    display: none;
  }

  .u417-nav {
    flex-direction: row;
    overflow-x: auto;
    scrollbar-width: none;
    gap: 4px;
  }

  .u417-nav::-webkit-scrollbar {
    display: none;
  }

  .u417-nav > li {
    flex: 0 0 auto;
  }

  .u417-pl {
    display: none;
  }

  .u417-it {
    padding: 0 12px;
  }

  .u417-lb {
    opacity: 1 !important;
    transform: none !important;
  }

  .u417-tg {
    display: none;
  }
}
</style>
