<template>
  <div class="adm">
    <div class="page-head">
      <div>
        <h1>留言管理</h1>
        <p>共 {{ rows.length }} 条留言 · 回复限 20 字（与原系统一致）</p>
      </div>
      <div class="head-actions">
        <button class="btn btn-danger" type="button" :disabled="!selected.length" @click="askBatch">
          批量删除（{{ selected.length }}）
        </button>
      </div>
    </div>

    <div class="toolbar">
      <div class="field grow">
        <label for="msg-kw" class="sr-only">关键词</label>
        <input id="msg-kw" v-model="keyword" class="input" type="search" placeholder="搜索昵称或留言内容…" />
      </div>
      <div class="field w-160">
        <LxSelect v-model="replyFilter" :options="replyOptions" label="回复状态" />
      </div>
    </div>

    <section class="panel">
      <div v-if="!paged.length" class="adm-empty">没有符合条件的留言</div>
      <div v-else class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th class="w-40">
                <LxCheckbox :model-value="allSelected" aria-label="全选本页" @update:model-value="toggleAll" />
              </th>
              <th class="w-120">昵称</th>
              <th>内容</th>
              <th class="w-150">时间</th>
              <th class="w-240">博主回复</th>
              <th class="w-80">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="m in paged" :key="m.id">
              <td>
                <LxCheckbox
                  :model-value="selected.includes(m.id)"
                  :aria-label="`选择 ${m.nickname} 的留言`"
                  @update:model-value="(v) => toggleOne(m.id, v)"
                />
              </td>
              <td>
                <b>{{ m.nickname }}</b>
                <a v-if="m.homepage" class="cell-sub" :href="m.homepage" target="_blank" rel="noopener noreferrer">主页</a>
              </td>
              <td>
                <p class="cell-text">{{ m.content }}</p>
                <small v-if="m.title" class="cell-sub">{{ m.title }}</small>
              </td>
              <td class="num">{{ m.mdate }}</td>
              <td>
                <div v-if="editingId === m.id" class="reply-edit">
                  <input
                    v-model="editingText"
                    class="input"
                    type="text"
                    maxlength="20"
                    :aria-label="`回复 ${m.nickname}`"
                    @keydown.enter="saveReply(m)"
                    @keydown.esc="cancelReply"
                  />
                  <button class="link-btn" type="button" @click="saveReply(m)">保存</button>
                  <button class="link-btn" type="button" @click="cancelReply">取消</button>
                </div>
                <div v-else class="reply-show">
                  <span v-if="m.hf">{{ m.hf }}</span>
                  <span v-else class="cell-sub">未回复</span>
                  <button class="link-btn" type="button" @click="startReply(m)">{{ m.hf ? '修改' : '回复' }}</button>
                </div>
              </td>
              <td>
                <button class="link-btn is-danger" type="button" @click="askDelete(m)">删除</button>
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
      description="留言删除后无法恢复，请确认后再操作。"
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
import {
  listMessages,
  replyMessage,
  deleteMessage,
  deleteMessages
} from '@/data/store'
import { pushToast } from '@/composables/useToast'

const PAGE_SIZE = 8

const keyword = ref('')
const replyFilter = ref('')
const page = ref(1)
const selected = ref([])

const replyOptions = [
  { value: '', label: '全部状态' },
  { value: 'yes', label: '已回复' },
  { value: 'no', label: '未回复' }
]

const rows = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  return listMessages()
    .filter((m) => (replyFilter.value === 'yes' ? !!m.hf : replyFilter.value === 'no' ? !m.hf : true))
    .filter((m) => (kw ? m.nickname.toLowerCase().includes(kw) || m.content.toLowerCase().includes(kw) : true))
})

const totalPages = computed(() => Math.max(1, Math.ceil(rows.value.length / PAGE_SIZE)))
const paged = computed(() => rows.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))

watch([keyword, replyFilter], () => {
  page.value = 1
  selected.value = []
})

const allSelected = computed(() => paged.value.length > 0 && paged.value.every((m) => selected.value.includes(m.id)))

function toggleOne(id, on) {
  const i = selected.value.indexOf(id)
  if (on && i < 0) selected.value.push(id)
  if (!on && i >= 0) selected.value.splice(i, 1)
}

function toggleAll(on) {
  if (on) {
    const set = new Set(selected.value)
    paged.value.forEach((m) => set.add(m.id))
    selected.value = Array.from(set)
  } else {
    const ids = new Set(paged.value.map((m) => m.id))
    selected.value = selected.value.filter((id) => !ids.has(id))
  }
}

/* ===== 回复 ===== */

const editingId = ref(null)
const editingText = ref('')

function startReply(m) {
  editingId.value = m.id
  editingText.value = m.hf || ''
}

function cancelReply() {
  editingId.value = null
  editingText.value = ''
}

async function saveReply(m) {
  try {
    await replyMessage(m.id, editingText.value)
  } catch (err) {
    pushToast((err && err.message) || '回复保存失败')
    return
  }
  cancelReply()
  pushToast('回复已保存')
}

/* ===== 删除 ===== */

const confirmOpen = ref(false)
const confirmTitle = ref('')
let pendingIds = []

function askDelete(m) {
  pendingIds = [m.id]
  confirmTitle.value = `删除 ${m.nickname} 的留言？`
  confirmOpen.value = true
}

function askBatch() {
  pendingIds = selected.value.slice()
  confirmTitle.value = `删除选中的 ${pendingIds.length} 条留言？`
  confirmOpen.value = true
}

async function doDelete() {
  const ids = pendingIds.slice()
  if (!ids.length) return
  try {
    if (ids.length === 1) await deleteMessage(ids[0])
    else await deleteMessages(ids)
  } catch (err) {
    pushToast((err && err.message) || '删除留言失败')
    return
  }
  pendingIds = []
  selected.value = []
  pushToast(`已删除 ${ids.length} 条留言`)
}
</script>

<style scoped>
/* ===== 留言管理 ===== */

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

.w-160 {
  width: 160px;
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
  display: block;
  font-size: 12px;
  color: var(--ink-3);
}

.cell-sub:hover {
  color: var(--accent);
}

.reply-show,
.reply-edit {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
}

.reply-edit .input {
  height: 34px;
  font-size: 13px;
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
  .w-160 {
    width: 100%;
  }
}
</style>
