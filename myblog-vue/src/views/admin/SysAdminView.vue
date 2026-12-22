<template>
  <div class="adm">
    <div class="page-head">
      <div>
        <h1>管理员管理</h1>
        <p>共 {{ admins.length }} 位管理员 · 超级管理员可进入系统后台</p>
      </div>
    </div>

    <!-- 新增 -->
    <section class="panel">
      <div class="panel-head">
        <h2 class="panel-title">新增管理员</h2>
      </div>
      <form class="ad-form" @submit.prevent="onAdd">
        <div class="field">
          <label for="ad-name">账号</label>
          <input id="ad-name" v-model="form.userName" class="input" type="text" maxlength="20" autocomplete="off" />
        </div>
        <div class="field">
          <label for="ad-pwd">密码</label>
          <input id="ad-pwd" v-model="form.passWord" class="input" type="password" autocomplete="new-password" />
        </div>
        <div class="field">
          <span class="field-label">权限</span>
          <LxSwitch v-model="form.superAdmin" label="设为超级管理员" />
        </div>
        <button class="btn" type="submit">添加管理员</button>
      </form>
      <p v-if="error" class="field-error">{{ error }}</p>
    </section>

    <section class="panel">
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th class="w-80">编号</th>
              <th>账号</th>
              <th class="w-140">权限</th>
              <th class="w-140">QQ</th>
              <th class="w-120">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="a in admins" :key="a.ID">
              <td class="num">{{ a.ID }}</td>
              <td>
                <b>{{ a.UserName }}</b>
                <span v-if="a.UserName === session.userName" class="badge badge-line">当前登录</span>
              </td>
              <td>
                <span class="badge" :class="a.SuperAdmin === '1' ? 'badge-mint' : 'badge-line'">
                  {{ a.SuperAdmin === '1' ? '超级管理员' : '普通管理员' }}
                </span>
              </td>
              <td class="num">{{ a.QQ }}</td>
              <td>
                <button
                  class="link-btn is-danger"
                  type="button"
                  :disabled="a.UserName === session.userName"
                  @click="askDelete(a)"
                >
                  删除
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <LxConfirm
      v-model:open="confirmOpen"
      title="删除这位管理员？"
      :description="`「${pending ? pending.UserName : ''}」将无法再登录系统后台，此操作无法撤销。`"
      confirm-text="删除"
      @confirm="doDelete"
    />
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import LxSwitch from '@/components/lucian/LxSwitch.vue'
import LxConfirm from '@/components/lucian/LxConfirm.vue'
import { db, session, addAdmin, deleteAdmin } from '@/data/store'
import { pushToast } from '@/composables/useToast'

const admins = computed(() => db.admins.slice())

const form = reactive({ userName: '', passWord: '', superAdmin: false })
const error = ref('')

async function onAdd() {
  const name = form.userName.trim()
  if (!name) {
    error.value = '账号不能为空'
    return
  }
  if (db.admins.some((a) => a.UserName === name)) {
    error.value = '该账号已存在'
    return
  }
  if (form.passWord.length < 4) {
    error.value = '密码至少 4 位'
    return
  }
  error.value = ''
  try {
    await addAdmin({ userName: name, passWord: form.passWord, superAdmin: form.superAdmin })
  } catch (err) {
    error.value = (err && err.message) || '添加管理员失败'
    return
  }
  form.userName = ''
  form.passWord = ''
  form.superAdmin = false
  pushToast('管理员已添加')
}

const confirmOpen = ref(false)
const pending = ref(null)

function askDelete(a) {
  pending.value = a
  confirmOpen.value = true
}

async function doDelete() {
  if (!pending.value) return
  const name = pending.value.UserName
  try {
    await deleteAdmin(pending.value.ID)
  } catch (err) {
    pushToast((err && err.message) || '删除管理员失败')
    return
  }
  pending.value = null
  pushToast(`已删除管理员「${name}」`)
}
</script>

<style scoped>
/* ===== 管理员管理 ===== */

.adm {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ad-form {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto auto;
  gap: 12px;
  align-items: end;
}

.field-label {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink-3);
}

.w-80 {
  width: 80px;
}

.w-120 {
  width: 120px;
}

.w-140 {
  width: 140px;
}

.link-btn[disabled] {
  opacity: 0.4;
  cursor: not-allowed;
}

@media (max-width: 720px) {
  .ad-form {
    grid-template-columns: 1fr;
  }
}
</style>
