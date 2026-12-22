/**
 * 后台作用域 —— 当前正在管理的博客
 *
 * 博主登录后 session.blogId 即其博客；系统管理员进入博客后台时没有绑定博客，
 * 这里退回到第一个博客，保证后台页面始终有可操作的数据范围。
 */

import { computed } from 'vue'
import { db, session } from '@/data/store'

export function useBlogScope() {
  const blogId = computed(() => session.blogId || (db.blogs[0] ? db.blogs[0].BlogID : null))
  const blog = computed(() => db.blogs.find((b) => b.BlogID === blogId.value) || null)
  return { blogId, blog }
}
