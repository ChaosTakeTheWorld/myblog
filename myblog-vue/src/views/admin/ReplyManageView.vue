<template>
  <div class="adm">
    <div class="page-head">
      <div>
        <h1>评论管理</h1>
        <p>共 {{ rows.length }} 条评论 · 只显示你自己博客文章下的评论</p>
      </div>
      <div class="head-actions">
        <button class="btn btn-danger" type="button" :disabled="!selected.length" @click="askBatch">
          批量删除（{{ selected.length }}）
        </button>
      </div>
    </div>

    <div class="toolbar">
      <div class="field grow">
        <label for="rep-kw" class="sr-only">关键词</label>
        <input id="rep-kw" v-model="keyword" class="input" type="search" placeholder="搜索昵称或评论内容…" />
      </div>
      <div class="field w-240">
        <LxSelect v-model="articleFilter" :options="articleOptions" label="所属文章" />
      </div>
    </div>

    <section class="panel">
      <div v-if="!paged.length" class="adm-empty">没有符合条件的评论</div>
      <div v-else class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th class="w-40">
                <LxCheckbox :model-value="allSelected" aria-label="全选本页" @update:model-value="toggleAll" />
              </th>
              <th class="w-120">昵称</th>
              <th>内容</th>
              <th class="w-200">所属文章</th>
              <th class="w-150">时间</th>
              <th class="w-80">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in paged" :key="r.r_id">
              <td>
                <LxCheckbox
                  :model-value="selected.includes(r.r_id)"
                  :aria-label="`选择 ${r.r_nick} 的评论`"
                  @update:model-value="(v) => toggleOne(r.r_id, v)"
                />
              </td>
              <td>{{ r.r_nick }}</td>
              <td>
                <p class="cell-text">{{ r.r_content }}</p>
                <small v-if="r.r_title" class="cell-sub">{{ r.r_title }}</small>
              </td>
              <td>
                <RouterLink class="row-title" :to="`/article/${r.n_id}`">{{ articleTitle(r.n_id) }}</RouterLink>
              </td>
              <td class="num">{{ r.r_date }}</td>
              <td>
                <button class="link-btn is-danger" type="button" @click="askDelete(r)">删除</button>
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
      description="评论删除后无法恢复，请确认后再操作。"
      confirm-text="删除"
      @confirm="doDelete"
    />
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import LxSelect from '@/components/lucian/LxSelect.vue'
import LxCheckbox from '@/components/lucian/LxCheckbox.vue'
import LxPagination from '@/components/lucian/LxPagination.vue'
import LxConfirm from '@/components/lucian/LxConfirm.vue'
import { db, getArticle, deleteReply, deleteReplies } from '@/data/store'
import { useBlogScope } from '@/composables/useBlogScope'
import { pushToast } from '@/composables/useToast'

const { blogId } = useBlogScope()

const PAGE_SIZE = 8

const keyword = ref('')
const articleFilter = ref('')
const page = ref(1)
const selected = ref([])

const myArticleIds = computed(() => new Set(db.articles.filter((a) => a.BlogID === blogId.value).map((a) => a.n_id)))

const rows = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  return db.replies
    .filter((r) => myArticleIds.value.has(r.n_id))
    .filter((r) => (articleFilter.value === '' ? true : r.n_id === articleFilter.value))
    .filter((r) => (kw ? r.r_nick.toLowerCase().includes(kw) || r.r_content.toLowerCase().includes(kw) : true))
    .sort((a, b) => (a.r_date < b.r_date ? 1 : -1))
})

const totalPages = computed(() => Math.max(1, Math.ceil(rows.value.length / PAGE_SIZE)))
const paged = computed(() => rows.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))

const articleOptions = computed(() => [
  { value: '', label: '全部文章' },
  ...db.articles
    .filter((a) => a.BlogID === blogId.value)
    .map((a) => ({ value: a.n_id, label: a.n_title }))
])

watch([keyword, articleFilter], () => {
  page.value = 1
  selected.value = []
})

const allSelected = computed(() => paged.value.length > 0 && paged.value.every((r) => selected.value.includes(r.r_id)))

function toggleOne(id, on) {
  const i = selected.value.indexOf(id)
  if (on && i < 0) selected.value.push(id)
  if (!on && i >= 0) selected.value.splice(i, 1)
}

function toggleAll(on) {
  if (on) {
    const set = new Set(selected.value)
    paged.value.forEach((r) => set.add(r.r_id))
    selected.value = Array.from(set)
  } else {
    const ids = new Set(paged.value.map((r) => r.r_id))
    selected.value = selected.value.filter((id) => !ids.has(id))
  }
}

function articleTitle(nId) {
  const a = getArticle(nId)
  return a ? a.n_title : '已删除'
}

/* ===== 删除 ===== */

const confirmOpen = ref(false)
const confirmTitle = ref('')
let pendingIds = []

function askDelete(r) {
  pendingIds = [r.r_id]
  confirmTitle.value = `删除 ${r.r_nick} 的这条评论？`
  confirmOpen.value = true
}

function askBatch() {
  pendingIds = selected.value.slice()
  confirmTitle.value = `删除选中的 ${pendingIds.length} 条评论？`
  confirmOpen.value = true
}

async function doDelete() {
  const ids = pendingIds.slice()
  if (!ids.length) return
  try {
    if (ids.length === 1) await deleteReply(ids[0])
    else await deleteReplies(ids)
  } catch (err) {
    pushToast((err && err.message) || '删除评论失败')
    return
  }
  pendingIds = []
  selected.value = []
  pushToast(`已删除 ${ids.length} 条评论`)
}
</script>

<style scoped>
/* ===== 评论管理 ===== */

.adm {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.head-actions {
  display: flex;
  gap: 10px;
}

.grow {
  flex: 1;
  min-width: 200px;
}

.w-40 {
  width: 40px;
}

.w-80 {
  width: 80px;
}

.w-120 {
  width: 120px;
}

.w-150 {
  width: 150px;
}

.w-200 {
  width: 200px;
}

.w-240 {
  width: 240px;
}

.cell-text {
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--ink-2);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.cell-sub {
  font-size: 12px;
  color: var(--ink-3);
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
  .w-240 {
    width: 100%;
  }
}
</style>
