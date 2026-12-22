<template>
  <aside class="blog-side" aria-label="博客侧栏">
    <!-- 博主卡片 -->
    <section class="panel author-card">
      <div class="author-avatar" aria-hidden="true">{{ avatarInitial }}</div>
      <div class="author-info">
        <b>{{ blog ? blog.ReallyName || blog.UserName : '博主' }}</b>
        <small>{{ blog ? blog.Subject : '' }}</small>
      </div>
      <dl class="author-stats">
        <div>
          <dt>文章</dt>
          <dd>{{ stats.articles }}</dd>
        </div>
        <div>
          <dt>分类</dt>
          <dd>{{ stats.categories }}</dd>
        </div>
        <div>
          <dt>阅读</dt>
          <dd>{{ stats.hits }}</dd>
        </div>
      </dl>
    </section>

    <!-- 日历：有文章的日期带圆点，点选可筛选当天文章 -->
    <section class="panel">
      <div class="panel-head">
        <h2 class="panel-title">日历</h2>
        <button v-if="selectedDate" class="panel-more" type="button" @click="$emit('date', '')">清除日期</button>
      </div>
      <LxCalendar :model-value="selectedDate" :marks="marks" @select="onSelectDate" />
    </section>

    <!-- 文章分类 -->
    <section class="panel">
      <div class="panel-head">
        <h2 class="panel-title">文章分类</h2>
      </div>
      <ul class="cat-list">
        <li v-for="c in categories" :key="c.c_id">
          <RouterLink
            :to="`/category/${c.c_id}`"
            :class="{ 'is-active': Number(currentCId) === c.c_id }"
          >
            <span>{{ c.c_name }}</span>
            <em>{{ c.count }}</em>
          </RouterLink>
        </li>
      </ul>
    </section>

    <!-- 推荐文章 -->
    <section class="panel">
      <div class="panel-head">
        <h2 class="panel-title">推荐文章</h2>
      </div>
      <ul class="rank-list">
        <li v-for="(a, i) in recommended" :key="a.n_id">
          <RouterLink :to="`/article/${a.n_id}`">
            <i :class="{ hot: i < 3 }">{{ i + 1 }}</i>
            <span>{{ a.n_title }}</span>
          </RouterLink>
        </li>
      </ul>
    </section>

    <!-- 网友回复 -->
    <section class="panel">
      <div class="panel-head">
        <h2 class="panel-title">最新评论</h2>
      </div>
      <ul class="reply-list">
        <li v-for="r in latestReplies" :key="r.r_id">
          <RouterLink :to="`/article/${r.n_id}`">
            <b>{{ r.r_nick }}</b>
            <span>{{ summary(r.r_content, 26) }}</span>
          </RouterLink>
        </li>
      </ul>
    </section>

    <!-- 友情链接 -->
    <section class="panel">
      <div class="panel-head">
        <h2 class="panel-title">友情链接</h2>
      </div>
      <ul class="link-list">
        <li v-for="l in links" :key="l.l_id">
          <a :href="l.l_url" target="_blank" rel="noopener noreferrer">{{ l.l_name }}</a>
        </li>
      </ul>
    </section>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import LxCalendar from '@/components/lucian/LxCalendar.vue'
import {
  db,
  listCategories,
  listRecommended,
  listLatestReplies,
  listLinks,
  getStats
} from '@/data/store'
import { summary, dateOnly } from '@/utils/format'

const props = defineProps({
  blogId: { type: Number, default: null },
  currentCId: { type: [Number, String], default: null },
  selectedDate: { type: String, default: '' }
})
const emit = defineEmits(['date'])

const blog = computed(() => db.blogs.find((b) => b.BlogID === props.blogId) || db.blogs[0] || null)

const avatarInitial = computed(() => {
  const name = blog.value ? blog.value.ReallyName || blog.value.UserName : '博'
  return name.trim().charAt(0)
})

const stats = computed(() => getStats(props.blogId))
const categories = computed(() => listCategories(props.blogId))
const recommended = computed(() => listRecommended(6))
const latestReplies = computed(() => listLatestReplies(5))
const links = computed(() => listLinks())

/** 有文章的日期，用于日历圆点 */
const marks = computed(() => {
  const set = new Set()
  db.articles.forEach((a) => {
    if (props.blogId && a.BlogID !== props.blogId) return
    set.add(dateOnly(a.n_date))
  })
  return Array.from(set)
})

function onSelectDate(dateStr) {
  // 再次点选同一日期视为取消筛选
  emit('date', dateStr === props.selectedDate ? '' : dateStr)
}
</script>

<style scoped>
/* ===== 侧栏 ===== */

.blog-side {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.author-card {
  text-align: center;
}

.author-avatar {
  width: 64px;
  height: 64px;
  margin: 4px auto 12px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 26px;
  font-weight: 800;
  color: var(--accent-ink);
  background: linear-gradient(135deg, #8b7bff, #3d8bff);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.25);
}

.author-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.author-info b {
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.author-info small {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-3);
}

.author-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--line);
}

.author-stats div + div {
  border-left: 1px solid var(--line);
}

.author-stats dt {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--ink-3);
}

.author-stats dd {
  margin: 2px 0 0;
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}

.cat-list,
.rank-list,
.reply-list,
.link-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.cat-list a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 34px;
  padding: 0 10px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  color: var(--ink-2);
  transition: background-color 0.15s, color 0.15s;
}

.cat-list a:hover {
  background: var(--surface-2);
  color: var(--ink);
}

.cat-list a.is-active {
  background: var(--accent-soft);
  color: var(--accent);
}

.cat-list em {
  font-style: normal;
  font-size: 12px;
  font-weight: 700;
  color: var(--ink-3);
  font-variant-numeric: tabular-nums;
}

.rank-list a {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 8px;
  border-radius: 10px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--ink-2);
  transition: background-color 0.15s, color 0.15s;
}

.rank-list a:hover {
  background: var(--surface-2);
  color: var(--ink);
}

.rank-list i {
  flex: none;
  width: 20px;
  height: 20px;
  display: grid;
  place-items: center;
  border-radius: 6px;
  background: var(--surface-2);
  font-style: normal;
  font-size: 11.5px;
  font-weight: 800;
  color: var(--ink-3);
  font-variant-numeric: tabular-nums;
}

.rank-list i.hot {
  background: var(--accent);
  color: var(--accent-ink);
}

.rank-list span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.reply-list a {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 7px 8px;
  border-radius: 10px;
  transition: background-color 0.15s;
}

.reply-list a:hover {
  background: var(--surface-2);
}

.reply-list b {
  font-size: 12.5px;
  font-weight: 750;
  color: var(--accent);
}

.reply-list span {
  font-size: 13px;
  color: var(--ink-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.link-list {
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
}

.link-list a {
  display: inline-flex;
  align-items: center;
  height: 30px;
  padding: 0 12px;
  border-radius: 999px;
  background: var(--surface-2);
  box-shadow: inset 0 0 0 1px var(--line);
  font-size: 12.5px;
  font-weight: 650;
  color: var(--ink-2);
  transition: color 0.15s, background-color 0.15s;
}

.link-list a:hover {
  color: var(--accent);
  background: var(--accent-soft);
}
</style>
