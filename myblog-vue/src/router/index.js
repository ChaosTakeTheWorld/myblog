/**
 * 路由表
 *
 * 与原项目的 URL 重写规则对应：
 *   原 ~/(\d+).aspx                    → /article/:id
 *   原 ~/index_(.*)_(\d+).aspx         → /category/:cId
 *   原 ~/showMessage.aspx              → /messages
 *   原 ~/Module/Blog/*.aspx            → /admin/*
 *   原 ~/Module/Admin/*.aspx           → /sys/*
 */

import { createRouter, createWebHistory } from 'vue-router'
import { isLoggedIn, isAdmin, handleSessionExpired } from '@/data/store'
import { setUnauthorizedHandler } from '@/api/http'
import { pushToast } from '@/composables/useToast'

import SiteLayout from '@/layouts/SiteLayout.vue'
import AdminLayout from '@/layouts/AdminLayout.vue'

const routes = [
  {
    path: '/',
    component: SiteLayout,
    children: [
      { path: '', name: 'home', component: () => import('@/views/HomeView.vue') },
      { path: 'category/:cId', name: 'category', component: () => import('@/views/HomeView.vue'), props: true },
      { path: 'article/:id', name: 'article', component: () => import('@/views/ArticleView.vue'), props: true },
      { path: 'messages', name: 'messages', component: () => import('@/views/MessageView.vue') },
      { path: 'album', name: 'album', component: () => import('@/views/AlbumView.vue') },
      { path: 'login', name: 'login', component: () => import('@/views/LoginView.vue') },
      { path: 'register', name: 'register', component: () => import('@/views/RegisterView.vue') }
    ]
  },
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAuth: true, scope: 'blog' },
    children: [
      { path: '', redirect: { name: 'admin-dashboard' } },
      { path: 'dashboard', name: 'admin-dashboard', component: () => import('@/views/admin/DashboardView.vue') },
      { path: 'articles', name: 'admin-articles', component: () => import('@/views/admin/ArticleManageView.vue') },
      { path: 'categories', name: 'admin-categories', component: () => import('@/views/admin/CategoryManageView.vue') },
      { path: 'replies', name: 'admin-replies', component: () => import('@/views/admin/ReplyManageView.vue') },
      { path: 'messages', name: 'admin-messages', component: () => import('@/views/admin/MessageManageView.vue') },
      { path: 'links', name: 'admin-links', component: () => import('@/views/admin/LinkManageView.vue') },
      { path: 'contacts', name: 'admin-contacts', component: () => import('@/views/admin/ContactManageView.vue') },
      { path: 'pictures', name: 'admin-pictures', component: () => import('@/views/admin/PictureManageView.vue') },
      { path: 'profile', name: 'admin-profile', component: () => import('@/views/admin/ProfileView.vue') }
    ]
  },
  {
    path: '/sys',
    component: AdminLayout,
    meta: { requiresAuth: true, scope: 'sys' },
    children: [
      { path: '', redirect: { name: 'sys-blogs' } },
      { path: 'blogs', name: 'sys-blogs', component: () => import('@/views/admin/SysBlogView.vue') },
      { path: 'admins', name: 'sys-admins', component: () => import('@/views/admin/SysAdminView.vue') }
    ]
  },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue') }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.hash) return { el: to.hash }
    return { top: 0 }
  }
})

/* 登录守卫：后台需要登录；系统后台需要管理员身份（会话已在 main.js 启动时恢复） */
router.beforeEach((to) => {
  const scope = to.matched.find((r) => r.meta && r.meta.requiresAuth)
  if (!scope) return true
  if (!isLoggedIn.value) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (scope.meta.scope === 'sys' && !isAdmin.value) {
    return { name: 'home' }
  }
  return true
})

/* 全局 401（会话过期）处理：清空本地会话并跳转登录页，登录后回到原页面 */
setUnauthorizedHandler(() => {
  handleSessionExpired()
  const current = router.currentRoute.value
  if (current.name === 'login') return
  pushToast('登录状态已失效，请重新登录')
  router.push({ name: 'login', query: { redirect: current.fullPath } })
})

export default router
