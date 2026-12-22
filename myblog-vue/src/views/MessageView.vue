<template>
  <div class="wrap message-page">
    <div class="page-head">
      <div>
        <h1>留言板</h1>
        <p>共 {{ messages.length }} 条留言 · 留下你的足迹</p>
      </div>
    </div>

    <div class="msg-grid">
      <!-- 留言列表 -->
      <section class="msg-list" aria-label="留言列表">
        <article v-for="m in messages" :key="m.id" class="panel msg-item">
          <div class="msg-avatar" aria-hidden="true">{{ m.nickname.trim().charAt(0) || '访' }}</div>
          <div class="msg-main">
            <div class="msg-head">
              <b>{{ m.nickname }}</b>
              <a v-if="m.homepage" class="msg-home" :href="m.homepage" target="_blank" rel="noopener noreferrer">
                个人主页
              </a>
              <time :datetime="m.mdate">{{ fromNow(m.mdate) }}</time>
            </div>
            <h2 v-if="m.title" class="msg-title">{{ m.title }}</h2>
            <p class="msg-content">{{ m.content }}</p>
            <p v-if="m.hf" class="msg-hf">
              <span class="badge badge-mint">博主回复</span>
              {{ m.hf }}
            </p>
          </div>
        </article>

        <LxEmpty
          v-if="!messages.length"
          title="还没有人留言"
          description="写下第一条留言吧"
        />
      </section>

      <!-- 发表留言 -->
      <section class="panel msg-form" aria-labelledby="msg-form-title">
        <div class="panel-head">
          <h2 id="msg-form-title" class="panel-title">我要留言</h2>
        </div>
        <LxReplyBox
          v-model="content"
          :maxlength="500"
          placeholder="说点什么…"
          submit-text="发表留言"
          @submit="onSubmit"
        >
          <template #meta>
            <div class="field">
              <label for="msg-nick">昵称</label>
              <input id="msg-nick" v-model="nickname" class="input" type="text" placeholder="怎么称呼你" maxlength="20" />
            </div>
            <div class="field">
              <label for="msg-title">标题</label>
              <input id="msg-title" v-model="title" class="input" type="text" placeholder="留言标题" maxlength="30" />
            </div>
            <div class="field field-wide">
              <label for="msg-home">个人主页（选填）</label>
              <input id="msg-home" v-model="homepage" class="input" type="url" placeholder="https://" />
            </div>
          </template>
        </LxReplyBox>
        <p v-if="error" class="field-error">{{ error }}</p>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import LxReplyBox from '@/components/lucian/LxReplyBox.vue'
import LxEmpty from '@/components/lucian/LxEmpty.vue'
import { listMessages, addMessage } from '@/data/store'
import { pushToast } from '@/composables/useToast'
import { fromNow } from '@/utils/format'

const messages = computed(() => listMessages())

const nickname = ref('')
const title = ref('')
const homepage = ref('')
const content = ref('')
const error = ref('')

async function onSubmit(text) {
  if (!nickname.value.trim()) {
    error.value = '请先填写昵称'
    return
  }
  if (!text.trim()) {
    error.value = '留言内容不能为空'
    return
  }
  error.value = ''
  try {
    await addMessage({
      nickname: nickname.value,
      title: title.value || '无标题',
      homepage: homepage.value,
      content: text
    })
  } catch (err) {
    error.value = (err && err.message) || '留言发布失败'
    return
  }
  content.value = ''
  title.value = ''
  pushToast('留言已发布')
}
</script>

<style scoped>
/* ===== 留言板 ===== */

.message-page {
  max-width: 1040px;
}

.msg-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: var(--layout-gap);
  align-items: start;
}

.msg-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.msg-item {
  display: flex;
  gap: 14px;
}

.msg-avatar {
  flex: none;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 16px;
  font-weight: 800;
  color: var(--accent);
  background: var(--accent-soft);
}

.msg-main {
  flex: 1;
  min-width: 0;
}

.msg-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px;
  font-size: 13.5px;
}

.msg-head b {
  font-weight: 750;
}

.msg-home {
  font-size: 12.5px;
  font-weight: 650;
  color: var(--accent);
}

.msg-home:hover {
  text-decoration: underline;
}

.msg-head time {
  margin-left: auto;
  font-size: 12px;
  color: var(--ink-3);
}

.msg-title {
  margin-top: 6px;
  font-size: 15.5px;
  font-weight: 750;
}

.msg-content {
  margin-top: 6px;
  font-size: 14.5px;
  line-height: 1.8;
  color: var(--ink-2);
  white-space: pre-wrap;
  word-break: break-word;
}

.msg-hf {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--surface-2);
  font-size: 13.5px;
  color: var(--ink-2);
}

.msg-form {
  position: sticky;
  top: 84px;
}

.field-wide {
  grid-column: 1 / -1;
}

@media (max-width: 920px) {
  .msg-grid {
    grid-template-columns: 1fr;
  }

  .msg-form {
    position: static;
  }
}
</style>
