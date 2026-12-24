/**
 * 点赞与收藏 —— 后端持久化版本
 * 状态与计数保存在后端 SQLite（article_reaction 表），匿名访客身份由 HttpOnly Cookie（myblog_vid）识别；
 * 本模块只维护响应式视图缓存：进入文章时拉取最新状态，切换时先调用接口，成功后再更新本地缓存。
 */

import { reactive } from 'vue'
import { reactionApi } from '@/api/blog'

const state = reactive({
  liked: {},
  bookmarked: {},
  likeCount: {},
  bookmarkCount: {}
})

function applySummary(nId, summary) {
  const id = Number(nId)
  state.liked[id] = !!summary.liked
  state.bookmarked[id] = !!summary.bookmarked
  state.likeCount[id] = Number(summary.likeCount) || 0
  state.bookmarkCount[id] = Number(summary.bookmarkCount) || 0
}

export function useReactions() {
  function isLiked(nId) {
    return !!state.liked[nId]
  }

  function likeCount(nId) {
    return state.likeCount[nId] || 0
  }

  function isBookmarked(nId) {
    return !!state.bookmarked[nId]
  }

  function bookmarkCount(nId) {
    return state.bookmarkCount[nId] || 0
  }

  async function fetchReactions(nId) {
    const summary = await reactionApi.get(nId)
    applySummary(nId, summary)
    return summary
  }

  async function setLiked(nId, on) {
    const summary = await reactionApi.set(nId, 'like', !!on)
    applySummary(nId, summary)
    return summary
  }

  async function setBookmarked(nId, on) {
    const summary = await reactionApi.set(nId, 'bookmark', !!on)
    applySummary(nId, summary)
    return summary
  }

  return {
    state,
    isLiked,
    likeCount,
    setLiked,
    isBookmarked,
    setBookmarked,
    bookmarkCount,
    fetchReactions
  }
}
