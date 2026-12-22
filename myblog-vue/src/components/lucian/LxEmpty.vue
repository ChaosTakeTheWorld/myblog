<!-- Lucian UX/UI Prompt #092 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#092 -->
<!--
  移植自 #092 Empty search that loosens filters
  用在哪里：搜索无结果、文章列表为空、分类下无文章、后台表格为空
  适配：只保留空态部分（放大镜扫过空书架的插画与动效、可点击的建议按钮），
        数据由外部传入；「放宽筛选」建议按钮直接触发外部回调。
-->
<template>
  <div class="ux u092" :class="{ empty: true }">
    <div class="u092-area">
      <div class="u092-none">
        <div class="u092-art" aria-hidden="true">
          <svg viewBox="0 0 150 92">
            <path class="u092-shelf" d="M8 30h134M8 56h134M8 82h134" />
            <g class="u092-lens">
              <circle cx="34" cy="38" r="20" />
              <path class="gl" d="M24 30a12 12 0 0 1 8-5" />
              <path d="M48 52l14 14" />
            </g>
          </svg>
        </div>
        <p class="u092-nt">{{ title }}</p>
        <p class="u092-ns">{{ description }}</p>
        <div class="u092-sgs" :class="{ pop: suggestions.length <= 3 }">
          <button
            v-for="(s, i) in suggestions"
            :key="s.label"
            type="button"
            class="u092-sg"
            :style="{ '--i': i }"
            @click="$emit('suggest', s)"
          >
            <s v-if="s.strike">{{ s.strike }}</s>
            <span>{{ s.label }}</span>
            <svg v-if="s.strike" viewBox="0 0 15 15" aria-hidden="true"><path d="M3 7.5h9M8.5 4l3.5 3.5L8.5 11" /></svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, default: '没有找到内容' },
  description: { type: String, default: '换个关键词或放宽筛选条件试试' },
  /** [{ label, strike?, value? }] strike 表示被去掉的筛选条件 */
  suggestions: { type: Array, default: () => [] }
})
defineEmits(['suggest'])
</script>

<style>
@import '@/styles/lucian/u092.css';

/* 布局适配：原元素是 340×480 的带搜索框整屏，这里只取空态区域 */
.u092 {
  width: 100%;
  height: auto;
  padding: 0;
  border-radius: 0;
  background: none;
  box-shadow: none;
  overflow: visible;
}

.u092-area {
  position: relative;
  min-height: 250px;
}

.u092-none {
  position: relative;
  padding: 24px 12px 8px;
}

.u092-sgs {
  max-width: 340px;
  margin-left: auto;
  margin-right: auto;
}
</style>
