/**
 * 全局提示（Toast）—— 承载 Lucian #435 Toast notifications 的数据与命令
 * 组件只负责渲染与动效，队列与自动消失在这里管理。
 */

import { reactive, readonly } from 'vue'

const state = reactive({
  items: []
})

let seq = 0

export function pushToast(message, { undo = null, life = 4500 } = {}) {
  const id = ++seq
  state.items.push({ id, message, undo, life, undone: false })
  // 最多保留三条，超出时丢弃最早的
  if (state.items.length > 3) state.items.splice(0, state.items.length - 3)
  return id
}

export function dismissToast(id) {
  const i = state.items.findIndex((t) => t.id === id)
  if (i >= 0) state.items.splice(i, 1)
}

export function markUndone(id) {
  const t = state.items.find((x) => x.id === id)
  if (!t) return
  t.undone = true
  if (typeof t.undo === 'function') t.undo()
}

export function useToasts() {
  return {
    toasts: readonly(state.items),
    pushToast,
    dismissToast,
    markUndone
  }
}
