<template>
  <div class="adm">
    <div class="page-head">
      <div>
        <h1>个人资料</h1>
        <p>这些信息会显示在前台侧栏与文章署名中</p>
      </div>
    </div>

    <template v-if="blog">
      <section class="panel">
        <div class="panel-head">
          <h2 class="panel-title">基本信息</h2>
        </div>
        <form class="pf-form" @submit.prevent="save">
          <LxField v-model="form.UserName" label="用户名（登录名）" autocomplete="username" />
          <LxField v-model="form.ReallyName" label="真实姓名" autocomplete="name" />
          <LxField v-model="form.Subject" label="博客主题" />
          <div class="field">
            <span class="field-label">性别</span>
            <LxRadio v-model="form.Sex" :options="sexOptions" name="pf-sex" />
          </div>
          <div class="field">
            <label for="pf-birth">生日</label>
            <input id="pf-birth" v-model="form.Birthday" class="input" type="date" />
          </div>
          <LxField
            v-model="form.Email"
            label="邮箱"
            type="email"
            autocomplete="email"
            inputmode="email"
            :validate="isEmail"
            error-text="邮箱格式不正确"
          />
          <LxField v-model="form.Address" label="地址" />
          <LxField v-model="form.PostCode" label="邮编" />
          <LxField v-model="form.HomePhone" label="固定电话" type="tel" />
          <LxField v-model="form.MobilePhone" label="手机" type="tel" inputmode="tel" />
          <LxField v-model="form.QQ" label="QQ" />
          <LxField v-model="form.Question" label="密码提示问题" />
          <LxField v-model="form.Answer" label="提示问题答案" />

          <div class="pf-actions">
            <p v-if="error" class="field-error">{{ error }}</p>
            <button class="btn" type="submit">保存资料</button>
          </div>
        </form>
      </section>

      <!-- 修改密码 -->
      <section class="panel">
        <div class="panel-head">
          <h2 class="panel-title">修改密码</h2>
        </div>
        <form class="pf-form" @submit.prevent="savePassword">
          <div class="field">
            <label for="pf-old">当前密码</label>
            <input id="pf-old" v-model="pwd.old" class="input" type="password" autocomplete="current-password" />
          </div>
          <div class="field">
            <label for="pf-new">新密码</label>
            <input id="pf-new" v-model="pwd.next" class="input" type="password" autocomplete="new-password" />
          </div>
          <div class="field">
            <label for="pf-again">确认新密码</label>
            <input id="pf-again" v-model="pwd.again" class="input" type="password" autocomplete="new-password" />
          </div>
          <div class="pf-actions">
            <p v-if="pwdError" class="field-error">{{ pwdError }}</p>
            <button class="btn btn-ghost" type="submit">更新密码</button>
          </div>
        </form>
      </section>

      <!-- 演示数据 -->
      <section class="panel danger-panel">
        <div class="panel-head">
          <h2 class="panel-title">演示数据</h2>
        </div>
        <p class="danger-text">
          全部数据保存在服务器数据库中。若想回到初始状态（还原示例内容），可以把业务数据重置为初始种子数据（仅演示环境开放）。
        </p>
        <button class="btn btn-danger" type="button" @click="confirmOpen = true">重置为初始数据</button>
      </section>
    </template>

    <LxEmpty v-else title="没有找到博客" description="请重新登录" :suggestions="[{ label: '去登录' }]" @suggest="goLogin" />

    <LxConfirm
      v-model:open="confirmOpen"
      title="重置为初始数据？"
      description="服务端全部业务数据都会恢复为初始内容，此操作无法撤销。"
      confirm-text="重置"
      @confirm="onReset"
    />
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import LxField from '@/components/lucian/LxField.vue'
import LxRadio from '@/components/lucian/LxRadio.vue'
import LxEmpty from '@/components/lucian/LxEmpty.vue'
import LxConfirm from '@/components/lucian/LxConfirm.vue'
import { updateBlog, changePassword, resetAll } from '@/data/store'
import { useBlogScope } from '@/composables/useBlogScope'
import { pushToast } from '@/composables/useToast'

const router = useRouter()
const { blog } = useBlogScope()

const sexOptions = [
  { value: '男', label: '男' },
  { value: '女', label: '女' }
]

const form = reactive({
  UserName: '',
  ReallyName: '',
  Subject: '',
  Sex: '男',
  Birthday: '',
  Email: '',
  Address: '',
  PostCode: '',
  HomePhone: '',
  MobilePhone: '',
  QQ: '',
  Question: '',
  Answer: ''
})

const error = ref('')

watch(
  blog,
  (b) => {
    if (!b) return
    Object.assign(form, {
      UserName: b.UserName,
      ReallyName: b.ReallyName,
      Subject: b.Subject,
      Sex: b.Sex || '男',
      Birthday: b.Birthday || '',
      Email: b.Email || '',
      Address: b.Address || '',
      PostCode: b.PostCode || '',
      HomePhone: b.HomePhone || '',
      MobilePhone: b.MobilePhone || '',
      QQ: b.QQ || '',
      Question: b.Question || '',
      Answer: b.Answer || ''
    })
  },
  { immediate: true }
)

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)

async function save() {
  if (!blog.value) return
  if (!form.UserName.trim()) {
    error.value = '用户名不能为空'
    return
  }
  if (form.Email && !isEmail(form.Email.trim())) {
    error.value = '邮箱格式不正确'
    return
  }
  error.value = ''
  try {
    await updateBlog(blog.value.BlogID, { ...form })
  } catch (err) {
    error.value = (err && err.message) || '保存失败，请重试'
    return
  }
  pushToast('资料已保存')
}

/* ===== 密码 ===== */

const pwd = reactive({ old: '', next: '', again: '' })
const pwdError = ref('')

async function savePassword() {
  if (!blog.value) return
  if (!pwd.old) {
    pwdError.value = '请输入当前密码'
    return
  }
  if (pwd.next.length < 6) {
    pwdError.value = '新密码至少 6 位'
    return
  }
  if (pwd.next !== pwd.again) {
    pwdError.value = '两次输入的新密码不一致'
    return
  }
  pwdError.value = ''
  try {
    // 原密码校验与密码哈希更新都由后端完成，原密码错误时提示「当前密码不正确」
    await changePassword(blog.value.BlogID, { oldPassword: pwd.old, newPassword: pwd.next })
  } catch (err) {
    pwdError.value = (err && err.message) || '密码更新失败'
    return
  }
  pwd.old = ''
  pwd.next = ''
  pwd.again = ''
  pushToast('密码已更新')
}

/* ===== 重置 ===== */

const confirmOpen = ref(false)

async function onReset() {
  try {
    await resetAll()
  } catch (err) {
    pushToast((err && err.message) || '重置失败，请重试')
    return
  }
  pushToast('已恢复为初始数据')
}

function goLogin() {
  router.push('/login')
}

const hasBlog = computed(() => !!blog.value)
</script>

<style scoped>
/* ===== 个人资料 ===== */

.adm {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.pf-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.pf-actions {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}

.pf-actions .field-error {
  margin-right: auto;
}

.field-label {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink-3);
}

.danger-panel {
  border: 1px solid color-mix(in srgb, var(--danger) 30%, transparent);
}

.danger-text {
  margin-bottom: 14px;
  font-size: 13.5px;
  color: var(--ink-2);
}

@media (max-width: 720px) {
  .pf-form {
    grid-template-columns: 1fr;
  }
}
</style>
