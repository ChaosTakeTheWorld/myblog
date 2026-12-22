<template>
  <div class="dash">
    <div class="page-head">
      <div>
        <h1>{{ blog ? blog.ReallyName || blog.UserName : '博客' }} 的后台</h1>
        <p>{{ blog ? blog.Subject : '' }} · 数据来自后端接口，可在「个人资料」中修改信息</p>
      </div>
      <div class="head-actions">
        <RouterLink class="btn" to="/admin/articles?new=1">写新文章</RouterLink>
        <RouterLink class="btn btn-ghost" to="/">查看前台</RouterLink>
      </div>
    </div>

    <!-- 统计看板（Lucian #098） -->
    <section class="dash-metric">
      <LxMetric :metrics="metrics" />
    </section>

    <div class="dash-grid">
      <!-- 最新文章 -->
      <section class="panel">
        <div class="panel-head">
          <h2 class="panel-title">最新文章</h2>
          <RouterLink class="panel-more" to="/admin/articles">全部</RouterLink>
        </div>
        <ul class="dash-list">
          <li v-for="a in recentArticles" :key="a.n_id">
            <RouterLink :to="`/article/${a.n_id}`">
              <b>{{ a.n_title }}</b>
              <span>{{ categoryName(a.c_id) }} · {{ a.n_hit }} 阅读 · {{ a.n_re }} 评论</span>
            </RouterLink>
          </li>
        </ul>
      </section>

      <!-- 最新评论 -->
      <section class="panel">
        <div class="panel-head">
          <h2 class="panel-title">最新评论</h2>
          <RouterLink class="panel-more" to="/admin/replies">全部</RouterLink>
        </div>
        <ul class="dash-list">
          <li v-for="r in recentReplies" :key="r.r_id">
            <RouterLink :to="`/article/${r.n_id}`">
              <b>{{ r.r_nick }}：{{ r.r_content }}</b>
              <span>{{ r.r_date }} · 《{{ articleTitle(r.n_id) }}》</span>
            </RouterLink>
          </li>
        </ul>
      </section>

      <!-- 最新留言 -->
      <section class="panel">
        <div class="panel-head">
          <h2 class="panel-title">最新留言</h2>
          <RouterLink class="panel-more" to="/admin/messages">全部</RouterLink>
        </div>
        <ul class="dash-list">
          <li v-for="m in recentMessages" :key="m.id">
            <RouterLink to="/admin/messages">
              <b>{{ m.nickname }}：{{ m.content }}</b>
              <span>{{ m.mdate }}{{ m.hf ? ' · 已回复' : ' · 待回复' }}</span>
            </RouterLink>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import LxMetric from '@/components/lucian/LxMetric.vue'
import { db, getArticle, categoryName } from '@/data/store'
import { useBlogScope } from '@/composables/useBlogScope'
import { resample } from '@/utils/format'

const { blogId, blog } = useBlogScope()

const myArticles = computed(() =>
  db.articles.filter((a) => a.BlogID === blogId.value).sort((a, b) => (a.n_date < b.n_date ? 1 : -1))
)

const myReplies = computed(() => {
  const ids = new Set(myArticles.value.map((a) => a.n_id))
  return db.replies.filter((r) => ids.has(r.n_id)).sort((a, b) => (a.r_date < b.r_date ? 1 : -1))
})

const recentArticles = computed(() => myArticles.value.slice(0, 5))
const recentReplies = computed(() => myReplies.value.slice(0, 5))
const recentMessages = computed(() =>
  db.messages.slice().sort((a, b) => (a.mdate < b.mdate ? 1 : -1)).slice(0, 5)
)

/** 由真实数据构造三条指标曲线：按时间累计的文章数 / 阅读量 / 评论数 */
const metrics = computed(() => {
  const asc = myArticles.value.slice().reverse()
  const cumArticles = []
  const cumHits = []
  let hits = 0
  asc.forEach((a, i) => {
    cumArticles.push(i + 1)
    hits += a.n_hit
    cumHits.push(hits)
  })
  const replyByDate = myReplies.value.slice().reverse()
  const cumReplies = replyByDate.map((_, i) => i + 1)

  const build = (name, title, cum) => {
    const values = resample(cum, 24)
    return {
      name,
      title,
      values,
      // 基准取序列中点，表示「上一周期」的水平，避免增长率失真
      base: values[Math.floor(values.length / 2)] || 1,
      fmt: (v) => String(Math.round(v))
    }
  }

  return [
    build('文章数', '已发布文章', cumArticles),
    build('阅读量', '累计阅读量', cumHits),
    build('评论数', '累计评论数', cumReplies)
  ]
})

function articleTitle(nId) {
  const a = getArticle(nId)
  return a ? a.n_title : '已删除'
}
</script>

<style scoped>
/* ===== 后台概览 ===== */

.dash {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.head-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.dash-metric {
  max-width: 460px;
}

.dash-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
}

.dash-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dash-list a {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 8px 10px;
  border-radius: 12px;
  transition: background-color 0.15s;
}

.dash-list a:hover {
  background: var(--surface-2);
}

.dash-list b {
  font-size: 14px;
  font-weight: 650;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dash-list span {
  font-size: 12px;
  color: var(--ink-3);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
