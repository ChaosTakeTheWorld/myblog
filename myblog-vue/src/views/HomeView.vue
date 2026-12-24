<template>
  <div class="wrap home">
    <!-- 站点统计 -->
    <section class="home-hero">
      <div class="hero-text">
        <h1>{{ heroTitle }}</h1>
        <p>{{ heroDesc }}</p>
      </div>
      <LxStats :items="statItems" />
    </section>

    <div class="home-grid">
      <!-- 文章列表 -->
      <div class="home-main">
        <div class="list-head">
          <h2 class="list-title">
            {{ listTitle }}
            <span v-if="total" class="list-count">{{ total }} 篇</span>
          </h2>
          <div v-if="hasFilter" class="filter-chips">
            <button v-if="cId" type="button" class="chip" @click="clearFilter('c')">
              分类：{{ categoryName(cId) }} <span aria-hidden="true">×</span>
            </button>
            <button v-if="keyword" type="button" class="chip" @click="clearFilter('q')">
              关键词：{{ keyword }} <span aria-hidden="true">×</span>
            </button>
            <button v-if="date" type="button" class="chip" @click="clearFilter('date')">
              日期：{{ date }} <span aria-hidden="true">×</span>
            </button>
            <button type="button" class="chip chip-clear" @click="clearAll">全部清除</button>
          </div>
        </div>

        <!-- 排序切换（Lucian #039），文章列表放在面板里随切换滑入 -->
        <LxTabs :model-value="sort" :tabs="sortTabs" label="排序方式" @update:model-value="setSort">
          <template v-if="loading">
            <div class="card-list">
              <LxSkeleton v-for="n in 3" :key="n" loading />
            </div>
          </template>
          <template v-else-if="!paged.length">
            <LxEmpty
              title="没有找到符合条件的文章"
              description="可以放宽筛选条件，或者换个关键词试试"
              :suggestions="emptySuggestions"
              @suggest="onSuggest"
            />
          </template>
          <template v-else>
            <div class="card-list">
              <ArticleCard v-for="a in paged" :key="a.n_id" :article="a" />
            </div>
          </template>
        </LxTabs>

        <div v-if="totalPages > 1" class="pager">
          <LxPagination :page="page" :total="totalPages" @update:page="setPage" />
        </div>
      </div>

      <!-- 侧栏 -->
      <BlogSidebar :current-c-id="cId" :selected-date="date" @date="setDate" />
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ArticleCard from '@/components/blog/ArticleCard.vue'
import BlogSidebar from '@/components/blog/BlogSidebar.vue'
import LxStats from '@/components/lucian/LxStats.vue'
import LxTabs from '@/components/lucian/LxTabs.vue'
import LxSkeleton from '@/components/lucian/LxSkeleton.vue'
import LxEmpty from '@/components/lucian/LxEmpty.vue'
import LxPagination from '@/components/lucian/LxPagination.vue'
import { db, categoryName, getStats } from '@/data/store'
import { articleApi } from '@/api/blog'
import { pushToast } from '@/composables/useToast'

const props = defineProps({
  cId: { type: [String, Number], default: null }
})

const route = useRoute()
const router = useRouter()

const PAGE_SIZE = 6

const sortTabs = [
  { value: 'date', label: '最新发布' },
  { value: 'hit', label: '最多阅读' },
  { value: 're', label: '最多评论' }
]

/* ===== 筛选条件全部来自 URL，便于分享与后退 ===== */

const cId = computed(() => (props.cId !== null && props.cId !== undefined ? Number(props.cId) : null))
const keyword = computed(() => String(route.query.q || ''))
const date = computed(() => String(route.query.date || ''))
const sort = computed(() => String(route.query.sort || 'date'))
const page = computed(() => Math.max(1, Number(route.query.page) || 1))

const hasFilter = computed(() => !!cId.value || !!keyword.value || !!date.value)

/* 列表数据来自后端分页接口，不再对全量缓存做本地 slice */
const paged = ref([])
const total = ref(0)
const totalPages = computed(() => Math.max(1, Math.ceil(total.value / PAGE_SIZE)))

const heroTitle = computed(() => {
  const b = db.blogs[0]
  return b && b.Subject ? b.Subject : '个人博客'
})

const heroDesc = computed(() => {
  const b = db.blogs[0]
  if (!b) return ''
  return `${b.ReallyName || b.UserName} 的博客 · 共 ${db.articles.length} 篇文章，${db.replies.length} 条评论`
})

const statItems = computed(() => {
  const s = getStats()
  return [
    { value: String(s.articles), label: '篇文章' },
    { value: String(s.categories), label: '个分类' },
    { value: String(s.replies), label: '条评论' },
    { value: String(s.hits), label: '次阅读' }
  ]
})

const listTitle = computed(() => {
  if (cId.value) return categoryName(cId.value)
  if (keyword.value) return `搜索「${keyword.value}」`
  if (date.value) return `${date.value} 的文章`
  return '全部文章'
})

const emptySuggestions = computed(() => {
  const list = []
  if (keyword.value) list.push({ label: '去掉关键词', strike: keyword.value, value: 'q' })
  if (cId.value) list.push({ label: '去掉分类', strike: categoryName(cId.value), value: 'c' })
  if (date.value) list.push({ label: '去掉日期', strike: date.value, value: 'date' })
  if (!list.length) list.push({ label: '刷新页面', value: 'reload' })
  return list
})

/* ===== 服务端分页：筛选/排序/页码变化时请求后端分页接口 ===== */

const loading = ref(false)
let loadSeq = 0

async function loadArticles() {
  const seq = ++loadSeq
  loading.value = true
  try {
    const res = await articleApi.list({
      cId: cId.value || undefined,
      keyword: keyword.value || undefined,
      date: date.value || undefined,
      sort: sort.value || undefined,
      page: page.value,
      pageSize: PAGE_SIZE
    })
    if (seq !== loadSeq) return
    const maxPage = Math.max(1, Math.ceil((res.total || 0) / PAGE_SIZE))
    if (page.value > maxPage) {
      patch({ page: maxPage > 1 ? String(maxPage) : '' }, false)
      return
    }
    paged.value = res.list || []
    total.value = res.total || 0
  } catch (err) {
    if (seq !== loadSeq) return
    paged.value = []
    total.value = 0
    pushToast((err && err.message) || '文章列表加载失败，请稍后重试')
  } finally {
    if (seq === loadSeq) loading.value = false
  }
}

watch([cId, keyword, date, sort, page], loadArticles, { immediate: true })

onBeforeUnmount(() => {
  // 使未完成的请求回调失效，避免组件卸载后写入
  loadSeq++
})

/* ===== 更新 URL ===== */

function patch(query, resetPage = true) {
  const next = { ...route.query, ...query }
  Object.keys(next).forEach((k) => {
    if (next[k] === '' || next[k] === null || next[k] === undefined) delete next[k]
  })
  if (resetPage) delete next.page
  router.push({ path: route.path, query: next })
}

function setSort(value) {
  patch({ sort: value === 'date' ? '' : value })
}

function setDate(value) {
  patch({ date: value || '' })
}

function setPage(value) {
  patch({ page: String(value) }, false)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function clearFilter(key) {
  if (key === 'c') {
    // 分类来自路径参数，回到首页
    router.push({ path: '/', query: { ...route.query, c: undefined, page: undefined } })
    return
  }
  patch({ [key]: '' })
}

function clearAll() {
  router.push({ path: '/', query: {} })
}

function onSuggest(s) {
  if (s.value === 'reload') {
    window.location.reload()
    return
  }
  clearFilter(s.value)
}
</script>

<style scoped>
/* ===== 首页布局 ===== */

.home {
  display: flex;
  flex-direction: column;
  gap: 26px;
}

.home-hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 520px);
  align-items: center;
  gap: 24px;
  padding: 26px 28px;
  border-radius: var(--radius-lg);
  background: linear-gradient(135deg, var(--accent-soft), transparent 70%), var(--surface);
  box-shadow: 0 0 0 1px var(--line), 0 1px 2px var(--shadow);
}

.hero-text h1 {
  font-size: 30px;
  font-weight: 850;
  letter-spacing: -0.04em;
}

.hero-text p {
  margin-top: 8px;
  font-size: 14px;
  color: var(--ink-2);
}

.home-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) var(--sidebar-w);
  gap: var(--layout-gap);
  align-items: start;
}

.home-main {
  min-width: 0;
}

.list-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.list-title {
  display: flex;
  align-items: baseline;
  gap: 10px;
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.list-count {
  font-size: 12.5px;
  font-weight: 650;
  color: var(--ink-3);
}

.filter-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 10px;
  border: 0;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 12.5px;
  font-weight: 650;
}

.chip-clear {
  background: var(--surface-2);
  color: var(--ink-2);
}

.card-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* 排序标签条不占满整列 */
.home-main :deep(.u039-tabs) {
  max-width: 420px;
}

.pager {
  display: flex;
  justify-content: center;
  margin-top: 22px;
}

@media (max-width: 980px) {
  .home-hero {
    grid-template-columns: 1fr;
    padding: 20px;
  }

  .hero-text h1 {
    font-size: 24px;
  }

  .home-grid {
    grid-template-columns: 1fr;
  }
}
</style>
