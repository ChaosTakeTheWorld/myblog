<!-- Lucian UX/UI Prompt #025 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#025 -->
<!--
  移植自 #025 Notched floating label field
  用在哪里：注册页、后台「个人资料」表单的带标签输入框
  适配：字段类型与校验由 props 传入；标签上浮嵌入边框缺口、边框分裂、
        合法打勾、非法抖动并下拉提示的动效原样保留。
-->
<template>
  <div ref="rootEl" class="ux u025-f" :class="{ 'is-up': up, 'is-focus': focus, 'is-ok': ok, 'is-bad': bad, 'is-shake': shake }">
    <div class="u025-box">
      <input
        :id="uid"
        ref="inEl"
        class="u025-in"
        :type="type"
        :value="modelValue"
        :autocomplete="autocomplete"
        :inputmode="inputmode"
        :aria-describedby="uid + '-m'"
        :aria-invalid="bad ? 'true' : 'false'"
        @input="onInput"
        @focus="onFocus"
        @blur="onBlur"
      />
      <span ref="lineEl" class="u025-line" aria-hidden="true"><i class="l"></i><i class="g"></i><i class="r"></i></span>
      <label class="u025-lab" :for="uid">{{ label }}</label>
      <span class="u025-ok" aria-hidden="true">
        <svg viewBox="0 0 14 14"><path d="M3 7.3l2.7 2.7L11 4.5" /></svg>
      </span>
    </div>
    <div class="u025-help"><span :id="uid + '-m'" class="u025-msg" aria-live="polite">{{ bad ? errorText : '' }}</span></div>
  </div>
</template>

<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, default: '' },
  type: { type: String, default: 'text' },
  autocomplete: { type: String, default: 'off' },
  inputmode: { type: String, default: undefined },
  /** 校验函数：返回 true 表示合法 */
  validate: { type: Function, default: null },
  /** 校验失败时的提示文案 */
  errorText: { type: String, default: '格式不正确' },
  /** 为 true 时显示合法态（未提供 validate 时使用） */
  valid: { type: Boolean, default: false }
})
const emit = defineEmits(['update:modelValue'])

const uid = 'u025-' + Math.random().toString(36).slice(2, 7)
const rootEl = ref(null)
const inEl = ref(null)
const lineEl = ref(null)

const up = ref(false)
const focus = ref(false)
const ok = ref(false)
const bad = ref(false)
const shake = ref(false)

function lift() {
  const v = props.modelValue
  const isUp = focus.value || v.length > 0
  up.value = isUp
  const lab = rootEl.value && rootEl.value.querySelector('.u025-lab')
  if (lineEl.value && lab) {
    lineEl.value.style.setProperty('--gap', isUp ? lab.offsetWidth * 0.8 + 2 + 'px' : '0px')
  }
}

function check(strict) {
  if (!props.validate) {
    ok.value = props.valid
    if (!props.valid) bad.value = false
    return
  }
  const v = props.modelValue.trim()
  const pass = v.length > 0 && props.validate(v)
  ok.value = pass
  if (pass || !v) {
    bad.value = false
  } else if (strict) {
    bad.value = true
    shake.value = false
    void document.body.offsetWidth
    shake.value = true
  }
}

function onInput(e) {
  emit('update:modelValue', e.target.value)
  lift()
  check(bad.value)
}

function onFocus() {
  focus.value = true
  lift()
}

function onBlur() {
  focus.value = false
  lift()
  check(true)
}

watch(
  () => props.modelValue,
  () => {
    nextTick(lift)
  }
)

onMounted(() => {
  lift()
  check(false)
})
</script>

<style>
@import '@/styles/lucian/u025.css';

/* 布局适配：原元素是 340×268 演示框，改为随容器宽度的单个字段 */
.u025-f {
  width: 100%;
}

.u025-box {
  height: 56px;
}

.u025-in {
  font-size: 15px;
}
</style>
