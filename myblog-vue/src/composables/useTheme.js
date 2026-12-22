/**
 * 主题切换 —— 明暗双主题
 * 首次访问跟随系统（prefers-color-scheme），用户手动切换后记住选择。
 * 切换方式与 Lucian tokens.css 约定一致：在 <html> 上写 data-theme="light|dark"。
 */

import { ref, watch } from 'vue'

const STORAGE_KEY = 'myblog-vue:theme'
const THEME_EVENT = 'myblog-theme-change'

function systemPrefersDark() {
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
}

function readStored() {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v === 'light' || v === 'dark' ? v : null
  } catch (e) {
    return null
  }
}

const theme = ref(readStored() || (systemPrefersDark() ? 'dark' : 'light'))
const isManual = ref(!!readStored())

function apply(value) {
  const root = document.documentElement
  root.setAttribute('data-theme', value)
  root.style.colorScheme = value
}

apply(theme.value)

watch(theme, (value) => {
  apply(value)
  try {
    if (isManual.value) localStorage.setItem(STORAGE_KEY, value)
    else localStorage.removeItem(STORAGE_KEY)
  } catch (e) {
    // 忽略
  }
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: value }))
})

// 未手动选择时，跟随系统变化
if (window.matchMedia) {
  const mq = window.matchMedia('(prefers-color-scheme: dark)')
  const onChange = (e) => {
    if (!isManual.value) theme.value = e.matches ? 'dark' : 'light'
  }
  if (mq.addEventListener) mq.addEventListener('change', onChange)
  else if (mq.addListener) mq.addListener(onChange)
}

export function useTheme() {
  function setTheme(value) {
    isManual.value = true
    theme.value = value
  }
  function toggleTheme() {
    setTheme(theme.value === 'dark' ? 'light' : 'dark')
  }
  return { theme, setTheme, toggleTheme, THEME_EVENT }
}
