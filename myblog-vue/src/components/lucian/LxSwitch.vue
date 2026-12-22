<!-- Lucian UX/UI Prompt #433 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#433 -->
<!--
  移植自 #433 Checkbox, radio and switch（开关部分）
  用在哪里：文章编辑页的「推荐文章」开关（对应原 AddArt.aspx 的 CheckBox1）、后台偏好设置
  适配：受控组件；滑块按下拉伸、松开滑过、勾选态配色的动效与曲线原样保留。
-->
<template>
  <label class="ux u433 u433-inline">
    <span
      class="u433-row u433-sw-row"
      :class="{ 'is-press': pressing }"
      @pointerdown="onDown"
      @pointerup="release"
      @pointerleave="release"
      @pointercancel="release"
    >
      <span class="u433-tx"><slot>{{ label }}</slot></span>
      <input
        class="u433-in"
        type="checkbox"
        role="switch"
        :checked="modelValue"
        :disabled="disabled"
        :aria-label="ariaLabel || undefined"
        @change="$emit('update:modelValue', $event.target.checked)"
        @keydown="onKeyDown"
        @keyup="release"
      />
      <span class="u433-sw" aria-hidden="true"></span>
    </span>
  </label>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  modelValue: { type: Boolean, default: false },
  label: { type: String, default: '' },
  ariaLabel: { type: String, default: '' },
  disabled: { type: Boolean, default: false }
})
defineEmits(['update:modelValue'])

const pressing = ref(false)

function onDown(e) {
  if (e.button === 0) pressing.value = true
}
function onKeyDown(e) {
  if (e.key === ' ') pressing.value = true
}
function release() {
  pressing.value = false
}
</script>

<style>
@import '@/styles/lucian/u433.css';

.u433-inline {
  width: auto;
  height: auto;
  display: inline-block;
}

.u433-row {
  gap: 9px;
  font-size: 14px;
  font-weight: 550;
}

.u433-sw-row {
  gap: 12px;
}
</style>
