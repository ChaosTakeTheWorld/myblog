<!-- Lucian UX/UI Prompt #028 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#028 -->
<!--
  移植自 #028 Auto-growing reply box
  用在哪里：文章详情页的评论框、留言板的留言框
  适配：去掉示例对话气泡，改为可选的昵称/标题输入行；文本域随输入增高、字符环、
        接近上限变橙、超限变红并禁用提交、提交后按钮文案变化的动效原样保留。
        字数上限由 maxlength prop 控制（评论 300，留言 500）。
-->
<template>
  <div ref="rootEl" class="ux u028" :class="{ 'is-near': isNear, 'is-over': isOver }" :style="{ '--p': progress }">
    <div v-if="$slots.meta" class="u028-meta">
      <slot name="meta" />
    </div>
    <div class="u028-box">
      <textarea
        ref="taEl"
        v-model="text"
        class="u028-ta"
        rows="1"
        :placeholder="placeholder"
        :aria-label="placeholder"
        :aria-describedby="uid + 'c'"
        @input="onInput"
      ></textarea>
      <div class="u028-foot">
        <slot name="tools" />
        <span class="u028-ring" role="img" :title="counterTip" :aria-label="counterTip">
          <svg viewBox="0 0 30 30" aria-hidden="true">
            <circle class="bg" cx="15" cy="15" r="12" />
            <circle class="fg" cx="15" cy="15" r="12" />
          </svg>
          <span class="u028-left" aria-hidden="true">{{ rest }}</span>
        </span>
        <span class="u028-sep" aria-hidden="true"></span>
        <button
          class="u028-send"
          type="button"
          :aria-disabled="blocked ? 'true' : 'false'"
          :aria-describedby="uid + 'c'"
          @click="onSend"
        >
          {{ sent ? '已提交' : submitText }}
        </button>
      </div>
    </div>
    <span :id="uid + 'c'" class="u028-sr" aria-live="polite">{{ srText }}</span>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: '写下你的看法…' },
  submitText: { type: String, default: '提交' },
  maxlength: { type: Number, default: 300 }
})
const emit = defineEmits(['update:modelValue', 'submit'])

const uid = 'u028' + Math.random().toString(36).slice(2, 7)
const taEl = ref(null)
const text = ref(props.modelValue)
const sent = ref(false)
const srText = ref('')
let resetTimer = 0

const count = computed(() => Array.from(text.value).length)
const rest = computed(() => props.maxlength - count.value)
const isNear = computed(() => rest.value <= 20 && rest.value >= 0)
const isOver = computed(() => rest.value < 0)
const progress = computed(() => Math.min(1, count.value / props.maxlength).toFixed(3))
const blocked = computed(() => count.value === 0 || isOver.value)

/** 计数环的悬停提示与读屏文案：明确说明剩余可输入字数 */
const counterTip = computed(() => {
  if (rest.value < 0) return `已超出 ${-rest.value} 字（上限 ${props.maxlength} 字）`
  return `还可输入 ${rest.value} 字（上限 ${props.maxlength} 字）`
})

function grow() {
  const ta = taEl.value
  if (!ta) return
  const prev = ta.style.height
  ta.style.transition = 'none'
  ta.style.height = '24px'
  const need = Math.min(144, ta.scrollHeight)
  ta.style.height = prev || '24px'
  void ta.offsetHeight
  ta.style.transition = ''
  ta.style.height = need + 'px'
  ta.style.overflowY = ta.scrollHeight > 144 ? 'auto' : 'hidden'
}

function onInput() {
  emit('update:modelValue', text.value)
  grow()
  if (rest.value === 20 || rest.value === 0 || rest.value === -1) {
    srText.value = rest.value >= 0 ? `还可输入 ${rest.value} 字` : '已超出字数上限'
  }
}

function onSend() {
  if (blocked.value) {
    if (taEl.value) taEl.value.focus()
    return
  }
  emit('submit', text.value)
  text.value = ''
  emit('update:modelValue', '')
  nextTick(grow)
  srText.value = '提交成功'
  sent.value = true
  clearTimeout(resetTimer)
  resetTimer = setTimeout(() => {
    sent.value = false
  }, 1400)
}

watch(
  () => props.modelValue,
  (v) => {
    if (v !== text.value) {
      text.value = v
      nextTick(grow)
    }
  }
)

onMounted(() => {
  grow()
})
</script>

<style>
@import '@/styles/lucian/u028.css';

/* 布局适配：原元素是 350×300 演示框，改为随容器宽度 */
.u028 {
  width: 100%;
  height: auto;
  display: block;
}

.u028-meta {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 12px;
}

/* 计数环：常显剩余字数并带悬停提示，避免看起来像没有功能的装饰圈 */
.ux.u028 .u028-left {
  opacity: 1;
  color: var(--ux-ink-3);
  font-size: 10px;
  font-weight: 700;
}

.ux.u028.is-near .u028-left {
  color: var(--ux-warn);
}

.ux.u028.is-over .u028-left {
  opacity: 1;
  color: var(--ux-danger);
}

@media (max-width: 560px) {
  .u028-meta {
    grid-template-columns: 1fr;
  }
}
</style>
