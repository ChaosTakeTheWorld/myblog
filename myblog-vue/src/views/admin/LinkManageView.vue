<template>
  <div class="adm">
    <div class="page-head">
      <div>
        <h1>友情链接</h1>
        <p>共 {{ links.length }} 个链接 · 显示在前台侧栏</p>
      </div>
    </div>

    <!-- 新增 / 编辑 -->
    <section class="panel">
      <div class="panel-head">
        <h2 class="panel-title">{{ editing ? '修改链接' : '新增链接' }}</h2>
      </div>
      <form class="link-form" @submit.prevent="save">
        <div class="field">
          <label for="link-name">网站名称</label>
          <input id="link-name" v-model="form.name" class="input" type="text" maxlength="30" placeholder="例如：博客园" />
        </div>
        <div class="field">
          <label for="link-url">网址</label>
          <input id="link-url" v-model="form.url" class="input" type="url" placeholder="https://" />
        </div>
        <div class="link-actions">
          <button v-if="editing" class="btn btn-ghost" type="button" @click="cancelEdit">取消</button>
          <button class="btn" type="submit">{{ editing ? '保存修改' : '添加链接' }}</button>
        </div>
      </form>
      <p v-if="error" class="field-error">{{ error }}</p>
    </section>

    <section class="panel">
      <div v-if="!links.length" class="adm-empty">还没有友情链接</div>
      <div v-else class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th class="w-80">编号</th>
              <th class="w-200">名称</th>
              <th>网址</th>
              <th class="w-140">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="l in links" :key="l.l_id">
              <td class="num">{{ l.l_id }}</td>
              <td>
                <b>{{ l.l_name }}</b>
              </td>
              <td>
                <a class="row-title" :href="l.l_url" target="_blank" rel="noopener noreferrer">{{ l.l_url }}</a>
              </td>
              <td>
                <div class="row-actions">
                  <button class="link-btn" type="button" @click="startEdit(l)">修改</button>
                  <button class="link-btn is-danger" type="button" @click="askDelete(l)">删除</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <LxConfirm
      v-model:open="confirmOpen"
      title="删除这个链接？"
      :description="`「${pending ? pending.l_name : ''}」将从前台侧栏移除，此操作无法撤销。`"
      confirm-text="删除"
      @confirm="doDelete"
    />
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import LxConfirm from '@/components/lucian/LxConfirm.vue'
import {
  listLinks,
  addLink,
  updateLink,
  deleteLink
} from '@/data/store'
import { pushToast } from '@/composables/useToast'

const links = computed(() => listLinks())

const form = reactive({ name: '', url: '' })
const editing = ref(null)
const error = ref('')

function startEdit(l) {
  editing.value = l
  form.name = l.l_name
  form.url = l.l_url
  error.value = ''
}

function cancelEdit() {
  editing.value = null
  form.name = ''
  form.url = ''
  error.value = ''
}

async function save() {
  if (!form.name.trim()) {
    error.value = '请填写网站名称'
    return
  }
  if (!/^https?:\/\//i.test(form.url.trim())) {
    error.value = '网址需以 http:// 或 https:// 开头'
    return
  }
  error.value = ''
  try {
    if (editing.value) {
      await updateLink(editing.value.l_id, { name: form.name, url: form.url })
      pushToast('链接已更新')
    } else {
      await addLink({ name: form.name, url: form.url })
      pushToast('链接已添加')
    }
  } catch (err) {
    error.value = (err && err.message) || '保存失败，请重试'
    return
  }
  cancelEdit()
}

/* ===== 删除 ===== */

const confirmOpen = ref(false)
const pending = ref(null)

function askDelete(l) {
  pending.value = l
  confirmOpen.value = true
}

async function doDelete() {
  if (!pending.value) return
  const name = pending.value.l_name
  try {
    await deleteLink(pending.value.l_id)
  } catch (err) {
    pushToast((err && err.message) || '删除链接失败')
    return
  }
  pending.value = null
  pushToast(`已删除链接「${name}」`)
}
</script>

<style scoped>
/* ===== 友情链接管理 ===== */

.adm {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.link-form {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) auto;
  gap: 12px;
  align-items: end;
}

.link-actions {
  display: flex;
  gap: 8px;
}

.w-80 {
  width: 80px;
}

.w-140 {
  width: 140px;
}

.w-200 {
  width: 200px;
}

.row-title {
  font-weight: 600;
  color: var(--ink-2);
  word-break: break-all;
}

.row-title:hover {
  color: var(--accent);
}

.adm-empty {
  padding: 28px 0;
  text-align: center;
  font-size: 14px;
  color: var(--ink-3);
}

@media (max-width: 720px) {
  .link-form {
    grid-template-columns: 1fr;
  }
}
</style>
