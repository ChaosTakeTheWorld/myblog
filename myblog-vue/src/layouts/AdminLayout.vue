<template>
  <div class="admin">
    <LxSidebar :title="sidebarTitle" :items="sidebarItems" />

    <div class="admin-main">
      <header class="admin-head">
        <div class="admin-head-in">
          <p class="admin-crumb">
            <RouterLink to="/">返回前台</RouterLink>
            <span aria-hidden="true">/</span>
            <span>{{ sidebarTitle }}</span>
          </p>
          <div class="admin-tools">
            <LxThemeToggle />
            <LxAccountMenu
              :name="session.userName"
              :subtitle="isAdmin ? '系统管理员' : '博主'"
              :items="accountItems"
              @pick="onPick"
            />
          </div>
        </div>
      </header>

      <main class="admin-body">
        <RouterView />
      </main>
    </div>

    <LxBackTop />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import LxSidebar from '@/components/lucian/LxSidebar.vue'
import LxThemeToggle from '@/components/lucian/LxThemeToggle.vue'
import LxAccountMenu from '@/components/lucian/LxAccountMenu.vue'
import LxBackTop from '@/components/lucian/LxBackTop.vue'
import { session, isAdmin, logout } from '@/data/store'
import { pushToast } from '@/composables/useToast'

const route = useRoute()
const router = useRouter()

const isSys = computed(() => route.path.startsWith('/sys'))

const sidebarTitle = computed(() => (isSys.value ? '系统管理' : '博客后台'))

const sidebarItems = computed(() =>
  isSys.value
    ? [
        { label: '博客管理', to: '/sys/blogs', icon: 'users' },
        { label: '管理员管理', to: '/sys/admins', icon: 'shield' }
      ]
    : [
        { label: '概览', to: '/admin/dashboard', icon: 'home' },
        { label: '文章管理', to: '/admin/articles', icon: 'doc' },
        { label: '分类管理', to: '/admin/categories', icon: 'folder' },
        { label: '评论管理', to: '/admin/replies', icon: 'chat' },
        { label: '留言管理', to: '/admin/messages', icon: 'users' },
        { label: '联系人管理', to: '/admin/contacts', icon: 'user' },
        { label: '友情链接', to: '/admin/links', icon: 'link' },
        { label: '图片管理', to: '/admin/pictures', icon: 'image' },
        { label: '个人资料', to: '/admin/profile', icon: 'settings' }
      ]
)

const accountItems = computed(() => [
  { label: '返回前台首页', icon: 'home' },
  { label: '退出登录', icon: 'logout', danger: true, divider: true }
])

async function onPick(item) {
  if (item.icon === 'logout') {
    await logout()
    pushToast('已退出登录')
    router.push({ name: 'home' })
    return
  }
  router.push({ name: 'home' })
}
</script>

<style>
/* ===== 后台骨架 ===== */

.admin {
  display: flex;
  gap: 20px;
  width: 100%;
  max-width: 1360px;
  margin: 0 auto;
  padding: 20px;
  min-height: 100vh;
}

.admin-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.admin-head {
  position: sticky;
  top: 0;
  z-index: 30;
  margin-bottom: 18px;
  border-radius: var(--radius-lg);
  background: color-mix(in srgb, var(--page) 86%, transparent);
  backdrop-filter: saturate(1.4) blur(14px);
  -webkit-backdrop-filter: saturate(1.4) blur(14px);
}

.admin-head-in {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  height: 60px;
  padding: 0 6px 0 14px;
  border-radius: var(--radius-lg);
  box-shadow: 0 0 0 1px var(--line);
  background: var(--surface);
}

.admin-crumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  font-weight: 650;
  color: var(--ink-3);
}

.admin-crumb a:hover {
  color: var(--accent);
}

.admin-tools {
  display: flex;
  align-items: center;
  gap: 10px;
}

.admin-body {
  flex: 1;
  min-width: 0;
}

/* ===== 响应式 ===== */

@media (max-width: 860px) {
  .admin {
    flex-direction: column;
    gap: 12px;
    padding: 12px;
  }

  .admin-head {
    top: 0;
  }

  .admin-head-in {
    height: 54px;
  }
}
</style>
