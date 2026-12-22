<!-- Lucian UX/UI Prompt #449 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#449 -->
<!--
  移植自 #449 Pagination
  用在哪里：首页文章列表、后台各管理表格的分页
  适配：页码窗口与高亮药丸位置改由 Vue 计算（v-model:page），七个槽位、药丸弹簧过渡、
        数字滚动进出动画原样保留；总页数 ≤ 7 时不做省略。
-->
<template>
  <div class="ux u449">
    <nav class="u449-nav" aria-label="分页">
      <button
        type="button"
        class="u449-ar u449-pv"
        aria-label="上一页"
        :disabled="page <= 1"
        @click="go(page - 1)"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>
      </button>
      <div class="u449-sl">
        <span class="u449-pill" :class="{ 'is-sq': squish }" :style="{ '--x': pillX + 'px' }" aria-hidden="true"></span>
        <button
          v-for="(slot, k) in slots"
          :key="k"
          type="button"
          class="u449-n"
          :class="{ 'is-dots': slot === '', 'is-back': back }"
          :data-v="slot === '' ? null : slot"
          :aria-current="slot === page ? 'page' : undefined"
          :aria-hidden="slot === '' ? 'true' : undefined"
          :aria-label="slot === '' ? undefined : `第 ${slot} 页`"
          :tabindex="slot === '' ? -1 : 0"
          :disabled="slot === ''"
          @click="slot !== '' && go(slot)"
        >
          <span :key="`${k}-${slot}`" :class="slot === '' ? '' : 'is-in'">{{ slot === '' ? '…' : slot }}</span>
        </button>
      </div>
      <button
        type="button"
        class="u449-ar u449-nx"
        aria-label="下一页"
        :disabled="page >= total"
        @click="go(page + 1)"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" /></svg>
      </button>
    </nav>
    <p class="u449-live" role="status">第 {{ page }} 页，共 {{ total }} 页</p>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  page: { type: Number, required: true },
  total: { type: Number, required: true }
})
const emit = defineEmits(['update:page'])

const squish = ref(false)
const back = ref(false)

/** 七个槽位：首尾页 + 当前页窗口，中间用省略号 */
const slots = computed(() => {
  const T = props.total
  const c = props.page
  if (T <= 7) return Array.from({ length: 7 }, (_, i) => (i < T ? i + 1 : ''))
  if (c <= 4) return [1, 2, 3, 4, 5, '', T]
  if (c >= T - 3) return [1, '', T - 4, T - 3, T - 2, T - 1, T]
  return [1, '', c - 1, c, c + 1, '', T]
})

const pillX = computed(() => {
  const at = slots.value.indexOf(props.page)
  return Math.max(0, at) * 34
})

function go(n) {
  const next = Math.max(1, Math.min(props.total, n))
  if (next === props.page) return
  back.value = next < props.page
  squish.value = false
  requestAnimationFrame(() => {
    squish.value = true
  })
  emit('update:page', next)
}
</script>

<style>
@import '@/styles/lucian/u449.css';

/* 布局适配：原元素是 340×300 的居中演示框，这里改为随内容宽度 */
.u449 {
  width: auto;
  height: auto;
  display: block;
}

.u449-nav {
  margin: 0 auto;
  width: max-content;
  max-width: 100%;
}

@media (max-width: 375px) {
  .u449-sl {
    grid-template-columns: repeat(7, 28px);
  }

  .u449-n,
  .u449-pill {
    width: 28px;
  }

  .u449-ar {
    width: 28px;
  }
}
</style>
