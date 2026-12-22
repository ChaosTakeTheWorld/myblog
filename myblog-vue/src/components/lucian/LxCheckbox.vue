<!-- Lucian UX/UI Prompt #433 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#433 -->
<!--
  移植自 #433 Checkbox, radio and switch
  用在哪里：后台表格的全选 / 单行勾选（对应原 CheckBox2 全选与 CheckBox1 行选）、
            文章编辑的「推荐文章」开关、注册表单的性别单选
  适配：拆成三个独立小组件（LxCheckbox / LxRadio / LxSwitch），全部受控；
        勾选弹跳、对勾描边、单选圆点弹簧、开关滑块拉伸的动效与曲线原样保留。
-->

<!-- 复选框 -->
<template>
  <label class="ux u433 u433-inline">
    <span class="u433-row" :class="{ 'is-press': pressing }">
      <input
        class="u433-in"
        type="checkbox"
        :checked="modelValue"
        :disabled="disabled"
        :aria-label="ariaLabel || undefined"
        @change="$emit('update:modelValue', $event.target.checked)"
      />
      <span class="u433-cb" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="m5.5 12.5 4 4 9-9.5" /></svg>
      </span>
      <span v-if="label || $slots.default" class="u433-tx"><slot>{{ label }}</slot></span>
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

.u433-tx {
  line-height: 1.4;
}

/* 表格内使用：复选框本体略小 */
.u433-inline .u433-cb {
  width: 22px;
  height: 22px;
  border-radius: 7px;
}

.u433-inline .u433-cb svg {
  width: 14px;
  height: 14px;
}
</style>
