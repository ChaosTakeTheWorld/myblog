/**
 * 点赞与收藏 —— 原项目没有的能力，作为重构后的增强
 * 数据保存在 localStorage，按文章 id 记录用户是否点过、收藏过，以及点赞总数。
 */

import { reactive, watch } from 'vue'

const STORAGE_KEY = 'myblog-vue:reactions:v1'

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') {
        return {
          liked: parsed.liked || {},
          bookmarked: parsed.bookmarked || {},
          likeCount: parsed.likeCount || {}
        }
      }
    }
  } catch (e) {
    // 忽略，回落到空记录
  }
  return { liked: {}, bookmarked: {}, likeCount: {} }
}

const state = reactive(load())

watch(
  state,
  () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (e) {
      // 忽略
    }
  },
  { deep: true }
)

export function useReactions() {
  function isLiked(nId) {
    return !!state.liked[nId]
  }

  function likeCount(nId) {
    return state.likeCount[nId] || 0
  }

  function setLiked(nId, on) {
    const cur = state.likeCount[nId] || 0
    if (on && !state.liked[nId]) {
      state.liked[nId] = true
      state.likeCount[nId] = cur + 1
    } else if (!on && state.liked[nId]) {
      delete state.liked[nId]
      state.likeCount[nId] = Math.max(0, cur - 1)
    }
  }

  function isBookmarked(nId) {
    return !!state.bookmarked[nId]
  }

  function setBookmarked(nId, on) {
    if (on) state.bookmarked[nId] = true
    else delete state.bookmarked[nId]
  }

  function bookmarkCount() {
    return Object.keys(state.bookmarked).length
  }

  return {
    state,
    isLiked,
    likeCount,
    setLiked,
    isBookmarked,
    setBookmarked,
    bookmarkCount
  }
}
