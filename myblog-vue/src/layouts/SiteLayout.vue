<template>
  <div class="site">
    <header class="site-head">
      <div class="wrap site-head-in">
        <!-- 桌面端顶栏 -->
        <div class="head-desktop">
          <RouterLink class="brand" to="/">
            <span class="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 14 14"><path d="M3 8.9a4 4 0 0 1 8 0" /><path d="M1.8 11.4h10.4" /></svg>
            </span>
            <span class="brand-text">
              <b>个人博客</b>
              <small>{{ slogan }}</small>
            </span>
          </RouterLink>

          <nav class="site-nav" aria-label="主导航">
            <RouterLink
              v-for="n in nav"
              :key="n.to"
              :to="n.to"
              :class="{ 'is-active': isNavActive(n) }"
            >{{ n.label }}</RouterLink>
          </nav>

          <div class="site-tools">
            <LxSearch
              class="head-search"
              :items="searchItems"
              @select="onSelect"
              @search="onSearch"
            />
            <LxThemeToggle />
            <LxAccountMenu
              v-if="isLoggedIn"
              :name="session.userName"
              :subtitle="roleText"
              :items="accountItems"
              @pick="onPick"
            />
            <RouterLink v-else class="btn btn-sm" to="/login">登录</RouterLink>
          </div>
        </div>

        <!-- 移动端顶栏（Lucian #412） -->
        <div class="head-mobile">
          <LxMobileMenu :brand="'个人博客'" :items="nav" :cta="mobileCta" />
        </div>
      </div>
    </header>

    <main class="site-main">
      <RouterView />
    </main>

    <footer class="site-foot">
      <div class="wrap site-foot-in">
        <p>个人博客 · Vue 3 重构版</p>
        <p class="foot-links">
          <RouterLink to="/">首页</RouterLink>
          <RouterLink to="/messages">留言板</RouterLink>
          <RouterLink to="/album">相册</RouterLink>
        </p>
      </div>
    </footer>

    <LxBackTop />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import LxSearch from '@/components/lucian/LxSearch.vue'
import LxThemeToggle from '@/components/lucian/LxThemeToggle.vue'
import LxAccountMenu from '@/components/lucian/LxAccountMenu.vue'
import LxMobileMenu from '@/components/lucian/LxMobileMenu.vue'
import LxBackTop from '@/components/lucian/LxBackTop.vue'
import { db, session, isLoggedIn, isAdmin, logout, categoryName } from '@/data/store'
import { pushToast } from '@/composables/useToast'

const route = useRoute()
const router = useRouter()

/* 主导航：routes 列出归属该导航项的路由名。
   首页包含文章详情与分类列表；不使用 RouterLink 自带的 router-link-active，
   因为 "/" 是嵌套路由的父路径，会在所有子页面（留言板、相册）上同时命中。 */
const nav = [
  { label: '首页', to: '/', routes: ['home', 'category', 'article'] },
  { label: '留言板', to: '/messages', routes: ['messages'] },
  { label: '相册', to: '/album', routes: ['album'] }
]

function isNavActive(item) {
  return item.routes.includes(route.name)
}

const slogan = computed(() => {
  const b = db.blogs[0]
  return b && b.Subject ? b.Subject : '记录生活与技术'
})

const roleText = computed(() => (isAdmin.value ? '系统管理员' : '博主'))

const searchItems = computed(() =>
  db.articles.map((a) => ({
    id: a.n_id,
    title: a.n_title,
    meta: `${categoryName(a.c_id)} · ${a.n_date.slice(0, 10)}`
  }))
)

const accountItems = computed(() => {
  const items = []
  if (isAdmin.value) {
    items.push({ label: '系统管理后台', icon: 'shield' })
  } else {
    items.push({ label: '我的博客后台', icon: 'home' })
  }
  items.push({ label: '退出登录', icon: 'logout', danger: true, divider: true })
  return items
})

const mobileCta = computed(() =>
  isLoggedIn.value
    ? { label: '进入后台', to: isAdmin.value ? '/sys/blogs' : '/admin/dashboard' }
    : { label: '登录', to: '/login' }
)

function onSelect(item) {
  router.push({ name: 'article', params: { id: item.id } })
}

function onSearch(query) {
  router.push({ name: 'home', query: { q: query } })
}

async function onPick(item) {
  if (item.icon === 'logout') {
    await logout()
    pushToast('已退出登录')
    if (router.currentRoute.value.meta.requiresAuth) router.push({ name: 'home' })
    return
  }
  router.push(isAdmin.value ? '/sys/blogs' : '/admin/dashboard')
}
</script>

<style>
/* ===== 顶栏 ===== */

.site {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.site-head {
  position: sticky;
  top: 0;
  z-index: 50;
  background: color-mix(in srgb, var(--page) 86%, transparent);
  backdrop-filter: saturate(1.4) blur(14px);
  -webkit-backdrop-filter: saturate(1.4) blur(14px);
  border-bottom: 1px solid var(--line);
}

.site-head-in {
  position: relative;
}

.head-desktop {
  display: flex;
  align-items: center;
  gap: 18px;
  height: 64px;
}

.head-mobile {
  display: none;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: none;
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 10px;
  background: linear-gradient(135deg, #8b7bff, #3d8bff);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.2);
}

.brand-mark svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: #fff;
  stroke-width: 1.8;
  stroke-linecap: round;
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.brand-text b {
  font-size: 16px;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.brand-text small {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--ink-3);
}

.site-nav {
  display: flex;
  align-items: center;
  gap: 4px;
}

.site-nav a {
  height: 34px;
  padding: 0 12px;
  display: inline-flex;
  align-items: center;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 650;
  color: var(--ink-2);
  transition: background-color 0.2s, color 0.2s;
}

.site-nav a:hover {
  background: var(--surface-2);
  color: var(--ink);
}

.site-nav a.is-active {
  background: var(--accent-soft);
  color: var(--accent);
}

.site-nav a.is-active:hover {
  background: var(--accent-soft);
  color: var(--accent);
}

.site-tools {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: auto;
}

.head-search {
  width: 250px;
}

/* ===== 主体 ===== */

.site-main {
  flex: 1;
  padding: 28px 0 56px;
}

/* ===== 页脚 ===== */

.site-foot {
  border-top: 1px solid var(--line);
  background: var(--surface);
}

.site-foot-in {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 20px;
  padding-bottom: 20px;
  font-size: 13px;
  color: var(--ink-3);
}

.foot-links {
  display: flex;
  gap: 16px;
}

.foot-links a:hover {
  color: var(--accent);
}

/* ===== 响应式 ===== */

@media (max-width: 980px) {
  .head-search {
    width: 190px;
  }

  .brand-text small {
    display: none;
  }
}

@media (max-width: 860px) {
  .head-desktop {
    display: none;
  }

  .head-mobile {
    display: block;
  }

  .site-head-in {
    padding: 0 12px;
  }

  /* 移动端菜单面板浮在内容之上，不推动布局 */
  .site-head .u412-sh {
    position: absolute;
    left: 0;
    right: 0;
    top: 100%;
    z-index: 45;
  }

  .site-main {
    padding: 20px 0 44px;
  }
}
</style>
