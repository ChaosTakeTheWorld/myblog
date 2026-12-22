<!-- Lucian UX/UI Prompt #433 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#433 -->
<!--
  移植自 #433 Checkbox, radio and switch（单选部分）
  用在哪里：注册表单的性别选择（对应原 Register.aspx 的 ddlSex）、后台筛选条件
  适配：受控单选组；圆点弹簧滑入的动效与曲线原样保留，方向键切换由原生 radio 提供。
-->
<template>
  <div class="ux u433 u433-inline">
    <div class="u433-rg" role="radiogroup" :aria-label="label">
      <label v-for="o in options" :key="o.value" class="u433-row">
        <input
          class="u433-in"
          type="radio"
          :name="name"
          :value="o.value"
          :checked="o.value === modelValue"
          :disabled="disabled"
          @change="$emit('update:modelValue', o.value)"
        />
        <span class="u433-rd" aria-hidden="true"></span>
        <span class="u433-tx">{{ o.label }}</span>
      </label>
    </div>
  </div>
</template>

<script setup>
defineProps({
  options: { type: Array, required: true },
  modelValue: { type: [String, Number], default: '' },
  label: { type: String, default: '' },
  name: { type: String, default: () => 'u433-' + Math.random().toString(36).slice(2, 7) },
  disabled: { type: Boolean, default: false }
})
defineEmits(['update:modelValue'])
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

.u433-rg {
  gap: 18px;
}
</style>
