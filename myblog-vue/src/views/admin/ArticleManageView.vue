<template>
  <div class="adm">
    <div class="page-head">
      <div>
        <h1>文章管理</h1>
        <p>共 {{ rows.length }} 篇文章 · 支持按标题、作者、关键词检索</p>
      </div>
      <div class="head-actions">
        <button class="btn" type="button" @click="openEditor(null)">写新文章</button>
        <button class="btn btn-danger" type="button" :disabled="!selected.length" @click="askBatchDelete">
          批量删除（{{ selected.length }}）
        </button>
      </div>
    </div>

    <!-- 检索栏 -->
    <div class="toolbar">
      <div class="field grow">
        <label for="art-kw" class="sr-only">关键词</label>
        <input id="art-kw" v-model="keyword" class="input" type="search" placeholder="搜索标题、作者或正文…" />
      </div>
      <div class="field w-200">
        <LxSelect
          v-model="catFilter"
          :options="catOptions"
          label="分类筛选"
        />
      </div>
      <button v-if="keyword || catFilter !== ''" class="btn btn-ghost btn-sm" type="button" @click="resetFilter">重置</button>
    </div>

    <!-- 新增 / 编辑面板 -->
    <section v-if="editorOpen" class="panel editor">
      <div class="panel-head">
        <h2 class="panel-title">{{ editing ? '编辑文章' : '写新文章' }}</h2>
      </div>
      <form class="editor-form" @submit.prevent="save">
        <div class="field">
          <label for="ed-title">标题</label>
          <input id="ed-title" v-model="form.title" class="input" type="text" maxlength="60" required />
        </div>
        <div class="field">
          <label for="ed-author">作者</label>
          <input id="ed-author" v-model="form.author" class="input" type="text" maxlength="20" />
        </div>
        <div class="field">
          <LxSelect v-model="form.cId" :options="catOptionsForForm" label="所属分类" />
        </div>
        <div class="field field-inline">
          <LxSwitch v-model="form.isCmd" label="设为推荐文章" />
        </div>
        <div class="field span-2">
          <label for="ed-key">摘要 / 关键词</label>
          <input id="ed-key" v-model="form.key" class="input" type="text" maxlength="120" />
        </div>
        <div class="field span-2">
          <label for="ed-content">正文</label>
          <textarea id="ed-content" v-model="form.content" class="textarea" rows="10" placeholder="段落之间空一行"></textarea>
        </div>
        <div class="editor-actions span-2">
          <p v-if="formError" class="field-error">{{ formError }}</p>
          <button class="btn btn-ghost" type="button" @click="closeEditor">取消</button>
          <button class="btn" type="submit">{{ editing ? '保存修改' : '发布文章' }}</button>
        </div>
      </form>
    </section>

    <!-- 列表 -->
    <section class="panel">
      <div v-if="!paged.length" class="adm-empty">没有符合条件的文章</div>
      <div v-else class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th class="w-40">
                <LxCheckbox
                  :model-value="allSelected"
                  aria-label="全选本页"
                  @update:model-value="toggleAll"
                />
              </th>
              <th>标题</th>
              <th>分类</th>
              <th>作者</th>
              <th>时间</th>
              <th>阅读</th>
              <th>评论</th>
              <th class="w-120">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="a in paged" :key="a.n_id">
              <td>
                <LxCheckbox
                  :model-value="selected.includes(a.n_id)"
                  :aria-label="`选择 ${a.n_title}`"
                  @update:model-value="(v) => toggleOne(a.n_id, v)"
                />
              </td>
              <td>
                <RouterLink class="row-title" :to="`/article/${a.n_id}`">{{ a.n_title }}</RouterLink>
                <span v-if="a.n_iscmd === 1" class="badge badge-mint">推荐</span>
              </td>
              <td>{{ categoryName(a.c_id) }}</td>
              <td>{{ a.n_author }}</td>
              <td class="num">{{ a.n_date }}</td>
              <td class="num">{{ a.n_hit }}</td>
              <td class="num">{{ a.n_re }}</td>
              <td>
                <div class="row-actions">
                  <button class="link-btn" type="button" @click="openEditor(a)">编辑</button>
                  <button class="link-btn is-danger" type="button" @click="askDelete(a)">删除</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="totalPages > 1" class="pager">
        <LxPagination :page="page" :total="totalPages" @update:page="(p) => (page = p)" />
      </div>
    </section>

    <LxConfirm
      v-model:open="confirmOpen"
      :title="confirmTitle"
      :description="confirmDesc"
      confirm-text="删除"
      @confirm="doDelete"
    />
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import LxSelect from '@/components/lucian/LxSelect.vue'
import LxCheckbox from '@/components/lucian/LxCheckbox.vue'
import LxSwitch from '@/components/lucian/LxSwitch.vue'
import LxPagination from '@/components/lucian/LxPagination.vue'
import LxConfirm from '@/components/lucian/LxConfirm.vue'
import {
  listArticles,
  listCategories,
  addArticle,
  updateArticle,
  deleteArticle,
  deleteArticles,
  categoryName
} from '@/data/store'
import { useBlogScope } from '@/composables/useBlogScope'
import { pushToast } from '@/composables/useToast'

const route = useRoute()
const router = useRouter()
const { blogId, blog } = useBlogScope()

const PAGE_SIZE = 8

const keyword = ref('')
const catFilter = ref('')
const page = ref(1)
const selected = ref([])

const rows = computed(() =>
  listArticles({
    blogId: blogId.value,
    keyword: keyword.value,
    cId: catFilter.value === '' ? null : catFilter.value,
    sort: 'date'
  })
)

const totalPages = computed(() => Math.max(1, Math.ceil(rows.value.length / PAGE_SIZE)))
const paged = computed(() => rows.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))

const catOptions = computed(() => [
  { value: '', label: '全部分类' },
  ...listCategories(blogId.value).map((c) => ({ value: c.c_id, label: c.c_name, hint: `${c.count} 篇` }))
])

const catOptionsForForm = computed(() =>
  listCategories(blogId.value).map((c) => ({ value: c.c_id, label: c.c_name }))
)

watch([keyword, catFilter], () => {
  page.value = 1
  selected.value = []
})

/* ===== 选择 ===== */

const allSelected = computed(() => paged.value.length > 0 && paged.value.every((a) => selected.value.includes(a.n_id)))

function toggleOne(id, on) {
  const i = selected.value.indexOf(id)
  if (on && i < 0) selected.value.push(id)
  if (!on && i >= 0) selected.value.splice(i, 1)
}

function toggleAll(on) {
  if (on) {
    const set = new Set(selected.value)
    paged.value.forEach((a) => set.add(a.n_id))
    selected.value = Array.from(set)
  } else {
    const ids = new Set(paged.value.map((a) => a.n_id))
    selected.value = selected.value.filter((id) => !ids.has(id))
  }
}

/* ===== 编辑器 ===== */

const editorOpen = ref(false)
const editing = ref(null)
const formError = ref('')
const form = reactive({
  title: '',
  author: '',
  cId: '',
  key: '',
  content: '',
  isCmd: false
})

function openEditor(article) {
  editing.value = article
  formError.value = ''
  if (article) {
    form.title = article.n_title
    form.author = article.n_author
    form.cId = article.c_id
    form.key = article.n_key
    form.content = article.n_content
    form.isCmd = article.n_iscmd === 1
  } else {
    form.title = ''
    form.author = blog.value ? blog.value.UserName : ''
    form.cId = catOptionsForForm.value.length ? catOptionsForForm.value[0].value : ''
    form.key = ''
    form.content = ''
    form.isCmd = false
  }
  editorOpen.value = true
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function closeEditor() {
  editorOpen.value = false
  editing.value = null
  if (route.query.new) router.replace({ query: { ...route.query, new: undefined } })
}

async function save() {
  if (!form.title.trim()) {
    formError.value = '标题不能为空'
    return
  }
  if (!form.content.trim()) {
    formError.value = '正文不能为空'
    return
  }
  formError.value = ''
  try {
    if (editing.value) {
      await updateArticle(editing.value.n_id, {
        title: form.title,
        author: form.author || (blog.value ? blog.value.UserName : ''),
        key: form.key,
        content: form.content,
        isCmd: form.isCmd,
        cId: form.cId
      })
      pushToast('文章已更新')
    } else {
      await addArticle({
        title: form.title,
        author: form.author || (blog.value ? blog.value.UserName : ''),
        key: form.key,
        content: form.content,
        isCmd: form.isCmd,
        cId: form.cId || 0
      })
      pushToast('文章已发布')
    }
  } catch (err) {
    formError.value = (err && err.message) || '保存失败，请重试'
    return
  }
  closeEditor()
}

/* ===== 删除 ===== */

const confirmOpen = ref(false)
const confirmTitle = ref('')
const confirmDesc = ref('')
let pendingIds = []

function askDelete(a) {
  pendingIds = [a.n_id]
  confirmTitle.value = '删除这篇文章？'
  confirmDesc.value = `「${a.n_title}」及其全部评论将被删除，此操作无法撤销。`
  confirmOpen.value = true
}

function askBatchDelete() {
  pendingIds = selected.value.slice()
  confirmTitle.value = `删除选中的 ${pendingIds.length} 篇文章？`
  confirmDesc.value = '这些文章及其全部评论将被删除，此操作无法撤销。'
  confirmOpen.value = true
}

async function doDelete() {
  const ids = pendingIds.slice()
  if (!ids.length) return
  try {
    if (ids.length === 1) await deleteArticle(ids[0])
    else await deleteArticles(ids)
  } catch (err) {
    pushToast((err && err.message) || '删除失败，请重试')
    return
  }
  pendingIds = []
  selected.value = []
  pushToast(`已删除 ${ids.length} 篇文章`)
}

function resetFilter() {
  keyword.value = ''
  catFilter.value = ''
}

onMounted(() => {
  if (route.query.new) openEditor(null)
})
</script>

<style scoped>
/* ===== 文章管理 ===== */

.adm {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.head-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.grow {
  flex: 1;
  min-width: 200px;
}

.w-200 {
  width: 200px;
}

.w-40 {
  width: 40px;
}

.w-120 {
  width: 120px;
}

.editor-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.field-inline {
  justify-content: flex-end;
}

.span-2 {
  grid-column: 1 / -1;
}

.editor-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}

.editor-actions .field-error {
  margin-right: auto;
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

.pager {
  display: flex;
  justify-content: center;
  margin-top: 18px;
}

@media (max-width: 720px) {
  .editor-form {
    grid-template-columns: 1fr;
  }

  .w-200 {
    width: 100%;
  }
}
</style>
