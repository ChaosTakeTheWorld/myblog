<!-- Lucian UX/UI Prompt #439 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#439 -->
<!--
  移植自 #439 Skeleton card
  用在哪里：文章列表、首页推荐栏在筛选切换时的加载占位
  适配：真实内容由 props 传入；骨骼与真实内容同位同尺寸闪烁、
        内容到达后图片 / 标题 / 元信息依次淡入的动效原样保留。
-->
<template>
  <div class="ux u439" :class="{ 'is-loading': loading }">
    <article class="u439-c" :aria-busy="loading ? 'true' : 'false'">
      <div class="u439-real">
        <div class="u439-im" style="--d: 0s">
          <img v-if="image" :src="image" :alt="title" />
          <div v-else class="u439-art" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
        </div>
        <div class="u439-tx" style="--d: 0.12s">
          <div class="u439-tg">{{ tag }}</div>
          <div class="u439-tt">{{ title }}</div>
        </div>
        <div class="u439-mt" style="--d: 0.22s; padding: 0 6px 4px; margin-top: 0">
          <span class="u439-av" aria-hidden="true"></span>{{ meta }}
        </div>
      </div>

      <div class="u439-sk" aria-hidden="true">
        <i class="u439-im" style="--d: 0s"></i>
        <div class="u439-tx" style="--d: 0.12s"><i class="a"></i><i class="b"></i><i class="c"></i></div>
        <div class="u439-mt" style="--d: 0.22s; padding: 0 6px 4px; margin-top: 0"><i></i><i></i></div>
      </div>
    </article>
    <p class="u439-live" role="status">{{ loading ? '加载中' : '已加载' }}</p>
  </div>
</template>

<script setup>
defineProps({
  loading: { type: Boolean, default: false },
  image: { type: String, default: '' },
  tag: { type: String, default: '' },
  title: { type: String, default: '' },
  meta: { type: String, default: '' }
})
</script>

<style>
@import '@/styles/lucian/u439.css';

/* 布局适配：原元素是 340×300 居中演示框，改为随容器宽度的卡片 */
.u439 {
  width: 100%;
  height: auto;
  display: block;
}

.u439-c {
  width: 100%;
}

.u439-im img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.u439-tt {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
