<!-- Lucian UX/UI Prompt #408 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#408 -->
<!--
  移植自 #408 Account menu
  用在哪里：顶栏右侧的登录用户头像菜单（个人资料 / 后台 / 退出登录）
  适配：头像改为用户名首字，菜单项由外部传入并连接真实事件；
        菜单从头像弹出、条目依次升起、方向键 / Home / End / Esc / 点击外部关闭原样保留。
-->
<template>
  <div ref="rootEl" class="ux u408" :class="{ 'is-open': open }">
    <div ref="wrapEl" class="u408-w">
      <button
        ref="avatarEl"
        type="button"
        class="u408-av"
        :aria-label="open ? '关闭账号菜单' : '打开账号菜单'"
        aria-haspopup="menu"
        :aria-expanded="open ? 'true' : 'false'"
        :aria-controls="menuId"
        @click="toggle"
        @keydown="onAvatarKey"
      >
        <span class="u408-initial" aria-hidden="true">{{ initial }}</span>
      </button>
      <span class="u408-dot" aria-hidden="true"></span>
      <div :id="menuId" ref="menuEl" class="u408-m" role="menu" aria-label="账号菜单">
        <div class="u408-hd" style="--i: 0">
          <b>{{ name }}</b>
          <span>{{ subtitle }}</span>
        </div>
        <template v-for="(item, k) in items" :key="item.label">
          <button
            type="button"
            class="u408-it"
            :class="{ 'is-out': item.danger }"
            role="menuitem"
            tabindex="-1"
            :style="{ '--i': k + 1 }"
            @click="onPick(item)"
          >
            <svg viewBox="0 0 18 18" aria-hidden="true" v-html="ICONS[item.icon] || ICONS.profile"></svg>
            <span>{{ item.label }}</span>
          </button>
          <div v-if="item.divider" class="u408-hr" role="separator" :style="{ '--i': k + 2 }"></div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  name: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  items: { type: Array, default: () => [] }
})
const emit = defineEmits(['pick'])

const ICONS = {
  profile: '<circle cx="9" cy="6.2" r="3.2"/><path d="M3 16c.6-3.2 3-5 6-5s5.4 1.8 6 5"/>',
  settings:
    '<circle cx="9" cy="9" r="2.4"/><path d="M9 1.8v2M9 14.2v2M1.8 9h2M14.2 9h2M3.9 3.9l1.4 1.4M12.7 12.7l1.4 1.4M3.9 14.1l1.4-1.4M12.7 5.3l1.4-1.4"/>',
  help: '<circle cx="9" cy="9" r="7"/><path d="M7 7a2 2 0 1 1 2.8 1.8c-.5.3-.8.7-.8 1.3v.4"/><path d="M9 12.8v.1"/>',
  logout:
    '<path d="M7 3H4.5A1.5 1.5 0 0 0 3 4.5v9A1.5 1.5 0 0 0 4.5 15H7"/><path d="M11.5 12.5 15 9l-3.5-3.5M15 9H7.5"/>'
}

const rootEl = ref(null)
const wrapEl = ref(null)
const avatarEl = ref(null)
const menuEl = ref(null)
const open = ref(false)
const menuId = 'u408' + Math.random().toString(36).slice(2, 7)

const initial = computed(() => (props.name || '?').trim().charAt(0).toUpperCase())

function itemsEls() {
  return menuEl.value ? Array.from(menuEl.value.querySelectorAll('.u408-it')) : []
}

function show(focusAt) {
  open.value = true
  if (focusAt != null) {
    const its = itemsEls()
    if (its.length) its[(focusAt + its.length) % its.length].focus({ preventScroll: true })
  }
}

function hide(back) {
  if (!open.value) return
  open.value = false
  if (back && avatarEl.value) avatarEl.value.focus({ preventScroll: true })
}

function toggle() {
  if (open.value) hide()
  else show()
}

function onPick(item) {
  hide(true)
  emit('pick', item)
}

function onAvatarKey(e) {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    show(e.key === 'ArrowDown' ? 0 : -1)
  } else if (e.key === 'Escape' && open.value) {
    e.stopPropagation()
    hide()
  }
}

function onMenuKey(e) {
  const its = itemsEls()
  const i = its.indexOf(document.activeElement)
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    its[(i + 1) % its.length].focus()
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    its[(i - 1 + its.length) % its.length].focus()
  } else if (e.key === 'Home') {
    e.preventDefault()
    its[0].focus()
  } else if (e.key === 'End') {
    e.preventDefault()
    its[its.length - 1].focus()
  } else if (e.key === 'Escape') {
    e.preventDefault()
    e.stopPropagation()
    hide(true)
  } else if (e.key === 'Tab') {
    hide()
  }
}

function onOutside(e) {
  if (open.value && wrapEl.value && !wrapEl.value.contains(e.target)) hide()
}

onMounted(() => {
  document.addEventListener('pointerdown', onOutside, true)
  if (menuEl.value) menuEl.value.addEventListener('keydown', onMenuKey)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onOutside, true)
  if (menuEl.value) menuEl.value.removeEventListener('keydown', onMenuKey)
})
</script>

<style>
@import '@/styles/lucian/u408.css';

/* 布局适配：原元素是 340×300 演示框，改为随顶栏定位 */
.u408 {
  width: auto;
  height: auto;
  display: block;
}

.u408-w {
  width: 46px;
  height: 46px;
}

.u408-av {
  background: var(--ux-accent-soft);
  display: grid;
  place-items: center;
}

.u408-initial {
  font-size: 18px;
  font-weight: 800;
  color: var(--ux-accent);
  letter-spacing: 0;
}

.u408-m {
  left: auto;
  right: 0;
  top: 56px;
  width: 232px;
  transform-origin: 80% -35px;
}
</style>
