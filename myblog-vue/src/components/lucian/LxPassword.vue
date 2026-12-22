<!-- Lucian UX/UI Prompt #404 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#404 -->
<!--
  移植自 #404 Sign-up password
  用在哪里：注册页的密码字段（含强度条与规则清单）
  适配：按钮文案改为「注册」，点击后 emit submit；四段强度条生长、
        三条规则逐个打勾弹跳、按钮由沉睡到唤醒、提交后收成圆形对勾的动效原样保留。
-->
<template>
  <div
    ref="rootEl"
    class="ux u404"
    :class="{ 'is-f': focused }"
    :data-lv="lv"
    @pointerdown="onPointerDown"
  >
    <div class="u404-w">
      <div class="u404-f" :class="{ 'is-up': up, 'is-f': focused }">
        <input
          :id="uid"
          ref="inEl"
          class="u404-in"
          :type="reveal ? 'text' : 'password'"
          :value="modelValue"
          autocomplete="new-password"
          :aria-describedby="ruleIds"
          @input="onInput"
          @focus="onFocus"
          @blur="onBlur"
        />
        <label :for="uid">{{ label }}</label>
        <button
          type="button"
          class="u404-eye"
          :aria-label="reveal ? '隐藏密码' : '显示密码'"
          :aria-pressed="reveal ? 'true' : 'false'"
          @click="reveal = !reveal"
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <g class="lid">
              <path d="M2 10s3-5.2 8-5.2S18 10 18 10s-3 5.2-8 5.2S2 10 2 10z" />
              <circle cx="10" cy="10" r="2.4" />
            </g>
            <g class="lash">
              <path d="M3 10.4c2 2.4 4.4 3.4 7 3.4s5-1 7-3.4M6 13l-1 1.6M10 14v1.8M14 13l1 1.6" />
            </g>
          </svg>
        </button>
      </div>

      <div class="u404-st">
        <div
          class="u404-bars"
          role="meter"
          aria-label="密码强度"
          aria-valuemin="0"
          aria-valuemax="4"
          :aria-valuenow="lv"
          :aria-valuetext="LV[lv] || ''"
        >
          <i v-for="n in 4" :key="n" :class="{ 'is-on': n - 1 < lv }"></i>
        </div>
        <em>{{ LV[lv] }}</em>
      </div>

      <ul class="u404-rules">
        <li v-for="(r, i) in RULES" :key="r.text" :id="`${uid}r${i}`" :class="{ 'is-ok': ruleOk[i] }">
          <svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="8" /><path d="M5.6 9.3l2.3 2.3 4.6-4.8" /></svg>
          <span>{{ r.text }}</span>
        </li>
      </ul>

      <button
        type="button"
        class="u404-go"
        :class="{ 'is-awake': awake, 'is-ok': done }"
        :aria-disabled="awake ? 'false' : 'true'"
        @click="onGo"
      >
        <span>{{ submitText }}</span>
        <svg viewBox="0 0 22 22" aria-hidden="true"><path d="M5.5 11.5l4 4L17 7.5" /></svg>
      </button>
    </div>
    <p class="u404-live" role="status">{{ liveText }}</p>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, default: '密码' },
  submitText: { type: String, default: '注册' },
  /** 外部条件未满足（例如用户名为空）时保持按钮沉睡 */
  blocked: { type: Boolean, default: false }
})
const emit = defineEmits(['update:modelValue', 'submit', 'ready'])

const uid = 'u404' + Math.random().toString(36).slice(2, 7)
const inEl = ref(null)

const focused = ref(false)
const reveal = ref(false)
const done = ref(false)
const liveText = ref('')
let doneTimer = 0

const LV = ['', '弱', '一般', '强', '很强']

const RULES = [
  { text: '至少 8 个字符', test: (v) => v.length >= 8 },
  { text: '包含数字', test: (v) => /\d/.test(v) },
  { text: '包含符号', test: (v) => /[^A-Za-z0-9\s]/.test(v) }
]

const ruleOk = computed(() => RULES.map((r) => r.test(props.modelValue)))
const ruleIds = computed(() => RULES.map((_, i) => `${uid}r${i}`).join(' '))
const allOk = computed(() => ruleOk.value.every(Boolean))
const lv = computed(() => {
  const v = props.modelValue
  if (!v) return 0
  return Math.max(
    1,
    (v.length >= 8 ? 1 : 0) +
      (/\d/.test(v) ? 1 : 0) +
      (/[^A-Za-z0-9\s]/.test(v) ? 1 : 0) +
      (v.length >= 12 || (/[a-z]/.test(v) && /[A-Z]/.test(v)) ? 1 : 0)
  )
})
const up = computed(() => focused.value || !!props.modelValue)
const awake = computed(() => allOk.value && !props.blocked)

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function onInput(e) {
  emit('update:modelValue', e.target.value)
}

function onFocus() {
  focused.value = true
}

function onBlur() {
  focused.value = false
}

function onPointerDown(e) {
  const f = e.target.closest('.u404-f')
  focused.value = !!f && !e.target.closest('.u404-eye')
}

function onGo() {
  if (!awake.value || done.value) return
  done.value = true
  liveText.value = '已提交'
  emit('submit')
  clearTimeout(doneTimer)
  doneTimer = setTimeout(
    () => {
      done.value = false
    },
    reduced() ? 1200 : 2200
  )
}

watch(allOk, (v) => {
  if (v) liveText.value = '密码符合要求'
  emit('ready', v)
})

onBeforeUnmount(() => {
  clearTimeout(doneTimer)
})
</script>

<style>
@import '@/styles/lucian/u404.css';

/* 布局适配：原元素是 340×300 居中演示框，改为随容器宽度 */
.u404 {
  width: 100%;
  height: auto;
  display: block;
}

.u404-w {
  width: 100%;
}

.u404-go {
  width: 100%;
}
</style>
