<template>
  <div class="wrap register-page">
    <div class="panel register-box">
      <div class="page-head">
        <div>
          <h1>注册博客</h1>
          <p>注册后即可进入自己的博客后台，发布文章与管理内容。</p>
        </div>
      </div>

      <form class="reg-form" @submit.prevent>
        <!-- 账号信息 -->
        <fieldset class="reg-group">
          <legend>账号信息</legend>
          <LxField
            v-model="form.userName"
            label="用户名"
            autocomplete="username"
            :validate="nameFree"
            error-text="该用户名已被注册"
          />
          <LxField
            v-model="form.reallyName"
            label="真实姓名"
            autocomplete="name"
          />
          <div class="field">
            <span class="field-label">性别</span>
            <LxRadio v-model="form.sex" :options="sexOptions" name="sex" />
          </div>
          <div class="field">
            <label for="reg-birthday">生日</label>
            <input id="reg-birthday" v-model="form.birthday" class="input" type="date" />
          </div>
        </fieldset>

        <!-- 密码（ Lucian #404：强度条 + 规则清单 + 唤醒按钮） -->
        <fieldset class="reg-group">
          <legend>密码</legend>
          <LxPassword
            v-model="form.passWord"
            label="密码"
            submit-text="完成注册"
            :blocked="!canSubmit"
            @submit="onSubmit"
          />
          <p v-if="error" class="field-error">{{ error }}</p>
        </fieldset>

        <!-- 个人资料 -->
        <fieldset class="reg-group">
          <legend>个人资料</legend>
          <LxField
            v-model="form.subject"
            label="博客主题"
          />
          <LxField
            v-model="form.email"
            label="邮箱"
            type="email"
            autocomplete="email"
            inputmode="email"
            :validate="isEmail"
            error-text="邮箱格式不正确，例如 name@example.com"
          />
          <LxField v-model="form.address" label="地址" />
          <LxField v-model="form.postCode" label="邮编" />
          <LxField v-model="form.mobilePhone" label="手机" type="tel" inputmode="tel" />
          <LxField v-model="form.qq" label="QQ" />
          <LxField v-model="form.question" label="密码提示问题" />
          <LxField v-model="form.answer" label="提示问题答案" />
        </fieldset>
      </form>

      <p class="reg-foot">
        已经有博客了？
        <RouterLink to="/login">去登录</RouterLink>
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import LxField from '@/components/lucian/LxField.vue'
import LxPassword from '@/components/lucian/LxPassword.vue'
import LxRadio from '@/components/lucian/LxRadio.vue'
import { registerBlog, isUserNameTaken } from '@/data/store'
import { pushToast } from '@/composables/useToast'

const router = useRouter()

const form = reactive({
  userName: '',
  passWord: '',
  reallyName: '',
  sex: '男',
  birthday: '',
  subject: '',
  email: '',
  address: '',
  postCode: '',
  mobilePhone: '',
  qq: '',
  question: '',
  answer: ''
})

const sexOptions = [
  { value: '男', label: '男' },
  { value: '女', label: '女' }
]

const error = ref('')

const nameFree = (v) => !isUserNameTaken(v)
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)

const canSubmit = computed(() => form.userName.trim().length > 0 && !isUserNameTaken(form.userName))

async function onSubmit() {
  if (!form.userName.trim()) {
    error.value = '请先填写用户名'
    return
  }
  if (isUserNameTaken(form.userName)) {
    error.value = '该用户名已被注册'
    return
  }
  // 后端注册成功即建立会话，这里不再单独调用登录接口
  const res = await registerBlog({ ...form })
  if (!res.ok) {
    error.value = res.error
    return
  }
  error.value = ''
  pushToast('注册成功，已自动登录')
  router.push('/admin/dashboard')
}
</script>

<style scoped>
/* ===== 注册页 ===== */

.register-page {
  max-width: 720px;
}

.register-box {
  padding: 30px 28px;
}

.reg-form {
  display: flex;
  flex-direction: column;
  gap: 26px;
}

.reg-group {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin: 0;
  padding: 0;
  border: 0;
}

.reg-group legend {
  grid-column: 1 / -1;
  padding: 0;
  margin-bottom: 2px;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: var(--ink-3);
}

.reg-group > :deep(.u404) {
  grid-column: 1 / -1;
}

.reg-group .field-error {
  grid-column: 1 / -1;
}

.field-label {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink-3);
}

.reg-foot {
  margin-top: 22px;
  font-size: 13.5px;
  color: var(--ink-3);
}

.reg-foot a {
  font-weight: 700;
  color: var(--accent);
}

@media (max-width: 640px) {
  .register-box {
    padding: 22px 18px;
  }

  .reg-group {
    grid-template-columns: 1fr;
  }
}
</style>
