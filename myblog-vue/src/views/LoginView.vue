<template>
  <div class="wrap login-page">
    <div class="panel login-box">
      <div class="login-head">
        <h1>登录</h1>
        <p>博主登录后可进入自己的博客后台；系统管理员登录后进入系统管理。</p>
      </div>

      <!-- 登录身份切换（Lucian #039） -->
      <LxTabs v-model="role" :tabs="roleTabs" label="登录身份">
        <LxSignIn
          :key="role"
          :user-label="role === 'admin' ? '管理员账号' : '用户名'"
          submit-text="登录"
          :verify="verify"
          @success="onSuccess"
        />
      </LxTabs>

      <p class="login-foot">
        还没有博客？
        <RouterLink to="/register">注册一个</RouterLink>
      </p>
      <p class="login-demo">
        演示账号：博主 <code>mingrifdw</code> / <code>123456</code>；管理员 <code>admin</code> / <code>admin</code>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import LxTabs from '@/components/lucian/LxTabs.vue'
import LxSignIn from '@/components/lucian/LxSignIn.vue'
import { loginBlog, loginAdmin } from '@/data/store'
import { pushToast } from '@/composables/useToast'

const router = useRouter()
const route = useRoute()

const role = ref('blogger')
const roleTabs = [
  { value: 'blogger', label: '博主登录' },
  { value: 'admin', label: '管理员登录' }
]

async function verify({ userName, passWord }) {
  if (!userName.trim()) return { ok: false, error: '请输入用户名', field: 0 }
  if (!passWord) return { ok: false, error: '请输入密码', field: 1 }
  const res = role.value === 'admin' ? await loginAdmin(userName, passWord) : await loginBlog(userName, passWord)
  if (!res.ok) return { ok: false, error: res.error, field: 0 }
  return { ok: true, user: res }
}

function onSuccess(payload) {
  pushToast(`欢迎回来，${payload && payload.user && payload.user.blog ? payload.user.blog.UserName : '管理员'}`)
  const redirect = route.query.redirect
  if (redirect) {
    router.push(String(redirect))
    return
  }
  router.push(role.value === 'admin' ? '/sys/blogs' : '/admin/dashboard')
}
</script>

<style scoped>
/* ===== 登录页 ===== */

.login-page {
  max-width: 460px;
}

.login-box {
  padding: 30px 28px;
}

.login-head h1 {
  font-size: 26px;
  font-weight: 850;
  letter-spacing: -0.035em;
}

.login-head p {
  margin-top: 6px;
  font-size: 13.5px;
  color: var(--ink-3);
}

.login-box :deep(.u039) {
  margin-top: 20px;
}

.login-foot {
  margin-top: 18px;
  font-size: 13.5px;
  color: var(--ink-3);
}

.login-foot a {
  font-weight: 700;
  color: var(--accent);
}

.login-demo {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--surface-2);
  font-size: 12.5px;
  color: var(--ink-3);
}

.login-demo code {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--ink-2);
}
</style>
