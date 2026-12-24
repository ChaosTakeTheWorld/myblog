<template>
  <div class="wrap article-page">
    <template v-if="article">
      <!-- 面包屑 -->
      <nav class="crumb" aria-label="面包屑">
        <RouterLink to="/">首页</RouterLink>
        <span aria-hidden="true">/</span>
        <RouterLink :to="`/category/${article.c_id}`">{{ categoryName(article.c_id) }}</RouterLink>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{{ article.n_title }}</span>
      </nav>

      <article class="panel article-body">
        <header class="article-head">
          <div class="head-badges">
            <RouterLink class="badge" :to="`/category/${article.c_id}`">{{ categoryName(article.c_id) }}</RouterLink>
            <span v-if="article.n_iscmd === 1" class="badge badge-mint">推荐</span>
          </div>
          <h1>{{ article.n_title }}</h1>
          <div class="head-meta">
            <span>{{ article.n_author }}</span>
            <span>{{ article.n_date }}</span>
            <span>{{ article.n_hit }} 阅读</span>
            <span>{{ replies.length }} 评论</span>
          </div>
          <p v-if="article.n_key" class="head-key">{{ article.n_key }}</p>
        </header>

        <!-- 正文：点选或拖选句子可高亮 / 复制 / 引用到评论（Lucian #220） -->
        <LxQuote
          :paragraphs="paragraphs"
          :highlighted="highlights"
          @highlight="toggleHighlight"
          @quote="onQuote"
        />

        <!-- 互动条（点赞与收藏持久化到后端数据库） -->
        <div class="react-bar">
          <LxLike
            :model-value="liked"
            :count="likeTotal"
            @toggle="onLike"
          />
          <LxBookmark
            :model-value="bookmarked"
            :count="bookmarkTotal"
            @toggle="onBookmark"
          />
        </div>

        <!-- 上下篇 -->
        <nav class="prev-next" aria-label="文章导航">
          <RouterLink v-if="prev" class="pn pn-prev" :to="`/article/${prev.n_id}`">
            <small>上一篇</small>
            <b>{{ prev.n_title }}</b>
          </RouterLink>
          <span v-else class="pn pn-empty"></span>
          <RouterLink v-if="next" class="pn pn-next" :to="`/article/${next.n_id}`">
            <small>下一篇</small>
            <b>{{ next.n_title }}</b>
          </RouterLink>
        </nav>
      </article>

      <!-- 评论区 -->
      <section class="panel comment-panel" aria-labelledby="comment-title">
        <div class="panel-head">
          <h2 id="comment-title" class="panel-title">网友评论（{{ replies.length }}）</h2>
        </div>

        <ul v-if="replies.length" class="comment-list">
          <li v-for="r in replies" :key="r.r_id" class="comment">
            <div class="comment-avatar" aria-hidden="true">{{ r.r_nick.trim().charAt(0) || '访' }}</div>
            <div class="comment-main">
              <div class="comment-head">
                <b>{{ r.r_nick }}</b>
                <span v-if="r.r_title" class="comment-title">{{ r.r_title }}</span>
                <time :datetime="r.r_date">{{ fromNow(r.r_date) }}</time>
              </div>
              <p>{{ r.r_content }}</p>
            </div>
          </li>
        </ul>
        <p v-else class="comment-empty">还没有人评论，来说第一句吧。</p>

        <!-- 发表评论 -->
        <div class="reply-form">
          <h3 class="reply-title">发表评论</h3>
          <LxReplyBox
            v-model="replyText"
            :maxlength="300"
            placeholder="写下你的看法…"
            submit-text="发表评论"
            @submit="onSubmitReply"
          >
            <template #meta>
              <div class="field">
                <label for="reply-nick">昵称</label>
                <input id="reply-nick" v-model="replyNick" class="input" type="text" placeholder="怎么称呼你" maxlength="20" />
              </div>
              <div class="field">
                <label for="reply-title">标题</label>
                <input id="reply-title" v-model="replyTitle" class="input" type="text" placeholder="一句话概括" maxlength="30" />
              </div>
            </template>
          </LxReplyBox>
          <p v-if="replyError" class="field-error">{{ replyError }}</p>
        </div>
      </section>
    </template>

    <template v-else>
      <LxEmpty
        title="这篇文章不存在或已被删除"
        description="它可能已经被博主移除了"
        :suggestions="[{ label: '回到首页' }]"
        @suggest="router.push('/')"
      />
    </template>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import LxQuote from '@/components/lucian/LxQuote.vue'
import LxLike from '@/components/lucian/LxLike.vue'
import LxBookmark from '@/components/lucian/LxBookmark.vue'
import LxReplyBox from '@/components/lucian/LxReplyBox.vue'
import LxEmpty from '@/components/lucian/LxEmpty.vue'
import {
  getArticle,
  getPrevArticle,
  getNextArticle,
  listRepliesOf,
  increaseHit,
  addReply,
  categoryName
} from '@/data/store'
import { useReactions } from '@/composables/useReactions'
import { pushToast } from '@/composables/useToast'
import { toParagraphs, fromNow } from '@/utils/format'

const props = defineProps({
  id: { type: [String, Number], required: true }
})

const router = useRouter()
const { isLiked, likeCount, setLiked, isBookmarked, setBookmarked, bookmarkCount, fetchReactions } = useReactions()

const article = computed(() => getArticle(props.id))
const paragraphs = computed(() => (article.value ? toParagraphs(article.value.n_content) : []))
const replies = computed(() => (article.value ? listRepliesOf(article.value.n_id) : []))
const prev = computed(() => (article.value ? getPrevArticle(article.value.n_id) : null))
const next = computed(() => (article.value ? getNextArticle(article.value.n_id) : null))

const liked = computed(() => (article.value ? isLiked(article.value.n_id) : false))
const likeTotal = computed(() => (article.value ? likeCount(article.value.n_id) : 0))
const bookmarked = computed(() => (article.value ? isBookmarked(article.value.n_id) : false))
const bookmarkTotal = computed(() => (article.value ? bookmarkCount(article.value.n_id) : 0))

watch(
  () => props.id,
  (id) => {
    if (getArticle(id)) {
      fetchReactions(id).catch((err) => pushToast((err && err.message) || '互动状态加载失败'))
    }
  },
  { immediate: true }
)

/* ===== 阅读量：进入文章时 +1（原 UpdateHit） ===== */

let countedId = null

watch(
  () => props.id,
  (id) => {
    if (countedId !== id && getArticle(id)) {
      countedId = id
      increaseHit(id)
    }
  },
  { immediate: true }
)

/* ===== 高亮句子：按文章保存在本地 ===== */

const highlights = ref([])

function loadHighlights() {
  if (!article.value) {
    highlights.value = []
    return
  }
  try {
    const raw = localStorage.getItem(`myblog-vue:hl:${article.value.n_id}`)
    highlights.value = raw ? JSON.parse(raw) : []
  } catch (e) {
    highlights.value = []
  }
}

function toggleHighlight(key) {
  const i = highlights.value.indexOf(key)
  if (i >= 0) highlights.value.splice(i, 1)
  else highlights.value.push(key)
  try {
    localStorage.setItem(`myblog-vue:hl:${article.value.n_id}`, JSON.stringify(highlights.value))
  } catch (e) {
    // 忽略
  }
}

watch(
  () => props.id,
  () => loadHighlights(),
  { immediate: true }
)

/* ===== 互动（点赞与收藏调用后端接口持久化） ===== */

const reactBusy = ref(false)

async function onLike(on) {
  if (!article.value || reactBusy.value) return
  reactBusy.value = true
  try {
    await setLiked(article.value.n_id, on)
  } catch (err) {
    pushToast((err && err.message) || '点赞操作失败，请稍后重试')
  } finally {
    reactBusy.value = false
  }
}

async function onBookmark(on) {
  if (!article.value || reactBusy.value) return
  reactBusy.value = true
  try {
    await setBookmarked(article.value.n_id, on)
    pushToast(on ? '已加入收藏' : '已取消收藏')
  } catch (err) {
    pushToast((err && err.message) || '收藏操作失败，请稍后重试')
  } finally {
    reactBusy.value = false
  }
}

/* ===== 评论 ===== */

const replyNick = ref('')
const replyTitle = ref('')
const replyText = ref('')
const replyError = ref('')

function onQuote(text) {
  replyText.value = `「${text}」\n${replyText.value}`.trim()
}

async function onSubmitReply(content) {
  if (!article.value) return
  if (!replyNick.value.trim()) {
    replyError.value = '请先填写昵称'
    return
  }
  if (!content.trim()) {
    replyError.value = '评论内容不能为空'
    return
  }
  replyError.value = ''
  try {
    await addReply({
      nId: article.value.n_id,
      nick: replyNick.value,
      title: replyTitle.value || '无标题',
      content
    })
  } catch (err) {
    // 评论提交失败时保留已填内容，并在表单下方提示后端返回的原因
    replyError.value = (err && err.message) || '评论发表失败'
    return
  }
  replyText.value = ''
  replyTitle.value = ''
  pushToast('评论已发表')
}

onBeforeUnmount(() => {
  countedId = null
})
</script>

<style scoped>
/* ===== 文章详情页 ===== */

.article-page {
  max-width: 860px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.crumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-3);
}

.crumb a:hover {
  color: var(--accent);
}

.crumb [aria-current='page'] {
  color: var(--ink);
  font-weight: 700;
}

.article-body {
  padding: 30px 34px;
}

.article-head {
  padding-bottom: 20px;
  margin-bottom: 22px;
  border-bottom: 1px solid var(--line);
}

.head-badges {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.article-head h1 {
  font-size: 30px;
  font-weight: 850;
  letter-spacing: -0.035em;
  line-height: 1.3;
}

.head-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 12px;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-3);
  font-variant-numeric: tabular-nums;
}

.head-key {
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: 12px;
  background: var(--surface-2);
  font-size: 13.5px;
  color: var(--ink-2);
}

.react-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 26px;
  margin-top: 28px;
  padding-top: 22px;
  border-top: 1px solid var(--line);
}

.prev-next {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 24px;
}

.pn {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 14px;
  border-radius: 14px;
  background: var(--surface-2);
  transition: background-color 0.2s, transform 0.4s var(--spring);
}

.pn:hover {
  background: var(--accent-soft);
  transform: translateY(-2px);
}

.pn small {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--ink-3);
}

.pn b {
  font-size: 14px;
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pn-next {
  text-align: right;
}

.pn-empty {
  background: none;
}

/* ===== 评论 ===== */

.comment-panel {
  padding: 24px 28px;
}

.comment-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.comment {
  display: flex;
  gap: 12px;
}

.comment-avatar {
  flex: none;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 15px;
  font-weight: 800;
  color: var(--accent);
  background: var(--accent-soft);
}

.comment-main {
  flex: 1;
  min-width: 0;
}

.comment-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
  font-size: 13px;
}

.comment-head b {
  font-weight: 750;
}

.comment-title {
  font-weight: 650;
  color: var(--ink-2);
}

.comment-head time {
  margin-left: auto;
  font-size: 12px;
  color: var(--ink-3);
}

.comment-main p {
  margin-top: 5px;
  font-size: 14.5px;
  line-height: 1.75;
  color: var(--ink-2);
  white-space: pre-wrap;
  word-break: break-word;
}

.comment-empty {
  padding: 18px 0;
  font-size: 14px;
  color: var(--ink-3);
}

.reply-form {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--line);
}

.reply-title {
  margin-bottom: 12px;
  font-size: 15px;
  font-weight: 750;
}

@media (max-width: 720px) {
  .article-body {
    padding: 22px 18px;
  }

  .article-head h1 {
    font-size: 23px;
  }

  .comment-panel {
    padding: 20px 16px;
  }

  .prev-next {
    grid-template-columns: 1fr;
  }

  .pn-next {
    text-align: left;
  }
}
</style>
