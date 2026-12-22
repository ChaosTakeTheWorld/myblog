<template>
  <article class="article-card">
    <div class="card-top">
      <RouterLink class="card-cat" :to="`/category/${article.c_id}`">{{ categoryName(article.c_id) }}</RouterLink>
      <span v-if="article.n_iscmd === 1" class="badge badge-mint">推荐</span>
      <span class="card-date">{{ dateOnly(article.n_date) }}</span>
    </div>

    <h2 class="card-title">
      <RouterLink :to="`/article/${article.n_id}`">{{ article.n_title }}</RouterLink>
    </h2>

    <p class="card-summary">{{ summary(article.n_content) }}</p>

    <div class="card-meta">
      <span class="meta-item">
        <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="5.2" r="2.6" /><path d="M2.8 14c.5-2.6 2.5-4 5.2-4s4.7 1.4 5.2 4" /></svg>
        {{ article.n_author }}
      </span>
      <span class="meta-item">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 8s2.4-4.2 6.5-4.2S14.5 8 14.5 8s-2.4 4.2-6.5 4.2S1.5 8 1.5 8z" /><circle cx="8" cy="8" r="1.8" /></svg>
        {{ article.n_hit }} 阅读
      </span>
      <span class="meta-item">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 3.5h11v8H8l-3.5 2.8V11.5h-2z" /></svg>
        {{ article.n_re }} 评论
      </span>
      <span v-if="article.n_key" class="meta-key">{{ article.n_key }}</span>
    </div>
  </article>
</template>

<script setup>
import { categoryName } from '@/data/store'
import { summary, dateOnly } from '@/utils/format'

defineProps({
  article: { type: Object, required: true }
})
</script>

<style scoped>
/* ===== 文章卡片 ===== */

.article-card {
  padding: 20px 22px;
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: 0 0 0 1px var(--line), 0 1px 2px var(--shadow);
  transition: box-shadow 0.25s var(--ease), transform 0.4s var(--spring);
}

.article-card:hover {
  box-shadow: 0 0 0 1px var(--line-2), 0 18px 40px -26px var(--shadow-strong);
  transform: translateY(-2px);
}

.card-top {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.card-cat {
  font-size: 12px;
  font-weight: 750;
  color: var(--accent);
}

.card-cat:hover {
  text-decoration: underline;
}

.card-date {
  margin-left: auto;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-3);
  font-variant-numeric: tabular-nums;
}

.card-title {
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.35;
}

.card-title a:hover {
  color: var(--accent);
}

.card-summary {
  margin-top: 8px;
  font-size: 14px;
  line-height: 1.75;
  color: var(--ink-2);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  margin-top: 14px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-3);
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-variant-numeric: tabular-nums;
}

.meta-item svg {
  width: 14px;
  height: 14px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.meta-key {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: right;
  color: var(--ink-3);
  opacity: 0.85;
}

@media (max-width: 560px) {
  .article-card {
    padding: 16px;
  }

  .card-title {
    font-size: 17px;
  }

  .meta-key {
    display: none;
  }
}
</style>
