<template>
  <div class="adm">
    <div class="page-head">
      <div>
        <h1>博客管理</h1>
        <p>共 {{ rows.length }} 个博客 · 删除博客会连同其文章、评论、分类、图片与联系人一并清理</p>
      </div>
    </div>

    <div class="toolbar">
      <div class="field grow">
        <label for="sb-kw" class="sr-only">关键词</label>
        <input id="sb-kw" v-model="keyword" class="input" type="search" placeholder="搜索用户名、姓名或主题…" />
      </div>
    </div>

    <section class="panel">
      <div v-if="!rows.length" class="adm-empty">没有符合条件的博客</div>
      <div v-else class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th class="w-80">编号</th>
              <th class="w-140">用户名</th>
              <th class="w-120">真实姓名</th>
              <th>博客主题</th>
              <th class="w-100">文章</th>
              <th class="w-100">阅读</th>
              <th class="w-140">注册时间</th>
              <th class="w-120">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="b in rows" :key="b.BlogID">
              <td class="num">{{ b.BlogID }}</td>
              <td>
                <b>{{ b.UserName }}</b>
              </td>
              <td>{{ b.ReallyName }}</td>
              <td>{{ b.Subject }}</td>
              <td class="num">{{ countOf(b.BlogID).articles }}</td>
              <td class="num">{{ countOf(b.BlogID).hits }}</td>
              <td class="num">{{ b.RegTime }}</td>
              <td>
                <div class="row-actions">
                  <button class="link-btn is-danger" type="button" @click="askDelete(b)">删除</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <LxConfirm
      v-model:open="confirmOpen"
      title="删除这个博客？"
      :description="`「${pending ? pending.UserName : ''}」及其全部文章、评论、分类、图片与联系人都会被删除，此操作无法撤销。`"
      confirm-text="删除"
      @confirm="doDelete"
    />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import LxConfirm from '@/components/lucian/LxConfirm.vue'
import { db, deleteBlog } from '@/data/store'
import { pushToast } from '@/composables/useToast'

const keyword = ref('')

const rows = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  return db.blogs.filter((b) =>
    kw ? [b.UserName, b.ReallyName, b.Subject].some((v) => String(v || '').toLowerCase().includes(kw)) : true
  )
})

function countOf(blogId) {
  const list = db.articles.filter((a) => a.BlogID === blogId)
  return {
    articles: list.length,
    hits: list.reduce((s, a) => s + a.n_hit, 0)
  }
}

const confirmOpen = ref(false)
const pending = ref(null)

function askDelete(b) {
  pending.value = b
  confirmOpen.value = true
}

async function doDelete() {
  if (!pending.value) return
  const name = pending.value.UserName
  try {
    await deleteBlog(pending.value.BlogID)
  } catch (err) {
    pushToast((err && err.message) || '删除博客失败')
    return
  }
  pending.value = null
  pushToast(`已删除博客「${name}」`)
}
</script>

<style scoped>
/* ===== 博客管理 ===== */

.adm {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.grow {
  flex: 1;
  min-width: 200px;
}

.w-80 {
  width: 80px;
}

.w-100 {
  width: 100px;
}

.w-120 {
  width: 120px;
}

.w-140 {
  width: 140px;
}

.adm-empty {
  padding: 28px 0;
  text-align: center;
  font-size: 14px;
  color: var(--ink-3);
}
</style>
