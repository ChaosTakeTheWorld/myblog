<template>
  <div class="adm">
    <div class="page-head">
      <div>
        <h1>分类管理</h1>
        <p>共 {{ categories.length }} 个分类 · 删除分类后，其下文章会归入「未分类」</p>
      </div>
    </div>

    <!-- 新增 -->
    <section class="panel">
      <form class="add-row" @submit.prevent="onAdd">
        <div class="field grow">
          <label for="cat-name" class="sr-only">分类名称</label>
          <input id="cat-name" v-model="newName" class="input" type="text" maxlength="20" placeholder="输入新分类名称" />
        </div>
        <button class="btn" type="submit">新增分类</button>
      </form>
      <p v-if="error" class="field-error">{{ error }}</p>
    </section>

    <!-- 列表 -->
    <section class="panel">
      <div v-if="!categories.length" class="adm-empty">还没有分类，先添加一个吧</div>
      <div v-else class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th class="w-80">编号</th>
              <th>分类名称</th>
              <th class="w-100">文章数</th>
              <th class="w-160">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in categories" :key="c.c_id">
              <td class="num">{{ c.c_id }}</td>
              <td>
                <input
                  v-if="editingId === c.c_id"
                  v-model="editingName"
                  class="input"
                  type="text"
                  maxlength="20"
                  :aria-label="`修改分类 ${c.c_name}`"
                  @keydown.enter="saveEdit(c)"
                  @keydown.esc="cancelEdit"
                />
                <RouterLink v-else class="row-title" :to="`/category/${c.c_id}`">{{ c.c_name }}</RouterLink>
              </td>
              <td class="num">{{ c.count }}</td>
              <td>
                <div class="row-actions">
                  <template v-if="editingId === c.c_id">
                    <button class="link-btn" type="button" @click="saveEdit(c)">保存</button>
                    <button class="link-btn" type="button" @click="cancelEdit">取消</button>
                  </template>
                  <template v-else>
                    <button class="link-btn" type="button" @click="startEdit(c)">改名</button>
                    <button class="link-btn is-danger" type="button" @click="askDelete(c)">删除</button>
                  </template>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <LxConfirm
      v-model:open="confirmOpen"
      title="删除这个分类？"
      :description="`「${pending ? pending.c_name : ''}」下的 ${pending ? pending.count : 0} 篇文章将归入「未分类」，此操作无法撤销。`"
      confirm-text="删除"
      @confirm="doDelete"
    />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import LxConfirm from '@/components/lucian/LxConfirm.vue'
import {
  listCategories,
  addCategory,
  updateCategory,
  deleteCategory
} from '@/data/store'
import { useBlogScope } from '@/composables/useBlogScope'
import { pushToast } from '@/composables/useToast'

const { blogId } = useBlogScope()

const categories = computed(() => listCategories(blogId.value))

const newName = ref('')
const error = ref('')

async function onAdd() {
  const res = await addCategory(newName.value, blogId.value)
  if (!res.ok) {
    error.value = res.error
    return
  }
  error.value = ''
  newName.value = ''
  pushToast('分类已添加')
}

/* ===== 改名 ===== */

const editingId = ref(null)
const editingName = ref('')

function startEdit(c) {
  editingId.value = c.c_id
  editingName.value = c.c_name
}

function cancelEdit() {
  editingId.value = null
  editingName.value = ''
}

async function saveEdit(c) {
  if (!editingName.value.trim()) return
  try {
    await updateCategory(c.c_id, editingName.value)
  } catch (err) {
    pushToast((err && err.message) || '分类改名失败')
    return
  }
  cancelEdit()
  pushToast('分类已改名')
}

/* ===== 删除 ===== */

const confirmOpen = ref(false)
const pending = ref(null)

function askDelete(c) {
  pending.value = c
  confirmOpen.value = true
}

async function doDelete() {
  if (!pending.value) return
  const name = pending.value.c_name
  try {
    await deleteCategory(pending.value.c_id)
  } catch (err) {
    pushToast((err && err.message) || '删除分类失败')
    return
  }
  pending.value = null
  pushToast(`已删除分类「${name}」`)
}
</script>

<style scoped>
/* ===== 分类管理 ===== */

.adm {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.add-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 10px;
}

.grow {
  flex: 1;
  min-width: 180px;
}

.w-80 {
  width: 80px;
}

.w-100 {
  width: 100px;
}

.w-160 {
  width: 160px;
}

.row-title {
  font-weight: 650;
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
</style>
